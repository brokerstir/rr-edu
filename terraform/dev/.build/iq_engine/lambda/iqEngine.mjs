/**
 * lambda/iqEngine.mjs
 *
 * AWS Lambda (Node.js 20 ESM) handler for the Adaptive IQ Benchmark.
 * Routes:
 *   POST /iq/start
 *   POST /iq/answer
 *   GET  /iq/session/:sessionId
 *
 * Uses existing single-table DynamoDB schema:
 *   PK: USER#<userId>
 *   SK: PROFILE | IQ_SESSION#<sessionId>
 */

import crypto from 'node:crypto';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import {
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  UpdateCommand,
} from '@aws-sdk/lib-dynamodb';

import {
  TEST_CONFIG,
  evaluateResponseTelemetry,
  estimateAbilityEAP,
  selectNextItem,
  shuffleItemOptions,
  shouldStopTest,
  computeAgeNormedIq,
  computeSpeedAdjustment,
  getIqClassification,
  sanitizeItemForClient,
} from '../src/utils/irtEngine.js';
import { IQ_ITEM_BANK, IQ_ITEM_BANK_BY_ID } from '../src/data/iqItemBank.js';

const TABLE_NAME = process.env.TABLE_NAME || 'rr-edu-data-dev';
const ddbClient = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(ddbClient, {
  marshallOptions: { removeUndefinedValues: true },
});

function jsonResponse(statusCode, payload) {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type,Authorization',
      'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    },
    body: JSON.stringify(payload),
  };
}

function getAuthenticatedUserId(event) {
  // HTTP API v2 Cognito JWT Authorizer
  const jwtSub = event.requestContext?.authorizer?.jwt?.claims?.sub;
  if (jwtSub) return jwtSub;

  // REST API v1 Cognito Authorizer fallback
  const restSub = event.requestContext?.authorizer?.claims?.sub;
  if (restSub) return restSub;

  return null;
}

function computeDomainBreakdown(itemHistory, birthYear = null) {
  const domains = ['matrix', 'quantitative', 'working_memory'];
  const breakdown = {};
  const currentYear = new Date().getFullYear();

  for (const domain of domains) {
    const domainItems = itemHistory.filter((h) => h.domain === domain);
    const domainResponses = domainItems.map((h) => ({
      questionId: h.questionId,
      isCorrect: h.isCorrect,
      isRapidGuess: h.isRapidGuess,
    }));

    if (domainResponses.length === 0) {
      breakdown[domain] = {
        iq: 100,
        percentile: 50,
        correct: 0,
        total: 0,
      };
    } else {
      const { theta, sem } = estimateAbilityEAP(domainResponses, IQ_ITEM_BANK_BY_ID);
      const norm = computeAgeNormedIq(theta, sem, birthYear, currentYear, 0);
      const correct = domainItems.filter((h) => h.isCorrect).length;
      breakdown[domain] = {
        iq: norm.iq,
        percentile: norm.percentile,
        correct,
        total: domainItems.length,
      };
    }
  }

  return breakdown;
}

/**
 * Formats a persisted IQ_SESSION record for client consumption.
 * Strictly strips `detailedReport` unless `reportUnlocked === true`.
 */
export function formatSessionForClient(sessionRecord) {
  if (!sessionRecord) return null;

  const reportUnlocked = sessionRecord.reportUnlocked === true;
  const summary = sessionRecord.summary || {};
  const compositeIq =
    sessionRecord.compositeIq ?? summary.compositeIq ?? summary.iq ?? 100;
  const ciLow =
    sessionRecord.ciLow ??
    summary.ciLow ??
    summary.confidenceBand?.[0] ??
    Math.max(55, compositeIq - 5);
  const ciHigh =
    sessionRecord.ciHigh ??
    summary.ciHigh ??
    summary.confidenceBand?.[1] ??
    Math.min(145, compositeIq + 5);
  const percentile = sessionRecord.percentile ?? summary.percentile ?? 50;
  const classificationLabel =
    sessionRecord.classificationLabel ||
    summary.classificationLabel ||
    getIqClassification(compositeIq);
  const totalCorrect =
    sessionRecord.totalCorrect ?? summary.totalCorrect ?? summary.correctCount ?? 0;
  const totalItems =
    sessionRecord.totalItems ?? summary.totalItems ?? summary.itemsAnswered ?? 0;
  const durationMs =
    sessionRecord.durationMs ?? summary.durationMs ?? summary.totalDurationMs ?? 0;
  const missedCount =
    typeof sessionRecord.missedCount === 'number'
      ? sessionRecord.missedCount
      : Math.max(0, totalItems - totalCorrect);

  const payload = {
    sessionId: sessionRecord.sessionId,
    status: sessionRecord.status,
    compositeIq,
    ciLow,
    ciHigh,
    percentile,
    classificationLabel,
    totalCorrect,
    totalItems,
    durationMs,
    missedCount,
    reportUnlocked,
  };

  if (reportUnlocked && sessionRecord.detailedReport) {
    payload.detailedReport = sessionRecord.detailedReport;
  }

  return payload;
}

async function handleStart(userId, body) {
  const now = Date.now();
  const pk = `USER#${userId}`;
  let birthYear = body?.birthYear ? Number(body.birthYear) : null;

  // Load user profile to read or persist birthYear
  const profileRes = await docClient.send(
    new GetCommand({
      TableName: TABLE_NAME,
      Key: { PK: pk, SK: 'PROFILE' },
    })
  );
  const existingProfile = profileRes.Item || {};

  if (birthYear && Number.isFinite(birthYear)) {
    await docClient.send(
      new UpdateCommand({
        TableName: TABLE_NAME,
        Key: { PK: pk, SK: 'PROFILE' },
        UpdateExpression: 'SET birthYear = :by, updatedAt = :now',
        ExpressionAttributeValues: {
          ':by': birthYear,
          ':now': new Date(now).toISOString(),
        },
      })
    );
  } else if (existingProfile.birthYear) {
    birthYear = Number(existingProfile.birthYear);
  }

  const sessionId = crypto.randomUUID();
  const expiresAt = now + TEST_CONFIG.GLOBAL_CEILING_MS;
  const firstItem = shuffleItemOptions(selectNextItem(0.0, [], IQ_ITEM_BANK, {}, 4));

  const sessionItem = {
    PK: pk,
    SK: `IQ_SESSION#${sessionId}`,
    entityType: 'IQ_SESSION',
    sessionId,
    userId,
    birthYear: birthYear || null,
    status: 'in_progress',
    theta: 0.0,
    sem: 1.0,
    startedAt: now,
    expiresAt,
    lastItemServedAt: now,
    currentItemId: firstItem.id,
    currentCorrectOption: firstItem.correctOption,
    answeredIds: [],
    domainCounts: {},
    itemHistory: [],
  };

  await docClient.send(
    new PutCommand({
      TableName: TABLE_NAME,
      Item: sessionItem,
    })
  );

  return jsonResponse(200, {
    sessionId,
    expiresAt,
    questionNumber: 1,
    maxQuestions: TEST_CONFIG.MAX_ITEMS,
    birthYear: birthYear || null,
    item: sanitizeItemForClient(firstItem),
  });
}

async function handleAnswer(userId, body) {
  const {
    sessionId,
    questionId,
    selectedOption,
    tabBlurCount = 0,
    hiddenDurationMs = 0,
  } = body || {};

  if (!sessionId || !questionId) {
    return jsonResponse(400, { error: 'Missing sessionId or questionId' });
  }

  const pk = `USER#${userId}`;
  const sk = `IQ_SESSION#${sessionId}`;
  const now = Date.now();

  const sessionRes = await docClient.send(
    new GetCommand({
      TableName: TABLE_NAME,
      Key: { PK: pk, SK: sk },
    })
  );

  const session = sessionRes.Item;
  if (!session) {
    return jsonResponse(404, { error: 'IQ session not found' });
  }

  if (session.status !== 'in_progress') {
    return jsonResponse(409, {
      error: 'Session already finalized',
      status: session.status,
      summary: formatSessionForClient(session),
    });
  }

  const item = IQ_ITEM_BANK_BY_ID[questionId];
  if (!item) {
    return jsonResponse(400, { error: `Unknown questionId: ${questionId}` });
  }

  // Prevent duplicate submission of an already-answered item
  if (session.answeredIds.includes(questionId)) {
    return jsonResponse(409, { error: 'Question already answered in this session' });
  }

  const isExpired = now > session.expiresAt;
  const serverResponseMs = Math.max(0, now - (session.lastItemServedAt || session.startedAt));
  const expectedCorrectOption =
    session.currentItemId === questionId && session.currentCorrectOption
      ? session.currentCorrectOption
      : item.correctOption;
  const isCorrect = String(selectedOption || '').toUpperCase() === expectedCorrectOption;

  const { isRapidGuess, excludeFromCalibration } = evaluateResponseTelemetry(
    item,
    serverResponseMs,
    Number(hiddenDurationMs) || 0
  );

  const historyEntry = {
    questionId,
    domain: item.domain,
    selectedOption: selectedOption || null,
    correctOption: expectedCorrectOption,
    isCorrect,
    responseTimeMs: serverResponseMs,
    serverResponseMs,
    tabBlurCount: Number(tabBlurCount) || 0,
    hiddenDurationMs: Number(hiddenDurationMs) || 0,
    isRapidGuess,
    excludeFromCalibration,
    answeredAt: now,
  };

  const updatedHistory = [...session.itemHistory, historyEntry];
  const updatedAnsweredIds = [...session.answeredIds, questionId];
  const updatedDomainCounts = {
    ...(session.domainCounts || {}),
    [item.domain]: ((session.domainCounts || {})[item.domain] || 0) + 1,
  };

  const { theta, sem } = estimateAbilityEAP(updatedHistory, IQ_ITEM_BANK_BY_ID);
  const rawNextItem =
    isExpired || shouldStopTest(updatedAnsweredIds.length, sem)
      ? null
      : selectNextItem(theta, updatedAnsweredIds, IQ_ITEM_BANK, updatedDomainCounts);
  const nextItem = rawNextItem ? shuffleItemOptions(rawNextItem) : null;

  if (!nextItem) {
    const finalStatus = isExpired ? 'expired' : 'completed';
    const speedStats = computeSpeedAdjustment(updatedHistory, IQ_ITEM_BANK_BY_ID);
    const normResult = computeAgeNormedIq(
      theta,
      sem,
      session.birthYear,
      new Date().getFullYear(),
      speedStats.deltaTheta
    );
    const domainBreakdown = computeDomainBreakdown(updatedHistory, session.birthYear);
    const totalCorrect = updatedHistory.filter((h) => h.isCorrect).length;
    const totalItems = updatedAnsweredIds.length;
    const missedCount = updatedHistory.filter((h) => !h.isCorrect).length;
    const durationMs = now - session.startedAt;
    const reportUnlocked = session.reportUnlocked === true;

    const itemReview = updatedHistory.map((h) => {
      const bankItem = IQ_ITEM_BANK_BY_ID[h.questionId];
      return {
        questionId: h.questionId,
        domain: h.domain,
        prompt: bankItem?.prompt || '',
        userAnswer: h.selectedOption,
        correctAnswer: h.correctOption ?? bankItem?.correctOption ?? null,
        isCorrect: h.isCorrect,
        rationale: bankItem?.rationale || '',
        responseTimeMs: h.responseTimeMs ?? h.serverResponseMs ?? null,
      };
    });

    const detailedReport = {
      domainBreakdown,
      speedStats,
      theta,
      sem,
      itemReview,
    };

    const summary = {
      sessionId,
      status: finalStatus,
      compositeIq: normResult.iq,
      ciLow: normResult.confidenceBand[0],
      ciHigh: normResult.confidenceBand[1],
      percentile: normResult.percentile,
      classificationLabel: normResult.classificationLabel,
      totalCorrect,
      totalItems,
      durationMs,
      missedCount,
      reportUnlocked,
    };

    console.log('Finalizing IQ session:', {
      sessionId,
      userId,
      finalStatus,
      totalItems,
      totalCorrect,
      missedCount,
      compositeIq: normResult.iq,
    });

    await docClient.send(
      new UpdateCommand({
        TableName: TABLE_NAME,
        Key: { PK: pk, SK: sk },
        UpdateExpression:
          'SET #st = :st, theta = :th, sem = :sem, answeredIds = :aids, domainCounts = :dc, itemHistory = :ih, completedAt = :now, reportUnlocked = :ru, missedCount = :mc, compositeIq = :iq, ciLow = :cil, ciHigh = :cih, #pct = :pct, classificationLabel = :cls, totalCorrect = :tc, totalItems = :ti, durationMs = :dur, detailedReport = :dr, summary = :sum REMOVE currentItemId, currentCorrectOption',
        ExpressionAttributeNames: {
          '#st': 'status',
          '#pct': 'percentile',
        },
        ExpressionAttributeValues: {
          ':st': finalStatus,
          ':th': theta,
          ':sem': sem,
          ':aids': updatedAnsweredIds,
          ':dc': updatedDomainCounts,
          ':ih': updatedHistory,
          ':now': now,
          ':ru': reportUnlocked,
          ':mc': missedCount,
          ':iq': normResult.iq,
          ':cil': normResult.confidenceBand[0],
          ':cih': normResult.confidenceBand[1],
          ':pct': normResult.percentile,
          ':cls': normResult.classificationLabel,
          ':tc': totalCorrect,
          ':ti': totalItems,
          ':dur': durationMs,
          ':dr': detailedReport,
          ':sum': summary,
        },
      })
    );

    const completedRecord = {
      ...session,
      status: finalStatus,
      theta,
      sem,
      answeredIds: updatedAnsweredIds,
      domainCounts: updatedDomainCounts,
      itemHistory: updatedHistory,
      completedAt: now,
      reportUnlocked,
      missedCount,
      compositeIq: normResult.iq,
      ciLow: normResult.confidenceBand[0],
      ciHigh: normResult.confidenceBand[1],
      percentile: normResult.percentile,
      classificationLabel: normResult.classificationLabel,
      totalCorrect,
      totalItems,
      durationMs,
      detailedReport,
      summary,
    };

    return jsonResponse(200, {
      completed: true,
      summary: formatSessionForClient(completedRecord),
    });
  }

  await docClient.send(
    new UpdateCommand({
      TableName: TABLE_NAME,
      Key: { PK: pk, SK: sk },
      UpdateExpression:
        'SET theta = :th, sem = :sem, answeredIds = :aids, domainCounts = :dc, itemHistory = :ih, lastItemServedAt = :now, currentItemId = :nextId, currentCorrectOption = :nextCorrect',
      ExpressionAttributeValues: {
        ':th': theta,
        ':sem': sem,
        ':aids': updatedAnsweredIds,
        ':dc': updatedDomainCounts,
        ':ih': updatedHistory,
        ':now': now,
        ':nextId': nextItem.id,
        ':nextCorrect': nextItem.correctOption,
      },
    })
  );

  return jsonResponse(200, {
    completed: false,
    questionNumber: updatedAnsweredIds.length + 1,
    maxQuestions: TEST_CONFIG.MAX_ITEMS,
    expiresAt: session.expiresAt,
    item: sanitizeItemForClient(nextItem),
  });
}

async function handleGetSession(userId, sessionId) {
  if (!sessionId) {
    return jsonResponse(400, { error: 'Missing sessionId' });
  }

  const pk = `USER#${userId}`;
  const sk = `IQ_SESSION#${sessionId}`;

  const sessionRes = await docClient.send(
    new GetCommand({
      TableName: TABLE_NAME,
      Key: { PK: pk, SK: sk },
    })
  );

  const session = sessionRes.Item;
  if (!session) {
    return jsonResponse(404, { error: 'IQ session not found' });
  }

  return jsonResponse(200, {
    session: formatSessionForClient(session),
  });
}

/**
 * Internal / webhook-ready helper to unlock a completed session's detailed diagnostic report.
 */
export async function unlockSessionReport(userId, sessionId) {
  if (!userId || !sessionId) {
    throw new Error('userId and sessionId are required to unlock a session report');
  }

  const pk = `USER#${userId}`;
  const sk = `IQ_SESSION#${sessionId}`;
  const unlockedAt = new Date().toISOString();

  const updateRes = await docClient.send(
    new UpdateCommand({
      TableName: TABLE_NAME,
      Key: { PK: pk, SK: sk },
      UpdateExpression: 'SET reportUnlocked = :ru, unlockedAt = :ua',
      ConditionExpression: 'attribute_exists(PK) AND attribute_exists(SK)',
      ExpressionAttributeValues: {
        ':ru': true,
        ':ua': unlockedAt,
      },
      ReturnValues: 'ALL_NEW',
    })
  );

  return formatSessionForClient(updateRes.Attributes);
}

export async function handler(event) {
  const method = event.requestContext?.http?.method || event.httpMethod || 'POST';
  if (method === 'OPTIONS') {
    return jsonResponse(204, {});
  }

  const userId = getAuthenticatedUserId(event);
  if (!userId) {
    return jsonResponse(401, { error: 'Unauthorized: valid Cognito token required' });
  }

  const rawPath = event.rawPath || event.path || '';
  let body = {};
  if (event.body) {
    try {
      body = typeof event.body === 'string' ? JSON.parse(event.body) : event.body;
    } catch {
      return jsonResponse(400, { error: 'Invalid JSON request body' });
    }
  }

  try {
    if (method === 'GET') {
      const sessionMatch = rawPath.match(/\/iq\/session\/([^/]+)\/?$/);
      if (sessionMatch) {
        return await handleGetSession(userId, decodeURIComponent(sessionMatch[1]));
      }
    }
    if (rawPath.endsWith('/iq/start')) {
      return await handleStart(userId, body);
    }
    if (rawPath.endsWith('/iq/answer')) {
      return await handleAnswer(userId, body);
    }
    return jsonResponse(404, { error: `Unsupported route: ${rawPath}` });
  } catch (err) {
    console.error('IQ Engine Lambda Error:', err);
    return jsonResponse(500, { error: 'Internal server error' });
  }
}