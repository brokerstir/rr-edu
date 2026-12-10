import { useState, useEffect, useRef, useCallback } from 'react';
import { fetchAuthSession } from '@aws-amplify/auth';
import { useAuth } from '../context/AuthContext';
import {
  fetchUserProfile,
  saveUserBirthYear,
  saveIqSession,
  resolveUserId
} from '../services/dbService';
import {
  TEST_CONFIG,
  evaluateResponseTelemetry,
  estimateAbilityEAP,
  selectNextItem,
  shuffleItemOptions,
  shouldStopTest,
  computeAgeNormedIq,
  computeSpeedAdjustment,
  computeDomainSubscores,
  getIqClassification,
  sanitizeItemForClient
} from '../utils/irtEngine';
import { IQ_ITEM_BANK, IQ_ITEM_BANK_BY_ID } from '../data/iqItemBank';
import MatrixGridDiagram from './MatrixGridDiagram';

const IQ_API_URL = (import.meta.env.VITE_IQ_API_URL || '').replace(/\/+$/, '');
const SLOW_ITEM_THRESHOLD_MS = 150000; // 2.5 minutes
const INTER_STIMULUS_GAP_MS = 150; // Brief pulse between consecutive tokens

const DOMAIN_LABELS = {
  matrix: 'Matrix & Spatial Reasoning',
  quantitative: 'Quantitative Reasoning',
  working_memory: 'Working Memory'
};

const COMPACT_DOMAIN_LABELS = {
  matrix: 'Matrix & Spatial',
  quantitative: 'Quantitative',
  working_memory: 'Working Memory'
};

function formatClock(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

function formatDurationMs(ms) {
  const totalSec = Math.max(0, Math.round((ms || 0) / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  if (mins === 0) return `${secs}s`;
  return `${mins}m ${secs}s`;
}

function validateBirthYear(rawValue, currentYear = new Date().getFullYear()) {
  if (rawValue === null || rawValue === undefined || rawValue === '') {
    return { valid: false, error: 'Please enter your birth year.' };
  }
  const parsed = Number(rawValue);
  if (!Number.isInteger(parsed) || parsed < 1920 || parsed > currentYear) {
    return { valid: false, error: 'Please enter a valid 4-digit birth year.' };
  }
  const age = currentYear - parsed;
  if (age < 13) {
    return {
      valid: false,
      error: 'Participants must be at least 13 years old to complete this assessment.'
    };
  }
  return { valid: true, birthYear: parsed };
}

function normalizeSessionResult(raw) {
  if (!raw) return null;
  const iq = raw.iq ?? raw.compositeIq ?? 100;
  const ciLow = raw.ciLow ?? raw.confidenceBand?.[0] ?? Math.max(55, iq - 5);
  const ciHigh = raw.ciHigh ?? raw.confidenceBand?.[1] ?? Math.min(145, iq + 5);
  const itemsAnswered = raw.itemsAnswered ?? raw.totalItems ?? 0;
  const correctCount = raw.correctCount ?? raw.totalCorrect ?? 0;
  const missedCount =
    typeof raw.missedCount === 'number'
      ? raw.missedCount
      : Math.max(0, itemsAnswered - correctCount);
  const totalDurationMs = raw.totalDurationMs ?? raw.durationMs ?? 0;
  const reportUnlocked = raw.reportUnlocked === true;
  const classificationLabel = raw.classificationLabel || getIqClassification(iq);

  const normalized = {
    sessionId: raw.sessionId,
    status: raw.status,
    iq,
    compositeIq: iq,
    ciLow,
    ciHigh,
    confidenceBand: [ciLow, ciHigh],
    percentile: raw.percentile ?? 50,
    classificationLabel,
    itemsAnswered,
    totalItems: itemsAnswered,
    correctCount,
    totalCorrect: correctCount,
    missedCount,
    totalDurationMs,
    durationMs: totalDurationMs,
    reportUnlocked,
    rapidGuessCount: raw.rapidGuessCount ?? raw.detailedReport?.rapidGuessCount ?? 0,
    lowEffortFlag: raw.lowEffortFlag ?? raw.detailedReport?.lowEffortFlag ?? false,
    speedStats: raw.detailedReport?.speedStats ?? raw.speedStats ?? null,
    domainBreakdown: raw.detailedReport?.domainBreakdown ?? raw.domainBreakdown ?? null
  };

  if (raw.detailedReport) {
    normalized.detailedReport = raw.detailedReport;
  }

  return normalized;
}

function resolveOptionLabel(optionId, options) {
  if (!optionId) return null;
  const target = String(optionId).toUpperCase();
  const match = (options || []).find((opt) => String(opt?.id || '').toUpperCase() === target);
  if (match?.label) {
    return `${optionId} · ${match.label}`;
  }
  return String(optionId);
}

function WorkingMemoryQuestion({
  item,
  selectedOption,
  onSelectOption,
  onStartSequence,
  disabled
}) {
  const sequence = item.stimulusSequence || [];
  const displayMs = item.displayDurationMs || 1000;
  // 3-stage state machine: 'ready' -> 'flashing' -> 'recall' (reset whenever item.id changes)
  const [prevItemId, setPrevItemId] = useState(item.id);
  const [wmPhase, setWmPhase] = useState('ready');
  const [stepIndex, setStepIndex] = useState(0);
  const [isInterStimulusGap, setIsInterStimulusGap] = useState(false);
  const isReverse = item.recallMode === 'reverse';

  if (prevItemId !== item.id) {
    setPrevItemId(item.id);
    setWmPhase('ready');
    setStepIndex(0);
    setIsInterStimulusGap(false);
  }

  const handleStartSequence = useCallback(() => {
    if (disabled || wmPhase !== 'ready') return;
    setStepIndex(0);
    setIsInterStimulusGap(false);
    setWmPhase('flashing');
    onStartSequence?.();
  }, [disabled, wmPhase, onStartSequence]);

  // Allow Enter or Space to start the sequence from the 'ready' instruction gate
  useEffect(() => {
    if (wmPhase !== 'ready' || disabled) return;

    const handleKeyDown = (e) => {
      if (e.repeat) return;
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const target = e.target;
      if (
        target instanceof HTMLElement &&
        target.closest('header, input, textarea, select')
      ) {
        return;
      }
      if (
        target instanceof HTMLElement &&
        target.tagName === 'BUTTON' &&
        target.dataset.wmStart !== 'true'
      ) {
        return;
      }
      e.preventDefault();
      handleStartSequence();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [wmPhase, disabled, handleStartSequence]);

  // Single one-time playback across stimulusSequence with ~150ms inter-stimulus pulse
  useEffect(() => {
    if (wmPhase !== 'flashing') return;

    if (sequence.length === 0) {
      const emptyTimer = setTimeout(() => {
        setWmPhase('recall');
      }, 0);
      return () => clearTimeout(emptyTimer);
    }

    if (!isInterStimulusGap) {
      const tokenTimer = setTimeout(() => {
        if (stepIndex + 1 >= sequence.length) {
          setWmPhase('recall');
        } else {
          setIsInterStimulusGap(true);
        }
      }, displayMs);
      return () => clearTimeout(tokenTimer);
    }

    const gapTimer = setTimeout(() => {
      setIsInterStimulusGap(false);
      setStepIndex((prev) => prev + 1);
    }, INTER_STIMULUS_GAP_MS);
    return () => clearTimeout(gapTimer);
  }, [wmPhase, isInterStimulusGap, stepIndex, sequence.length, displayMs]);

  const recallBadge = (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider px-3 py-1.5 rounded-full border shadow-sm ${
        isReverse
          ? 'bg-amber-500/15 text-amber-200 border-amber-400/50'
          : 'bg-sky-500/15 text-sky-200 border-sky-400/50'
      }`}
    >
      <span>{isReverse ? '↺' : '→'}</span>
      <span>{isReverse ? 'Reverse Order' : 'Forward Order'}</span>
    </span>
  );

  return (
    <div className="w-full max-w-xl mx-auto space-y-5">
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">
            Working Memory Span
          </span>
          {recallBadge}
        </div>

        <p className="text-sm sm:text-base text-slate-200 leading-relaxed font-medium">
          {item.prompt}
        </p>

        {wmPhase === 'ready' && (
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 sm:p-8 flex flex-col items-center justify-center text-center space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-slate-300">
              <span className="text-indigo-400 font-bold">{sequence.length} items</span>
              <span className="text-slate-600">·</span>
              <span>One-time sequence playback</span>
            </div>

            <p className="text-xs text-slate-400 max-w-sm leading-relaxed">
              Each item will flash once for {(displayMs / 1000).toFixed(1).replace(/\.0$/, '')}s.
              Memorize the sequence to recall it in{' '}
              <span className={isReverse ? 'text-amber-300 font-bold' : 'text-sky-300 font-bold'}>
                {isReverse ? 'Reverse Order' : 'Forward Order'}
              </span>
              .
            </p>

            <button
              type="button"
              data-wm-start="true"
              disabled={disabled}
              onClick={handleStartSequence}
              className="px-7 py-3.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-extrabold text-sm rounded-xl shadow-lg shadow-indigo-600/25 transition-all cursor-pointer"
            >
              Start Sequence →
            </button>

            <p className="text-[11px] text-slate-500">
              Press <kbd className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-300 font-mono">Enter</kbd> or{' '}
              <kbd className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-300 font-mono">Space</kbd> when ready.
            </p>
          </div>
        )}

        {wmPhase === 'flashing' && (
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 sm:p-8 flex flex-col items-center justify-center space-y-6">
            <div className="w-full flex items-center justify-between text-xs text-slate-400">
              <span>Memorize each item in sequence</span>
              <span className="font-mono font-semibold text-indigo-300">
                Token {Math.min(stepIndex + 1, sequence.length)} of {sequence.length}
              </span>
            </div>

            {/* Segmented progress bar */}
            <div className="w-full flex items-center gap-1.5">
              {sequence.map((_, idx) => (
                <div
                  key={`wm-prog-${idx}`}
                  className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                    idx < stepIndex
                      ? 'bg-emerald-500/70'
                      : idx === stepIndex
                        ? 'bg-indigo-400 shadow-sm shadow-indigo-400/50'
                        : 'bg-slate-800'
                  }`}
                />
              ))}
            </div>

            {/* Active token display with brief inter-stimulus pulse */}
            <div
              className={`h-32 w-32 rounded-3xl flex items-center justify-center transition-all duration-100 ${
                isInterStimulusGap
                  ? 'bg-slate-950 border-2 border-slate-800 scale-95 opacity-30'
                  : 'bg-slate-900 border-2 border-indigo-500/50 shadow-inner scale-100 opacity-100'
              }`}
            >
              <span className="text-5xl sm:text-6xl font-mono font-extrabold text-white tracking-wider">
                {isInterStimulusGap ? '' : sequence[stepIndex]}
              </span>
            </div>

            <p className="text-[11px] text-slate-500">
              Options will appear automatically once the sequence finishes.
            </p>
          </div>
        )}

        {wmPhase === 'recall' && (
          <div className="space-y-3 pt-1">
            <div className="flex items-center justify-between text-xs text-slate-400 px-1">
              <span>
                Select the matching{' '}
                <span className={isReverse ? 'text-amber-300 font-semibold' : 'text-sky-300 font-semibold'}>
                  {isReverse ? 'Reverse Order' : 'Forward Order'}
                </span>{' '}
                sequence:
              </span>
              {selectedOption && (
                <span className="text-indigo-400 font-semibold">
                  Option {selectedOption} selected
                </span>
              )}
            </div>

            <div className="space-y-2.5">
              {(item.options || []).map((opt) => {
                const isSelected = selectedOption === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={disabled}
                    onClick={() => onSelectOption(opt.id)}
                    className={`w-full text-left flex items-center gap-3.5 px-4 py-3.5 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-950/60 border-indigo-500 ring-2 ring-indigo-500/40 shadow-lg shadow-indigo-500/10'
                        : 'bg-slate-950/80 border-slate-800 hover:border-slate-700 hover:bg-slate-800/50'
                    } ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}
                  >
                    <span
                      className={`h-7 w-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                        isSelected
                          ? 'bg-indigo-500 text-white'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {opt.id}
                    </span>
                    <span className="font-mono text-sm sm:text-base font-semibold text-slate-100 tracking-wide">
                      {opt.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function QuantitativeQuestion({ item, selectedOption, onSelectOption, disabled }) {
  return (
    <div className="w-full max-w-xl mx-auto space-y-5">
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">
            Quantitative Reasoning
          </span>
          <span className="text-[11px] text-slate-500">Select one option (A–E)</span>
        </div>

        <div className="bg-slate-950 border border-slate-800/90 rounded-xl p-5">
          <p className="text-sm sm:text-base text-slate-100 leading-relaxed whitespace-pre-line font-medium">
            {item.prompt}
          </p>
        </div>

        <div className="space-y-2.5">
          {(item.options || []).map((opt) => {
            const isSelected = selectedOption === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                disabled={disabled}
                onClick={() => onSelectOption(opt.id)}
                className={`w-full text-left flex items-center gap-3.5 px-4 py-3.5 rounded-xl border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-indigo-950/60 border-indigo-500 ring-2 ring-indigo-500/40 shadow-lg shadow-indigo-500/10'
                    : 'bg-slate-950/80 border-slate-800 hover:border-slate-700 hover:bg-slate-800/50'
                } ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}
              >
                <span
                  className={`h-7 w-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                    isSelected
                      ? 'bg-indigo-500 text-white'
                      : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {opt.id}
                </span>
                <span className="text-sm sm:text-base font-semibold text-slate-100">
                  {opt.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function IqTestRunner({ onExit, onFinishTest, onUnlockReport }) {
  const { user, loading: authLoading } = useAuth();

  const [phase, setPhase] = useState('checking_profile');
  const [birthYearInput, setBirthYearInput] = useState('');
  const [birthYearError, setBirthYearError] = useState('');
  const [savingBirthYear, setSavingBirthYear] = useState(false);

  const [sessionMeta, setSessionMeta] = useState(null);
  const [currentItem, setCurrentItem] = useState(null);
  const [selectedOption, setSelectedOption] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [secondsRemaining, setSecondsRemaining] = useState(
    Math.ceil(TEST_CONFIG.GLOBAL_CEILING_MS / 1000)
  );
  const [showSlowItemReminder, setShowSlowItemReminder] = useState(false);
  const [summary, setSummary] = useState(null);
  const [persistWarning, setPersistWarning] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const localSessionRef = useRef(null);
  const itemStartRef = useRef(0);
  const slowReminderTimerRef = useRef(null);
  const itemTelemetryRef = useRef({
    shownAtPerfMs: 0,
    shownAtEpochMs: 0,
    tabBlurCount: 0,
    hiddenDurationMs: 0,
    hiddenStartAt: null
  });
  const submittingRef = useRef(false);
  const expiryTriggeredRef = useRef(false);
  const pendingExpiryRef = useRef(false);

  const getCognitoBearerToken = useCallback(async () => {
    const authSession = await fetchAuthSession();
    const token =
      authSession.tokens?.idToken?.toString() ||
      authSession.tokens?.accessToken?.toString();
    if (!token) {
      throw new Error('Authentication session expired. Please sign in again.');
    }
    return token;
  }, []);

  const startTestSession = useCallback(
    async (birthYear) => {
      expiryTriggeredRef.current = false;
      pendingExpiryRef.current = false;
      submittingRef.current = false;
      setErrorMessage('');
      setPersistWarning('');
      setSelectedOption(null);
      setShowSlowItemReminder(false);

      if (IQ_API_URL) {
        const token = await getCognitoBearerToken();
        const res = await fetch(`${IQ_API_URL}/iq/start`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ birthYear })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.error || `Failed to start adaptive session (HTTP ${res.status}).`);
        }

        const clockOffsetMs = (data.serverNow ?? Date.now()) - Date.now();
        setSessionMeta({
          sessionId: data.sessionId,
          expiresAt: data.expiresAt,
          clockOffsetMs,
          questionNumber: data.questionNumber || 1,
          maxQuestions: data.maxQuestions || TEST_CONFIG.MAX_ITEMS,
          mode: 'api'
        });
        setCurrentItem(data.item);
        setSecondsRemaining(
          Math.max(0, Math.ceil((data.expiresAt - (Date.now() + clockOffsetMs)) / 1000))
        );
        setPhase('testing');
        return;
      }

      // Local client fallback using irtEngine.js + IQ_ITEM_BANK
      const now = Date.now();
      const sessionId =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `iq_${now}_${Math.random().toString(36).slice(2, 8)}`;
      const expiresAt = now + TEST_CONFIG.GLOBAL_CEILING_MS;
      const firstItem = shuffleItemOptions(selectNextItem(0.0, [], IQ_ITEM_BANK, {}, 4));

      localSessionRef.current = {
        sessionId,
        birthYear: birthYear || null,
        startedAt: now,
        expiresAt,
        lastItemServedAt: now,
        currentCorrectOption: firstItem?.correctOption || null,
        currentOptions: firstItem?.options || firstItem?.matrixSpec?.options || [],
        currentMatrixSpec: firstItem?.matrixSpec || null,
        answeredIds: [],
        domainCounts: {},
        itemHistory: [],
        theta: 0.0,
        sem: 1.0
      };

      setSessionMeta({
        sessionId,
        expiresAt,
        clockOffsetMs: 0,
        questionNumber: 1,
        maxQuestions: TEST_CONFIG.MAX_ITEMS,
        mode: 'local'
      });
      setCurrentItem(sanitizeItemForClient(firstItem));
      setSecondsRemaining(Math.ceil(TEST_CONFIG.GLOBAL_CEILING_MS / 1000));
      setPhase('testing');
    },
    [getCognitoBearerToken]
  );

  // Check authenticated user's DynamoDB PROFILE for birthYear on mount
  useEffect(() => {
    if (authLoading) return;
    let ignore = false;

    async function initGate() {
      if (!user) {
        if (!ignore) setPhase('unauthenticated');
        return;
      }

      try {
        const profile = await fetchUserProfile(user);
        if (ignore) return;

        const check = validateBirthYear(profile?.birthYear);
        if (check.valid) {
          await startTestSession(check.birthYear);
        } else {
          setPhase('birth_year_gate');
        }
      } catch (err) {
        if (!ignore) {
          setErrorMessage(err?.message || 'Unable to initialize adaptive assessment.');
          setPhase('error');
        }
      }
    }

    initGate();
    return () => {
      ignore = true;
    };
  }, [user, authLoading, startTestSession]);

  // Per-item focus telemetry (visibilitychange + window.blur) & 2.5-min reminder
  const activeItemId = phase === 'testing' ? currentItem?.id : null;
  useEffect(() => {
    if (!activeItemId) return;

    const nowMs = Date.now();
    const perfNow = typeof performance !== 'undefined' ? performance.now() : nowMs;
    itemStartRef.current = perfNow;
    itemTelemetryRef.current = {
      shownAtPerfMs: perfNow,
      shownAtEpochMs: nowMs,
      tabBlurCount: 0,
      hiddenDurationMs: 0,
      hiddenStartAt: null
    };

    const markHidden = () => {
      const tel = itemTelemetryRef.current;
      if (tel.hiddenStartAt === null) {
        tel.tabBlurCount += 1;
        tel.hiddenStartAt = Date.now();
      }
    };

    const markVisible = () => {
      const tel = itemTelemetryRef.current;
      if (tel.hiddenStartAt !== null) {
        tel.hiddenDurationMs += Math.max(0, Date.now() - tel.hiddenStartAt);
        tel.hiddenStartAt = null;
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        markHidden();
      } else {
        markVisible();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', markHidden);
    window.addEventListener('focus', markVisible);

    clearTimeout(slowReminderTimerRef.current);
    slowReminderTimerRef.current = setTimeout(() => {
      setShowSlowItemReminder(true);
    }, SLOW_ITEM_THRESHOLD_MS);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', markHidden);
      window.removeEventListener('focus', markVisible);
      clearTimeout(slowReminderTimerRef.current);
    };
  }, [activeItemId]);

  // Reset active item response timer when user starts a Working Memory sequence
  const handleStartWorkingMemorySequence = useCallback(() => {
    const nowMs = Date.now();
    const perfNow = typeof performance !== 'undefined' ? performance.now() : nowMs;
    itemStartRef.current = perfNow;
    itemTelemetryRef.current.shownAtPerfMs = perfNow;
    itemTelemetryRef.current.shownAtEpochMs = nowMs;
    if (localSessionRef.current) {
      localSessionRef.current.lastItemServedAt = nowMs;
    }
    setShowSlowItemReminder(false);
    clearTimeout(slowReminderTimerRef.current);
    slowReminderTimerRef.current = setTimeout(() => {
      setShowSlowItemReminder(true);
    }, SLOW_ITEM_THRESHOLD_MS);
  }, []);

  const submitAnswer = useCallback(
    async ({ isExpiryFinalization = false } = {}) => {
      if (submittingRef.current || !currentItem || !sessionMeta) return;
      if (!isExpiryFinalization && !selectedOption) return;

      submittingRef.current = true;
      setSubmitting(true);
      setErrorMessage('');

      // Flush any ongoing hidden/blur period
      const tel = itemTelemetryRef.current;
      if (tel.hiddenStartAt !== null) {
        tel.hiddenDurationMs += Math.max(0, Date.now() - tel.hiddenStartAt);
        tel.hiddenStartAt = null;
      }

      const clientRenderMs = Math.max(
        0,
        Math.round(
          (typeof performance !== 'undefined' ? performance.now() : Date.now()) -
            itemStartRef.current
        )
      );
      const tabBlurCount = tel.tabBlurCount;
      const hiddenDurationMs = tel.hiddenDurationMs;
      const chosenOption = selectedOption || null;
      let sessionFinalized = false;

      try {
        if (sessionMeta.mode === 'api' && IQ_API_URL) {
          const token = await getCognitoBearerToken();
          const res = await fetch(`${IQ_API_URL}/iq/answer`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({
              sessionId: sessionMeta.sessionId,
              questionId: currentItem.id,
              selectedOption: chosenOption,
              isExpiryFinalization,
              clientRenderMs,
              tabBlurCount,
              hiddenDurationMs
            })
          });

          const data = await res.json().catch(() => ({}));
          if (res.status === 409 && data.summary) {
            sessionFinalized = true;
            const normalized = normalizeSessionResult(data.summary);
            setSummary(normalized);
            setPhase('finished');
            onFinishTest?.(normalized);
            return;
          }
          if (!res.ok) {
            throw new Error(data.error || `Failed to submit answer (HTTP ${res.status}).`);
          }

          if (data.completed) {
            sessionFinalized = true;
            const normalized = normalizeSessionResult(data.summary);
            setSummary(normalized);
            setPhase('finished');
            onFinishTest?.(normalized);
            return;
          }

          setSelectedOption(null);
          setShowSlowItemReminder(false);
          setSessionMeta((prev) => ({
            ...prev,
            questionNumber: data.questionNumber,
            maxQuestions: data.maxQuestions || prev.maxQuestions,
            expiresAt: data.expiresAt || prev.expiresAt
          }));
          setCurrentItem(data.item);
          return;
        }

        // Local client fallback execution
        const local = localSessionRef.current;
        const item = IQ_ITEM_BANK_BY_ID[currentItem.id];
        if (!local || !item) {
          throw new Error('Local adaptive session state is unavailable.');
        }

        const now = Date.now();
        const isExpired = isExpiryFinalization || now > local.expiresAt;
        const skipUnansweredFinalItem = isExpired && !chosenOption;

        let updatedHistory = local.itemHistory;
        let updatedAnsweredIds = local.answeredIds;
        let updatedDomainCounts = local.domainCounts;

        if (!skipUnansweredFinalItem) {
          const serverResponseMs = Math.max(0, now - (local.lastItemServedAt || local.startedAt));
          const expectedCorrectOption = local.currentCorrectOption || item.correctOption;
          const isCorrect =
            Boolean(chosenOption) &&
            String(chosenOption).toUpperCase() === expectedCorrectOption;

          const servedOptions =
            Array.isArray(local.currentOptions) && local.currentOptions.length > 0
              ? local.currentOptions
              : item.options || item.matrixSpec?.options || [];
          const servedMatrixSpec =
            item.domain === 'matrix'
              ? local.currentMatrixSpec || item.matrixSpec || null
              : null;

          const { isRapidGuess, excludeFromCalibration } = evaluateResponseTelemetry(
            item,
            serverResponseMs,
            hiddenDurationMs
          );

          const historyEntry = {
            questionId: item.id,
            domain: item.domain,
            selectedOption: chosenOption,
            userAnswerLabel: resolveOptionLabel(chosenOption, servedOptions),
            correctOption: expectedCorrectOption,
            correctAnswerLabel: resolveOptionLabel(expectedCorrectOption, servedOptions),
            ...(servedMatrixSpec ? { matrixSpec: servedMatrixSpec } : {}),
            isCorrect,
            responseTimeMs: serverResponseMs,
            serverResponseMs,
            clientRenderMs,
            tabBlurCount,
            hiddenDurationMs,
            isRapidGuess,
            excludeFromCalibration,
            answeredAt: now
          };

          updatedHistory = [...local.itemHistory, historyEntry];
          updatedAnsweredIds = [...local.answeredIds, item.id];
          updatedDomainCounts = {
            ...local.domainCounts,
            [item.domain]: (local.domainCounts[item.domain] || 0) + 1
          };
        }

        const { theta, sem, rapidGuessCount } = estimateAbilityEAP(
          updatedHistory,
          IQ_ITEM_BANK_BY_ID
        );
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
            local.birthYear,
            new Date().getFullYear(),
            speedStats.deltaTheta
          );
          const domainBreakdown = computeDomainSubscores(
            updatedHistory,
            IQ_ITEM_BANK_BY_ID,
            theta,
            local.birthYear
          );
          const correctCount = updatedHistory.filter((h) => h.isCorrect).length;
          const missedCount = updatedHistory.filter((h) => !h.isCorrect).length;
          const lowEffortFlag = rapidGuessCount >= 4;
          const itemReview = updatedHistory.map((h) => {
            const bankItem = IQ_ITEM_BANK_BY_ID[h.questionId];
            const fallbackOptions = bankItem?.options || bankItem?.matrixSpec?.options || [];
            return {
              questionId: h.questionId,
              domain: h.domain,
              prompt: bankItem?.prompt || '',
              userAnswer: h.selectedOption,
              userAnswerLabel:
                h.userAnswerLabel ?? resolveOptionLabel(h.selectedOption, fallbackOptions),
              correctAnswer: h.correctOption ?? bankItem?.correctOption ?? null,
              correctAnswerLabel:
                h.correctAnswerLabel ??
                resolveOptionLabel(h.correctOption ?? bankItem?.correctOption ?? null, fallbackOptions),
              ...(h.matrixSpec || bankItem?.matrixSpec
                ? { matrixSpec: h.matrixSpec ?? bankItem?.matrixSpec }
                : {}),
              isCorrect: h.isCorrect,
              rationale: bankItem?.rationale || '',
              responseTimeMs: h.responseTimeMs ?? h.serverResponseMs ?? null
            };
          });

          const finalSummary = {
            sessionId: local.sessionId,
            status: finalStatus,
            iq: normResult.iq,
            classificationLabel: normResult.classificationLabel,
            percentile: normResult.percentile,
            confidenceBand: normResult.confidenceBand,
            theta,
            adjustedTheta: normResult.adjustedTheta,
            sem,
            itemsAnswered: updatedAnsweredIds.length,
            correctCount,
            missedCount,
            totalDurationMs: now - local.startedAt,
            rapidGuessCount,
            lowEffortFlag,
            speedStats,
            domainBreakdown,
            reportUnlocked: false,
            detailedReport: {
              domainBreakdown,
              theta,
              sem,
              rapidGuessCount,
              lowEffortFlag,
              itemReview
            }
          };

          const sessionRecord = {
            sessionId: local.sessionId,
            userId: resolveUserId(user),
            birthYear: local.birthYear || null,
            status: finalStatus,
            theta,
            sem,
            startedAt: local.startedAt,
            expiresAt: local.expiresAt,
            completedAt: now,
            answeredIds: updatedAnsweredIds,
            domainCounts: updatedDomainCounts,
            itemHistory: updatedHistory,
            summary: finalSummary
          };

          try {
            await saveIqSession(user, sessionRecord);
          } catch (saveErr) {
            console.warn('Could not persist local IQ session to DynamoDB:', saveErr);
            setPersistWarning(
              'Score calculated, but cloud persistence failed. Please check your connection.'
            );
          }

          sessionFinalized = true;
          setSummary(normalizeSessionResult(finalSummary));
          setPhase('finished');
          onFinishTest?.(normalizeSessionResult(finalSummary));
          return;
        }

        localSessionRef.current = {
          ...local,
          theta,
          sem,
          lastItemServedAt: now,
          currentCorrectOption: nextItem.correctOption,
          currentOptions: nextItem.options || nextItem.matrixSpec?.options || [],
          currentMatrixSpec: nextItem.matrixSpec || null,
          answeredIds: updatedAnsweredIds,
          domainCounts: updatedDomainCounts,
          itemHistory: updatedHistory
        };

        setSelectedOption(null);
        setShowSlowItemReminder(false);
        setSessionMeta((prev) => ({
          ...prev,
          questionNumber: updatedAnsweredIds.length + 1
        }));
        setCurrentItem(sanitizeItemForClient(nextItem));
      } catch (err) {
        setErrorMessage(err?.message || 'Error submitting response. Please try again.');
      } finally {
        if (sessionFinalized) {
          pendingExpiryRef.current = false;
        }
        submittingRef.current = false;
        setSubmitting(false);
      }
    },
    [currentItem, sessionMeta, selectedOption, getCognitoBearerToken, onFinishTest, user]
  );

  // Flush any timer expiry that fired while an answer submission was in flight
  useEffect(() => {
    if (
      !submitting &&
      phase === 'testing' &&
      pendingExpiryRef.current &&
      !expiryTriggeredRef.current
    ) {
      pendingExpiryRef.current = false;
      expiryTriggeredRef.current = true;
      submitAnswer({ isExpiryFinalization: true });
    }
  }, [submitting, phase, submitAnswer]);

  // Global 15:00 countdown timer from expiresAt
  const expiresAt = phase === 'testing' ? sessionMeta?.expiresAt : null;
  const clockOffsetMs = sessionMeta?.clockOffsetMs ?? 0;
  useEffect(() => {
    if (!expiresAt) return;

    const tick = () => {
      const remainingMs = expiresAt - (Date.now() + clockOffsetMs);
      const nextSecs = Math.max(0, Math.ceil(remainingMs / 1000));
      setSecondsRemaining(nextSecs);

      if (remainingMs <= 0 && !expiryTriggeredRef.current) {
        if (submittingRef.current) {
          pendingExpiryRef.current = true;
        } else {
          expiryTriggeredRef.current = true;
          submitAnswer({ isExpiryFinalization: true });
        }
      }
    };

    tick();
    const interval = setInterval(tick, 500);
    return () => clearInterval(interval);
  }, [expiresAt, clockOffsetMs, submitAnswer]);

  const handleBirthYearSubmit = async (e) => {
    e.preventDefault();
    const check = validateBirthYear(birthYearInput.trim());
    if (!check.valid) {
      setBirthYearError(check.error);
      return;
    }

    setBirthYearError('');
    setSavingBirthYear(true);
    try {
      await saveUserBirthYear(user, check.birthYear);
      setPhase('starting');
      await startTestSession(check.birthYear);
    } catch (err) {
      setBirthYearError(err?.message || 'Failed to save birth year. Please try again.');
      setPhase('birth_year_gate');
    } finally {
      setSavingBirthYear(false);
    }
  };

  if (phase === 'checking_profile' || phase === 'starting') {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-4">
        <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-8 text-center space-y-4 shadow-2xl">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-2xl animate-pulse">
            ⚡
          </div>
          <h2 className="text-lg font-bold text-white">
            {phase === 'checking_profile'
              ? 'Loading Cognitive Profile...'
              : 'Calibrating Adaptive Session...'}
          </h2>
          <p className="text-xs text-slate-400">
            Initializing 3PL Item Response Theory engine and test session telemetry.
          </p>
        </div>
      </div>
    );
  }

  if (phase === 'unauthenticated') {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-4">
        <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-8 text-center space-y-5 shadow-2xl">
          <div className="text-3xl">🔒</div>
          <h2 className="text-xl font-bold text-white">Sign In Required</h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Please sign in from the Adaptive IQ overview page so your age-normalized score can be saved to your profile.
          </p>
          <button
            type="button"
            onClick={onExit}
            className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition-all cursor-pointer"
          >
            Back to Overview
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'error') {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-4">
        <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-8 text-center space-y-5 shadow-2xl">
          <div className="text-3xl">⚠️</div>
          <h2 className="text-xl font-bold text-white">Unable to Start Assessment</h2>
          <p className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/20 rounded-xl p-3">
            {errorMessage || 'An unexpected error occurred.'}
          </p>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onExit}
              className="flex-1 py-3 px-4 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl transition-all cursor-pointer"
            >
              Exit
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'birth_year_gate') {
    const currentYear = new Date().getFullYear();
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-4">
        <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-8 space-y-6 shadow-2xl">
          <div className="space-y-2 text-center">
            <div className="inline-flex p-3 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-2xl">
              🎯
            </div>
            <h1 className="text-xl font-extrabold text-white">
              Confirm Your Birth Year (for Age-Normalized Scoring)
            </h1>
            <p className="text-xs text-slate-400 leading-relaxed">
              Fluid reasoning and working memory scores are normed against your age cohort. You only need to confirm this once.
            </p>
          </div>

          <form onSubmit={handleBirthYearSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="iq-birth-year"
                className="block text-xs font-semibold text-slate-300"
              >
                Birth Year
              </label>
              <input
                id="iq-birth-year"
                type="number"
                inputMode="numeric"
                min={1920}
                max={currentYear - 13}
                placeholder={`e.g. ${currentYear - 17}`}
                value={birthYearInput}
                onChange={(e) => {
                  setBirthYearInput(e.target.value);
                  if (birthYearError) setBirthYearError('');
                }}
                disabled={savingBirthYear}
                className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 focus:border-indigo-500 focus:outline-none text-sm font-mono text-white placeholder:text-slate-600"
                required
              />
              {birthYearError && (
                <p className="text-xs text-rose-400 pt-1">{birthYearError}</p>
              )}
            </div>

            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={onExit}
                disabled={savingBirthYear}
                className="px-4 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingBirthYear}
                className="flex-1 py-3 px-4 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-lg shadow-indigo-600/20 transition-all cursor-pointer"
              >
                {savingBirthYear ? 'Saving...' : 'Save & Start Test →'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  if (phase === 'finished' && summary) {
    const sessionResult = summary;
    const classification =
      sessionResult.classificationLabel || getIqClassification(sessionResult.iq);
    const missedCount =
      typeof sessionResult.missedCount === 'number'
        ? sessionResult.missedCount
        : Math.max(0, (sessionResult.itemsAnswered || 0) - (sessionResult.correctCount || 0));
    const domainBreakdown =
      sessionResult.detailedReport?.domainBreakdown || sessionResult.domainBreakdown || {};
    const breakdownEntries = Object.entries(domainBreakdown);
    const speedStats =
      sessionResult.detailedReport?.speedStats ||
      sessionResult.speedStats || {
        deltaTheta: 0,
        deltaIq: 0,
        avgTimeSec: null,
        speedTier: 'Standard'
      };
    const itemReview = sessionResult.detailedReport?.itemReview || [];
    const isUnlocked = sessionResult.reportUnlocked === true;

    const handleUnlockClick = () => {
      if (onUnlockReport) {
        onUnlockReport(sessionResult);
      } else {
        setSummary((prev) => (prev ? { ...prev, reportUnlocked: true } : prev));
      }
    };

    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-4 py-10">
        <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-6 shadow-2xl">
          <div className="text-center space-y-2">
            <div className="inline-flex p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-3xl">
              🧠
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-400">
                {sessionResult.status === 'expired' ? 'Time Limit Reached' : 'Session Complete'} ·{' '}
                {sessionMeta?.mode === 'api' ? 'Cloud CAT-IRT Engine' : 'Local CAT-IRT Engine'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
              Assessment Complete
            </h1>
            <p className="text-xs text-slate-400">
              {user?.attributes?.email || 'Student'} · {sessionResult.itemsAnswered} items ·{' '}
              {formatDurationMs(sessionResult.totalDurationMs)}
            </p>
          </div>

          {persistWarning && (
            <div className="text-xs text-amber-300 bg-amber-500/10 border border-amber-500/20 rounded-xl px-4 py-2.5 text-center">
              {persistWarning}
            </div>
          )}

          {/* Free Human-Readable Summary Card */}
          <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
              <div className="space-y-1">
                <span className="text-xs font-medium text-slate-400">Estimated IQ Score</span>
                <div>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                    {classification}
                  </span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white">
                  {sessionResult.iq}
                </span>
              </div>
            </div>

            {Array.isArray(sessionResult.confidenceBand) && (
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-3.5">
                <span className="text-xs text-slate-400">Typical Score Range</span>
                <span className="text-sm font-bold text-slate-200">
                  {sessionResult.confidenceBand[0]} – {sessionResult.confidenceBand[1]}
                </span>
              </div>
            )}

            <div className="flex items-start justify-between gap-4 border-b border-slate-800/80 pb-3.5">
              <div>
                <span className="text-xs text-slate-400 block">Percentile Rank</span>
                <span className="text-[11px] text-slate-500">
                  Outperformed {sessionResult.percentile}% of peers in your age group
                </span>
              </div>
              <span className="text-sm font-bold text-emerald-400 shrink-0">
                {sessionResult.percentile}th percentile
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">Questions Answered Correctly</span>
              <span className="text-sm font-semibold text-slate-200">
                {sessionResult.correctCount} / {sessionResult.itemsAnswered} correct
              </span>
            </div>
          </div>

          {/* Locked vs. Unlocked Detailed Diagnostic Report */}
          {!isUnlocked ? (
            <div className="relative bg-slate-950/80 border border-indigo-500/30 rounded-2xl p-5 sm:p-6 space-y-5 overflow-hidden">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-base" aria-hidden="true">🔒</span>
                  <h2 className="text-sm font-extrabold text-white tracking-tight">
                    Detailed Diagnostic Report
                  </h2>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                  Locked Preview
                </span>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                You missed{' '}
                <span className="font-bold text-white">
                  {missedCount} {missedCount === 1 ? 'question' : 'questions'}
                </span>{' '}
                — unlock your domain scores, processing speed rating, and step-by-step solutions.
              </p>

              {/* Blurred / Locked Preview Cards */}
              <div className="space-y-3 select-none pointer-events-none" aria-hidden="true">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 blur-[3px] opacity-60">
                  {(['matrix', 'quantitative', 'working_memory']).map((domainKey) => {
                    const stats = domainBreakdown[domainKey] || {
                      score: 108,
                      correct: 4,
                      answered: 5
                    };
                    return (
                      <div
                        key={domainKey}
                        className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 space-y-1"
                      >
                        <p className="text-[11px] font-semibold text-slate-300">
                          {COMPACT_DOMAIN_LABELS[domainKey]}
                        </p>
                        <p className="text-lg font-extrabold text-white">{stats.score}</p>
                        <p className="text-[11px] text-slate-500">
                          {stats.correct}/{stats.answered} correct
                        </p>
                      </div>
                    );
                  })}
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 flex items-center justify-between blur-[3px] opacity-60">
                  <div>
                    <p className="text-[11px] font-semibold text-slate-300">
                      Processing Speed Profile
                    </p>
                    <p className="text-xs text-slate-500">
                      Avg response pace &amp; speed adjustment
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-indigo-300">
                      {speedStats.speedTier || 'Standard'}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {speedStats.deltaIq >= 0 ? `+${speedStats.deltaIq}` : speedStats.deltaIq} IQ pts
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleUnlockClick}
                className="w-full py-3.5 px-4 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-extrabold text-xs sm:text-sm rounded-xl shadow-lg shadow-indigo-600/25 transition-all cursor-pointer"
              >
                Unlock Full Diagnostic Report →
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Unlocked Domain Breakdown */}
              {breakdownEntries.length > 0 && (
                <div className="space-y-2.5">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 px-1">
                    Domain Breakdown
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {breakdownEntries.map(([domainKey, stats]) => (
                      <div
                        key={domainKey}
                        className="bg-slate-950/70 border border-slate-800 rounded-xl p-3.5 space-y-1"
                      >
                        <p className="text-[11px] font-semibold text-slate-300">
                          {COMPACT_DOMAIN_LABELS[domainKey] || DOMAIN_LABELS[domainKey] || domainKey}
                        </p>
                        <p className="text-xl font-extrabold text-white">
                          {stats.iq ?? stats.score}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {stats.correct}/{stats.total ?? stats.answered} correct
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Unlocked Processing Speed Card */}
              <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Processing Speed Profile
                  </h3>
                  <p className="text-xs text-slate-400">
                    {speedStats.avgTimeSec !== null
                      ? `Average ${speedStats.avgTimeSec}s per timed correct reasoning item`
                      : 'Fewer than 3 timed correct Matrix/Quantitative items'}
                  </p>
                </div>
                <div className="text-right">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                    {speedStats.speedTier || 'Standard'}
                  </span>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Speed adjustment:{' '}
                    <span className="font-semibold text-slate-200">
                      {speedStats.deltaIq > 0 ? `+${speedStats.deltaIq}` : speedStats.deltaIq} IQ pts
                    </span>
                  </p>
                </div>
              </div>

              {/* Unlocked Question-by-Question Review */}
              {itemReview.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between px-1">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Question-by-Question Review
                    </h2>
                    <span className="text-[11px] text-slate-500">
                      {missedCount} missed · {sessionResult.correctCount} correct
                    </span>
                  </div>
                  <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                    {itemReview.map((entry, idx) => (
                      <div
                        key={`${entry.questionId}-${idx}`}
                        className={`rounded-xl p-4 border space-y-2 ${
                          entry.isCorrect
                            ? 'bg-slate-950/60 border-slate-800'
                            : 'bg-rose-950/20 border-rose-500/40'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span
                              className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${
                                entry.isCorrect
                                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                                  : 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                              }`}
                            >
                              {entry.isCorrect ? 'Correct' : 'Missed'}
                            </span>
                            <span className="text-xs font-semibold text-slate-300">
                              Q{idx + 1} ·{' '}
                              {COMPACT_DOMAIN_LABELS[entry.domain] ||
                                DOMAIN_LABELS[entry.domain] ||
                                entry.domain}
                            </span>
                          </div>
                          {typeof entry.responseTimeMs === 'number' && (
                            <span className="text-[11px] font-mono text-slate-500">
                              {formatDurationMs(entry.responseTimeMs)}
                            </span>
                          )}
                        </div>

                        {entry.prompt && (
                          <p className="text-xs text-slate-200 leading-relaxed">{entry.prompt}</p>
                        )}

                        {entry.matrixSpec && (
                          <div className="py-1">
                            <MatrixGridDiagram
                              spec={entry.matrixSpec}
                              selectedOption={entry.userAnswer}
                              interactive={false}
                              className="max-w-sm"
                            />
                          </div>
                        )}

                        <div className="flex flex-wrap items-center gap-4 text-xs">
                          <span className="text-slate-400">
                            Your answer:{' '}
                            <span
                              className={`font-bold ${
                                entry.isCorrect ? 'text-emerald-300' : 'text-rose-300'
                              }`}
                            >
                              {entry.userAnswerLabel || entry.userAnswer || '—'}
                            </span>
                          </span>
                          {!entry.isCorrect && (
                            <span className="text-slate-400">
                              Correct answer:{' '}
                              <span className="font-bold text-emerald-300">
                                {entry.correctAnswerLabel || entry.correctAnswer || '—'}
                              </span>
                            </span>
                          )}
                        </div>

                        {entry.rationale && (
                          <p className="text-xs text-slate-300 bg-slate-900/80 border border-slate-800/80 rounded-lg p-2.5 leading-relaxed">
                            <span className="font-semibold text-indigo-300">Explanation: </span>
                            {entry.rationale}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="pt-1">
            <button
              type="button"
              onClick={onExit}
              className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg transition-all cursor-pointer"
            >
              Return to Overview →
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!currentItem || !sessionMeta) {
    return null;
  }

  const domainLabel = DOMAIN_LABELS[currentItem.domain] || currentItem.domain;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Test Runner Top Navigation */}
      <header className="border-b border-slate-800 bg-slate-900/60 backdrop-blur-md px-4 py-3 sticky top-0 z-30">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-xl">⚡</span>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-extrabold tracking-tight text-white">
                  Adaptive IQ Assessment
                </span>
                <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  {sessionMeta.mode === 'api' ? 'CAT-IRT Cloud' : 'CAT-IRT Local'}
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Item {sessionMeta.questionNumber} of {sessionMeta.maxQuestions} · {domainLabel}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Global Timer */}
            <div
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950 border text-xs font-mono font-semibold ${
                secondsRemaining <= 120
                  ? 'border-amber-500/40 text-amber-300'
                  : 'border-slate-800 text-slate-200'
              }`}
            >
              <span className="text-amber-400">⏱</span>
              <span>{formatClock(secondsRemaining)}</span>
            </div>

            <button
              type="button"
              onClick={onExit}
              className="text-xs text-slate-400 hover:text-white px-2 py-1 rounded transition-colors cursor-pointer"
            >
              Exit
            </button>
          </div>
        </div>
      </header>

      {/* Main Test Content */}
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-6 flex flex-col items-center justify-between gap-5">
        {/* Adaptive Calibration Status Bar + Non-blocking Slow Item Hint */}
        <div className="w-full space-y-2.5">
          <div className="w-full flex items-center justify-between bg-slate-900/80 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>IRT Engine: Adaptive Item Information Selection</span>
            </div>
            <div className="font-mono text-indigo-300 font-semibold">
              {sessionMeta.questionNumber}/{sessionMeta.maxQuestions}
            </div>
          </div>

          {showSlowItemReminder && (
            <div
              role="status"
              className="w-full bg-amber-500/10 border border-amber-500/25 rounded-xl px-4 py-2 text-xs text-amber-200 flex items-center justify-between gap-2"
            >
              <span>
                ⏱ You have spent over 2.5 minutes on this item — feel free to select your best answer and keep moving within the 15-minute limit.
              </span>
            </div>
          )}

          {errorMessage && (
            <div className="w-full bg-rose-500/10 border border-rose-500/30 rounded-xl px-4 py-2.5 text-xs text-rose-300">
              {errorMessage}
            </div>
          )}
        </div>

        {/* Multi-Domain Question Renderer */}
        <div className="w-full flex-1 flex flex-col items-center justify-center">
          {currentItem.domain === 'matrix' && (
            <div className="w-full max-w-xl mx-auto space-y-4">
              {currentItem.prompt && (
                <div className="bg-slate-900/70 border border-slate-800 rounded-xl px-4 py-3">
                  <p className="text-xs sm:text-sm text-slate-200 font-medium leading-relaxed">
                    {currentItem.prompt}
                  </p>
                </div>
              )}
              <MatrixGridDiagram
                spec={currentItem.matrixSpec}
                selectedOption={selectedOption}
                onSelectOption={(optId) => !submitting && setSelectedOption(optId)}
                interactive={!submitting}
              />
            </div>
          )}

          {currentItem.domain === 'quantitative' && (
            <QuantitativeQuestion
              item={currentItem}
              selectedOption={selectedOption}
              onSelectOption={(optId) => !submitting && setSelectedOption(optId)}
              disabled={submitting}
            />
          )}

          {currentItem.domain === 'working_memory' && (
            <WorkingMemoryQuestion
              key={currentItem.id}
              item={currentItem}
              selectedOption={selectedOption}
              onSelectOption={(optId) => !submitting && setSelectedOption(optId)}
              onStartSequence={handleStartWorkingMemorySequence}
              disabled={submitting}
            />
          )}
        </div>

        {/* Action Bottom Bar */}
        <div className="w-full max-w-xl pt-4 border-t border-slate-800 flex items-center justify-between">
          <span className="text-xs text-slate-500">
            {selectedOption
              ? `Option ${selectedOption} chosen. Click confirm to proceed.`
              : 'Select an option above to continue.'}
          </span>
          <button
            type="button"
            disabled={!selectedOption || submitting}
            onClick={() => submitAnswer()}
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-xs rounded-xl shadow-lg shadow-indigo-600/20 transition-all flex items-center gap-2 cursor-pointer"
          >
            <span>{submitting ? 'Submitting...' : 'Confirm & Next Item →'}</span>
          </button>
        </div>
      </main>
    </div>
  );
}
