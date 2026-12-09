# Changelog

## [Released] - `feature-iq-test-phase-2` - 2026-12-03
## Adaptive IQ Assessment — Phase 2 MVP (CAT-IRT Engine & Adaptive Runner)

### Completed
* **3PL CAT-IRT Psychometric Engine (`src/utils/irtEngine.js`):**
  * Implemented 3-Parameter Logistic (3PL) probability modeling, Fisher Information item selection with multi-domain balancing, and 61-point quadrature Expected A Posteriori (EAP) ability ($\theta$) and Standard Error ($SEM$) estimation.
  * Added hybrid timing and effort-moderated telemetry rules (`25:00` global ceiling, `< 2.5s` rapid-guess likelihood dampening, and `> 240s` / `> 30s` tab-blur calibration exclusion flags).
  * Implemented continuous lifespan age-normed IQ conversion ($\mu = 100, \sigma = 15$, clamped to `[55, 145]`) with percentile rank and 95% confidence band calculation.
* **12-Item Calibrated Starter Bank (`src/data/iqItemBank.js`):**
  * Authored 12 psychometrically calibrated items spanning $b \in [-1.5, +1.9]$ across **Matrix & Spatial Reasoning** (5 items), **Quantitative Reasoning** (4 items), and **Working Memory** (3 forward/reverse span items).
* **DynamoDB Persistence & Birth-Year Gate (`src/services/dbService.js`, `src/components/IqTestRunner.jsx`):**
  * Added `saveUserBirthYear`, `saveIqSession`, and `fetchUserIqSessions` using single-table keys (`PK: USER#<userId>`, `SK: PROFILE` / `SK: IQ_SESSION#<sessionId>`), while preserving profile attributes across logins.
  * Added a pre-test **Birth Year Gate** (validating ages 13+) for age-normalized scoring.
* **Live Multi-Domain Test Runner (`src/components/IqTestRunner.jsx`, `src/components/MatrixGridDiagram.jsx`):**
  * Replaced the 2-question placeholder with the full adaptive loop supporting both AWS API mode (`VITE_IQ_API_URL`) and S3 static client fallback mode.
  * Built domain-specific renderers (SVG progressive matrices with `[0, 100]` cell-percent centering, quantitative cards, and timed sequential stimulus flashes for working memory), live global countdown timer, per-item focus/tab-blur listeners, and a gentle `> 2.5 min` pacing nudge.
* **Serverless Backend Handler Scaffold (`lambda/iqEngine.mjs`):**
  * Created Node.js 20 AWS Lambda handler (`POST /iq/start` and `POST /iq/answer`) with Cognito JWT verification, server-authoritative response timing, and answer-key stripping.

### Next Up (Remaining Phase 2 Tasks)
* [ ] **End-to-End S3 Dev QA:** Run a full adaptive test session on the dev S3 deployment to verify Matrix, Quantitative, and Working Memory rendering, timer expiration handling, and DynamoDB `IQ_SESSION` persistence.
* [ ] **Results Scorecard UI Polish:** Redesign the post-test results view from raw psychometric telemetry ($\theta$, $SE$) into a user-friendly scorecard featuring a bold IQ readout, percentile badge, plain-English score range, visual bell curve marker, collapsible psychometric details, and a CTA funnel into the IB Math courses.
* [ ] **Landing Page Preview Polish:** Evaluate and refine the interactive matrix preview question on `/iq-test` (adjust difficulty or toggle visibility).
* [ ] **Expand Calibrated Item Bank (`12` → `24+` items):** Author 12 additional items across upper-ceiling ($b \in [+1.2, +2.4]$) and lower-floor ($b \in [-2.0, -1.0]$) difficulties and raise `TEST_CONFIG.MAX_ITEMS` to `20`.
* [ ] **Production Lambda & API Gateway Deployment:** Package `lambda/iqEngine.mjs` with `irtEngine.js` and `iqItemBank.js`, attach Cognito JWT authorization on HTTP API Gateway (`POST /iq/start`, `POST /iq/answer`), and configure `VITE_IQ_API_URL` so answer keys and timers are enforced server-side.

## [Released] - `feature-add-graphs` - 2026-11-25
## [Released] - `feature-basic-analytics` - 2026-11-25

### Added
- **Free-Tier Topic Analytics View (`TopicAnalyticsView.jsx` & `analyticsUtils.js`):**
  - Built per-topic performance dashboard displaying **Questions Attempted**, **Current Accuracy**, and a **Mastery Breakdown** bar (`Mastered` vs. `Needs Review`), with first-try deltas and cross-topic insights positioned behind the Premium Analytics preview.
  - Added question-level breakdown rows with status filtering (`All Attempted`, `Mastered`, `Needs Review`) and per-subpart outcome pills.
  - Implemented an isolated single-question **Retry** portal that launches just the selected question without exposing the full topic question bank, refreshing topic analytics automatically upon return.
- **Coordinate Function Graphing (`AnswerGraph.jsx` & `scripts/add_answer_graphs.mjs`):**
  - Created a dark-theme SVG graph renderer supporting mathematical expressions, asymptote discontinuity handling, dashed asymptotes, discrete/open points, and piecewise segments.
  - Integrated `<AnswerGraph />` into `SubpartCard.jsx` (revealed answers) and `SolutionDrawers.jsx` (worked solutions).
  - Built CLI batch-patcher `scripts/add_answer_graphs.mjs` to sync `graphSpec` metadata across standalone question JSONs and topic bundles, and added graphs to flagged Topic 2 questions (e.g., `topic_2_q30`).
- **Vector Geometry & Trigonometry Diagrams (`GeometryDiagram.jsx` & `scripts/add_diagrams.mjs`):**
  - Created a declarative SVG geometry component supporting vertices, labeled segments, right-angle markers, angle arcs, and circles/sectors.
  - Wired `<GeometryDiagram />` into both question/subpart prompts (`diagramSpec`) and answer reveals/worked solutions (`answerDiagramSpec`).
  - Built CLI batch-patcher `scripts/add_diagrams.mjs` and added diagrams to Topic 3 questions across both prompt and answer views (e.g., `topic_3_q11`, `topic_3_q13`).
- **Admin Issue Triage CLI (`scripts/db_query.sh`):**
  - Added status filtering (`issues <course_id> [open|closed]`) and a `close-issue <course_id> <question_id>` command for resolving DynamoDB question issues as fixes are verified.

### To-Do / Next Steps
- Continue auditing IB Math AA SL Topic 2 and Topic 3 questions to identify remaining open issues missing coordinate graphs or geometric diagrams in question prompts or revealed answers.
- Register and batch-patch remaining Topic 2 (`graphSpec`) and Topic 3 (`diagramSpec` / `answerDiagramSpec`) items and close resolved issues in DynamoDB.

## [Released] - `feature-branch-1` - 2026-11-19

### Added
- **Granular Question Attempt & Subpart Tracking (`dbService.js`, `SubpartCard.jsx`, `App.jsx`)**
  - Added immediate real-time saving when self-grading subparts (`"I got it right"` / `"I got it wrong"`), ensuring progress is persisted even on the final question of a session.
  - Introduced per-pass `sessionAttemptId` deduplication so grading multiple subparts within a single question updates the active `history` entry in place without inflating `attemptCount`.
  - Added `topicId`, `latestScore`, and per-subpart outcome tracking (`subpartResults`) to DynamoDB `PROGRESS#` items.
  - Replaced the disabled **Next Question →** button on the final question of a practice set with **Finish Session ✓**.
- **Attempt Analytics CLI Queries (`scripts/db_query.sh`)**[cite: 3]
  - Added `attempts`, `user-summary`, `question-stats`, `topic-stats`, and `question-attempts` subcommands with paginated DynamoDB scans and `jq`-formatted terminal reports[cite: 3].
  - Added user email resolution from `PROFILE` records alongside user IDs in analytics outputs[cite: 3].

### Fixed
- **DynamoDB Serialization Error (`dbService.js`)**
  - Configured `DynamoDBDocumentClient.from(client, { marshallOptions: { removeUndefinedValues: true } })` to prevent SDK marshalling errors when optional fields are `undefined`.
- **Non-Punitive Skip Behavior (`App.jsx`, `dbService.js`)**
  - Stopped writing false `'completed'` or `0%` scores when advancing past questions without self-grading, preserving existing `attemptCount`, `latestResult`, and `latestScore` values.

## [Released] - `admin-debugging` - 11-17-2026

### Added
- **Admin Verification Workflow:** Implemented question verification persistence and unverify/delete capabilities backed by DynamoDB (`AUDIT#<course_id>` partition).
- **Calculator Tagging CLI (`scripts/set_calculator.py`):** Added a Python utility to set, update, or remove `"calculator": true` flags on question JSON files under `public/data/<course_id>/` while preserving UTF-8 LaTeX formatting[cite: 5, 7].
- **Verification Sync CLI (`scripts/sync_verified_to_files.py`):** Added an idempotent sync script to query verified DynamoDB records via `scripts/db_query.sh`[cite: 4, 6] and inject `"verified": true` into corresponding local question JSON files.
- **Database & Local Query Extensions (`scripts/db_query.sh`):** Added support for querying `issues`, `verified` audit statuses[cite: 4, 6], and local `calculator`-enabled question files[cite: 5, 7].

### Changed
- **IAM & Infrastructure (`terraform/`):** Updated Terraform IAM policies to grant `dynamodb:DeleteItem` permissions required for the unverify workflow.