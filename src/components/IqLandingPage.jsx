import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import MatrixGridDiagram from './MatrixGridDiagram';

// Sample 3x3 Raven-style progressive matrix puzzle for the live interactive preview
const LANDING_SAMPLE_MATRIX = {
  gridSize: 3,
  title: 'Interactive Sample Item: Orthogonal Progression',
  subtitle: 'Row Rule: Shape family (Circle → Square → Triangle). Column Rule: Shading (Outline → Striped → Solid).',
  cells: [
    // Row 1: Circles (Outline, Striped, Solid)
    {
      row: 0,
      col: 0,
      shapes: [{ type: 'circle', x: 0, y: 0, size: 36, fill: 'outline', color: '#818cf8' }]
    },
    {
      row: 0,
      col: 1,
      shapes: [{ type: 'circle', x: 0, y: 0, size: 36, fill: 'striped', color: '#818cf8' }]
    },
    {
      row: 0,
      col: 2,
      shapes: [{ type: 'circle', x: 0, y: 0, size: 36, fill: 'solid', color: '#818cf8' }]
    },
    // Row 2: Squares (Outline, Striped, Solid)
    {
      row: 1,
      col: 0,
      shapes: [{ type: 'square', x: 0, y: 0, size: 34, fill: 'outline', color: '#38bdf8' }]
    },
    {
      row: 1,
      col: 1,
      shapes: [{ type: 'square', x: 0, y: 0, size: 34, fill: 'striped', color: '#38bdf8' }]
    },
    {
      row: 1,
      col: 2,
      shapes: [{ type: 'square', x: 0, y: 0, size: 34, fill: 'solid', color: '#38bdf8' }]
    },
    // Row 3: Triangles (Outline, Striped, [ ? ])
    {
      row: 2,
      col: 0,
      shapes: [{ type: 'triangle', x: 0, y: 0, size: 38, fill: 'outline', color: '#34d399' }]
    },
    {
      row: 2,
      col: 1,
      shapes: [{ type: 'triangle', x: 0, y: 0, size: 38, fill: 'striped', color: '#34d399' }]
    },
    {
      row: 2,
      col: 2,
      isTarget: true,
      shapes: []
    }
  ],
  options: [
    {
      id: 'A',
      shapes: [{ type: 'square', x: 0, y: 0, size: 34, fill: 'solid', color: '#38bdf8' }]
    },
    {
      id: 'B',
      shapes: [{ type: 'triangle', x: 0, y: 0, size: 38, fill: 'outline', color: '#34d399' }]
    },
    {
      id: 'C',
      shapes: [{ type: 'circle', x: 0, y: 0, size: 36, fill: 'striped', color: '#818cf8' }]
    },
    {
      id: 'D',
      shapes: [{ type: 'triangle', x: 0, y: 0, size: 38, fill: 'solid', color: '#34d399' }] // Correct
    },
    {
      id: 'E',
      shapes: [{ type: 'triangle', x: 0, y: 0, size: 38, fill: 'striped', color: '#818cf8' }]
    },
    {
      id: 'F',
      shapes: [{ type: 'diamond', x: 0, y: 0, size: 36, fill: 'solid', color: '#f43f5e' }]
    }
  ]
};

export default function IqLandingPage({ onStartTest, onGoToMathPortal }) {
  const { user } = useAuth();
  const [selectedDemoOption, setSelectedDemoOption] = useState(null);

  const isDemoCorrect = selectedDemoOption === 'D';

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between selection:bg-indigo-500 selection:text-white">

      {/* Top Header */}
      <header className="max-w-6xl w-full mx-auto px-4 py-6 flex justify-between items-center border-b border-slate-900">
        <div className="flex items-center gap-3">
          <span className="text-2xl">⚡</span>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-extrabold tracking-tight text-white">
                Robert Risk Education
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                CAT-IRT Benchmark
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Computerized Adaptive Cognitive Assessment
            </p>
          </div>
        </div>

        {/* Navigation Actions */}
        <div className="flex items-center gap-3 sm:gap-4">
          <button
            onClick={onGoToMathPortal}
            className="text-xs font-semibold text-slate-400 hover:text-slate-200 transition-colors flex items-center gap-1.5"
          >
            <span>📐</span>
            <span>Math Courses</span>
          </button>

          {user ? (
            <button
              onClick={onStartTest}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-indigo-600/20 transition-all flex items-center gap-1.5"
            >
              <span>Launch Test</span>
              <span>→</span>
            </button>
          ) : (
            <button
              onClick={onStartTest}
              className="px-4 py-2 bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-200 font-semibold text-xs rounded-xl transition-all"
            >
              Sign In
            </button>
          )}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-5xl mx-auto px-4 py-12 sm:py-16 space-y-16">

        {/* HERO SECTION */}
        <div className="text-center space-y-6 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-emerald-500/10 border border-indigo-500/20 px-3.5 py-1.5 rounded-full text-indigo-400 text-xs font-semibold">
            <span>🧠</span>
            <span>Item Response Theory (2PL / 3PL) Cognitive Engine</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight leading-tight">
            Next-Generation Adaptive IQ Testing. <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-sky-300 to-emerald-400">
              Real-Time Precision Scoring.
            </span>
          </h1>

          <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-2xl mx-auto">
            Traditional static tests waste time with questions that are too easy or too hard.
            Our Computerized Adaptive Testing (CAT) algorithm continuously calibrates question difficulty
            to your latent trait (&theta;), converging on your true score with clinical precision in just 12–20 items.
          </p>

          {/* Key Spec Badges */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2 text-xs">
            <div className="bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-xl text-slate-300 flex items-center gap-2">
              <span className="text-indigo-400">⚡</span>
              <span>12–20 Adaptive Questions</span>
            </div>
            <div className="bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-xl text-slate-300 flex items-center gap-2">
              <span className="text-amber-400">⏱</span>
              <span>25-Min Global Ceiling</span>
            </div>
            <div className="bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-xl text-slate-300 flex items-center gap-2">
              <span className="text-emerald-400">🎯</span>
              <span>SE(&theta;) &le; 0.32 Precision Convergence</span>
            </div>
            <div className="bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-xl text-slate-300 flex items-center gap-2">
              <span className="text-sky-400">✓</span>
              <span>Free Instant Trait Report</span>
            </div>
          </div>

          {/* Primary CTA */}
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={onStartTest}
              className="w-full sm:w-auto px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-sm sm:text-base rounded-2xl shadow-xl shadow-indigo-600/30 transition-all hover:scale-102 flex items-center justify-center gap-2"
            >
              <span>Start Free Adaptive IQ Test</span>
              <span>→</span>
            </button>
            <button
              onClick={onGoToMathPortal}
              className="text-xs font-semibold text-slate-400 hover:text-white underline underline-offset-4"
            >
              Or browse our IB Math practice platform
            </button>
          </div>
        </div>

        {/* LIVE INTERACTIVE DEMO CARD */}
        <div className="bg-slate-900/70 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-400 mb-1">
                <span>✦</span>
                <span>Interactive Live Preview</span>
              </div>
              <h2 className="text-xl font-bold text-white">Progressive Matrix Puzzle Engine</h2>
            </div>
            <div className="text-xs text-slate-400 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800">
              Try clicking an answer tile below to solve!
            </div>
          </div>

          {/* Interactive MatrixGridDiagram */}
          <MatrixGridDiagram
            matrixSpec={LANDING_SAMPLE_MATRIX}
            selectedOption={selectedDemoOption}
            onSelectOption={(id) => setSelectedDemoOption(id)}
            interactive={true}
          />

          {/* Interactive Feedback Prompt */}
          {selectedDemoOption && (
            <div
              className={`p-4 rounded-xl border text-xs font-medium flex items-center justify-between transition-all ${
                isDemoCorrect
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                  : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className="text-base">{isDemoCorrect ? '🎉' : '💡'}</span>
                <div>
                  <span className="font-bold">
                    {isDemoCorrect ? 'Correct Deduction!' : 'Keep analyzing the pattern:'}
                  </span>{' '}
                  <span>
                    {isDemoCorrect
                      ? 'Row 3 requires a Triangle; Column 3 requires Solid shading. Option D completes the dual progression.'
                      : `Option ${selectedDemoOption} doesn't satisfy both the row shape rule and column shading rule.`}
                  </span>
                </div>
              </div>
              <button
                onClick={onStartTest}
                className="whitespace-nowrap font-bold underline hover:text-white ml-2"
              >
                Launch full test →
              </button>
            </div>
          )}
        </div>

        {/* 3-PILLAR BREAKDOWN */}
        <div className="space-y-8">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-400">
              Cognitive Architecture
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              The 3 Pillars of General Intelligence ($g$)
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Our item bank isolates distinct cognitive domains derived from the Cattell-Horn-Carroll (CHC) theory.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Pillar 1 */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 hover:border-slate-700 transition-all">
              <div className="h-10 w-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-xl text-indigo-400">
                🔷
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400">
                  Fluid Intelligence ($G_f$)
                </span>
                <h3 className="text-lg font-bold text-white">Matrix & Spatial Reasoning</h3>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Abstract pattern identification, inductive progression, topological transformations, and mental rotation without language or cultural bias.
              </p>
              <ul className="text-[11px] text-slate-500 space-y-1 pt-1">
                <li>• 2D/3D Orthogonal Arrays</li>
                <li>• Symmetry & XOR Operators</li>
                <li>• Rotation & Morphological Rules</li>
              </ul>
            </div>

            {/* Pillar 2 */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 hover:border-slate-700 transition-all">
              <div className="h-10 w-10 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-xl text-sky-400">
                🔢
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-sky-400">
                  Quantitative Knowledge ($G_q$)
                </span>
                <h3 className="text-lg font-bold text-white">Quantitative Reasoning</h3>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Numerical sequences, relational operators, modular arithmetic, and logical number matrices that assess high-order inductive deduction.
              </p>
              <ul className="text-[11px] text-slate-500 space-y-1 pt-1">
                <li>• Polynomial & Geometric Series</li>
                <li>• Structural Arithmetic Logic</li>
                <li>• Relational Grid Equations</li>
              </ul>
            </div>

            {/* Pillar 3 */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 hover:border-slate-700 transition-all">
              <div className="h-10 w-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-xl text-emerald-400">
                ⚡
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                  Short-Term / Working Memory (G_wm)
                </span>
                <h3 className="text-lg font-bold text-white">Working Memory & Processing</h3>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Multi-variable state retention, sequential symbol manipulation, and cognitive interference suppression under time-budget constraints.
              </p>
              <ul className="text-[11px] text-slate-500 space-y-1 pt-1">
                <li>• Sequential Element Tracking</li>
                <li>• Rule Interleaving</li>
                <li>• Rapid Perceptual Discrimination</li>
              </ul>
            </div>
          </div>
        </div>

        {/* CAT vs STATIC COMPARISON */}
        <div className="bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 rounded-3xl p-6 sm:p-10 space-y-8">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-400">
              Why Adaptive Testing?
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              Item Response Theory vs Static Tests
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-950/70 border border-slate-800/80 rounded-2xl p-6 space-y-3">
              <div className="flex items-center gap-2 text-rose-400 font-bold text-sm">
                <span>✕</span> Traditional Static Tests
              </div>
              <ul className="text-xs text-slate-400 space-y-2.5">
                <li>• 40–60 fixed questions of varying difficulty</li>
                <li>• Boredom on easy items, frustration on overly difficult items</li>
                <li>• High measurement error at high ability ranges (severe ceiling effect)</li>
                <li>• Simple percentage grading without psychometric calibration</li>
              </ul>
            </div>

            <div className="bg-slate-950/70 border border-indigo-500/30 rounded-2xl p-6 space-y-3 shadow-inner">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                <span>✓</span> RR-EDU Computerized Adaptive Testing (CAT)
              </div>
              <ul className="text-xs text-slate-300 space-y-2.5">
                <li>• Calibrates question difficulty dynamically after each response</li>
                <li>• Maximum test information I(&theta;) targeted at your exact ability level</li>
                <li>• Zero ceiling effect: accurately differentiates 115, 130, 145+ IQ traits</li>
                <li>• Stops automatically as soon as standard error SE(&theta;) &le; 0.32</li>
              </ul>
            </div>
          </div>

          {/* Bottom CTA */}
          <div className="text-center pt-4">
            <button
              onClick={onStartTest}
              className="px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-sm rounded-2xl shadow-xl shadow-indigo-600/30 transition-all hover:scale-102 inline-flex items-center gap-2"
            >
              <span>Start Free Adaptive Assessment Now</span>
              <span>→</span>
            </button>
          </div>
        </div>

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 py-8 px-4 text-center text-xs text-slate-500 space-y-2">
        <p>© {new Date().getFullYear()} Robert Risk Education. Adaptive Cognitive Testing & Mathematics Engine.</p>
        <p className="text-[11px] text-slate-600">
          Cognitive tests are designed for intellectual challenge and aptitude benchmarking. Not a substitute for clinical psychological diagnostics.
        </p>
      </footer>

    </div>
  );
}
