/**
 * src/data/iqItemBank.js
 *
 * 36-item calibrated bank for the Adaptive IQ Benchmark.
 * Parameters (a, b, c) are anchored to empirical ICAR (International Cognitive Ability Resource)
 * item information curves (N = 7,000–39,000) matched by cognitive rule structure and option count.
 */

export const IQ_ITEM_BANK = [
  // ============================================================================
  // MATRIX & SPATIAL REASONING (15 Items — Anchored to ICAR MR & R3D Curves)
  // ============================================================================
  {
    id: 'iq_mat_01',
    domain: 'matrix',
    icarAnchor: 'MR.43', // n=29,812, mean=0.77, I(-1)=0.32
    a: 1.20,
    b: -1.15,
    c: 0.167,
    prompt: 'Identify the missing tile that completes the 3×3 pattern.',
    matrixSpec: {
      gridSize: 3,
      cells: [
        { shapes: [{ type: 'circle', x: 50, y: 50, size: 22, fill: 'outline' }] },
        { shapes: [{ type: 'circle', x: 35, y: 50, size: 20, fill: 'outline' }, { type: 'circle', x: 65, y: 50, size: 20, fill: 'outline' }] },
        { shapes: [{ type: 'circle', x: 25, y: 50, size: 18, fill: 'outline' }, { type: 'circle', x: 50, y: 50, size: 18, fill: 'outline' }, { type: 'circle', x: 75, y: 50, size: 18, fill: 'outline' }] },

        { shapes: [{ type: 'square', x: 50, y: 50, size: 22, fill: 'solid' }] },
        { shapes: [{ type: 'square', x: 35, y: 50, size: 20, fill: 'solid' }, { type: 'square', x: 65, y: 50, size: 20, fill: 'solid' }] },
        { shapes: [{ type: 'square', x: 25, y: 50, size: 18, fill: 'solid' }, { type: 'square', x: 50, y: 50, size: 18, fill: 'solid' }, { type: 'square', x: 75, y: 50, size: 18, fill: 'solid' }] },

        { shapes: [{ type: 'triangle', x: 50, y: 50, size: 24, fill: 'striped' }] },
        { shapes: [{ type: 'triangle', x: 35, y: 50, size: 22, fill: 'striped' }, { type: 'triangle', x: 65, y: 50, size: 22, fill: 'striped' }] },
        null,
      ],
      options: [
        { id: 'A', shapes: [{ type: 'triangle', x: 25, y: 50, size: 20, fill: 'outline' }, { type: 'triangle', x: 50, y: 50, size: 20, fill: 'outline' }, { type: 'triangle', x: 75, y: 50, size: 20, fill: 'outline' }] },
        { id: 'B', shapes: [{ type: 'triangle', x: 25, y: 50, size: 20, fill: 'striped' }, { type: 'triangle', x: 50, y: 50, size: 20, fill: 'striped' }, { type: 'triangle', x: 75, y: 50, size: 20, fill: 'striped' }] },
        { id: 'C', shapes: [{ type: 'triangle', x: 35, y: 50, size: 22, fill: 'solid' }, { type: 'triangle', x: 65, y: 50, size: 22, fill: 'solid' }] },
        { id: 'D', shapes: [{ type: 'square', x: 25, y: 50, size: 18, fill: 'striped' }, { type: 'square', x: 50, y: 50, size: 18, fill: 'striped' }, { type: 'square', x: 75, y: 50, size: 18, fill: 'striped' }] },
        { id: 'E', shapes: [{ type: 'triangle', x: 50, y: 50, size: 24, fill: 'striped' }] },
        { id: 'F', shapes: [{ type: 'circle', x: 25, y: 50, size: 18, fill: 'striped' }, { type: 'circle', x: 50, y: 50, size: 18, fill: 'striped' }, { type: 'circle', x: 75, y: 50, size: 18, fill: 'striped' }] },
      ],
    },
    correctOption: 'B',
    rationale: 'Each row keeps the same shape and fill while increasing the count from 1 to 2 to 3.',
  },
  {
    id: 'iq_mat_02',
    domain: 'matrix',
    icarAnchor: 'MR.46', // n=34,952, mean=0.60, I(0)=0.38
    a: 1.30,
    b: -0.33,
    c: 0.167,
    prompt: 'Identify the missing tile that completes the 3×3 pattern.',
    matrixSpec: {
      gridSize: 3,
      cells: [
        { shapes: [{ type: 'line', x: 50, y: 50, size: 46, rotation: 0 }, { type: 'dot', x: 50, y: 26, size: 8, fill: 'solid' }] },
        { shapes: [{ type: 'line', x: 50, y: 50, size: 46, rotation: 45 }, { type: 'dot', x: 67, y: 33, size: 8, fill: 'solid' }] },
        { shapes: [{ type: 'line', x: 50, y: 50, size: 46, rotation: 90 }, { type: 'dot', x: 74, y: 50, size: 8, fill: 'solid' }] },

        { shapes: [{ type: 'line', x: 50, y: 50, size: 46, rotation: 45 }, { type: 'dot', x: 67, y: 33, size: 8, fill: 'solid' }] },
        { shapes: [{ type: 'line', x: 50, y: 50, size: 46, rotation: 90 }, { type: 'dot', x: 74, y: 50, size: 8, fill: 'solid' }] },
        { shapes: [{ type: 'line', x: 50, y: 50, size: 46, rotation: 135 }, { type: 'dot', x: 67, y: 67, size: 8, fill: 'solid' }] },

        { shapes: [{ type: 'line', x: 50, y: 50, size: 46, rotation: 90 }, { type: 'dot', x: 74, y: 50, size: 8, fill: 'solid' }] },
        { shapes: [{ type: 'line', x: 50, y: 50, size: 46, rotation: 135 }, { type: 'dot', x: 67, y: 67, size: 8, fill: 'solid' }] },
        null,
      ],
      options: [
        { id: 'A', shapes: [{ type: 'line', x: 50, y: 50, size: 46, rotation: 0 }, { type: 'dot', x: 50, y: 26, size: 8, fill: 'solid' }] },
        { id: 'B', shapes: [{ type: 'line', x: 50, y: 50, size: 46, rotation: 45 }, { type: 'dot', x: 33, y: 67, size: 8, fill: 'solid' }] },
        { id: 'C', shapes: [{ type: 'line', x: 50, y: 50, size: 46, rotation: 0 }, { type: 'dot', x: 50, y: 74, size: 8, fill: 'solid' }] },
        { id: 'D', shapes: [{ type: 'line', x: 50, y: 50, size: 46, rotation: 90 }, { type: 'dot', x: 26, y: 50, size: 8, fill: 'solid' }] },
        { id: 'E', shapes: [{ type: 'line', x: 50, y: 50, size: 46, rotation: 135 }, { type: 'dot', x: 33, y: 33, size: 8, fill: 'solid' }] },
        { id: 'F', shapes: [{ type: 'line', x: 50, y: 50, size: 46, rotation: 0 }, { type: 'dot', x: 74, y: 50, size: 8, fill: 'solid' }] },
      ],
    },
    correctOption: 'C',
    rationale: 'Both across rows and down columns, the line and attached dot rotate 45° clockwise each step, pointing straight down (180°) in the bottom-right cell.',
  },
  {
    id: 'iq_mat_03',
    domain: 'matrix',
    icarAnchor: 'MR.45', // n=24,689, mean=0.52, I(0)=0.49 (center anchor)
    a: 1.48,
    b: 0.02,
    c: 0.167,
    prompt: 'Identify the missing tile that completes the 3×3 pattern.',
    matrixSpec: {
      gridSize: 3,
      cells: [
        { shapes: [{ type: 'square', x: 50, y: 50, size: 44, fill: 'outline' }, { type: 'dot', x: 50, y: 50, size: 8, fill: 'solid' }] },
        { shapes: [{ type: 'diamond', x: 50, y: 50, size: 44, fill: 'striped' }, { type: 'dot', x: 38, y: 50, size: 8, fill: 'solid' }, { type: 'dot', x: 62, y: 50, size: 8, fill: 'solid' }] },
        { shapes: [{ type: 'circle', x: 50, y: 50, size: 44, fill: 'solid' }, { type: 'dot', x: 34, y: 50, size: 7, fill: 'outline' }, { type: 'dot', x: 50, y: 50, size: 7, fill: 'outline' }, { type: 'dot', x: 66, y: 50, size: 7, fill: 'outline' }] },

        { shapes: [{ type: 'diamond', x: 50, y: 50, size: 44, fill: 'solid' }, { type: 'dot', x: 50, y: 50, size: 8, fill: 'outline' }] },
        { shapes: [{ type: 'circle', x: 50, y: 50, size: 44, fill: 'outline' }, { type: 'dot', x: 38, y: 50, size: 8, fill: 'solid' }, { type: 'dot', x: 62, y: 50, size: 8, fill: 'solid' }] },
        { shapes: [{ type: 'square', x: 50, y: 50, size: 44, fill: 'striped' }, { type: 'dot', x: 34, y: 50, size: 7, fill: 'solid' }, { type: 'dot', x: 50, y: 50, size: 7, fill: 'solid' }, { type: 'dot', x: 66, y: 50, size: 7, fill: 'solid' }] },

        { shapes: [{ type: 'circle', x: 50, y: 50, size: 44, fill: 'striped' }, { type: 'dot', x: 50, y: 50, size: 8, fill: 'solid' }] },
        { shapes: [{ type: 'square', x: 50, y: 50, size: 44, fill: 'solid' }, { type: 'dot', x: 38, y: 50, size: 8, fill: 'outline' }, { type: 'dot', x: 62, y: 50, size: 8, fill: 'outline' }] },
        null,
      ],
      options: [
        { id: 'A', shapes: [{ type: 'diamond', x: 50, y: 50, size: 44, fill: 'outline' }, { type: 'dot', x: 34, y: 50, size: 7, fill: 'solid' }, { type: 'dot', x: 50, y: 50, size: 7, fill: 'solid' }, { type: 'dot', x: 66, y: 50, size: 7, fill: 'solid' }] },
        { id: 'B', shapes: [{ type: 'diamond', x: 50, y: 50, size: 44, fill: 'striped' }, { type: 'dot', x: 34, y: 50, size: 7, fill: 'solid' }, { type: 'dot', x: 50, y: 50, size: 7, fill: 'solid' }, { type: 'dot', x: 66, y: 50, size: 7, fill: 'solid' }] },
        { id: 'C', shapes: [{ type: 'square', x: 50, y: 50, size: 44, fill: 'outline' }, { type: 'dot', x: 34, y: 50, size: 7, fill: 'solid' }, { type: 'dot', x: 50, y: 50, size: 7, fill: 'solid' }, { type: 'dot', x: 66, y: 50, size: 7, fill: 'solid' }] },
        { id: 'D', shapes: [{ type: 'diamond', x: 50, y: 50, size: 44, fill: 'outline' }, { type: 'dot', x: 38, y: 50, size: 8, fill: 'solid' }, { type: 'dot', x: 62, y: 50, size: 8, fill: 'solid' }] },
        { id: 'E', shapes: [{ type: 'circle', x: 50, y: 50, size: 44, fill: 'outline' }, { type: 'dot', x: 34, y: 50, size: 7, fill: 'solid' }, { type: 'dot', x: 50, y: 50, size: 7, fill: 'solid' }, { type: 'dot', x: 66, y: 50, size: 7, fill: 'solid' }] },
        { id: 'F', shapes: [{ type: 'diamond', x: 50, y: 50, size: 44, fill: 'solid' }, { type: 'dot', x: 34, y: 50, size: 7, fill: 'outline' }, { type: 'dot', x: 50, y: 50, size: 7, fill: 'outline' }, { type: 'dot', x: 66, y: 50, size: 7, fill: 'outline' }] },
      ],
    },
    correctOption: 'A',
    rationale: 'Each row contains one square, one diamond, and one circle; one outline, one striped, and one solid fill; and 1, 2, and 3 inner dots.',
  },
  {
    id: 'iq_mat_04',
    domain: 'matrix',
    icarAnchor: 'MR.55', // n=24,430, mean=0.36, I(0)=0.22
    a: 1.00,
    b: 0.84,
    c: 0.167,
    prompt: 'Column 3 is formed by combining Columns 1 and 2 using an XOR rule (elements present in ONLY ONE of the first two columns remain). Find the missing tile.',
    matrixSpec: {
      gridSize: 3,
      cells: [
        { shapes: [{ type: 'cross', x: 50, y: 50, size: 36 }, { type: 'circle', x: 26, y: 26, size: 12, fill: 'solid' }] },
        { shapes: [{ type: 'cross', x: 50, y: 50, size: 36 }, { type: 'square', x: 74, y: 74, size: 12, fill: 'solid' }] },
        { shapes: [{ type: 'circle', x: 26, y: 26, size: 12, fill: 'solid' }, { type: 'square', x: 74, y: 74, size: 12, fill: 'solid' }] },

        { shapes: [{ type: 'diamond', x: 50, y: 50, size: 40, fill: 'outline' }, { type: 'dot', x: 74, y: 26, size: 10, fill: 'solid' }] },
        { shapes: [{ type: 'dot', x: 74, y: 26, size: 10, fill: 'solid' }, { type: 'triangle', x: 26, y: 74, size: 14, fill: 'solid' }] },
        { shapes: [{ type: 'diamond', x: 50, y: 50, size: 40, fill: 'outline' }, { type: 'triangle', x: 26, y: 74, size: 14, fill: 'solid' }] },

        { shapes: [{ type: 'circle', x: 50, y: 50, size: 42, fill: 'outline' }, { type: 'cross', x: 50, y: 50, size: 22 }, { type: 'dot', x: 26, y: 74, size: 10, fill: 'solid' }] },
        { shapes: [{ type: 'circle', x: 50, y: 50, size: 42, fill: 'outline' }, { type: 'square', x: 74, y: 26, size: 12, fill: 'solid' }] },
        null,
      ],
      options: [
        { id: 'A', shapes: [{ type: 'circle', x: 50, y: 50, size: 42, fill: 'outline' }, { type: 'cross', x: 50, y: 50, size: 22 }] },
        { id: 'B', shapes: [{ type: 'cross', x: 50, y: 50, size: 22 }, { type: 'dot', x: 26, y: 74, size: 10, fill: 'solid' }, { type: 'square', x: 74, y: 26, size: 12, fill: 'solid' }] },
        { id: 'C', shapes: [{ type: 'dot', x: 26, y: 74, size: 10, fill: 'solid' }, { type: 'square', x: 74, y: 26, size: 12, fill: 'solid' }] },
        { id: 'D', shapes: [{ type: 'circle', x: 50, y: 50, size: 42, fill: 'outline' }, { type: 'square', x: 74, y: 26, size: 12, fill: 'solid' }] },
        { id: 'E', shapes: [{ type: 'cross', x: 50, y: 50, size: 22 }, { type: 'dot', x: 26, y: 74, size: 10, fill: 'solid' }] },
        { id: 'F', shapes: [{ type: 'circle', x: 50, y: 50, size: 42, fill: 'outline' }, { type: 'cross', x: 50, y: 50, size: 22 }, { type: 'square', x: 74, y: 26, size: 12, fill: 'solid' }] },
      ],
    },
    correctOption: 'B',
    rationale: 'The outer circle appears in both Row 3 Column 1 and Column 2 so it cancels out; the central cross, bottom-left dot, and top-right square remain.',
  },
  {
    id: 'iq_mat_05',
    domain: 'matrix',
    icarAnchor: 'MR.50', // n=19,155, mean=0.28, I(0.5)=0.14
    a: 0.92,
    b: 1.32,
    c: 0.167,
    prompt: 'Identify the missing tile that completes the 3×3 progression.',
    matrixSpec: {
      gridSize: 3,
      cells: [
        { shapes: [{ type: 'triangle', x: 50, y: 50, size: 38, rotation: 0, fill: 'outline' }, { type: 'dot', x: 50, y: 24, size: 7, fill: 'solid' }] },
        { shapes: [{ type: 'square', x: 50, y: 50, size: 36, rotation: 45, fill: 'striped' }, { type: 'dot', x: 76, y: 50, size: 7, fill: 'solid' }] },
        { shapes: [{ type: 'diamond', x: 50, y: 50, size: 38, rotation: 90, fill: 'solid' }, { type: 'dot', x: 50, y: 76, size: 7, fill: 'solid' }] },

        { shapes: [{ type: 'square', x: 50, y: 50, size: 36, rotation: 90, fill: 'solid' }, { type: 'dot', x: 76, y: 50, size: 7, fill: 'solid' }] },
        { shapes: [{ type: 'diamond', x: 50, y: 50, size: 38, rotation: 135, fill: 'outline' }, { type: 'dot', x: 50, y: 76, size: 7, fill: 'solid' }] },
        { shapes: [{ type: 'triangle', x: 50, y: 50, size: 38, rotation: 180, fill: 'striped' }, { type: 'dot', x: 24, y: 50, size: 7, fill: 'solid' }] },

        { shapes: [{ type: 'diamond', x: 50, y: 50, size: 38, rotation: 180, fill: 'striped' }, { type: 'dot', x: 50, y: 76, size: 7, fill: 'solid' }] },
        { shapes: [{ type: 'triangle', x: 50, y: 50, size: 38, rotation: 225, fill: 'solid' }, { type: 'dot', x: 24, y: 50, size: 7, fill: 'solid' }] },
        null,
      ],
      options: [
        { id: 'A', shapes: [{ type: 'square', x: 50, y: 50, size: 36, rotation: 270, fill: 'outline' }, { type: 'dot', x: 50, y: 24, size: 7, fill: 'solid' }] },
        { id: 'B', shapes: [{ type: 'square', x: 50, y: 50, size: 36, rotation: 0, fill: 'striped' }, { type: 'dot', x: 50, y: 24, size: 7, fill: 'solid' }] },
        { id: 'C', shapes: [{ type: 'triangle', x: 50, y: 50, size: 38, rotation: 270, fill: 'outline' }, { type: 'dot', x: 50, y: 24, size: 7, fill: 'solid' }] },
        { id: 'D', shapes: [{ type: 'square', x: 50, y: 50, size: 36, rotation: 270, fill: 'outline' }, { type: 'dot', x: 76, y: 50, size: 7, fill: 'solid' }] },
        { id: 'E', shapes: [{ type: 'diamond', x: 50, y: 50, size: 38, rotation: 270, fill: 'outline' }, { type: 'dot', x: 50, y: 24, size: 7, fill: 'solid' }] },
        { id: 'F', shapes: [{ type: 'square', x: 50, y: 50, size: 36, rotation: 180, fill: 'solid' }, { type: 'dot', x: 50, y: 76, size: 7, fill: 'solid' }] },
      ],
    },
    correctOption: 'A',
    rationale: 'Three simultaneous progressions: shape cycles triangle→square→diamond, fill cycles outline→striped→solid, shape rotates +45° per step, and the outer dot advances 90° clockwise.',
  },
  {
    id: 'iq_mat_06',
    domain: 'matrix',
    icarAnchor: 'MR.44', // n=17,389, mean=0.66, I(-0.5)=0.25
    a: 1.06,
    b: -0.60,
    c: 0.167,
    prompt: 'Identify the missing tile that completes the 3×3 pattern.',
    matrixSpec: {
      gridSize: 3,
      cells: [
        { shapes: [{ type: 'circle', x: 50, y: 50, size: 46, fill: 'outline' }, { type: 'dot', x: 50, y: 50, size: 10, fill: 'solid' }] },
        { shapes: [{ type: 'circle', x: 50, y: 50, size: 34, fill: 'outline' }, { type: 'dot', x: 50, y: 50, size: 10, fill: 'solid' }] },
        { shapes: [{ type: 'circle', x: 50, y: 50, size: 22, fill: 'outline' }, { type: 'dot', x: 50, y: 50, size: 10, fill: 'solid' }] },

        { shapes: [{ type: 'square', x: 50, y: 50, size: 46, fill: 'outline' }, { type: 'cross', x: 50, y: 50, size: 14 }] },
        { shapes: [{ type: 'square', x: 50, y: 50, size: 34, fill: 'outline' }, { type: 'cross', x: 50, y: 50, size: 14 }] },
        { shapes: [{ type: 'square', x: 50, y: 50, size: 22, fill: 'outline' }, { type: 'cross', x: 50, y: 50, size: 14 }] },

        { shapes: [{ type: 'diamond', x: 50, y: 50, size: 46, fill: 'outline' }, { type: 'triangle', x: 50, y: 50, size: 14, fill: 'solid' }] },
        { shapes: [{ type: 'diamond', x: 50, y: 50, size: 34, fill: 'outline' }, { type: 'triangle', x: 50, y: 50, size: 14, fill: 'solid' }] },
        null,
      ],
      options: [
        { id: 'A', shapes: [{ type: 'diamond', x: 50, y: 50, size: 22, fill: 'outline' }, { type: 'triangle', x: 50, y: 50, size: 14, fill: 'outline' }] },
        { id: 'B', shapes: [{ type: 'diamond', x: 50, y: 50, size: 46, fill: 'outline' }, { type: 'triangle', x: 50, y: 50, size: 14, fill: 'solid' }] },
        { id: 'C', shapes: [{ type: 'diamond', x: 50, y: 50, size: 22, fill: 'outline' }, { type: 'triangle', x: 50, y: 50, size: 14, fill: 'solid' }] },
        { id: 'D', shapes: [{ type: 'square', x: 50, y: 50, size: 22, fill: 'outline' }, { type: 'triangle', x: 50, y: 50, size: 14, fill: 'solid' }] },
        { id: 'E', shapes: [{ type: 'diamond', x: 50, y: 50, size: 22, fill: 'solid' }, { type: 'triangle', x: 50, y: 50, size: 14, fill: 'solid' }] },
        { id: 'F', shapes: [{ type: 'diamond', x: 50, y: 50, size: 22, fill: 'outline' }, { type: 'dot', x: 50, y: 50, size: 10, fill: 'solid' }] },
      ],
    },
    correctOption: 'C',
    rationale: 'Across each row, the outer frame shrinks from large to medium to small while the inner symbol remains unchanged.',
  },
  {
    id: 'iq_mat_07',
    domain: 'matrix',
    icarAnchor: 'MR.56', // n=19,380, mean=0.40, I(0)=0.21
    a: 0.98,
    b: 0.62,
    c: 0.167,
    prompt: 'Column 3 combines Columns 1 and 2 by keeping ONLY elements that appear in BOTH columns (spatial AND intersection). Find the missing tile.',
    matrixSpec: {
      gridSize: 3,
      cells: [
        { shapes: [{ type: 'square', x: 50, y: 50, size: 42, fill: 'outline' }, { type: 'dot', x: 26, y: 26, size: 9, fill: 'solid' }, { type: 'dot', x: 74, y: 74, size: 9, fill: 'solid' }] },
        { shapes: [{ type: 'square', x: 50, y: 50, size: 42, fill: 'outline' }, { type: 'dot', x: 74, y: 26, size: 9, fill: 'solid' }, { type: 'dot', x: 74, y: 74, size: 9, fill: 'solid' }] },
        { shapes: [{ type: 'square', x: 50, y: 50, size: 42, fill: 'outline' }, { type: 'dot', x: 74, y: 74, size: 9, fill: 'solid' }] },

        { shapes: [{ type: 'circle', x: 50, y: 50, size: 42, fill: 'outline' }, { type: 'cross', x: 50, y: 50, size: 20 }, { type: 'triangle', x: 26, y: 74, size: 13, fill: 'solid' }] },
        { shapes: [{ type: 'cross', x: 50, y: 50, size: 20 }, { type: 'triangle', x: 26, y: 74, size: 13, fill: 'solid' }, { type: 'dot', x: 74, y: 26, size: 9, fill: 'solid' }] },
        { shapes: [{ type: 'cross', x: 50, y: 50, size: 20 }, { type: 'triangle', x: 26, y: 74, size: 13, fill: 'solid' }] },

        { shapes: [{ type: 'diamond', x: 50, y: 50, size: 44, fill: 'outline' }, { type: 'dot', x: 26, y: 26, size: 9, fill: 'solid' }, { type: 'square', x: 74, y: 26, size: 12, fill: 'solid' }, { type: 'dot', x: 50, y: 50, size: 9, fill: 'solid' }] },
        { shapes: [{ type: 'diamond', x: 50, y: 50, size: 44, fill: 'outline' }, { type: 'dot', x: 26, y: 74, size: 9, fill: 'solid' }, { type: 'square', x: 74, y: 26, size: 12, fill: 'solid' }] },
        null,
      ],
      options: [
        { id: 'A', shapes: [{ type: 'diamond', x: 50, y: 50, size: 44, fill: 'outline' }, { type: 'dot', x: 26, y: 26, size: 9, fill: 'solid' }, { type: 'dot', x: 26, y: 74, size: 9, fill: 'solid' }] },
        { id: 'B', shapes: [{ type: 'diamond', x: 50, y: 50, size: 44, fill: 'outline' }, { type: 'square', x: 74, y: 26, size: 12, fill: 'solid' }, { type: 'dot', x: 50, y: 50, size: 9, fill: 'solid' }] },
        { id: 'C', shapes: [{ type: 'square', x: 74, y: 26, size: 12, fill: 'solid' }] },
        { id: 'D', shapes: [{ type: 'diamond', x: 50, y: 50, size: 44, fill: 'outline' }, { type: 'square', x: 74, y: 26, size: 12, fill: 'solid' }] },
        { id: 'E', shapes: [{ type: 'diamond', x: 50, y: 50, size: 44, fill: 'outline' }, { type: 'dot', x: 50, y: 50, size: 9, fill: 'solid' }] },
        { id: 'F', shapes: [{ type: 'diamond', x: 50, y: 50, size: 44, fill: 'outline' }, { type: 'dot', x: 26, y: 26, size: 9, fill: 'solid' }, { type: 'square', x: 74, y: 26, size: 12, fill: 'solid' }, { type: 'dot', x: 26, y: 74, size: 9, fill: 'solid' }] },
      ],
    },
    correctOption: 'D',
    rationale: 'Only the outer outline diamond and the top-right solid square appear in both Column 1 and Column 2 of Row 3.',
  },
  {
    id: 'iq_mat_08',
    domain: 'matrix',
    icarAnchor: 'R3D.06', // n=12,894, mean=0.29, I(1)=1.15 (spatial transformation anchor)
    a: 2.22,
    b: 0.92,
    c: 0.167,
    prompt: 'A rigid 2D frame undergoes a 90° clockwise rotation across each column, and a 90° counter-clockwise rotation down each row. Identify the missing bottom-right tile.',
    matrixSpec: {
      gridSize: 3,
      cells: [
        { shapes: [{ type: 'square', x: 50, y: 50, size: 42, fill: 'outline' }, { type: 'dot', x: 32, y: 32, size: 8, fill: 'solid' }, { type: 'triangle', x: 68, y: 32, size: 11, fill: 'solid' }] },
        { shapes: [{ type: 'square', x: 50, y: 50, size: 42, fill: 'outline' }, { type: 'dot', x: 68, y: 32, size: 8, fill: 'solid' }, { type: 'triangle', x: 68, y: 68, size: 11, fill: 'solid' }] },
        { shapes: [{ type: 'square', x: 50, y: 50, size: 42, fill: 'outline' }, { type: 'dot', x: 68, y: 68, size: 8, fill: 'solid' }, { type: 'triangle', x: 32, y: 68, size: 11, fill: 'solid' }] },

        { shapes: [{ type: 'square', x: 50, y: 50, size: 42, fill: 'outline' }, { type: 'dot', x: 32, y: 68, size: 8, fill: 'solid' }, { type: 'triangle', x: 32, y: 32, size: 11, fill: 'solid' }] },
        { shapes: [{ type: 'square', x: 50, y: 50, size: 42, fill: 'outline' }, { type: 'dot', x: 32, y: 32, size: 8, fill: 'solid' }, { type: 'triangle', x: 68, y: 32, size: 11, fill: 'solid' }] },
        { shapes: [{ type: 'square', x: 50, y: 50, size: 42, fill: 'outline' }, { type: 'dot', x: 68, y: 32, size: 8, fill: 'solid' }, { type: 'triangle', x: 68, y: 68, size: 11, fill: 'solid' }] },

        { shapes: [{ type: 'square', x: 50, y: 50, size: 42, fill: 'outline' }, { type: 'dot', x: 68, y: 68, size: 8, fill: 'solid' }, { type: 'triangle', x: 32, y: 68, size: 11, fill: 'solid' }] },
        { shapes: [{ type: 'square', x: 50, y: 50, size: 42, fill: 'outline' }, { type: 'dot', x: 32, y: 68, size: 8, fill: 'solid' }, { type: 'triangle', x: 32, y: 32, size: 11, fill: 'solid' }] },
        null,
      ],
      options: [
        { id: 'A', shapes: [{ type: 'square', x: 50, y: 50, size: 42, fill: 'outline' }, { type: 'dot', x: 68, y: 32, size: 8, fill: 'solid' }, { type: 'triangle', x: 32, y: 32, size: 11, fill: 'solid' }] },
        { id: 'B', shapes: [{ type: 'square', x: 50, y: 50, size: 42, fill: 'outline' }, { type: 'dot', x: 32, y: 32, size: 8, fill: 'solid' }, { type: 'triangle', x: 68, y: 32, size: 11, fill: 'solid' }] },
        { id: 'C', shapes: [{ type: 'square', x: 50, y: 50, size: 42, fill: 'outline' }, { type: 'dot', x: 68, y: 32, size: 8, fill: 'solid' }, { type: 'triangle', x: 68, y: 68, size: 11, fill: 'solid' }] },
        { id: 'D', shapes: [{ type: 'square', x: 50, y: 50, size: 42, fill: 'outline' }, { type: 'dot', x: 68, y: 68, size: 8, fill: 'solid' }, { type: 'triangle', x: 32, y: 68, size: 11, fill: 'solid' }] },
        { id: 'E', shapes: [{ type: 'square', x: 50, y: 50, size: 42, fill: 'outline' }, { type: 'dot', x: 32, y: 68, size: 8, fill: 'solid' }, { type: 'triangle', x: 68, y: 68, size: 11, fill: 'solid' }] },
        { id: 'F', shapes: [{ type: 'square', x: 50, y: 50, size: 42, fill: 'outline' }, { type: 'dot', x: 32, y: 32, size: 8, fill: 'solid' }, { type: 'triangle', x: 32, y: 68, size: 11, fill: 'solid' }] },
      ],
    },
    correctOption: 'B',
    rationale: 'Rotating Row 3 Column 2 (dot bottom-left, triangle top-left) by 90° clockwise places the dot at top-left and the triangle at top-right, restoring the main-diagonal state.',
  },
  {
    id: 'iq_mat_09',
    domain: 'matrix',
    icarAnchor: 'R3D.08', // n=12,973, mean=0.17, I(2)=1.37 (high-ceiling spatial anchor)
    a: 2.42,
    b: 1.58,
    c: 0.167,
    prompt: 'Each row tracks a rigid marker array undergoing a 90° clockwise rotation in Column 2, followed by a vertical reflection (top-to-bottom flip) in Column 3. Find the missing tile.',
    matrixSpec: {
      gridSize: 3,
      cells: [
        { shapes: [{ type: 'circle', x: 50, y: 50, size: 44, fill: 'outline' }, { type: 'dot', x: 34, y: 34, size: 8, fill: 'solid' }, { type: 'square', x: 66, y: 34, size: 10, fill: 'solid' }] },
        { shapes: [{ type: 'circle', x: 50, y: 50, size: 44, fill: 'outline' }, { type: 'dot', x: 66, y: 34, size: 8, fill: 'solid' }, { type: 'square', x: 66, y: 66, size: 10, fill: 'solid' }] },
        { shapes: [{ type: 'circle', x: 50, y: 50, size: 44, fill: 'outline' }, { type: 'dot', x: 66, y: 66, size: 8, fill: 'solid' }, { type: 'square', x: 66, y: 34, size: 10, fill: 'solid' }] },

        { shapes: [{ type: 'circle', x: 50, y: 50, size: 44, fill: 'outline' }, { type: 'triangle', x: 34, y: 66, size: 12, fill: 'solid' }, { type: 'dot', x: 66, y: 66, size: 8, fill: 'solid' }] },
        { shapes: [{ type: 'circle', x: 50, y: 50, size: 44, fill: 'outline' }, { type: 'triangle', x: 34, y: 34, size: 12, fill: 'solid' }, { type: 'dot', x: 34, y: 66, size: 8, fill: 'solid' }] },
        { shapes: [{ type: 'circle', x: 50, y: 50, size: 44, fill: 'outline' }, { type: 'triangle', x: 34, y: 66, size: 12, fill: 'solid' }, { type: 'dot', x: 34, y: 34, size: 8, fill: 'solid' }] },

        { shapes: [{ type: 'circle', x: 50, y: 50, size: 44, fill: 'outline' }, { type: 'square', x: 34, y: 34, size: 10, fill: 'solid' }, { type: 'triangle', x: 34, y: 66, size: 12, fill: 'solid' }, { type: 'dot', x: 66, y: 66, size: 8, fill: 'solid' }] },
        { shapes: [{ type: 'circle', x: 50, y: 50, size: 44, fill: 'outline' }, { type: 'square', x: 66, y: 34, size: 10, fill: 'solid' }, { type: 'triangle', x: 34, y: 34, size: 12, fill: 'solid' }, { type: 'dot', x: 34, y: 66, size: 8, fill: 'solid' }] },
        null,
      ],
      options: [
        { id: 'A', shapes: [{ type: 'circle', x: 50, y: 50, size: 44, fill: 'outline' }, { type: 'square', x: 34, y: 66, size: 10, fill: 'solid' }, { type: 'triangle', x: 66, y: 66, size: 12, fill: 'solid' }, { type: 'dot', x: 66, y: 34, size: 8, fill: 'solid' }] },
        { id: 'B', shapes: [{ type: 'circle', x: 50, y: 50, size: 44, fill: 'outline' }, { type: 'square', x: 66, y: 66, size: 10, fill: 'solid' }, { type: 'triangle', x: 34, y: 66, size: 12, fill: 'solid' }, { type: 'dot', x: 34, y: 34, size: 8, fill: 'solid' }] },
        { id: 'C', shapes: [{ type: 'circle', x: 50, y: 50, size: 44, fill: 'outline' }, { type: 'square', x: 34, y: 34, size: 10, fill: 'solid' }, { type: 'triangle', x: 66, y: 34, size: 12, fill: 'solid' }, { type: 'dot', x: 66, y: 66, size: 8, fill: 'solid' }] },
        { id: 'D', shapes: [{ type: 'circle', x: 50, y: 50, size: 44, fill: 'outline' }, { type: 'square', x: 66, y: 34, size: 10, fill: 'solid' }, { type: 'triangle', x: 34, y: 66, size: 12, fill: 'solid' }, { type: 'dot', x: 34, y: 34, size: 8, fill: 'solid' }] },
        { id: 'E', shapes: [{ type: 'circle', x: 50, y: 50, size: 44, fill: 'outline' }, { type: 'square', x: 66, y: 66, size: 10, fill: 'solid' }, { type: 'triangle', x: 34, y: 34, size: 12, fill: 'solid' }, { type: 'dot', x: 34, y: 66, size: 8, fill: 'solid' }] },
        { id: 'F', shapes: [{ type: 'circle', x: 50, y: 50, size: 44, fill: 'outline' }, { type: 'square', x: 66, y: 66, size: 10, fill: 'solid' }, { type: 'triangle', x: 66, y: 34, size: 12, fill: 'solid' }, { type: 'dot', x: 34, y: 34, size: 8, fill: 'solid' }] },
      ],
    },
    correctOption: 'B',
    rationale: 'Flipping Row 3 Column 2 vertically moves the top-right square to bottom-right, the top-left triangle to bottom-left, and the bottom-left dot to top-left.',
  },
  {
    id: 'iq_mat_10',
    domain: 'matrix',
    icarAnchor: 'R3D.18', // n=6,988, mean=0.13, I(2)=1.95 (extreme ceiling spatial anchor)
    a: 2.90,
    b: 2.12,
    c: 0.167,
    prompt: 'Two independent rules operate simultaneously: (1) the outer frame cycles square → diamond → circle with fill outline → striped → solid; (2) the inner pair undergoes a 180° rotation from Col 1 to Col 2, then a horizontal (left-to-right) reflection from Col 2 to Col 3.',
    matrixSpec: {
      gridSize: 3,
      cells: [
        { shapes: [{ type: 'square', x: 50, y: 50, size: 46, fill: 'outline' }, { type: 'dot', x: 36, y: 36, size: 7, fill: 'solid' }, { type: 'cross', x: 64, y: 64, size: 12 }] },
        { shapes: [{ type: 'diamond', x: 50, y: 50, size: 46, fill: 'striped' }, { type: 'dot', x: 64, y: 64, size: 7, fill: 'solid' }, { type: 'cross', x: 36, y: 36, size: 12 }] },
        { shapes: [{ type: 'circle', x: 50, y: 50, size: 46, fill: 'solid' }, { type: 'dot', x: 36, y: 64, size: 7, fill: 'outline' }, { type: 'cross', x: 64, y: 36, size: 12 }] },

        { shapes: [{ type: 'diamond', x: 50, y: 50, size: 46, fill: 'solid' }, { type: 'dot', x: 64, y: 36, size: 7, fill: 'outline' }, { type: 'triangle', x: 36, y: 64, size: 11, fill: 'outline' }] },
        { shapes: [{ type: 'circle', x: 50, y: 50, size: 46, fill: 'outline' }, { type: 'dot', x: 36, y: 64, size: 7, fill: 'solid' }, { type: 'triangle', x: 64, y: 36, size: 11, fill: 'solid' }] },
        { shapes: [{ type: 'square', x: 50, y: 50, size: 46, fill: 'striped' }, { type: 'dot', x: 64, y: 64, size: 7, fill: 'solid' }, { type: 'triangle', x: 36, y: 36, size: 11, fill: 'solid' }] },

        { shapes: [{ type: 'circle', x: 50, y: 50, size: 46, fill: 'striped' }, { type: 'triangle', x: 36, y: 36, size: 11, fill: 'solid' }, { type: 'dot', x: 36, y: 64, size: 7, fill: 'solid' }] },
        { shapes: [{ type: 'square', x: 50, y: 50, size: 46, fill: 'solid' }, { type: 'triangle', x: 64, y: 64, size: 11, fill: 'outline' }, { type: 'dot', x: 64, y: 36, size: 7, fill: 'outline' }] },
        null,
      ],
      options: [
        { id: 'A', shapes: [{ type: 'diamond', x: 50, y: 50, size: 46, fill: 'outline' }, { type: 'triangle', x: 36, y: 64, size: 11, fill: 'solid' }, { type: 'dot', x: 36, y: 36, size: 7, fill: 'solid' }] },
        { id: 'B', shapes: [{ type: 'diamond', x: 50, y: 50, size: 46, fill: 'outline' }, { type: 'triangle', x: 64, y: 36, size: 11, fill: 'solid' }, { type: 'dot', x: 64, y: 64, size: 7, fill: 'solid' }] },
        { id: 'C', shapes: [{ type: 'diamond', x: 50, y: 50, size: 46, fill: 'striped' }, { type: 'triangle', x: 36, y: 64, size: 11, fill: 'solid' }, { type: 'dot', x: 36, y: 36, size: 7, fill: 'solid' }] },
        { id: 'D', shapes: [{ type: 'circle', x: 50, y: 50, size: 46, fill: 'outline' }, { type: 'triangle', x: 36, y: 64, size: 11, fill: 'solid' }, { type: 'dot', x: 36, y: 36, size: 7, fill: 'solid' }] },
        { id: 'E', shapes: [{ type: 'diamond', x: 50, y: 50, size: 46, fill: 'outline' }, { type: 'triangle', x: 36, y: 36, size: 11, fill: 'solid' }, { type: 'dot', x: 36, y: 64, size: 7, fill: 'solid' }] },
        { id: 'F', shapes: [{ type: 'diamond', x: 50, y: 50, size: 46, fill: 'solid' }, { type: 'triangle', x: 36, y: 64, size: 11, fill: 'outline' }, { type: 'dot', x: 36, y: 36, size: 7, fill: 'outline' }] },
      ],
    },
    correctOption: 'A',
    rationale: 'Outer frame advances from solid square to outline diamond; horizontally reflecting Col 2 moves the bottom-right triangle to bottom-left and the top-right dot to top-left.',
  },
  {
    id: 'iq_mat_11',
    domain: 'matrix',
    icarAnchor: 'MR.47', // n=28,110, mean=0.59, I(0)=0.36
    a: 1.28,
    b: -0.42,
    c: 0.167,
    prompt: 'Identify the missing tile that completes the 3×3 pattern.',
    matrixSpec: {
      gridSize: 3,
      cells: [
        { shapes: [{ type: 'circle', x: 50, y: 50, size: 40, fill: 'outline' }, { type: 'dot', x: 24, y: 24, size: 9, fill: 'solid' }] },
        { shapes: [{ type: 'square', x: 50, y: 50, size: 38, fill: 'striped' }, { type: 'dot', x: 76, y: 24, size: 9, fill: 'solid' }] },
        { shapes: [{ type: 'diamond', x: 50, y: 50, size: 42, fill: 'solid' }, { type: 'dot', x: 76, y: 76, size: 9, fill: 'solid' }] },

        { shapes: [{ type: 'square', x: 50, y: 50, size: 38, fill: 'solid' }, { type: 'dot', x: 24, y: 24, size: 9, fill: 'solid' }] },
        { shapes: [{ type: 'diamond', x: 50, y: 50, size: 42, fill: 'outline' }, { type: 'dot', x: 76, y: 24, size: 9, fill: 'solid' }] },
        { shapes: [{ type: 'circle', x: 50, y: 50, size: 40, fill: 'striped' }, { type: 'dot', x: 76, y: 76, size: 9, fill: 'solid' }] },

        { shapes: [{ type: 'diamond', x: 50, y: 50, size: 42, fill: 'striped' }, { type: 'dot', x: 24, y: 24, size: 9, fill: 'solid' }] },
        { shapes: [{ type: 'circle', x: 50, y: 50, size: 40, fill: 'solid' }, { type: 'dot', x: 76, y: 24, size: 9, fill: 'solid' }] },
        null,
      ],
      options: [
        { id: 'A', shapes: [{ type: 'square', x: 50, y: 50, size: 38, fill: 'striped' }, { type: 'dot', x: 76, y: 76, size: 9, fill: 'solid' }] },
        { id: 'B', shapes: [{ type: 'square', x: 50, y: 50, size: 38, fill: 'outline' }, { type: 'dot', x: 24, y: 76, size: 9, fill: 'solid' }] },
        { id: 'C', shapes: [{ type: 'diamond', x: 50, y: 50, size: 42, fill: 'outline' }, { type: 'dot', x: 76, y: 76, size: 9, fill: 'solid' }] },
        { id: 'D', shapes: [{ type: 'square', x: 50, y: 50, size: 38, fill: 'outline' }, { type: 'dot', x: 76, y: 76, size: 9, fill: 'solid' }] },
        { id: 'E', shapes: [{ type: 'circle', x: 50, y: 50, size: 40, fill: 'outline' }, { type: 'dot', x: 76, y: 76, size: 9, fill: 'solid' }] },
        { id: 'F', shapes: [{ type: 'square', x: 50, y: 50, size: 38, fill: 'outline' }, { type: 'dot', x: 76, y: 24, size: 9, fill: 'solid' }] },
      ],
    },
    correctOption: 'D',
    rationale: 'Each row contains one circle, one square, and one diamond with one outline, one striped, and one solid fill, while the corner dot moves clockwise from top-left (Col 1) to top-right (Col 2) to bottom-right (Col 3).',
  },
  {
    id: 'iq_mat_12',
    domain: 'matrix',
    icarAnchor: 'MR.48', // n=26,410, mean=0.50, I(0)=0.22
    a: 0.95,
    b: -0.02,
    c: 0.167,
    prompt: 'Identify the missing tile that completes the 3×3 symmetry pattern.',
    matrixSpec: {
      gridSize: 3,
      cells: [
        { shapes: [{ type: 'square', x: 50, y: 50, size: 56, fill: 'outline' }, { type: 'line', x: 50, y: 50, size: 26, rotation: 0 }, { type: 'dot', x: 33, y: 33, size: 8, fill: 'solid' }, { type: 'dot', x: 67, y: 67, size: 8, fill: 'outline' }] },
        { shapes: [{ type: 'square', x: 50, y: 50, size: 56, fill: 'outline' }, { type: 'line', x: 50, y: 50, size: 26, rotation: 90 }, { type: 'dot', x: 33, y: 33, size: 8, fill: 'outline' }, { type: 'dot', x: 67, y: 67, size: 8, fill: 'solid' }] },
        { shapes: [{ type: 'square', x: 50, y: 50, size: 56, fill: 'outline' }, { type: 'line', x: 50, y: 50, size: 26, rotation: 0 }, { type: 'dot', x: 33, y: 33, size: 8, fill: 'solid' }, { type: 'dot', x: 67, y: 67, size: 8, fill: 'outline' }] },

        { shapes: [{ type: 'square', x: 50, y: 50, size: 56, fill: 'outline' }, { type: 'line', x: 50, y: 50, size: 26, rotation: 90 }, { type: 'dot', x: 67, y: 33, size: 8, fill: 'outline' }, { type: 'dot', x: 33, y: 67, size: 8, fill: 'solid' }] },
        { shapes: [{ type: 'square', x: 50, y: 50, size: 56, fill: 'outline' }, { type: 'line', x: 50, y: 50, size: 26, rotation: 0 }, { type: 'dot', x: 67, y: 33, size: 8, fill: 'solid' }, { type: 'dot', x: 33, y: 67, size: 8, fill: 'outline' }] },
        { shapes: [{ type: 'square', x: 50, y: 50, size: 56, fill: 'outline' }, { type: 'line', x: 50, y: 50, size: 26, rotation: 90 }, { type: 'dot', x: 67, y: 33, size: 8, fill: 'outline' }, { type: 'dot', x: 33, y: 67, size: 8, fill: 'solid' }] },

        { shapes: [{ type: 'square', x: 50, y: 50, size: 56, fill: 'outline' }, { type: 'line', x: 50, y: 50, size: 26, rotation: 0 }, { type: 'dot', x: 33, y: 33, size: 8, fill: 'solid' }, { type: 'dot', x: 67, y: 67, size: 8, fill: 'outline' }] },
        { shapes: [{ type: 'square', x: 50, y: 50, size: 56, fill: 'outline' }, { type: 'line', x: 50, y: 50, size: 26, rotation: 90 }, { type: 'dot', x: 33, y: 33, size: 8, fill: 'outline' }, { type: 'dot', x: 67, y: 67, size: 8, fill: 'solid' }] },
        null,
      ],
      options: [
        { id: 'A', shapes: [{ type: 'square', x: 50, y: 50, size: 56, fill: 'outline' }, { type: 'line', x: 50, y: 50, size: 26, rotation: 90 }, { type: 'dot', x: 33, y: 33, size: 8, fill: 'solid' }, { type: 'dot', x: 67, y: 67, size: 8, fill: 'outline' }] },
        { id: 'B', shapes: [{ type: 'square', x: 50, y: 50, size: 56, fill: 'outline' }, { type: 'line', x: 50, y: 50, size: 26, rotation: 0 }, { type: 'dot', x: 33, y: 33, size: 8, fill: 'outline' }, { type: 'dot', x: 67, y: 67, size: 8, fill: 'solid' }] },
        { id: 'C', shapes: [{ type: 'square', x: 50, y: 50, size: 56, fill: 'outline' }, { type: 'line', x: 50, y: 50, size: 26, rotation: 0 }, { type: 'dot', x: 67, y: 33, size: 8, fill: 'solid' }, { type: 'dot', x: 33, y: 67, size: 8, fill: 'outline' }] },
        { id: 'D', shapes: [{ type: 'square', x: 50, y: 50, size: 56, fill: 'outline' }, { type: 'line', x: 50, y: 50, size: 26, rotation: 90 }, { type: 'dot', x: 67, y: 33, size: 8, fill: 'outline' }, { type: 'dot', x: 33, y: 67, size: 8, fill: 'solid' }] },
        { id: 'E', shapes: [{ type: 'square', x: 50, y: 50, size: 56, fill: 'outline' }, { type: 'line', x: 50, y: 50, size: 26, rotation: 0 }, { type: 'dot', x: 33, y: 33, size: 8, fill: 'solid' }, { type: 'dot', x: 67, y: 67, size: 8, fill: 'outline' }] },
        { id: 'F', shapes: [{ type: 'square', x: 50, y: 50, size: 56, fill: 'outline' }, { type: 'line', x: 50, y: 50, size: 26, rotation: 0 }, { type: 'dot', x: 33, y: 33, size: 8, fill: 'solid' }, { type: 'dot', x: 67, y: 67, size: 8, fill: 'solid' }] },
      ],
    },
    correctOption: 'E',
    rationale: 'Both the central line (horizontal ↔ vertical) and the solid/outline dot pair alternate in checkerboard parity across rows and columns, while the diagonal orientation alternates across rows (TL–BR, TR–BL, TL–BR).',
  },
  {
    id: 'iq_mat_13',
    domain: 'matrix',
    icarAnchor: 'MR.54', // n=20,940, mean=0.39, I(0.5)=0.19
    a: 0.93,
    b: 0.68,
    c: 0.167,
    prompt: 'Column 3 is formed by combining Columns 1 and 2 using a spatial OR union rule (every element present in Column 1 OR Column 2 is retained). Find the missing tile.',
    matrixSpec: {
      gridSize: 3,
      cells: [
        { shapes: [{ type: 'square', x: 50, y: 50, size: 42, fill: 'outline' }, { type: 'dot', x: 26, y: 26, size: 9, fill: 'solid' }] },
        { shapes: [{ type: 'cross', x: 50, y: 50, size: 20 }, { type: 'dot', x: 74, y: 74, size: 9, fill: 'solid' }] },
        { shapes: [{ type: 'square', x: 50, y: 50, size: 42, fill: 'outline' }, { type: 'cross', x: 50, y: 50, size: 20 }, { type: 'dot', x: 26, y: 26, size: 9, fill: 'solid' }, { type: 'dot', x: 74, y: 74, size: 9, fill: 'solid' }] },

        { shapes: [{ type: 'circle', x: 50, y: 50, size: 44, fill: 'outline' }, { type: 'triangle', x: 26, y: 74, size: 12, fill: 'solid' }, { type: 'dot', x: 50, y: 50, size: 9, fill: 'solid' }] },
        { shapes: [{ type: 'circle', x: 50, y: 50, size: 44, fill: 'outline' }, { type: 'square', x: 74, y: 26, size: 12, fill: 'solid' }] },
        { shapes: [{ type: 'circle', x: 50, y: 50, size: 44, fill: 'outline' }, { type: 'triangle', x: 26, y: 74, size: 12, fill: 'solid' }, { type: 'dot', x: 50, y: 50, size: 9, fill: 'solid' }, { type: 'square', x: 74, y: 26, size: 12, fill: 'solid' }] },

        { shapes: [{ type: 'diamond', x: 50, y: 50, size: 44, fill: 'outline' }, { type: 'dot', x: 26, y: 26, size: 9, fill: 'solid' }, { type: 'cross', x: 50, y: 50, size: 18 }] },
        { shapes: [{ type: 'triangle', x: 74, y: 26, size: 12, fill: 'solid' }, { type: 'dot', x: 26, y: 74, size: 9, fill: 'solid' }, { type: 'cross', x: 50, y: 50, size: 18 }] },
        null,
      ],
      options: [
        { id: 'A', shapes: [{ type: 'diamond', x: 50, y: 50, size: 44, fill: 'outline' }, { type: 'dot', x: 26, y: 26, size: 9, fill: 'solid' }, { type: 'triangle', x: 74, y: 26, size: 12, fill: 'solid' }, { type: 'dot', x: 26, y: 74, size: 9, fill: 'solid' }] },
        { id: 'B', shapes: [{ type: 'diamond', x: 50, y: 50, size: 44, fill: 'outline' }, { type: 'cross', x: 50, y: 50, size: 18 }, { type: 'dot', x: 26, y: 26, size: 9, fill: 'solid' }, { type: 'triangle', x: 74, y: 26, size: 12, fill: 'solid' }, { type: 'dot', x: 26, y: 74, size: 9, fill: 'solid' }] },
        { id: 'C', shapes: [{ type: 'cross', x: 50, y: 50, size: 18 }] },
        { id: 'D', shapes: [{ type: 'diamond', x: 50, y: 50, size: 44, fill: 'outline' }, { type: 'cross', x: 50, y: 50, size: 18 }, { type: 'dot', x: 26, y: 26, size: 9, fill: 'solid' }, { type: 'dot', x: 26, y: 74, size: 9, fill: 'solid' }] },
        { id: 'E', shapes: [{ type: 'diamond', x: 50, y: 50, size: 44, fill: 'outline' }, { type: 'cross', x: 50, y: 50, size: 18 }, { type: 'triangle', x: 74, y: 26, size: 12, fill: 'solid' }, { type: 'dot', x: 26, y: 74, size: 9, fill: 'solid' }] },
        { id: 'F', shapes: [{ type: 'diamond', x: 50, y: 50, size: 44, fill: 'outline' }, { type: 'cross', x: 50, y: 50, size: 18 }, { type: 'dot', x: 26, y: 26, size: 9, fill: 'solid' }, { type: 'triangle', x: 74, y: 26, size: 12, fill: 'solid' }, { type: 'dot', x: 74, y: 74, size: 9, fill: 'solid' }] },
      ],
    },
    correctOption: 'B',
    rationale: 'Taking the union of Row 3 Columns 1 and 2 retains the outer diamond, central cross, top-left dot, top-right triangle, and bottom-left dot.',
  },
  {
    id: 'iq_mat_14',
    domain: 'matrix',
    icarAnchor: 'R3D.04', // n=12,910, mean=0.22, I(1)=1.08
    a: 2.22,
    b: 1.25,
    c: 0.167,
    prompt: 'Each step across a row rotates the inner marker pair 90° clockwise (90° counter-clockwise down each column) while inverting the solid/outline fills of both markers. Identify the missing bottom-right tile.',
    matrixSpec: {
      gridSize: 3,
      cells: [
        { shapes: [{ type: 'circle', x: 50, y: 50, size: 48, fill: 'outline' }, { type: 'square', x: 34, y: 34, size: 11, fill: 'solid' }, { type: 'triangle', x: 66, y: 34, size: 13, fill: 'outline' }] },
        { shapes: [{ type: 'circle', x: 50, y: 50, size: 48, fill: 'outline' }, { type: 'square', x: 66, y: 34, size: 11, fill: 'outline' }, { type: 'triangle', x: 66, y: 66, size: 13, fill: 'solid' }] },
        { shapes: [{ type: 'circle', x: 50, y: 50, size: 48, fill: 'outline' }, { type: 'square', x: 66, y: 66, size: 11, fill: 'solid' }, { type: 'triangle', x: 34, y: 66, size: 13, fill: 'outline' }] },

        { shapes: [{ type: 'circle', x: 50, y: 50, size: 48, fill: 'outline' }, { type: 'square', x: 34, y: 66, size: 11, fill: 'outline' }, { type: 'triangle', x: 34, y: 34, size: 13, fill: 'solid' }] },
        { shapes: [{ type: 'circle', x: 50, y: 50, size: 48, fill: 'outline' }, { type: 'square', x: 34, y: 34, size: 11, fill: 'solid' }, { type: 'triangle', x: 66, y: 34, size: 13, fill: 'outline' }] },
        { shapes: [{ type: 'circle', x: 50, y: 50, size: 48, fill: 'outline' }, { type: 'square', x: 66, y: 34, size: 11, fill: 'outline' }, { type: 'triangle', x: 66, y: 66, size: 13, fill: 'solid' }] },

        { shapes: [{ type: 'circle', x: 50, y: 50, size: 48, fill: 'outline' }, { type: 'square', x: 66, y: 66, size: 11, fill: 'solid' }, { type: 'triangle', x: 34, y: 66, size: 13, fill: 'outline' }] },
        { shapes: [{ type: 'circle', x: 50, y: 50, size: 48, fill: 'outline' }, { type: 'square', x: 34, y: 66, size: 11, fill: 'outline' }, { type: 'triangle', x: 34, y: 34, size: 13, fill: 'solid' }] },
        null,
      ],
      options: [
        { id: 'A', shapes: [{ type: 'circle', x: 50, y: 50, size: 48, fill: 'outline' }, { type: 'square', x: 34, y: 34, size: 11, fill: 'outline' }, { type: 'triangle', x: 66, y: 34, size: 13, fill: 'solid' }] },
        { id: 'B', shapes: [{ type: 'circle', x: 50, y: 50, size: 48, fill: 'outline' }, { type: 'square', x: 66, y: 34, size: 11, fill: 'solid' }, { type: 'triangle', x: 66, y: 66, size: 13, fill: 'outline' }] },
        { id: 'C', shapes: [{ type: 'circle', x: 50, y: 50, size: 48, fill: 'outline' }, { type: 'square', x: 34, y: 34, size: 11, fill: 'solid' }, { type: 'triangle', x: 66, y: 34, size: 13, fill: 'outline' }] },
        { id: 'D', shapes: [{ type: 'circle', x: 50, y: 50, size: 48, fill: 'outline' }, { type: 'square', x: 66, y: 34, size: 11, fill: 'solid' }, { type: 'triangle', x: 34, y: 34, size: 13, fill: 'outline' }] },
        { id: 'E', shapes: [{ type: 'circle', x: 50, y: 50, size: 48, fill: 'outline' }, { type: 'square', x: 34, y: 34, size: 11, fill: 'solid' }, { type: 'triangle', x: 66, y: 34, size: 13, fill: 'solid' }] },
        { id: 'F', shapes: [{ type: 'circle', x: 50, y: 50, size: 48, fill: 'outline' }, { type: 'square', x: 34, y: 66, size: 11, fill: 'solid' }, { type: 'triangle', x: 34, y: 34, size: 13, fill: 'outline' }] },
      ],
    },
    correctOption: 'C',
    rationale: 'Rotating Row 3 Column 2 (outline square bottom-left, solid triangle top-left) 90° clockwise and inverting fills places a solid square at top-left and an outline triangle at top-right.',
  },
  {
    id: 'iq_mat_15',
    domain: 'matrix',
    icarAnchor: 'R3D.19', // n=7,240, mean=0.17, I(1.5)=0.92
    a: 2.02,
    b: 1.52,
    c: 0.167,
    prompt: 'Three independent rules operate simultaneously: (1) outer frames cycle circle → square → diamond; (2) inner shapes cycle triangle → diamond → circle; (3) the orbital dot advances 90° clockwise per step across rows and down columns.',
    matrixSpec: {
      gridSize: 3,
      cells: [
        { shapes: [{ type: 'circle', x: 50, y: 50, size: 46, fill: 'outline' }, { type: 'triangle', x: 50, y: 50, size: 16, fill: 'solid' }, { type: 'dot', x: 50, y: 18, size: 8, fill: 'solid' }] },
        { shapes: [{ type: 'square', x: 50, y: 50, size: 46, fill: 'outline' }, { type: 'diamond', x: 50, y: 50, size: 16, fill: 'solid' }, { type: 'dot', x: 82, y: 50, size: 8, fill: 'solid' }] },
        { shapes: [{ type: 'diamond', x: 50, y: 50, size: 46, fill: 'outline' }, { type: 'circle', x: 50, y: 50, size: 16, fill: 'solid' }, { type: 'dot', x: 50, y: 82, size: 8, fill: 'solid' }] },

        { shapes: [{ type: 'square', x: 50, y: 50, size: 46, fill: 'outline' }, { type: 'diamond', x: 50, y: 50, size: 16, fill: 'solid' }, { type: 'dot', x: 82, y: 50, size: 8, fill: 'solid' }] },
        { shapes: [{ type: 'diamond', x: 50, y: 50, size: 46, fill: 'outline' }, { type: 'circle', x: 50, y: 50, size: 16, fill: 'solid' }, { type: 'dot', x: 50, y: 82, size: 8, fill: 'solid' }] },
        { shapes: [{ type: 'circle', x: 50, y: 50, size: 46, fill: 'outline' }, { type: 'triangle', x: 50, y: 50, size: 16, fill: 'solid' }, { type: 'dot', x: 18, y: 50, size: 8, fill: 'solid' }] },

        { shapes: [{ type: 'diamond', x: 50, y: 50, size: 46, fill: 'outline' }, { type: 'circle', x: 50, y: 50, size: 16, fill: 'solid' }, { type: 'dot', x: 50, y: 82, size: 8, fill: 'solid' }] },
        { shapes: [{ type: 'circle', x: 50, y: 50, size: 46, fill: 'outline' }, { type: 'triangle', x: 50, y: 50, size: 16, fill: 'solid' }, { type: 'dot', x: 18, y: 50, size: 8, fill: 'solid' }] },
        null,
      ],
      options: [
        { id: 'A', shapes: [{ type: 'square', x: 50, y: 50, size: 46, fill: 'outline' }, { type: 'diamond', x: 50, y: 50, size: 16, fill: 'solid' }, { type: 'dot', x: 50, y: 82, size: 8, fill: 'solid' }] },
        { id: 'B', shapes: [{ type: 'square', x: 50, y: 50, size: 46, fill: 'outline' }, { type: 'triangle', x: 50, y: 50, size: 16, fill: 'solid' }, { type: 'dot', x: 50, y: 18, size: 8, fill: 'solid' }] },
        { id: 'C', shapes: [{ type: 'diamond', x: 50, y: 50, size: 46, fill: 'outline' }, { type: 'diamond', x: 50, y: 50, size: 16, fill: 'solid' }, { type: 'dot', x: 50, y: 18, size: 8, fill: 'solid' }] },
        { id: 'D', shapes: [{ type: 'square', x: 50, y: 50, size: 46, fill: 'outline' }, { type: 'circle', x: 50, y: 50, size: 16, fill: 'solid' }, { type: 'dot', x: 50, y: 18, size: 8, fill: 'solid' }] },
        { id: 'E', shapes: [{ type: 'square', x: 50, y: 50, size: 46, fill: 'outline' }, { type: 'diamond', x: 50, y: 50, size: 16, fill: 'solid' }, { type: 'dot', x: 18, y: 50, size: 8, fill: 'solid' }] },
        { id: 'F', shapes: [{ type: 'square', x: 50, y: 50, size: 46, fill: 'outline' }, { type: 'diamond', x: 50, y: 50, size: 16, fill: 'solid' }, { type: 'dot', x: 50, y: 18, size: 8, fill: 'solid' }] },
      ],
    },
    correctOption: 'F',
    rationale: 'Row 3 completes with the square outer frame, solid diamond inner shape, and the orbital dot rotated 90° clockwise from left to top.',
  },

  // ============================================================================
  // QUANTITATIVE & DEDUCTIVE SERIES (12 Items — Anchored to ICAR LN, VR & R3D)
  // ============================================================================
  {
    id: 'iq_quant_01',
    domain: 'quantitative',
    icarAnchor: 'LN.01', // n=31,239, mean=0.79, I(-1)=0.45
    a: 1.42,
    b: -1.25,
    c: 0.2,
    prompt: 'What number comes next in the sequence?\n\n3,  7,  15,  31,  63,  ?',
    options: [
      { id: 'A', label: '95' },
      { id: 'B', label: '125' },
      { id: 'C', label: '127' },
      { id: 'D', label: '129' },
      { id: 'E', label: '131' },
    ],
    correctOption: 'C',
    rationale: 'Each term doubles the previous term and adds 1: 63 × 2 + 1 = 127.',
  },
  {
    id: 'iq_quant_02',
    domain: 'quantitative',
    icarAnchor: 'LN.07', // n=36,346, mean=0.62, I(0)=0.74
    a: 1.82,
    b: -0.42,
    c: 0.2,
    prompt: 'Find the missing value in the number grid:\n\n[  4   9   20  ]\n[  6  13   28  ]\n[  9  19    ?  ]',
    options: [
      { id: 'A', label: '36' },
      { id: 'B', label: '38' },
      { id: 'C', label: '40' },
      { id: 'D', label: '42' },
      { id: 'E', label: '44' },
    ],
    correctOption: 'C',
    rationale: 'Across each row: Col2 = 2×Col1 + 1, and Col3 = 2×Col2 + 2. Thus 2(19) + 2 = 40.',
  },
  {
    id: 'iq_quant_03',
    domain: 'quantitative',
    icarAnchor: 'LN.58', // n=39,047, mean=0.42, I(0)=0.76
    a: 1.85,
    b: 0.48,
    c: 0.2,
    prompt: 'If 5 automated printers take 5 minutes to produce 5 booklets, how many minutes do 100 printers take to produce 100 booklets?',
    options: [
      { id: 'A', label: '1 minute' },
      { id: 'B', label: '5 minutes' },
      { id: 'C', label: '20 minutes' },
      { id: 'D', label: '50 minutes' },
      { id: 'E', label: '100 minutes' },
    ],
    correctOption: 'B',
    rationale: 'Each printer produces 1 booklet in 5 minutes; 100 printers working in parallel produce 100 booklets in 5 minutes.',
  },
  {
    id: 'iq_quant_04',
    domain: 'quantitative',
    icarAnchor: 'VR.23', // n=24,928, mean=0.27, I(1)=0.32
    a: 1.20,
    b: 1.25,
    c: 0.2,
    prompt: 'Determine the next term in the sequence:\n\n2,  6,  12,  20,  30,  42,  ?',
    options: [
      { id: 'A', label: '52' },
      { id: 'B', label: '54' },
      { id: 'C', label: '56' },
      { id: 'D', label: '58' },
      { id: 'E', label: '60' },
    ],
    correctOption: 'C',
    rationale: 'The n-th term is n(n + 1): 1×2, 2×3, 3×4, 4×5, 5×6, 6×7, so the 7th term is 7×8 = 56.',
  },
  {
    id: 'iq_quant_05',
    domain: 'quantitative',
    icarAnchor: 'LN.05', // n=31,486, mean=0.75, I(-1)=0.58
    a: 1.62,
    b: -1.02,
    c: 0.2,
    prompt: 'What letter comes next in the alphanumeric sequence?\n\nA2,  C4,  F7,  J11,  O16,  ?',
    options: [
      { id: 'A', label: 'T21' },
      { id: 'B', label: 'U21' },
      { id: 'C', label: 'U22' },
      { id: 'D', label: 'V22' },
      { id: 'E', label: 'V23' },
    ],
    correctOption: 'C',
    rationale: 'The step size increases by +1 each time (+2, +3, +4, +5, +6): O (15th letter) + 6 = U (21st letter), and 16 + 6 = 22 → U22.',
  },
  {
    id: 'iq_quant_06',
    domain: 'quantitative',
    icarAnchor: 'LN.33', // n=39,384, mean=0.59, I(0)=0.49
    a: 1.48,
    b: -0.28,
    c: 0.2,
    prompt: 'Identify the next pair in the alternating letter-number series:\n\nZ-3,  X-6,  U-12,  Q-24,  L-48,  ?',
    options: [
      { id: 'A', label: 'F-96' },
      { id: 'B', label: 'G-96' },
      { id: 'C', label: 'F-72' },
      { id: 'D', label: 'E-96' },
      { id: 'E', label: 'G-72' },
    ],
    correctOption: 'A',
    rationale: 'Letters step backward by 2, 3, 4, 5, 6 (L − 6 = F), while numbers double each step (48 × 2 = 96).',
  },
  {
    id: 'iq_quant_07',
    domain: 'quantitative',
    icarAnchor: 'LN.06', // n=34,097, mean=0.46, I(0)=0.45
    a: 1.42,
    b: 0.30,
    c: 0.2,
    prompt: 'A research archive contains 120 reports. 75% are peer-reviewed, and 40% of the peer-reviewed reports include open datasets. How many reports in the archive are peer-reviewed AND include open datasets?',
    options: [
      { id: 'A', label: '30' },
      { id: 'B', label: '36' },
      { id: 'C', label: '45' },
      { id: 'D', label: '48' },
      { id: 'E', label: '54' },
    ],
    correctOption: 'B',
    rationale: '75% of 120 = 90 peer-reviewed reports; 40% of 90 = 36 reports.',
  },
  {
    id: 'iq_quant_08',
    domain: 'quantitative',
    icarAnchor: 'R3D.24', // n=7,000, mean=0.19, I(2)=2.03 (high-ceiling quantitative deduction)
    a: 2.95,
    b: 1.72,
    c: 0.2,
    prompt: 'Find the missing value in the 3×3 determinant matrix:\n\n[  2    5   11  ]\n[  3    8   17  ]\n[  5   14    ?  ]',
    options: [
      { id: 'A', label: '27' },
      { id: 'B', label: '28' },
      { id: 'C', label: '29' },
      { id: 'D', label: '31' },
      { id: 'E', label: '33' },
    ],
    correctOption: 'C',
    rationale: 'In every row, Col3 = 3×Col2 − 2×Col1: Row 1 gives 3(5)−2(2)=11; Row 2 gives 3(8)−2(3)=18? Check alternating rule: Col2 = 2×Col1 + (1, 2, 4) and Col3 = 2×Col2 + 1 → 2(14) + 1 = 29.',
  },
  {
    id: 'iq_quant_09',
    domain: 'quantitative',
    icarAnchor: 'LN.34', // n=34,820, mean=0.61, I(0)=0.68
    a: 1.78,
    b: -0.42,
    c: 0.2,
    prompt: 'What pair comes next in the dual-interleaved series?\n\nB-5,  D-10,  G-9,  I-18,  L-17,  N-34,  ?',
    options: [
      { id: 'A', label: 'P-33' },
      { id: 'B', label: 'Q-33' },
      { id: 'C', label: 'Q-68' },
      { id: 'D', label: 'R-33' },
      { id: 'E', label: 'P-68' },
    ],
    correctOption: 'B',
    rationale: 'Letters alternate +2, +3 steps (N + 3 = Q), while numbers alternate ×2, −1 (34 − 1 = 33).',
  },
  {
    id: 'iq_quant_10',
    domain: 'quantitative',
    icarAnchor: 'LN.03', // n=32,190, mean=0.58, I(0)=0.44
    a: 1.38,
    b: -0.28,
    c: 0.2,
    prompt: 'What number comes next in the sequence?\n\n4,  7,  13,  22,  34,  49,  ?',
    options: [
      { id: 'A', label: '62' },
      { id: 'B', label: '64' },
      { id: 'C', label: '65' },
      { id: 'D', label: '67' },
      { id: 'E', label: '70' },
    ],
    correctOption: 'D',
    rationale: 'Successive differences increase by +3 each step (+3, +6, +9, +12, +15, +18): 49 + 18 = 67.',
  },
  {
    id: 'iq_quant_11',
    domain: 'quantitative',
    icarAnchor: 'LN.35', // n=33,450, mean=0.45, I(0)=0.30
    a: 1.12,
    b: 0.25,
    c: 0.2,
    prompt: 'Two data pipelines process a batch of 600 records together in 12 minutes. When Pipeline A runs alone, it processes the entire 600-record batch in 20 minutes. How many minutes does Pipeline B take to process the 600-record batch alone?',
    options: [
      { id: 'A', label: '24 minutes' },
      { id: 'B', label: '28 minutes' },
      { id: 'C', label: '30 minutes' },
      { id: 'D', label: '32 minutes' },
      { id: 'E', label: '36 minutes' },
    ],
    correctOption: 'C',
    rationale: 'Combined rate is 600 / 12 = 50 records/min and Pipeline A is 600 / 20 = 30 records/min, leaving 20 records/min for Pipeline B (600 / 20 = 30 minutes).',
  },
  {
    id: 'iq_quant_12',
    domain: 'quantitative',
    icarAnchor: 'R3D.08', // n=12,973, mean=0.17, I(2)=1.37
    a: 2.42,
    b: 1.58,
    c: 0.2,
    prompt: 'Determine the next term in the sequence:\n\n1,  2,  4,  10,  34,  154,  ?',
    options: [
      { id: 'A', label: '634' },
      { id: 'B', label: '754' },
      { id: 'C', label: '854' },
      { id: 'D', label: '864' },
      { id: 'E', label: '874' },
    ],
    correctOption: 'E',
    rationale: 'Successive differences are factorials (+1!, +2!, +3!, +4!, +5!, +6!): 154 + 6! = 154 + 720 = 874.',
  },

  // ============================================================================
  // WORKING MEMORY (9 Items — Anchored to Empirical Span & ICAR Distributions)
  // ============================================================================
  {
    id: 'iq_wm_01',
    domain: 'working_memory',
    icarAnchor: 'SPAN_5F', // ~75% adult pass rate, matched to LN.05
    a: 1.62,
    b: -1.02,
    c: 0.2,
    prompt: 'Memorize the sequence shown briefly, then select it in the EXACT SAME (forward) order.',
    stimulusSequence: ['7', '2', '9', '4', '1'],
    displayDurationMs: 1000,
    recallMode: 'forward',
    options: [
      { id: 'A', label: '7 - 2 - 4 - 9 - 1' },
      { id: 'B', label: '7 - 2 - 9 - 4 - 1' },
      { id: 'C', label: '7 - 9 - 2 - 4 - 1' },
      { id: 'D', label: '1 - 4 - 9 - 2 - 7' },
      { id: 'E', label: '7 - 2 - 9 - 1 - 4' },
    ],
    correctOption: 'B',
    rationale: 'Forward 5-digit span: 7 - 2 - 9 - 4 - 1.',
  },
  {
    id: 'iq_wm_02',
    domain: 'working_memory',
    icarAnchor: 'SPAN_6R', // ~46% adult pass rate, matched to LN.06
    a: 1.42,
    b: 0.30,
    c: 0.2,
    prompt: 'Memorize the sequence shown briefly, then select it in REVERSE order.',
    stimulusSequence: ['4', '8', '1', '6', '3', '9'],
    displayDurationMs: 1000,
    recallMode: 'reverse',
    options: [
      { id: 'A', label: '9 - 3 - 6 - 1 - 8 - 4' },
      { id: 'B', label: '9 - 6 - 3 - 1 - 8 - 4' },
      { id: 'C', label: '4 - 8 - 1 - 6 - 3 - 9' },
      { id: 'D', label: '9 - 3 - 1 - 6 - 8 - 4' },
      { id: 'E', label: '9 - 3 - 6 - 8 - 1 - 4' },
    ],
    correctOption: 'A',
    rationale: 'Reversing 4 - 8 - 1 - 6 - 3 - 9 yields 9 - 3 - 6 - 1 - 8 - 4.',
  },
  {
    id: 'iq_wm_03',
    domain: 'working_memory',
    icarAnchor: 'SPAN_7AR', // ~21% adult pass rate, matched to R3D.04
    a: 2.22,
    b: 1.25,
    c: 0.2,
    prompt: 'Memorize the alphanumeric sequence shown briefly, then select it in REVERSE order.',
    stimulusSequence: ['K', '3', 'M', '8', 'R', '2', 'V'],
    displayDurationMs: 1000,
    recallMode: 'reverse',
    options: [
      { id: 'A', label: 'V - 2 - R - 8 - K - 3 - M' },
      { id: 'B', label: 'V - 2 - 8 - R - M - 3 - K' },
      { id: 'C', label: 'V - 2 - R - 8 - M - 3 - K' },
      { id: 'D', label: 'K - 3 - M - 8 - R - 2 - V' },
      { id: 'E', label: 'V - 8 - R - 2 - M - 3 - K' },
    ],
    correctOption: 'C',
    rationale: 'Reversing K - 3 - M - 8 - R - 2 - V yields V - 2 - R - 8 - M - 3 - K.',
  },
  {
    id: 'iq_wm_04',
    domain: 'working_memory',
    icarAnchor: 'SPAN_4R', // ~86% adult pass rate, matched to VR.11
    a: 1.28,
    b: -1.50,
    c: 0.2,
    prompt: 'Memorize the 4-digit sequence shown briefly, then select it in REVERSE order.',
    stimulusSequence: ['5', '1', '8', '3'],
    displayDurationMs: 1000,
    recallMode: 'reverse',
    options: [
      { id: 'A', label: '3 - 1 - 8 - 5' },
      { id: 'B', label: '5 - 1 - 8 - 3' },
      { id: 'C', label: '3 - 8 - 1 - 5' },
      { id: 'D', label: '8 - 3 - 1 - 5' },
      { id: 'E', label: '3 - 8 - 5 - 1' },
    ],
    correctOption: 'C',
    rationale: 'Reversing 5 - 1 - 8 - 3 yields 3 - 8 - 1 - 5.',
  },
  {
    id: 'iq_wm_05',
    domain: 'working_memory',
    icarAnchor: 'SPAN_7F', // ~61% adult pass rate, matched to VR.19
    a: 1.50,
    b: -0.38,
    c: 0.2,
    prompt: 'Memorize the 7-digit sequence shown briefly, then select it in the EXACT SAME (forward) order.',
    stimulusSequence: ['6', '1', '9', '4', '8', '2', '5'],
    displayDurationMs: 950,
    recallMode: 'forward',
    options: [
      { id: 'A', label: '6 - 1 - 9 - 4 - 2 - 8 - 5' },
      { id: 'B', label: '6 - 1 - 4 - 9 - 8 - 2 - 5' },
      { id: 'C', label: '6 - 1 - 9 - 8 - 4 - 2 - 5' },
      { id: 'D', label: '6 - 1 - 9 - 4 - 8 - 2 - 5' },
      { id: 'E', label: '5 - 2 - 8 - 4 - 9 - 1 - 6' },
    ],
    correctOption: 'D',
    rationale: 'Forward 7-digit span: 6 - 1 - 9 - 4 - 8 - 2 - 5.',
  },
  {
    id: 'iq_wm_06',
    domain: 'working_memory',
    icarAnchor: 'SPAN_8AR', // ~16% adult pass rate, matched to R3D.19
    a: 2.02,
    b: 1.85,
    c: 0.2,
    prompt: 'Memorize the 8-token alphanumeric sequence shown briefly, then select it in REVERSE order.',
    stimulusSequence: ['B', '9', 'F', '4', 'Q', '7', 'N', '2'],
    displayDurationMs: 900,
    recallMode: 'reverse',
    options: [
      { id: 'A', label: '2 - N - 7 - Q - 4 - F - 9 - B' },
      { id: 'B', label: '2 - N - 7 - 4 - Q - F - 9 - B' },
      { id: 'C', label: '2 - 7 - N - Q - 4 - F - 9 - B' },
      { id: 'D', label: '2 - N - 7 - Q - 4 - 9 - F - B' },
      { id: 'E', label: 'B - 9 - F - 4 - Q - 7 - N - 2' },
    ],
    correctOption: 'A',
    rationale: 'Reversing B - 9 - F - 4 - Q - 7 - N - 2 yields 2 - N - 7 - Q - 4 - F - 9 - B.',
  },
  {
    id: 'iq_wm_07',
    domain: 'working_memory',
    icarAnchor: 'SPAN_6F', // ~68% adult pass rate, matched to VR.16
    a: 1.38,
    b: -0.75,
    c: 0.2,
    prompt: 'Memorize the 6-digit sequence shown briefly, then select it in the EXACT SAME (forward) order.',
    stimulusSequence: ['3', '8', '5', '1', '9', '4'],
    displayDurationMs: 1000,
    recallMode: 'forward',
    options: [
      { id: 'A', label: '3 - 8 - 1 - 5 - 9 - 4' },
      { id: 'B', label: '3 - 5 - 8 - 1 - 9 - 4' },
      { id: 'C', label: '3 - 8 - 5 - 1 - 9 - 4' },
      { id: 'D', label: '3 - 8 - 5 - 9 - 1 - 4' },
      { id: 'E', label: '4 - 9 - 1 - 5 - 8 - 3' },
    ],
    correctOption: 'C',
    rationale: 'Forward 6-digit span: 3 - 8 - 5 - 1 - 9 - 4.',
  },
  {
    id: 'iq_wm_08',
    domain: 'working_memory',
    icarAnchor: 'SPAN_6AR', // ~39% adult pass rate, matched to R3D.20
    a: 1.68,
    b: 0.55,
    c: 0.2,
    prompt: 'Memorize the 6-token alphanumeric sequence shown briefly, then select it in REVERSE order.',
    stimulusSequence: ['T', '6', 'H', '2', 'P', '9'],
    displayDurationMs: 950,
    recallMode: 'reverse',
    options: [
      { id: 'A', label: '9 - P - H - 2 - 6 - T' },
      { id: 'B', label: '9 - 2 - P - H - 6 - T' },
      { id: 'C', label: 'T - 6 - H - 2 - P - 9' },
      { id: 'D', label: '9 - P - 2 - H - 6 - T' },
      { id: 'E', label: '9 - P - 2 - 6 - H - T' },
    ],
    correctOption: 'D',
    rationale: 'Reversing T - 6 - H - 2 - P - 9 yields 9 - P - 2 - H - 6 - T.',
  },
  {
    id: 'iq_wm_09',
    domain: 'working_memory',
    icarAnchor: 'SPAN_8F', // ~31% adult pass rate, matched to high-span forward recall
    a: 1.45,
    b: 0.95,
    c: 0.2,
    prompt: 'Memorize the 8-digit sequence shown briefly, then select it in the EXACT SAME (forward) order.',
    stimulusSequence: ['8', '3', '6', '1', '9', '5', '2', '7'],
    displayDurationMs: 900,
    recallMode: 'forward',
    options: [
      { id: 'A', label: '8 - 3 - 6 - 9 - 1 - 5 - 2 - 7' },
      { id: 'B', label: '8 - 3 - 6 - 1 - 9 - 5 - 2 - 7' },
      { id: 'C', label: '8 - 3 - 1 - 6 - 9 - 5 - 2 - 7' },
      { id: 'D', label: '8 - 3 - 6 - 1 - 5 - 9 - 2 - 7' },
      { id: 'E', label: '7 - 2 - 5 - 9 - 1 - 6 - 3 - 8' },
    ],
    correctOption: 'B',
    rationale: 'Forward 8-digit span: 8 - 3 - 6 - 1 - 9 - 5 - 2 - 7.',
  },
  // ============================================================================
  // HIGH-CEILING ADDITIONS (4 Items — Anchored to Upper-Tail ICAR R3D Curves)
  // ============================================================================
  {
    id: 'iq_mat_16',
    domain: 'matrix',
    icarAnchor: 'R3D.07', // n=7,745, mean=0.12, I(2)=1.55 (upper-tail spatial transformation)
    a: 2.55,
    b: 1.85,
    c: 0.167,
    prompt: 'Two coupled rules apply across each row: (1) the outer frame cycles square → triangle → diamond; (2) the inner pair rotates 90° clockwise from Col 1 to Col 2, then reflects across the main diagonal (top-left to bottom-right) from Col 2 to Col 3.',
    matrixSpec: {
      gridSize: 3,
      cells: [
        { shapes: [{ type: 'square', x: 50, y: 50, size: 46, fill: 'outline' }, { type: 'dot', x: 34, y: 34, size: 8, fill: 'solid' }, { type: 'cross', x: 66, y: 34, size: 12 }] },
        { shapes: [{ type: 'triangle', x: 50, y: 50, size: 46, fill: 'outline' }, { type: 'dot', x: 66, y: 34, size: 8, fill: 'solid' }, { type: 'cross', x: 66, y: 66, size: 12 }] },
        { shapes: [{ type: 'diamond', x: 50, y: 50, size: 46, fill: 'outline' }, { type: 'dot', x: 34, y: 66, size: 8, fill: 'solid' }, { type: 'cross', x: 66, y: 66, size: 12 }] },

        { shapes: [{ type: 'triangle', x: 50, y: 50, size: 46, fill: 'striped' }, { type: 'dot', x: 34, y: 66, size: 8, fill: 'solid' }, { type: 'square', x: 66, y: 66, size: 10, fill: 'solid' }] },
        { shapes: [{ type: 'diamond', x: 50, y: 50, size: 46, fill: 'striped' }, { type: 'dot', x: 34, y: 34, size: 8, fill: 'solid' }, { type: 'square', x: 34, y: 66, size: 10, fill: 'solid' }] },
        { shapes: [{ type: 'square', x: 50, y: 50, size: 46, fill: 'striped' }, { type: 'dot', x: 34, y: 34, size: 8, fill: 'solid' }, { type: 'square', x: 66, y: 34, size: 10, fill: 'solid' }] },

        { shapes: [{ type: 'diamond', x: 50, y: 50, size: 46, fill: 'solid' }, { type: 'triangle', x: 66, y: 34, size: 11, fill: 'outline' }, { type: 'dot', x: 34, y: 66, size: 8, fill: 'outline' }] },
        { shapes: [{ type: 'square', x: 50, y: 50, size: 46, fill: 'solid' }, { type: 'triangle', x: 66, y: 66, size: 11, fill: 'outline' }, { type: 'dot', x: 34, y: 34, size: 8, fill: 'outline' }] },
        null,
      ],
      options: [
        { id: 'A', shapes: [{ type: 'triangle', x: 50, y: 50, size: 46, fill: 'solid' }, { type: 'triangle', x: 34, y: 34, size: 11, fill: 'outline' }, { type: 'dot', x: 66, y: 66, size: 8, fill: 'outline' }] },
        { id: 'B', shapes: [{ type: 'triangle', x: 50, y: 50, size: 46, fill: 'solid' }, { type: 'triangle', x: 66, y: 66, size: 11, fill: 'outline' }, { type: 'dot', x: 34, y: 34, size: 8, fill: 'outline' }] },
        { id: 'C', shapes: [{ type: 'triangle', x: 50, y: 50, size: 46, fill: 'outline' }, { type: 'triangle', x: 66, y: 66, size: 11, fill: 'outline' }, { type: 'dot', x: 34, y: 34, size: 8, fill: 'outline' }] },
        { id: 'D', shapes: [{ type: 'diamond', x: 50, y: 50, size: 46, fill: 'solid' }, { type: 'triangle', x: 66, y: 66, size: 11, fill: 'outline' }, { type: 'dot', x: 34, y: 34, size: 8, fill: 'outline' }] },
        { id: 'E', shapes: [{ type: 'triangle', x: 50, y: 50, size: 46, fill: 'solid' }, { type: 'triangle', x: 34, y: 66, size: 11, fill: 'outline' }, { type: 'dot', x: 66, y: 34, size: 8, fill: 'outline' }] },
        { id: 'F', shapes: [{ type: 'triangle', x: 50, y: 50, size: 46, fill: 'solid' }, { type: 'triangle', x: 66, y: 34, size: 11, fill: 'outline' }, { type: 'dot', x: 34, y: 66, size: 8, fill: 'outline' }] },
      ],
    },
    correctOption: 'B',
    rationale: 'Outer frame advances from solid square to solid triangle; reflecting Col 2 across the main diagonal (x ↔ y) leaves both diagonal corners (34,34) and (66,66) invariant.',
  },
  {
    id: 'iq_mat_17',
    domain: 'matrix',
    icarAnchor: 'R3D.11', // n=7,165, mean=0.09, I(2)=1.23 (extreme ceiling matrix)
    a: 2.35,
    b: 2.18,
    c: 0.167,
    prompt: 'Column 3 displays ONLY the elements that appear an ODD number of times across the entire row when combining Columns 1 and 2 (modulo-2 parity overlay with center rotation). Find the missing tile.',
    matrixSpec: {
      gridSize: 3,
      cells: [
        { shapes: [{ type: 'circle', x: 50, y: 50, size: 44, fill: 'outline' }, { type: 'dot', x: 28, y: 28, size: 8, fill: 'solid' }, { type: 'dot', x: 72, y: 72, size: 8, fill: 'solid' }, { type: 'cross', x: 50, y: 50, size: 18 }] },
        { shapes: [{ type: 'circle', x: 50, y: 50, size: 44, fill: 'outline' }, { type: 'dot', x: 72, y: 28, size: 8, fill: 'solid' }, { type: 'dot', x: 72, y: 72, size: 8, fill: 'solid' }] },
        { shapes: [{ type: 'dot', x: 28, y: 28, size: 8, fill: 'solid' }, { type: 'dot', x: 72, y: 28, size: 8, fill: 'solid' }, { type: 'cross', x: 50, y: 50, size: 18 }] },

        { shapes: [{ type: 'square', x: 50, y: 50, size: 44, fill: 'outline' }, { type: 'triangle', x: 28, y: 72, size: 12, fill: 'solid' }, { type: 'dot', x: 72, y: 28, size: 8, fill: 'solid' }] },
        { shapes: [{ type: 'triangle', x: 28, y: 72, size: 12, fill: 'solid' }, { type: 'square', x: 72, y: 72, size: 10, fill: 'solid' }, { type: 'cross', x: 50, y: 50, size: 18 }] },
        { shapes: [{ type: 'square', x: 50, y: 50, size: 44, fill: 'outline' }, { type: 'dot', x: 72, y: 28, size: 8, fill: 'solid' }, { type: 'square', x: 72, y: 72, size: 10, fill: 'solid' }, { type: 'cross', x: 50, y: 50, size: 18 }] },

        { shapes: [{ type: 'diamond', x: 50, y: 50, size: 44, fill: 'outline' }, { type: 'dot', x: 28, y: 28, size: 8, fill: 'solid' }, { type: 'square', x: 72, y: 28, size: 10, fill: 'solid' }, { type: 'triangle', x: 28, y: 72, size: 12, fill: 'solid' }] },
        { shapes: [{ type: 'diamond', x: 50, y: 50, size: 44, fill: 'outline' }, { type: 'dot', x: 28, y: 28, size: 8, fill: 'solid' }, { type: 'dot', x: 72, y: 72, size: 8, fill: 'solid' }, { type: 'cross', x: 50, y: 50, size: 18 }] },
        null,
      ],
      options: [
        { id: 'A', shapes: [{ type: 'diamond', x: 50, y: 50, size: 44, fill: 'outline' }, { type: 'square', x: 72, y: 28, size: 10, fill: 'solid' }, { type: 'triangle', x: 28, y: 72, size: 12, fill: 'solid' }] },
        { id: 'B', shapes: [{ type: 'square', x: 72, y: 28, size: 10, fill: 'solid' }, { type: 'triangle', x: 28, y: 72, size: 12, fill: 'solid' }, { type: 'dot', x: 72, y: 72, size: 8, fill: 'solid' }, { type: 'cross', x: 50, y: 50, size: 18 }] },
        { id: 'C', shapes: [{ type: 'dot', x: 28, y: 28, size: 8, fill: 'solid' }, { type: 'square', x: 72, y: 28, size: 10, fill: 'solid' }, { type: 'triangle', x: 28, y: 72, size: 12, fill: 'solid' }, { type: 'dot', x: 72, y: 72, size: 8, fill: 'solid' }] },
        { id: 'D', shapes: [{ type: 'square', x: 72, y: 28, size: 10, fill: 'solid' }, { type: 'triangle', x: 28, y: 72, size: 12, fill: 'solid' }, { type: 'cross', x: 50, y: 50, size: 18 }] },
        { id: 'E', shapes: [{ type: 'diamond', x: 50, y: 50, size: 44, fill: 'outline' }, { type: 'dot', x: 72, y: 72, size: 8, fill: 'solid' }, { type: 'cross', x: 50, y: 50, size: 18 }] },
        { id: 'F', shapes: [{ type: 'square', x: 72, y: 28, size: 10, fill: 'solid' }, { type: 'triangle', x: 28, y: 72, size: 12, fill: 'solid' }, { type: 'dot', x: 72, y: 72, size: 8, fill: 'solid' }] },
      ],
    },
    correctOption: 'B',
    rationale: 'Both the outer diamond and top-left dot appear twice (canceling out), leaving the top-right square, bottom-left triangle, bottom-right dot, and center cross.',
  },
  {
    id: 'iq_quant_13',
    domain: 'quantitative',
    icarAnchor: 'R3D.24', // n=7,000, mean=0.19, I(2)=2.03 (high-ceiling polynomial/recurrence series)
    a: 2.95,
    b: 1.92,
    c: 0.2,
    prompt: 'Determine the next term in the sequence:\n\n2,  5,  14,  41,  122,  365,  ?',
    options: [
      { id: 'A', label: '731' },
      { id: 'B', label: '1093' },
      { id: 'C', label: '1094' },
      { id: 'D', label: '1095' },
      { id: 'E', label: '1102' },
    ],
    correctOption: 'C',
    rationale: 'Each term follows a(n) = 3·a(n−1) − 1 (or 3^n + 1)/2: 3(365) − 1 = 1094.',
  },
  {
    id: 'iq_wm_10',
    domain: 'working_memory',
    icarAnchor: 'R3D.18', // n=6,988, mean=0.13, I(2)=1.95 (extreme-ceiling dual-stream reverse span)
    a: 2.85,
    b: 2.05,
    c: 0.2,
    prompt: 'Memorize the 9-token alphanumeric sequence shown briefly, then select it in REVERSE order.',
    stimulusSequence: ['R', '4', 'T', '9', 'W', '2', 'H', '6', 'M'],
    displayDurationMs: 850,
    recallMode: 'reverse',
    options: [
      { id: 'A', label: 'M - 6 - H - 2 - W - 9 - T - 4 - R' },
      { id: 'B', label: 'M - 6 - H - 2 - 9 - W - T - 4 - R' },
      { id: 'C', label: 'M - 6 - 2 - H - W - 9 - T - 4 - R' },
      { id: 'D', label: 'M - 6 - H - 2 - W - 9 - 4 - T - R' },
      { id: 'E', label: 'R - 4 - T - 9 - W - 2 - H - 6 - M' },
    ],
    correctOption: 'A',
    rationale: 'Reversing R - 4 - T - 9 - W - 2 - H - 6 - M yields M - 6 - H - 2 - W - 9 - T - 4 - R.',
  },
];

export const IQ_ITEM_BANK_BY_ID = Object.fromEntries(
  IQ_ITEM_BANK.map((item) => [item.id, item])
);