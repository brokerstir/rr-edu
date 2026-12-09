import { useId } from 'react';

/**
 * MatrixGridDiagram.jsx
 *
 * Declarative SVG renderer for Raven-style progressive matrix puzzles
 * (3x3 and 2x2 grids) and multiple-choice answer option tiles (A-F).
 * Designed to match the dark-slate & indigo/emerald aesthetic.
 */

// Helper to render individual declarative shape primitives
function renderShape(shape, cellCenterX, cellCenterY, patternMap, index, coordScale = 1, isPercentCoords = false) {
  const {
    type = 'circle',
    x = 0,
    y = 0,
    size = 28,
    rotation = 0,
    fill = 'solid',
    color = '#818cf8',
    strokeWidth = 2
  } = shape;

  // Support both centered offsets ([-50, 50]) and [0, 100] cell-percent coordinates
  const rawDx = isPercentCoords ? x - 50 : (Math.abs(x) > 40 && x > 0 ? x - 50 : x);
  const rawDy = isPercentCoords ? y - 50 : (Math.abs(y) > 40 && y > 0 ? y - 50 : y);
  const cx = cellCenterX + rawDx * coordScale;
  const cy = cellCenterY + rawDy * coordScale;

  const rotTransform = rotation ? `rotate(${rotation} ${cx} ${cy})` : undefined;

  let fillValue = color;
  if (fill === 'none' || fill === 'outline') {
    fillValue = 'none';
  } else if (fill === 'striped') {
    const patternId = patternMap[color] || 'matrix-stripe-default';
    fillValue = `url(#${patternId})`;
  }

  const strokeColor = color;
  const key = `shape-${type}-${index}`;

  switch (type) {
    case 'circle':
      return (
        <circle
          key={key}
          cx={cx}
          cy={cy}
          r={size / 2}
          fill={fillValue}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          transform={rotTransform}
        />
      );

    case 'square':
      return (
        <rect
          key={key}
          x={cx - size / 2}
          y={cy - size / 2}
          width={size}
          height={size}
          rx={2}
          fill={fillValue}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          transform={rotTransform}
        />
      );

    case 'diamond': {
      const half = size / 2;
      const points = `${cx},${cy - half} ${cx + half},${cy} ${cx},${cy + half} ${cx - half},${cy}`;
      return (
        <polygon
          key={key}
          points={points}
          fill={fillValue}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          transform={rotTransform}
        />
      );
    }

    case 'triangle': {
      // Equilateral-like triangle centered at (cx, cy)
      const half = size / 2;
      const topY = cy - 0.58 * size;
      const botY = cy + 0.29 * size;
      const points = `${cx},${topY} ${cx + half},${botY} ${cx - half},${botY}`;
      return (
        <polygon
          key={key}
          points={points}
          fill={fillValue}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          transform={rotTransform}
        />
      );
    }

    case 'line': {
      return (
        <line
          key={key}
          x1={cx - size / 2}
          y1={cy}
          x2={cx + size / 2}
          y2={cy}
          stroke={strokeColor}
          strokeWidth={strokeWidth || 3}
          strokeLinecap="round"
          transform={rotTransform}
        />
      );
    }

    case 'dot':
      return (
        <circle
          key={key}
          cx={cx}
          cy={cy}
          r={size ? Math.max(size / 4, 3.5) : 4}
          fill={fill === 'outline' ? '#0b0f19' : color}
          stroke={fill === 'outline' ? color : undefined}
          strokeWidth={fill === 'outline' ? 1.8 : undefined}
        />
      );

    case 'cross': {
      const half = size / 2;
      return (
        <g
          key={key}
          transform={rotTransform}
          stroke={strokeColor}
          strokeWidth={strokeWidth || 2.5}
          strokeLinecap="round"
        >
          <line x1={cx - half} y1={cy} x2={cx + half} y2={cy} />
          <line x1={cx} y1={cy - half} x2={cx} y2={cy + half} />
        </g>
      );
    }

    default:
      return null;
  }
}

export default function MatrixGridDiagram({
  matrixSpec,
  spec,
  selectedOption = null,
  onSelectOption = null,
  interactive = true,
  className = ''
}) {
  const uniqueId = useId().replace(/:/g, '');
  const activeSpec = spec || matrixSpec;

  if (!activeSpec) return null;

  const gridSize = activeSpec.gridSize === 2 ? 2 : 3;
  const totalCells = gridSize * gridSize;

  // Build cells array
  const rawCells = activeSpec.cells || [];
  const cells = [];

  for (let r = 0; r < gridSize; r++) {
    for (let c = 0; c < gridSize; c++) {
      const idx = r * gridSize + c;
      const cellSpec =
        rawCells.find((item) => item && item.row === r && item.col === c) ||
        rawCells[idx] ||
        {};
      const isTarget =
        cellSpec.isTarget ||
        (idx === totalCells - 1 && (!cellSpec.shapes || cellSpec.shapes.length === 0));

      cells.push({
        row: r,
        col: c,
        index: idx,
        isTarget,
        shapes: cellSpec.shapes || []
      });
    }
  }

  const options = activeSpec.options || [];

  // Detect whether shapes use [0, 100] cell-percent coordinates (e.g. iqItemBank.js) vs centered offsets (0, 0)
  const allShapes = [
    ...cells.flatMap((c) => c.shapes || []),
    ...options.flatMap((o) => o.shapes || [])
  ];
  const isPercentCoords =
    allShapes.length > 0 &&
    allShapes.every((s) => (s.x ?? 0) >= 10 && (s.y ?? 0) >= 10) &&
    allShapes.some((s) => (s.x ?? 0) > 20 || (s.y ?? 0) > 20);

  // Collect unique colors used in striped fills to create dynamic patterns
  const stripedColors = new Set();
  const checkShapes = (shapes) => {
    shapes?.forEach((s) => {
      if (s.fill === 'striped' && s.color) stripedColors.add(s.color);
    });
  };
  cells.forEach((c) => checkShapes(c.shapes));
  options.forEach((o) => checkShapes(o.shapes));
  stripedColors.add('#818cf8');
  stripedColors.add('#38bdf8');
  stripedColors.add('#34d399');

  const patternMap = {};
  Array.from(stripedColors).forEach((col, i) => {
    patternMap[col] = `stripe-${uniqueId}-${i}`;
  });

  // Cell dimensions in SVG coordinates
  const cellSize = 100;
  const cellGap = 8;
  const padding = 12;
  const matrixSvgWidth = gridSize * cellSize + (gridSize - 1) * cellGap + padding * 2;
  const matrixSvgHeight = matrixSvgWidth;

  return (
    <div className={`w-full max-w-xl mx-auto flex flex-col items-center select-none ${className}`}>
      {/* Matrix Header / Question Prompt */}
      {activeSpec.title && (
        <div className="w-full text-left mb-3">
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">
            {activeSpec.title}
          </span>
          {activeSpec.subtitle && (
            <p className="text-xs text-slate-400 mt-0.5">{activeSpec.subtitle}</p>
          )}
        </div>
      )}

      {/* Main Matrix SVG Container */}
      <div className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-3 sm:p-4 shadow-2xl flex items-center justify-center">
        <svg
          viewBox={`0 0 ${matrixSvgWidth} ${matrixSvgHeight}`}
          className="w-full max-w-[340px] sm:max-w-[380px] h-auto drop-shadow-md"
          role="img"
          aria-label="Progressive Matrix Grid"
        >
          {/* Pattern Definitions for striped fills */}
          <defs>
            {Object.entries(patternMap).map(([color, patId]) => (
              <pattern
                key={patId}
                id={patId}
                patternUnits="userSpaceOnUse"
                width="7"
                height="7"
                patternTransform="rotate(45)"
              >
                <line
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="7"
                  stroke={color}
                  strokeWidth="2.4"
                />
              </pattern>
            ))}
          </defs>

          {/* Render Each Cell in Grid */}
          {cells.map((cell) => {
            const x = padding + cell.col * (cellSize + cellGap);
            const y = padding + cell.row * (cellSize + cellGap);
            const cx = x + cellSize / 2;
            const cy = y + cellSize / 2;

            if (cell.isTarget) {
              return (
                <g key={`cell-${cell.index}`}>
                  {/* Highlighted ? Target Cell */}
                  <rect
                    x={x}
                    y={y}
                    width={cellSize}
                    height={cellSize}
                    rx={10}
                    fill="#0f172a"
                    stroke="#6366f1"
                    strokeWidth="2"
                    strokeDasharray="5 3"
                    className="transition-all"
                  />
                  {/* Subtle inner glow */}
                  <rect
                    x={x + 3}
                    y={y + 3}
                    width={cellSize - 6}
                    height={cellSize - 6}
                    rx={8}
                    fill="rgba(99, 102, 241, 0.06)"
                  />
                  <text
                    x={cx}
                    y={cy}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="#818cf8"
                    fontSize="32"
                    fontWeight="800"
                    fontFamily="system-ui, -apple-system, sans-serif"
                    className="select-none drop-shadow"
                  >
                    ?
                  </text>
                  <text
                    x={cx}
                    y={cy + 26}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="#64748b"
                    fontSize="9"
                    fontWeight="600"
                    letterSpacing="0.08em"
                    fontFamily="system-ui, -apple-system, sans-serif"
                  >
                    TARGET
                  </text>
                </g>
              );
            }

            return (
              <g key={`cell-${cell.index}`}>
                {/* Standard Matrix Cell */}
                <rect
                  x={x}
                  y={y}
                  width={cellSize}
                  height={cellSize}
                  rx={10}
                  fill="#0b0f19"
                  stroke="#1e293b"
                  strokeWidth="1.5"
                />
                {/* Shapes inside this cell */}
                {cell.shapes.map((shape, sIdx) =>
                  renderShape(shape, cx, cy, patternMap, sIdx, 1, isPercentCoords)
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Multiple-Choice Option Tiles (A through F) */}
      {options.length > 0 && (
        <div className="w-full mt-6 space-y-2.5">
          <div className="flex items-center justify-between text-xs text-slate-400 font-medium px-1">
            <span>Select the missing tile:</span>
            {selectedOption && (
              <span className="text-indigo-400 font-semibold">
                Option {selectedOption} selected
              </span>
            )}
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 sm:gap-3">
            {options.map((opt) => {
              const isSelected = selectedOption === opt.id;
              const tileSize = 70;
              const tilePadding = 6;
              const tileSvgSize = tileSize + tilePadding * 2;
              const cx = tileSvgSize / 2;
              const cy = tileSvgSize / 2;

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={!interactive}
                  onClick={() => onSelectOption && onSelectOption(opt.id)}
                  aria-label={`Option ${opt.id}`}
                  className={`relative flex flex-col items-center justify-center p-2 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-950/60 border-indigo-500 ring-2 ring-indigo-500/40 shadow-lg shadow-indigo-500/10 scale-102'
                      : 'bg-slate-900/90 border-slate-800 hover:border-slate-700 hover:bg-slate-800/60'
                  } ${!interactive ? 'cursor-default' : ''}`}
                >
                  {/* Option Badge */}
                  <div
                    className={`absolute top-1.5 left-2 text-[10px] font-bold px-1.5 py-0.5 rounded ${
                      isSelected
                        ? 'bg-indigo-500 text-white shadow-sm'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {opt.id}
                  </div>

                  {/* Option Tile SVG */}
                  <svg
                    viewBox={`0 0 ${tileSvgSize} ${tileSvgSize}`}
                    className="w-14 h-14 sm:w-16 sm:h-16 mt-2"
                  >
                    <defs>
                      {Object.entries(patternMap).map(([color, patId]) => (
                        <pattern
                          key={`opt-${opt.id}-${patId}`}
                          id={`opt-${opt.id}-${patId}`}
                          patternUnits="userSpaceOnUse"
                          width="7"
                          height="7"
                          patternTransform="rotate(45)"
                        >
                          <line
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="7"
                            stroke={color}
                            strokeWidth="2.4"
                          />
                        </pattern>
                      ))}
                    </defs>

                    {/* Shapes for this option */}
                    {opt.shapes?.map((shape, sIdx) => {
                      // Scale down shape size slightly for compact tile view
                      const scaledShape = {
                        ...shape,
                        size: (shape.size || 28) * 0.75,
                        fill: shape.fill === 'striped' ? 'striped' : shape.fill
                      };
                      const optPatternMap = {};
                      Object.entries(patternMap).forEach(([color, patId]) => {
                        optPatternMap[color] = `opt-${opt.id}-${patId}`;
                      });
                      return renderShape(scaledShape, cx, cy, optPatternMap, sIdx, 0.75, isPercentCoords);
                    })}
                  </svg>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
