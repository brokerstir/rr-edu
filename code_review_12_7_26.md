# IQ Assessment Code, State-Flow & Psychometric Audit

**Scope (Read-Only):** `src/components/IqTestRunner.jsx`, `src/components/MatrixGridDiagram.jsx`, `src/utils/irtEngine.js`, `src/data/iqItemBank.js`, `lambda/iqEngine.mjs`

---

## 1. Bug & Edge-Case Audit (Code & State Flow)

### A. Critical & High-Severity Lifecycle Bugs

1. **15-Minute Global Timer Expiry Race Conditions & Cloud/Local Grading Desync**
   * **Client–Server Clock Skew Desync (`src/components/IqTestRunner.jsx:889-907` vs. `lambda/iqEngine.mjs:280`):** The client countdown checks `expiresAt - Date.now()` against the browser clock and triggers `submitAnswer({ isExpiryFinalization: true })` with `selectedOption: null` once (`expiryTriggeredRef.current = true`). Lambda checks `const isExpired = now > session.expiresAt` against AWS NTP time. If the user's device clock is even 1 second ahead of Lambda, Lambda sees `isExpired === false`, grades `selectedOption: null` as a normal wrong answer (`String('').toUpperCase() === expectedCorrectOption`), and returns `completed: false` with the next question ($Q_{k+1}$). Because `expiryTriggeredRef.current` is now permanently `true`, the client timer freezes at `00:00` and never auto-finalizes again.
   * **Concurrent Submit + Expiry Collision (`src/components/IqTestRunner.jsx:669-670`):** If `remainingMs <= 0` fires while an earlier `POST /iq/answer` fetch is in flight (`submittingRef.current === true`), `expiryTriggeredRef.current` is latched to `true`, `submitAnswer` exits immediately at `if (submittingRef.current ...) return;`, and if the in-flight answer arrived at Lambda just before `expiresAt`, the session advances to the next item and never re-triggers expiration.
   * **Unanswered Final Item Penalized in Cloud Mode Only (`src/components/IqTestRunner.jsx:778-792` vs. `lambda/iqEngine.mjs:294-314`):** In Local fallback mode, if time expires with no option chosen (`isExpiryFinalization && !chosenOption`), the active item is excluded from `updatedHistory` and `updatedAnsweredIds` (e.g., expiring on Q15 finalizes a 14-item test). In Cloud Lambda mode, `handleAnswer` unconditionally appends `{ selectedOption: null, isCorrect: false }` to `updatedHistory`, docking $\theta$ and incrementing `missedCount` for an item the user did not submit.

2. **Cloud Mode Unlocked Report Renders Empty / Degraded When `onUnlockReport` Is Not Provided (`src/components/IqTestRunner.jsx:1072-1090`, `lambda/iqEngine.mjs:148-150`)**
   * In Cloud mode, `formatSessionForClient` strips `detailedReport` when `reportUnlocked === false`.
   * Currently, `App.jsx` mounts `<IqTestRunner />` without an `onUnlockReport` prop, and `unlockSessionReport(userId, sessionId)` in `lambda/iqEngine.mjs:494-517` is not wired to any API Gateway route.
   * Clicking **"Unlock Full Diagnostic Report →"** falls back to `setSummary((prev) => ({ ...prev, reportUnlocked: true }))` in browser memory. Because `detailedReport` was stripped by Lambda, the unlocked view renders no Domain Breakdown (`breakdownEntries.length === 0`), no Question-by-Question Review (`itemReview.length === 0`), and a false Processing Speed fallback (*"Fewer than 3 timed correct Matrix/Quantitative items"* / `Standard` / `0 IQ pts`).

3. **Post-Test `itemReview` Shows Shuffled Option Letters Without Option Content (`src/utils/irtEngine.js:205-245`, `lambda/iqEngine.mjs:294-350`, `src/components/IqTestRunner.jsx:1322-1342`)**
   * `shuffleItemOptions` permutes options and relabels them `A–E` / `A–F` per session, but `historyEntry` only saves the relabeled single letters (`selectedOption` and `correctOption`)—not the shuffled option labels or matrix SVG tiles.
   * In the unlocked Question-by-Question Review, users see `"Your answer: B / Correct answer: E"` alongside rationales referencing values (e.g., `"63 × 2 + 1 = 127"`), with no way to know what value `"B"` represented. For Matrix items, 10+ items share the identical prompt `"Identify the missing tile that completes the 3×3 pattern."` and render no SVG grid in `itemReview`.

4. **Working Memory Timing Distortion Across Cloud vs. Local Modes (`src/components/IqTestRunner.jsx:161-228`, `src/components/IqTestRunner.jsx:651-665`, `lambda/iqEngine.mjs:281`)**
   * In Local mode, `handleStartWorkingMemorySequence` resets `localSessionRef.current.lastItemServedAt` when the user clicks **"Start Sequence →"**, but not after the `4.5s–9.0s` stimulus playback finishes (`wmPhase === 'recall'`).
   * In Cloud mode, clicking **"Start Sequence →"** sends nothing to Lambda, so `serverResponseMs` includes all idle time spent on the `'ready'` instruction screen plus the full stimulus animation plus network RTT.
   * Because 4–9 tokens take `4.5s–9.0s` just to flash, `serverResponseMs < 2500` (`RAPID_GUESS_MS`) is unreachable on Working Memory items in both modes, and pausing ~3.9 minutes on the `'ready'` gate in Cloud mode triggers `excludeFromCalibration: true` (`MAX_VALID_ITEM_MS = 240000`).

### B. Medium & Low UI / Rendering Defects

5. **Matrix SVG Geometry Defect in `iq_mat_02` (`src/components/MatrixGridDiagram.jsx:107-120` vs. `src/data/iqItemBank.js:58-82`)**
   * `MatrixGridDiagram` renders `type: 'line'` at `rotation: 0` horizontally (`x1 = cx - size/2`, `x2 = cx + size/2`).
   * `iq_mat_02` was authored assuming `rotation: 0` is vertical: Cell `(0,0)` places a horizontal line (`rotation: 0`) with a dot at `(50, 26)` (floating 24px above the line's midpoint rather than attached to its tip as stated in the rationale: *"the line and attached dot rotate 45° clockwise... pointing straight down"*). Option C remains uniquely consistent with the 90°-offset orbital pattern, while distractor F (`line rotation: 0`, `dot: (74, 50)`) ironically shows the dot actually attached to the line.

6. **Shape/Rotation Visual Aliasing in `iq_mat_05` (`src/components/MatrixGridDiagram.jsx:58-86` vs. `src/data/iqItemBank.js:161-186`)**
   * `iq_mat_05` simultaneously cycles `triangle → square → diamond` AND rotates shapes by `+45°` per column. Because a `'square'` rotated `45°` is visually a diamond (side 36, diagonal 50.9) and a `'diamond'` rotated `135°` is visually an axis-aligned square (side 26.9), the shape-progression rule and rotation rule visually alias one another. Additionally, `<rect transform="rotate(...)">` rotates the `userSpaceOnUse` 45° stripe pattern fill along with the shape, altering stripe orientation across cells.

7. **Unedited Scratchpad Text in Paid Rationale for `iq_quant_08` (`src/data/iqItemBank.js:675-685`)**
   * `iq_quant_08` calls a number grid a `"3×3 determinant matrix"` (without specifying $\det = 0$, though $\det = 0$ coincidentally also yields `29`) and contains raw author scratchpad notes in `rationale`:
     > `"In every row, Col3 = 3×Col2 − 2×Col1: Row 1 gives 3(5)−2(2)=11; Row 2 gives 3(8)−2(3)=18? Check alternating rule: Col2 = 2×Col1 + (1, 2, 4) and Col3 = 2×Col2 + 1 → 2(14) + 1 = 29."`
   * Minor typo in `iq_quant_13` (`src/data/iqItemBank.js:1040`): unbalanced parenthesis `(or 3^n + 1)/2`.

8. **Session Orphaning on Page Refresh & Stale Copy (`src/components/IqTestRunner.jsx:525-558`, `src/components/IqTestRunner.jsx:1255`)**
   * Reloading the browser mid-test immediately calls `POST /iq/start` and creates a new DynamoDB `IQ_SESSION`, orphaning the prior `in_progress` session rather than resuming it.
   * The slow-item banner (`src/components/IqTestRunner.jsx:1255`) still says `"within the 25-minute limit"`, whereas `TEST_CONFIG.GLOBAL_CEILING_MS` is 15 minutes.
   * Double-click submit protection via synchronous `submittingRef.current` (`src/components/IqTestRunner.jsx:669-672`) and server-side `session.answeredIds.includes(questionId)` (HTTP 409, `lambda/iqEngine.mjs:276-278`) is solid.

---

## 2. Scoring & Psychometric Math Verification

### A. Local vs. Lambda Scoring Parity

* **Composite IQ (`iq`, `percentile`, `confidenceBand`, `classificationLabel`):** Both environments execute the exact same `estimateAbilityEAP`, `computeSpeedAdjustment`, and `computeAgeNormedIq` from `src/utils/irtEngine.js`. Given identical `(questionId, isCorrect, isRapidGuess, responseTimeMs)` tuples, composite outputs are 100% identical. In live play, Cloud `responseTimeMs` includes network RTT (~150–500ms), which can shift `rawIq` by at most $\pm 1$ point near a `.5` rounding boundary.
* **Domain Subscores (`domainBreakdown`) — DIVERGENT:**
  * **Local (`src/components/IqTestRunner.jsx:126-134`):** Computes `Math.round(100 + 15 * theta)` without `computeAgeNormedIq` (no adolescent/older-adult `ageOffset` and no `percentile`).
  * **Cloud (`lambda/iqEngine.mjs:90-97`):** Computes `computeAgeNormedIq(theta, sem, birthYear, currentYear, 0)` with `ageOffset`.
  * For a 15-year-old student (`ageOffset = -0.18 θ`) or a 65-year-old adult (`ageOffset = -0.45 θ`), Local and Cloud domain subscores diverge by **3 to 7 IQ points** on the exact same answers.

### B. Mathematical & Psychometric Distortions

1. **Improper Rapid-Guess Likelihood Rewards Random Spam-Clicking (`src/utils/irtEngine.js:92-98`)**
   * Currently:
     ```javascript
     p = resp.isCorrect ? 0.5 * p + 0.5 * c : 0.25 * p + 0.75 * c;
     logLikelihood += resp.isCorrect ? Math.log(safeP) : Math.log(1 - safeP);
     ```
   * Because `p` is branched on `resp.isCorrect` before computing `1 - p`, $P(\text{correct} \mid \theta) + P(\text{incorrect} \mid \theta) = 1 + 0.25(p(\theta) - c) > 1$ (an improper Bernoulli likelihood).
   * **Empirical consequence (2,000-trial Monte Carlo):** A user who blindly clicks random options in `< 2.5s` across all 15 items achieves a mean EAP $\hat{\theta} = -0.017$ (**Estimated IQ = 100**, 50th percentile), whereas an examinee who takes `> 2.5s` per item and guesses randomly receives $\hat{\theta} = -1.355$ (**Estimated IQ = 80**, 9th percentile). Worse, on lucky `< 2.5s` hits, `0.5p(θ) + 0.5c` still grants a $3\times$ high-$\theta$ likelihood ratio, and there is no session-level validity check when e.g. $\ge 5$ items are rapid guesses.
   * **Standard fix (Wise & DeMars EM-IRT):** Either exclude rapid-guessed responses from the likelihood entirely (`continue` / constant $p = c$ for both correct and incorrect so rapid guesses yield zero information) and invalidate or warn when rapid-guess count exceeds a threshold (e.g., $\ge 4$ of 15 items).

2. **Jensen's Inequality Upward Bias & Outlier Sensitivity in `computeSpeedAdjustment` (`src/utils/irtEngine.js:273-287`)**
   * `meanSpeedRatio` takes the arithmetic mean of reciprocals: $\frac{1}{n} \sum \frac{\text{expectedMs}_i}{\max(4000, t_i)}$.
   * By Jensen's inequality ($\mathbb{E}[1/T] > 1/\mathbb{E}[T]$), one fast response dominates arbitrarily many slow ones. **Verified example:** Answering 1 easy item (`iq_mat_01`) in `4.5s` and 5 items in `90.0s` each yields an actual average pace of `75.8s/item` ($2.5\times$ slower than the 30s baseline), yet `meanSpeedRatio = 1.42` awards **+2 IQ points** (`speedTier: "Brisk"`).
   * Additionally, `expectedMs = (30 + 10 * Math.max(0, item.b)) * 1000` clamps $b < 0$ at 30s, giving trivial $b \le -1.0$ items a generous 30s target that inflates speed bonuses for lower-ability routing paths. Using the geometric mean / mean log-ratio $\exp(\frac{1}{n} \sum \ln(\text{expectedMs}_i / t_i))$ (or ratio of sums $\sum \text{expectedMs}_i / \sum t_i$) eliminates this distortion.

3. **Subscore Prior Shrinkage Paradox (Composite IQ > All 3 Domain Subscores)**
   * `computeDomainBreakdown` runs univariate EAP with a $\mathcal{N}(0, 1)$ prior separately on 6 Matrix, 5 Quantitative, and 4 Working Memory items, without speed adjustment.
   * **Verified 15/15 perfect-score simulation (adult, 25s/item):**
     * **Composite IQ:** `144` (`141` base + `3` speed)
     * **Domain Breakdown:** Matrix (`6/6`) = `135` (`SEM = 0.52`), Quantitative (`5/5`) = `129` (`SEM = 0.75`), Working Memory (`4/4`) = `126` (`SEM = 0.87`).
     * Every single domain subscore is **9 to 18 points below** the user's composite score because the $\mathcal{N}(0, 1)$ prior is applied three separate times to tiny 4–6 item subsets.

4. **Unreachable Stopping Rule & 68% vs. 95% Interval Semantics (`src/utils/irtEngine.js:10-12, 250-254, 349-350`)**
   * `MIN_ITEMS: 15` equals `MAX_ITEMS: 15`, making `sem <= TEST_CONFIG.TARGET_SEM` (`0.05`) dead code—and $\text{SEM} = 0.05$ ($I = 400$) is impossible with a 40-item bank whose total pool information peaks at `14.34`.
   * `iqMargin = Math.max(3, Math.round(sem * 15))` is a $\pm 1\text{ SEM}$ (68%) interval (labeled `"Typical Score Range"` in UI, which is fair, though persisted as `ciLow`/`ciHigh` in DynamoDB). At $\theta = 0.0$ ($\text{SEM} \approx 0.42$), the $\pm 1\text{ SEM}$ band is $\pm 6$ IQ points, whereas a true 95% CI is $\pm 12$ IQ points.

---

## 3. Item Bank Difficulty Range & Psychometric Validity Opinion

### A. Empirical Parameter Distribution (40 Items Total)

> *Note: Header comments in `src/data/iqItemBank.js:4-12` still say `"36-item calibrated bank"` (`15 / 12 / 9`) because 4 high-ceiling items (`iq_mat_16`, `iq_mat_17`, `iq_quant_13`, `iq_wm_10`) were appended at the bottom.*

| Domain | Pool Size | Session Quota | Difficulty $b$ Range | Median $b$ | Discrimination $a$ (Min / Mean / Max) | Guessing $c$ |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Matrix & Spatial** | 17 | 6 | `-1.15` to `+2.18` | `+0.84` | `0.92` / `1.63` / `2.90` | `0.167` (1/6) |
| **Quantitative** | 13 | 5 | `-1.25` to `+1.92` | `+0.25` | `1.12` / `1.80` / `2.95` | `0.200` (1/5) |
| **Working Memory** | 10 | 4 | `-1.50` to `+2.05` | `+0.55` | `1.28` / `1.74` / `2.85` | `0.200` (1/5) |
| **Full Bank** | **40** | **15** | **`-1.50` to `+2.18`** | **`+0.59`** | **`0.92` / `1.71` / `2.95`** | **`0.167–0.20`** |

### B. Fisher Information & Best-Case 15-Item Precision Across $\theta \in [-2.5, +2.5]$

| Ability $\theta$ (Normed IQ) | Matrix Pool $I(\theta)$ | Quant Pool $I(\theta)$ | WM Pool $I(\theta)$ | Full 40-Item $I(\theta)$ | Max 15-Item Quota $I(\theta)$ | Min Achievable EAP SEM ($\pm 1\text{ SE}$ IQ) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **`-2.5` (IQ 63)** | 0.23 | 0.19 | 0.23 | 0.65 | 0.61 | `0.789` ($\pm 12$ pts) |
| **`-2.0` (IQ 70)** | 0.47 | 0.51 | 0.51 | 1.49 | 1.36 | `0.651` ($\pm 10$ pts) |
| **`-1.5` (IQ 78)** | 0.85 | 1.14 | 0.94 | 2.93 | 2.59 | `0.528` ($\pm 8$ pts) |
| **`-1.0` (IQ 85)** | 1.33 | 2.05 | 1.38 | 4.76 | 4.00 | `0.447` ($\pm 7$ pts) |
| **`-0.5` (IQ 93)** | 1.82 | 2.89 | 1.69 | 6.40 | 4.83 | `0.414` ($\pm 6$ pts) |
| **`0.0` (IQ 100)** | 2.28 | 3.16 | 1.87 | 7.31 | 4.90 | `0.412` ($\pm 6$ pts) |
| **`+0.5` (IQ 108)** | 3.06 | 2.90 | 2.10 | 8.06 | 5.16 | `0.403` ($\pm 6$ pts) |
| **`+1.0` (IQ 115)** | 4.45 | 2.83 | 2.44 | 9.72 | 6.47 | `0.366` ($\pm 5$ pts) |
| **`+1.5` (IQ 123)** | 6.06 | 4.12 | 2.86 | 13.04 | 9.95 | `0.302` ($\pm 5$ pts) |
| **`+2.0` (IQ 130)** | 6.70 | 4.49 | 3.15 | 14.34 | 12.30 | `0.274` ($\pm 4$ pts) |
| **`+2.5` (IQ 138)** | 4.62 | 2.30 | 2.12 | 9.04 | 7.87 | `0.336` ($\pm 5$ pts) |

### C. Candid Expert Psychometric Opinion

1. **Asymmetric Information Curve (Strong Upper-Average/Gifted Precision, Weak Below-Average Floor):**
   * Unusual for short online tests, the item bank is heavily top-loaded (median $b = +0.59$, with peak information at $\theta = +1.5$ to $+2.0$ / IQ `122–132` where $I_{15}(\theta) = 9.95\text{–}12.30$, reliability $r_{xx} \approx 0.90\text{–}0.92$). For an audience of IB Math students and high-achieving adults, this upper-tail sharpness is well-targeted: an all-correct performance reaches $\hat{\theta} = +2.72$ (IQ `141` unspeeded, `144–145` speeded), avoiding premature ceiling compression below IQ `135`.
   * Conversely, below-average measurement ($\theta \le -1.0$, IQ $\le 85$) is severely starved: there is only 1 item in the entire bank below $b = -1.25$ (`iq_wm_04` at $b = -1.50$), and Matrix has zero items below $b = -1.15$. Below IQ `80` ($\theta = -1.5$), 15-item Fisher Information drops to `2.59` ($r_{xx} \approx 0.72$), and at IQ `70` ($\theta = -2.0$) to `1.36` ($r_{xx} \approx 0.58$).

2. **"Borrowed" ICAR Parameters vs. True Empirical Calibration (Biggest Construct-Validity Risk):**
   * The $(a, b, c)$ values in `iqItemBank.js` are transferred by analogy from ICAR items (most notably borrowing `R3D` 3D cube-rotation curves with extreme discriminations $a = 2.22\text{–}2.95$ and pasting them onto newly written 2D matrix rules, number sequences, and recognition digit-span items).
   * In real empirical IRT calibration, 5-option multiple-choice recognition of a digit span (`iq_wm_01–iq_wm_10`) behaves very differently from free-recall WAIS Digit Span: examinees only need to track the first two and last two tokens (or spot adjacent-transposition distractors) to eliminate all 4 wrong options. Thus `iq_wm_10` (9-token reverse span) has an effective difficulty far lower than $b = +2.05$ with $a = 2.85$ when presented as 5-choice recognition.
   * Several Matrix items (`iq_mat_04`, `iq_mat_07–iq_mat_10`, `iq_mat_13–iq_mat_17`) explicitly state the exact hidden rule in the text prompt (e.g., *"Two coupled rules apply: (1) outer frame cycles... (2) inner pair rotates 90° CW then reflects..."*). Giving away the inductive rule converts a fluid rule-induction task (Raven's $G_f$) into an instruction-following / spatial-execution task, inflating pass rates relative to $b = 1.5\text{–}2.2$ and overestimating IQ by ~5–10 points in the upper range.
   * Notable miscalibrated individual items: `iq_quant_04` (`2, 6, 12, 20, 30, 42, ?`, simple `+4, +6, +8 …` differences) is assigned $b = +1.25$, higher than much trickier items, and `iq_quant_03` (5 printers / 5 minutes / 5 booklets) is a famous CRT riddle vulnerable to prior familiarity.

3. **Pool Exposure & Retest Ceiling:**
   * With `DOMAIN_QUOTAS` consuming `6 / 17` Matrix, `5 / 13` Quantitative, and `4 / 10` Working Memory items per test (`37.5%` of the entire bank in a single sitting, and nearly `100%` of upper-tail items for two consecutive $\theta > +1.2$ sittings), the test has single-administration validity only—a second attempt by a high-scoring user will serve almost the exact same high-$b$ items.

---

## 4. Prioritized Recommendations

1. **Fix Lifecycle & Paywall Bugs First:** Add a server-side `POST /iq/unlock` (or checkout webhook + `GET /iq/session/:id` re-fetch) before enabling Cloud unlock CTA; fix timer expiry in `lambda/iqEngine.mjs` so `selectedOption === null` on expiry finalizes without grading a phantom wrong item; persist shuffled option labels/shapes (or map back to original option content) for `itemReview`.
2. **Fix Psychometric Estimators:** Unify `computeDomainBreakdown` across Local and Cloud using empirical-Bayes shrinkage toward composite $\hat{\theta}$ (eliminating the *"Composite 144 / Subscores 126–135"* paradox); replace the asymmetric rapid-guess likelihood with pure chance ($p = c$) + a rapid-guess session-validity flag; switch `computeSpeedAdjustment` from arithmetic mean of $E/T$ to clamped mean log-ratio $\ln(E/T)$.
3. **Improve Construct Validity & Item Pool:** Strip explicit rule explanations from high-$b$ Matrix prompts so they measure true inductive $G_f$; switch Working Memory recall from 5-choice recognition to keypad/token entry ($c \approx 0$, dramatically higher true information per item); fix `iq_mat_02` line angle, `iq_quant_08` scratchpad rationale, and `iq_quant_04` ($b = 1.25 \rightarrow \sim -0.2$); and once ~300–500 sessions accumulate in `rr-edu-data-dev` (`excludeFromCalibration: false`), re-estimate empirical 2PL/3PL $b$ parameters from actual user response logs.