/**
 * src/utils/irtEngine.js
 *
 * Pure ESM Computerized Adaptive Testing (CAT) engine powered by 3PL Item Response Theory (IRT).
 * Runs identically in Node.js 20 (AWS Lambda) and browser environments.
 */

export const TEST_CONFIG = {
  GLOBAL_CEILING_MS: 25 * 60 * 1000, // 25 minutes
  MIN_ITEMS: 10,
  MAX_ITEMS: 12,                     // Expandable to 20 once bank grows to 24+ items
  TARGET_SEM: 0.30,
  RAPID_GUESS_MS: 2500,
  MAX_VALID_ITEM_MS: 240000,         // 4 minutes
  MAX_HIDDEN_TAB_MS: 30000,          // 30 seconds
};

// 61-point quadrature grid over theta in [-3.5, +3.5]
const THETA_GRID = Array.from({ length: 61 }, (_, i) => -3.5 + (i * 7.0) / 60);

// Standard normal prior N(0, 1) weights
const PRIOR_WEIGHTS = THETA_GRID.map((t) => Math.exp(-0.5 * t * t));

/**
 * 3-Parameter Logistic (3PL) probability of a correct response.
 */
export function probability3PL(theta, { a = 1.2, b = 0.0, c = 0.167 }) {
  const exponent = -a * (theta - b);
  // Clamp exponent to prevent overflow
  const clamped = Math.max(-30, Math.min(30, exponent));
  return c + (1 - c) / (1 + Math.exp(clamped));
}

/**
 * Fisher Information I(theta) for a 3PL item at ability level theta.
 */
export function fisherInformation(theta, item) {
  const { a = 1.2, c = 0.167 } = item;
  const p = probability3PL(theta, item);
  if (p <= c || p >= 0.9999) return 0;
  const num = a * a * Math.pow(p - c, 2) * (1 - p);
  const den = Math.pow(1 - c, 2) * p;
  return den > 0 ? num / den : 0;
}

/**
 * Evaluates telemetry flags for a single response.
 */
export function evaluateResponseTelemetry(item, responseTimeMs, hiddenDurationMs = 0) {
  const isRapidGuess =
    typeof responseTimeMs === 'number' &&
    responseTimeMs < TEST_CONFIG.RAPID_GUESS_MS &&
    (item.b ?? 0) > -0.5;

  const excludeFromCalibration =
    isRapidGuess ||
    (typeof responseTimeMs === 'number' && responseTimeMs > TEST_CONFIG.MAX_VALID_ITEM_MS) ||
    hiddenDurationMs > TEST_CONFIG.MAX_HIDDEN_TAB_MS;

  return { isRapidGuess, excludeFromCalibration };
}

/**
 * Expected A Posteriori (EAP) estimation of latent ability (theta) and Standard Error (SEM)
 * across the user's full response history.
 */
export function estimateAbilityEAP(responses, itemBankById) {
  if (!responses || responses.length === 0) {
    return { theta: 0.0, sem: 1.0 };
  }

  const posterior = new Float64Array(THETA_GRID.length);
  let normConstant = 0;

  for (let i = 0; i < THETA_GRID.length; i++) {
    const theta = THETA_GRID[i];
    let logLikelihood = 0;

    for (const resp of responses) {
      const item = itemBankById[resp.questionId];
      if (!item) continue;

      let p = probability3PL(theta, item);

      // Effort-moderated adjustment: if the user rapid-guessed (<2.5s) on a non-trivial item,
      // shrink the likelihood impact toward chance so one impatient click doesn't crash theta.
      if (resp.isRapidGuess) {
        const c = item.c ?? 0.167;
        p = resp.isCorrect ? 0.5 * p + 0.5 * c : 0.25 * p + 0.75 * c;
      }

      const safeP = Math.max(1e-6, Math.min(1 - 1e-6, p));
      logLikelihood += resp.isCorrect ? Math.log(safeP) : Math.log(1 - safeP);
    }

    const weight = PRIOR_WEIGHTS[i] * Math.exp(logLikelihood);
    posterior[i] = weight;
    normConstant += weight;
  }

  if (normConstant <= 0) {
    return { theta: 0.0, sem: 1.0 };
  }

  let meanTheta = 0;
  for (let i = 0; i < THETA_GRID.length; i++) {
    posterior[i] /= normConstant;
    meanTheta += THETA_GRID[i] * posterior[i];
  }

  let variance = 0;
  for (let i = 0; i < THETA_GRID.length; i++) {
    const diff = THETA_GRID[i] - meanTheta;
    variance += diff * diff * posterior[i];
  }

  return {
    theta: Number(meanTheta.toFixed(4)),
    sem: Number(Math.sqrt(variance).toFixed(4)),
  };
}

/**
 * Selects the next unanswered item maximizing Fisher Information at current theta,
 * with light domain balancing across matrix, quantitative, and working_memory.
 */
export function selectNextItem(theta, answeredIds, allItems, domainCounts = {}) {
  const answeredSet = new Set(answeredIds);
  const candidates = allItems.filter((item) => !answeredSet.has(item.id));
  if (candidates.length === 0) return null;

  // Target proportions across domains
  const targetWeights = {
    matrix: 0.42,
    quantitative: 0.33,
    working_memory: 0.25,
  };

  const totalAnswered = Math.max(1, answeredIds.length);
  let bestItem = null;
  let bestScore = -Infinity;

  for (const item of candidates) {
    const info = fisherInformation(theta, item);
    const currentShare = (domainCounts[item.domain] || 0) / totalAnswered;
    const targetShare = targetWeights[item.domain] ?? 0.33;
    // Slight boost for underrepresented domains without overriding psychometric fit
    const balanceMultiplier = 1 + Math.max(-0.2, Math.min(0.35, targetShare - currentShare));
    const score = info * balanceMultiplier;

    if (score > bestScore) {
      bestScore = score;
      bestItem = item;
    }
  }

  return bestItem;
}

/**
 * Checks whether the adaptive session should terminate.
 */
export function shouldStopTest(itemsAnswered, sem, maxItems = TEST_CONFIG.MAX_ITEMS) {
  if (itemsAnswered >= maxItems) return true;
  if (itemsAnswered >= TEST_CONFIG.MIN_ITEMS && sem <= TEST_CONFIG.TARGET_SEM) return true;
  return false;
}

/**
 * Continuous lifespan age-normed IQ conversion (mu = 100, sigma = 15).
 * Adjusts raw fluid/working-memory theta slightly for adolescents and older adults
 * so 15-18 IB students and adults are normed fairly on the same scale.
 */
export function computeAgeNormedIq(theta, sem, birthYear, currentYear = new Date().getFullYear()) {
  let ageOffset = 0;

  if (birthYear && Number.isFinite(Number(birthYear))) {
    const age = currentYear - Number(birthYear);
    if (age >= 13 && age < 18) {
      // Adolescents are still developing peak fluid processing speed (~0.06 SD/year below age 18)
      ageOffset = -(18 - age) * 0.06;
    } else if (age > 35 && age <= 90) {
      // Gradual fluid decline across later adulthood (~0.015 SD/year past 35)
      ageOffset = -(age - 35) * 0.015;
    }
  }

  const adjustedTheta = theta - ageOffset;
  const rawIq = 100 + 15 * adjustedTheta;
  const iq = Math.round(Math.max(55, Math.min(145, rawIq)));

  // Standard normal CDF approximation for percentile
  const z = Math.max(-3.5, Math.min(3.5, adjustedTheta));
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989423 * Math.exp((-z * z) / 2);
  const prob =
    d *
    t *
    (0.3193815 +
      t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  const cdf = z >= 0 ? 1 - prob : prob;
  const percentile = Math.max(1, Math.min(99, Math.round(cdf * 100)));

  const iqMargin = Math.max(3, Math.round(sem * 15));
  const confidenceBand = [Math.max(55, iq - iqMargin), Math.min(145, iq + iqMargin)];

  return {
    iq,
    percentile,
    confidenceBand,
    adjustedTheta: Number(adjustedTheta.toFixed(4)),
    iqMargin,
  };
}

/**
 * Strips sensitive answer keys before sending an item to the client.
 */
export function sanitizeItemForClient(item) {
  if (!item) return null;
  const publicItem = { ...item };
  delete publicItem.correctOption;
  delete publicItem.rationale;
  return publicItem;
}