import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import MatrixGridDiagram from './MatrixGridDiagram';

// Sample introductory items for the shell/stub before connecting to Lambda IRT engine
const SAMPLE_TEST_ITEMS = [
  {
    id: 'cat-item-001',
    domain: 'Matrix & Spatial Reasoning',
    difficulty: 0.1, // theta calibration
    discrimination: 1.4,
    timeLimitSeconds: 90,
    matrixSpec: {
      gridSize: 3,
      title: 'Progressive Pattern Item 1',
      subtitle: 'Identify the pattern across rows and columns to find the missing cell.',
      cells: [
        // Row 1: Circles - Outline, Striped, Solid
        { row: 0, col: 0, shapes: [{ type: 'circle', x: 0, y: 0, size: 36, fill: 'outline', color: '#818cf8' }] },
        { row: 0, col: 1, shapes: [{ type: 'circle', x: 0, y: 0, size: 36, fill: 'striped', color: '#818cf8' }] },
        { row: 0, col: 2, shapes: [{ type: 'circle', x: 0, y: 0, size: 36, fill: 'solid', color: '#818cf8' }] },
        // Row 2: Squares - Outline, Striped, Solid
        { row: 1, col: 0, shapes: [{ type: 'square', x: 0, y: 0, size: 34, fill: 'outline', color: '#38bdf8' }] },
        { row: 1, col: 1, shapes: [{ type: 'square', x: 0, y: 0, size: 34, fill: 'striped', color: '#38bdf8' }] },
        { row: 1, col: 2, shapes: [{ type: 'square', x: 0, y: 0, size: 34, fill: 'solid', color: '#38bdf8' }] },
        // Row 3: Triangles - Outline, Striped, [ ? ]
        { row: 2, col: 0, shapes: [{ type: 'triangle', x: 0, y: 0, size: 38, fill: 'outline', color: '#34d399' }] },
        { row: 2, col: 1, shapes: [{ type: 'triangle', x: 0, y: 0, size: 38, fill: 'striped', color: '#34d399' }] },
        { row: 2, col: 2, isTarget: true, shapes: [] }
      ],
      options: [
        { id: 'A', shapes: [{ type: 'square', x: 0, y: 0, size: 34, fill: 'solid', color: '#38bdf8' }] },
        { id: 'B', shapes: [{ type: 'triangle', x: 0, y: 0, size: 38, fill: 'outline', color: '#34d399' }] },
        { id: 'C', shapes: [{ type: 'circle', x: 0, y: 0, size: 36, fill: 'striped', color: '#818cf8' }] },
        { id: 'D', shapes: [{ type: 'triangle', x: 0, y: 0, size: 38, fill: 'solid', color: '#34d399' }] }, // Correct
        { id: 'E', shapes: [{ type: 'triangle', x: 0, y: 0, size: 38, fill: 'striped', color: '#818cf8' }] },
        { id: 'F', shapes: [{ type: 'diamond', x: 0, y: 0, size: 36, fill: 'solid', color: '#f43f5e' }] }
      ]
    },
    correctOptionId: 'D'
  },
  {
    id: 'cat-item-002',
    domain: 'Quantitative & Spatial Reasoning',
    difficulty: 0.6,
    discrimination: 1.6,
    timeLimitSeconds: 90,
    matrixSpec: {
      gridSize: 3,
      title: 'Rotational Symmetry Item 2',
      subtitle: 'Determine the progressive rotation and element count.',
      cells: [
        // Row 1: Line rotated 0, 45, 90 deg
        { row: 0, col: 0, shapes: [{ type: 'line', x: 0, y: 0, size: 40, rotation: 0, color: '#38bdf8' }] },
        { row: 0, col: 1, shapes: [{ type: 'line', x: 0, y: 0, size: 40, rotation: 45, color: '#38bdf8' }] },
        { row: 0, col: 2, shapes: [{ type: 'line', x: 0, y: 0, size: 40, rotation: 90, color: '#38bdf8' }] },
        // Row 2: Cross rotated 0, 45, 90 deg
        { row: 1, col: 0, shapes: [{ type: 'cross', x: 0, y: 0, size: 32, rotation: 0, color: '#818cf8' }] },
        { row: 1, col: 1, shapes: [{ type: 'cross', x: 0, y: 0, size: 32, rotation: 45, color: '#818cf8' }] },
        { row: 1, col: 2, shapes: [{ type: 'cross', x: 0, y: 0, size: 32, rotation: 90, color: '#818cf8' }] },
        // Row 3: Diamond with dot rotated 0, 45, [ ? ]
        {
          row: 2,
          col: 0,
          shapes: [
            { type: 'diamond', x: 0, y: 0, size: 36, rotation: 0, fill: 'outline', color: '#fbbf24' },
            { type: 'dot', x: 0, y: 0, size: 8, color: '#fbbf24' }
          ]
        },
        {
          row: 2,
          col: 1,
          shapes: [
            { type: 'diamond', x: 0, y: 0, size: 36, rotation: 45, fill: 'outline', color: '#fbbf24' },
            { type: 'dot', x: 0, y: 0, size: 8, color: '#fbbf24' }
          ]
        },
        { row: 2, col: 2, isTarget: true, shapes: [] }
      ],
      options: [
        {
          id: 'A',
          shapes: [
            { type: 'diamond', x: 0, y: 0, size: 36, rotation: 90, fill: 'outline', color: '#fbbf24' },
            { type: 'dot', x: 0, y: 0, size: 8, color: '#fbbf24' }
          ] // Correct
        },
        {
          id: 'B',
          shapes: [
            { type: 'square', x: 0, y: 0, size: 34, rotation: 0, fill: 'outline', color: '#fbbf24' }
          ]
        },
        {
          id: 'C',
          shapes: [
            { type: 'diamond', x: 0, y: 0, size: 36, rotation: 0, fill: 'solid', color: '#fbbf24' }
          ]
        },
        {
          id: 'D',
          shapes: [
            { type: 'cross', x: 0, y: 0, size: 32, rotation: 45, color: '#818cf8' }
          ]
        },
        {
          id: 'E',
          shapes: [
            { type: 'circle', x: 0, y: 0, size: 34, fill: 'outline', color: '#38bdf8' }
          ]
        },
        {
          id: 'F',
          shapes: [
            { type: 'diamond', x: 0, y: 0, size: 36, rotation: 180, fill: 'outline', color: '#f43f5e' }
          ]
        }
      ]
    },
    correctOptionId: 'A'
  }
];

export default function IqTestRunner({ onExit, onFinishTest }) {
  const { user } = useAuth();

  const [itemIndex, setItemIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [thetaEstimate, setThetaEstimate] = useState(0.0); // Mean theta = 0.0 (IQ ~100)
  const [standardError, setStandardError] = useState(0.55);
  const [secondsRemaining, setSecondsRemaining] = useState(25 * 60); // 25-minute global ceiling
  const [isFinished, setIsFinished] = useState(false);

  // Global test countdown timer
  useEffect(() => {
    if (isFinished) return;
    const timer = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setIsFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isFinished]);

  const currentItem = SAMPLE_TEST_ITEMS[itemIndex] || SAMPLE_TEST_ITEMS[0];
  const totalPlannedItems = 15;
  const currentItemNumber = itemIndex + 1;

  // Format time mm:ss
  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleSubmitAnswer = () => {
    if (!selectedOption) return;

    const isCorrect = selectedOption === currentItem.correctOptionId;
    const newAnswers = [
      ...answers,
      {
        itemId: currentItem.id,
        selectedOption,
        isCorrect,
        difficulty: currentItem.difficulty
      }
    ];
    setAnswers(newAnswers);

    // Adaptive theta update simulation (stub for IRT 2PL/3PL Lambda engine)
    const delta = isCorrect ? 0.35 : -0.35;
    const nextTheta = Math.max(-3.0, Math.min(3.0, thetaEstimate + delta));
    const nextSe = Math.max(0.24, standardError * 0.88);
    setThetaEstimate(Math.round(nextTheta * 100) / 100);
    setStandardError(Math.round(nextSe * 100) / 100);

    setSelectedOption(null);

    if (itemIndex + 1 >= SAMPLE_TEST_ITEMS.length || nextSe <= 0.28) {
      setIsFinished(true);
      if (onFinishTest) {
        onFinishTest({
          theta: nextTheta,
          standardError: nextSe,
          answers: newAnswers
        });
      }
    } else {
      setItemIndex((prev) => prev + 1);
    }
  };

  // Convert theta to standardized IQ metric (mean 100, SD 15)
  const currentIqMetric = Math.round(100 + thetaEstimate * 15);

  if (isFinished) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center justify-center p-4">
        <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-8 text-center space-y-6 shadow-2xl">
          <div className="inline-flex p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-3xl">
            🧠
          </div>

          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">
              Session Complete · CAT-IRT Engine
            </span>
            <h1 className="text-3xl font-extrabold text-white">Assessment Calibrated</h1>
            <p className="text-xs text-slate-400">
              Logged in as <span className="text-slate-200 font-semibold">{user?.attributes?.email || 'Student'}</span>
            </p>
          </div>

          <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
              <span className="text-xs text-slate-400">Latent Trait (&theta;):</span>
              <span className="text-sm font-mono font-bold text-indigo-400">
                {thetaEstimate >= 0 ? `+${thetaEstimate.toFixed(2)}` : thetaEstimate.toFixed(2)}
              </span>
            </div>
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
              <span className="text-xs text-slate-400">Standardized IQ Metric:</span>
              <span className="text-xl font-extrabold text-white">
                {currentIqMetric} <span className="text-xs text-slate-400 font-normal">(&mu; = 100, &sigma; = 15)</span>
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">Measurement Error (SE):</span>
              <span className="text-sm font-mono font-bold text-emerald-400">
                ±{standardError.toFixed(2)}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              onClick={onExit}
              className="flex-1 py-3 px-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg transition-all"
            >
              Return to Overview →
            </button>
          </div>
        </div>
      </div>
    );
  }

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
                  CAT-IRT
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Item {currentItemNumber} of ~{totalPlannedItems} · {currentItem.domain}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Global Timer */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono font-semibold text-slate-200">
              <span className="text-amber-400">⏱</span>
              <span>{formatTime(secondsRemaining)}</span>
            </div>

            <button
              onClick={onExit}
              className="text-xs text-slate-400 hover:text-white px-2 py-1 rounded transition-colors"
            >
              Exit
            </button>
          </div>
        </div>
      </header>

      {/* Main Test Content */}
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-6 flex flex-col items-center justify-between">
        {/* Adaptive Calibration Status Bar */}
        <div className="w-full flex items-center justify-between bg-slate-900/80 border border-slate-800 rounded-xl px-4 py-2.5 mb-6 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>IRT Engine: Calibrating Item Information Function</span>
          </div>
          <div className="font-mono text-indigo-300 font-semibold">
            SE(&theta;): ±{standardError.toFixed(2)}
          </div>
        </div>

        {/* Matrix Diagram Component */}
        <div className="w-full flex-1 flex flex-col items-center justify-center">
          <MatrixGridDiagram
            matrixSpec={currentItem.matrixSpec}
            selectedOption={selectedOption}
            onSelectOption={(optId) => setSelectedOption(optId)}
            interactive={true}
          />
        </div>

        {/* Action Bottom Bar */}
        <div className="w-full max-w-xl mt-6 pt-4 border-t border-slate-800 flex items-center justify-between">
          <span className="text-xs text-slate-500">
            {selectedOption ? 'Option chosen. Click confirm to proceed.' : 'Select an option above to continue.'}
          </span>
          <button
            type="button"
            disabled={!selectedOption}
            onClick={handleSubmitAnswer}
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-xs rounded-xl shadow-lg shadow-indigo-600/20 transition-all flex items-center gap-2"
          >
            <span>Confirm & Next Item →</span>
          </button>
        </div>
      </main>
    </div>
  );
}
