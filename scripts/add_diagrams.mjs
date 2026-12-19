#!/usr/bin/env node

/**
 * scripts/add_diagrams.mjs
 *
 * Adds or updates declarative `diagramSpec` metadata for target questions
 * across both individual question files (`public/data/<courseId>/questions/<questionId>.json`)
 * and topic bundle files (`public/data/<courseId>/topic_<topicNum>.json`).
 *
 * Supports attaching `diagramSpec` at either:
 *  - Top-level question object (`topLevel` key in DIAGRAM_SPECS)
 *  - Specific subparts (`subparts: { a: spec, b: spec }` in DIAGRAM_SPECS)
 *
 * Usage:
 *   ./scripts/add_diagrams.mjs <courseId> [questionId ...]
 *   node scripts/add_diagrams.mjs ib_math_aa_sl topic_3_q11
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

// Registry of diagram specifications by question ID
export const DIAGRAM_SPECS = {
  // Topic 3, Question 1: Annular sector (r = 14 cm, R = 28 cm, reflex angle 260°)
  topic_3_q1: {
    topLevel: {
      title: 'Annular Sector',
      caption: 'Diagram not to scale',
      points: [
        { id: 'O', x: 0, y: 0, label: 'O', labelOffset: [0, -14], dot: true },
        { id: 'I1', x: 10.725, y: -8.999, label: '', dot: false },
        { id: 'I2', x: -10.725, y: -8.999, label: '', dot: false },
        { id: 'E1', x: 21.449, y: -17.998, label: '', dot: false },
        { id: 'E2', x: -21.449, y: -17.998, label: '', dot: false },
        { id: 'AngLabel', x: 0, y: 7.4, label: '260°', dot: false, labelOffset: [0, 0] },
      ],
      segments: [
        // Two straight radial boundary edges (each 14 cm)
        { from: 'I1', to: 'E1', label: '14 cm', labelOffset: [20, 8], color: '#f8fafc', strokeWidth: 2 },
        { from: 'I2', to: 'E2', label: '14 cm', labelOffset: [-20, 8], color: '#f8fafc', strokeWidth: 2 },
        // Dashed inner radii from center O
        { from: 'O', to: 'I1', label: '14 cm', labelOffset: [12, -10], dashed: true, color: '#38bdf8', strokeWidth: 1.5 },
        { from: 'O', to: 'I2', dashed: true, color: '#64748b', strokeWidth: 1.4 },
      ],
      circles: [
        // Inner and outer 260° circular arcs (320° CCW to 220°)
        { cx: 0, cy: 0, r: 14, startAngle: 320, endAngle: 220, color: '#f8fafc', strokeWidth: 2 },
        { cx: 0, cy: 0, r: 28, startAngle: 320, endAngle: 220, color: '#f8fafc', strokeWidth: 2 },
        // Reflex 260° central angle arc
        { cx: 0, cy: 0, r: 4.5, startAngle: 320, endAngle: 220, color: '#818cf8', strokeWidth: 1.6 },
      ],
    },
    subparts: {
      a: {
        answerDiagramSpec: {
          title: 'Perimeter Components',
          caption: 'Perimeter = 2(14) + inner arc (r = 14 cm) + outer arc (R = 28 cm)',
          points: [
            { id: 'O', x: 0, y: 0, label: 'O', labelOffset: [0, -14], dot: true },
            { id: 'I1', x: 10.725, y: -8.999, label: '', dot: false },
            { id: 'I2', x: -10.725, y: -8.999, label: '', dot: false },
            { id: 'E1', x: 21.449, y: -17.998, label: '', dot: false },
            { id: 'E2', x: -21.449, y: -17.998, label: '', dot: false },
            { id: 'AngLabel', x: 0, y: 7.4, label: '260°', dot: false, labelOffset: [0, 0] },
          ],
          segments: [
            { from: 'I1', to: 'E1', label: '14 cm', labelOffset: [20, 8], color: '#38bdf8', strokeWidth: 2.2 },
            { from: 'I2', to: 'E2', label: '14 cm', labelOffset: [-20, 8], color: '#38bdf8', strokeWidth: 2.2 },
            { from: 'O', to: 'I1', label: 'r = 14', labelOffset: [12, -10], dashed: true, color: '#94a3b8', strokeWidth: 1.4 },
            { from: 'O', to: 'I2', dashed: true, color: '#64748b', strokeWidth: 1.2 },
          ],
          circles: [
            { cx: 0, cy: 0, r: 14, startAngle: 320, endAngle: 220, color: '#818cf8', strokeWidth: 2.2 },
            { cx: 0, cy: 0, r: 28, startAngle: 320, endAngle: 220, color: '#f8fafc', strokeWidth: 2.2 },
            { cx: 0, cy: 0, r: 4.5, startAngle: 320, endAngle: 220, color: '#818cf8', strokeWidth: 1.5 },
          ],
        },
      },
      b: {
        answerDiagramSpec: {
          title: 'Outer Sector Minus Inner Sector',
          caption: 'Outer radius R = 14 + 14 = 28 cm; inner radius r = 14 cm',
          points: [
            { id: 'O', x: 0, y: 0, label: 'O', labelOffset: [0, -14], dot: true },
            { id: 'I1', x: 10.725, y: -8.999, label: '', dot: false },
            { id: 'I2', x: -10.725, y: -8.999, label: '', dot: false },
            { id: 'E1', x: 21.449, y: -17.998, label: '', dot: false },
            { id: 'E2', x: -21.449, y: -17.998, label: '', dot: false },
            { id: 'AngLabel', x: 0, y: 7.4, label: '260°', dot: false, labelOffset: [0, 0] },
          ],
          segments: [
            { from: 'O', to: 'I1', label: 'r = 14 cm', labelOffset: [16, -8], dashed: true, color: '#38bdf8', strokeWidth: 1.6 },
            { from: 'I1', to: 'E1', label: '14 cm', labelOffset: [20, 8], color: '#f8fafc', strokeWidth: 2 },
            { from: 'O', to: 'E2', label: 'R = 28 cm', labelOffset: [-22, -8], dashed: true, color: '#818cf8', strokeWidth: 1.6 },
          ],
          circles: [
            { cx: 0, cy: 0, r: 14, startAngle: 320, endAngle: 220, color: '#38bdf8', strokeWidth: 2 },
            { cx: 0, cy: 0, r: 28, startAngle: 320, endAngle: 220, color: '#818cf8', strokeWidth: 2 },
            { cx: 0, cy: 0, r: 4.5, startAngle: 320, endAngle: 220, color: '#818cf8', strokeWidth: 1.5 },
          ],
        },
      },
    },
  },

  // Topic 3, Question 2: Surface area of 3D solids
  topic_3_q2: {
    subparts: {
      // Subpart (a): Right Square-Based Pyramid (base 10 cm, vertical height 20 cm)
      a: {
        diagramSpec: {
          title: 'Right Square-Based Pyramid',
          caption: 'Diagram not to scale',
          points: [
            { id: 'Apex', x: 0, y: 15, label: '', dot: false },
            { id: 'FL', x: -5, y: -3, label: '', dot: false },
            { id: 'FR', x: 3, y: -3, label: '', dot: false },
            { id: 'BR', x: 5, y: 1, label: '', dot: false },
            { id: 'BL', x: -3, y: 1, label: '', dot: false },
            { id: 'Center', x: 0, y: -1, label: '', dot: false },
            { id: 'RightArm', x: 1, y: -1, label: '', dot: false },
          ],
          segments: [
            // Base visible front/right edges
            { from: 'FL', to: 'FR', label: '10 cm', labelOffset: [0, 14], color: '#f8fafc', strokeWidth: 2 },
            { from: 'FR', to: 'BR', label: '10 cm', labelOffset: [18, 4], color: '#f8fafc', strokeWidth: 2 },
            // Base hidden back/left edges (dashed)
            { from: 'BR', to: 'BL', dashed: true, color: '#64748b', strokeWidth: 1.5 },
            { from: 'BL', to: 'FL', dashed: true, color: '#64748b', strokeWidth: 1.5 },
            // Slant edges from Apex
            { from: 'Apex', to: 'FL', color: '#f8fafc', strokeWidth: 2 },
            { from: 'Apex', to: 'FR', color: '#f8fafc', strokeWidth: 2 },
            { from: 'Apex', to: 'BR', color: '#f8fafc', strokeWidth: 2 },
            { from: 'Apex', to: 'BL', dashed: true, color: '#64748b', strokeWidth: 1.5 },
            // Vertical altitude from Apex to base center (dashed)
            { from: 'Apex', to: 'Center', label: '20 cm', labelOffset: [-20, 0], dashed: true, color: '#38bdf8', strokeWidth: 1.6 },
            // Guide segment on base to support right angle marker
            { from: 'Center', to: 'RightArm', dashed: true, color: '#38bdf8', strokeWidth: 1.2 },
          ],
          rightAngles: [
            { vertex: 'Center', arm1: 'RightArm', arm2: 'Apex', size: 10, color: '#38bdf8' },
          ],
        },
        answerDiagramSpec: {
          title: 'Slant Height Right Triangle',
          caption: 'Right triangle inside pyramid: h² = 20² + 5² ⇒ h = 5√17 cm',
          points: [
            { id: 'Apex', x: 0, y: 15, label: '', dot: false },
            { id: 'FL', x: -5, y: -3, label: '', dot: false },
            { id: 'FR', x: 3, y: -3, label: '', dot: false },
            { id: 'BR', x: 5, y: 1, label: '', dot: false },
            { id: 'BL', x: -3, y: 1, label: '', dot: false },
            { id: 'Center', x: 0, y: -1, label: '', dot: true },
            { id: 'Mid', x: 4, y: -1, label: '', dot: true },
          ],
          segments: [
            { from: 'FL', to: 'FR', color: '#64748b', strokeWidth: 1.4 },
            { from: 'FR', to: 'BR', color: '#64748b', strokeWidth: 1.4 },
            { from: 'BR', to: 'BL', dashed: true, color: '#475569', strokeWidth: 1.2 },
            { from: 'BL', to: 'FL', dashed: true, color: '#475569', strokeWidth: 1.2 },
            { from: 'Apex', to: 'FL', color: '#64748b', strokeWidth: 1.4 },
            { from: 'Apex', to: 'FR', color: '#64748b', strokeWidth: 1.4 },
            { from: 'Apex', to: 'BR', color: '#64748b', strokeWidth: 1.4 },
            { from: 'Apex', to: 'BL', dashed: true, color: '#475569', strokeWidth: 1.2 },
            // Highlighted internal right triangle
            { from: 'Apex', to: 'Center', label: '20 cm', labelOffset: [-20, 0], dashed: true, color: '#38bdf8', strokeWidth: 2 },
            { from: 'Center', to: 'Mid', label: '5 cm', labelOffset: [0, 12], dashed: true, color: '#38bdf8', strokeWidth: 2 },
            { from: 'Apex', to: 'Mid', label: 'h = 5√17', labelOffset: [22, -4], color: '#818cf8', strokeWidth: 2.2 },
          ],
          rightAngles: [
            { vertex: 'Center', arm1: 'Mid', arm2: 'Apex', size: 10, color: '#38bdf8' },
          ],
        },
      },

      // Subpart (b): Prism with a 230° Major-Sector Cross-Section (r = 5 cm, length = 6 cm)
      b: {
        diagramSpec: {
          title: 'Sector Prism',
          caption: 'Diagram not to scale',
          points: [
            // Front sector center and radial endpoints
            { id: 'O1', x: -2, y: 0, label: '', dot: true },
            { id: 'A1', x: -6.532, y: 2.113, label: '', dot: false }, // 5*cos(155°), 5*sin(155°) relative to O1
            { id: 'B1', x: 2.532, y: 2.113, label: '', dot: false },  // 5*cos(25°), 5*sin(25°) relative to O1
            // Back sector center and radial endpoints (extrusion vector dx = 4, dy = 3)
            { id: 'O2', x: 2, y: 3, label: '', dot: false },
            { id: 'A2', x: -2.532, y: 5.113, label: '', dot: false },
            { id: 'B2', x: 6.532, y: 5.113, label: '', dot: false },
            // Bottom-right outer silhouette tangent points along extrusion angle atan2(3,4) - 90° = -53.13°
            { id: 'T1', x: 1.0, y: -4.0, label: '', dot: false },
            { id: 'T2', x: 5.0, y: -1.0, label: '', dot: false },
            // Label point inside the 230° reflex arc
            { id: 'Ang230', x: -2, y: -2.4, label: '230°', dot: false, labelOffset: [0, 0] },
          ],
          segments: [
            // Front flat face radius arms
            { from: 'O1', to: 'A1', label: '5 cm', labelOffset: [-14, -10], color: '#f8fafc', strokeWidth: 2 },
            { from: 'O1', to: 'B1', color: '#f8fafc', strokeWidth: 2 },
            // Back flat face radius arms
            { from: 'O2', to: 'A2', color: '#94a3b8', strokeWidth: 1.8 },
            { from: 'O2', to: 'B2', color: '#94a3b8', strokeWidth: 1.8 },
            // Longitudinal straight edges (depth = 6 cm)
            { from: 'O1', to: 'O2', label: '6 cm', labelOffset: [12, -10], color: '#f8fafc', strokeWidth: 1.8 },
            { from: 'A1', to: 'A2', color: '#f8fafc', strokeWidth: 2 },
            { from: 'B1', to: 'B2', color: '#f8fafc', strokeWidth: 2 },
            // Bottom-right outer silhouette tangent edge
            { from: 'T1', to: 'T2', color: '#f8fafc', strokeWidth: 2 },
          ],
          circles: [
            // Front major sector arc (230° reflex arc from 155° CCW to 385°)
            { cx: -2, cy: 0, r: 5, startAngle: 155, endAngle: 385, color: '#f8fafc', strokeWidth: 2 },
            // Back major sector arc (visible portion)
            { cx: 2, cy: 3, r: 5, startAngle: 306.87, endAngle: 385, color: '#94a3b8', strokeWidth: 1.8 },
            { cx: 2, cy: 3, r: 5, startAngle: 155, endAngle: 306.87, dashed: true, color: '#64748b', strokeWidth: 1.4 },
            // Reflex central angle indicator arc (230°)
            { cx: -2, cy: 0, r: 1.5, startAngle: 155, endAngle: 385, color: '#818cf8', strokeWidth: 1.6 },
          ],
        },
      },

      // Subpart (c): Composite Solid (Cone on Top of a Hemisphere, r = 4 cm, slant height s = 7 cm)
      c: {
        diagramSpec: {
          title: 'Composite Solid (Cone on Hemisphere)',
          caption: 'Diagram not to scale',
          points: [
            // True-to-scale cone height: sqrt(7^2 - 4^2) = sqrt(33) ≈ 5.745
            { id: 'Apex', x: 0, y: 5.745, label: '', dot: false },
            { id: 'O', x: 0, y: 0, label: '', dot: true },
            { id: 'RightEdge', x: 4, y: 0, label: '', dot: false },
            { id: 'LeftEdge', x: -4, y: 0, label: '', dot: false },
          ],
          segments: [
            // Cone outer slant edges
            { from: 'Apex', to: 'LeftEdge', label: '7 cm', labelOffset: [-16, -6], color: '#f8fafc', strokeWidth: 2 },
            { from: 'Apex', to: 'RightEdge', color: '#f8fafc', strokeWidth: 2 },
            // Dashed base radius from center O to RightEdge
            { from: 'O', to: 'RightEdge', label: '4 cm', labelOffset: [0, -12], dashed: true, color: '#38bdf8', strokeWidth: 1.6 },
          ],
          ellipses: [
            // Shared circular interface: solid front half-ellipse, dashed back half-ellipse
            { cx: 0, cy: 0, rx: 4, ry: 1.3, startAngle: 180, endAngle: 360, color: '#f8fafc', strokeWidth: 1.8 },
            { cx: 0, cy: 0, rx: 4, ry: 1.3, startAngle: 0, endAngle: 180, dashed: true, color: '#64748b', strokeWidth: 1.5 },
          ],
          circles: [
            // Hemisphere bottom curved outline
            { cx: 0, cy: 0, r: 4, startAngle: 180, endAngle: 360, color: '#f8fafc', strokeWidth: 2 },
          ],
        },
        answerDiagramSpec: {
          title: 'Exterior Surfaces: Hemisphere + Cone',
          caption: 'Exterior SA = 2πr² (hemisphere) + πrs (cone); internal circular base is excluded',
          points: [
            { id: 'Apex', x: 0, y: 5.745, label: '', dot: false },
            { id: 'O', x: 0, y: 0, label: '', dot: true },
            { id: 'RightEdge', x: 4, y: 0, label: '', dot: false },
            { id: 'LeftEdge', x: -4, y: 0, label: '', dot: false },
          ],
          segments: [
            { from: 'Apex', to: 'LeftEdge', label: 's = 7 cm', labelOffset: [-18, -6], color: '#818cf8', strokeWidth: 2.2 },
            { from: 'Apex', to: 'RightEdge', color: '#818cf8', strokeWidth: 2.2 },
            { from: 'O', to: 'RightEdge', label: 'r = 4 cm', labelOffset: [0, -12], dashed: true, color: '#38bdf8', strokeWidth: 1.6 },
          ],
          ellipses: [
            { cx: 0, cy: 0, rx: 4, ry: 1.3, startAngle: 180, endAngle: 360, dashed: true, color: '#64748b', strokeWidth: 1.4 },
            { cx: 0, cy: 0, rx: 4, ry: 1.3, startAngle: 0, endAngle: 180, dashed: true, color: '#64748b', strokeWidth: 1.4 },
          ],
          circles: [
            { cx: 0, cy: 0, r: 4, startAngle: 180, endAngle: 360, color: '#38bdf8', strokeWidth: 2.2 },
          ],
        },
      },
    },
  },

  // Topic 3, Question 11: Perimeter and area of triangle ABC
  topic_3_q11: {
    subparts: {
      // Subpart (a): Right-angled triangle ABC with right angle at C, AC = 7 cm, angle B = 41°
      a: {
        caption: 'Diagram not to scale',
        points: [
          { id: 'C', x: 0, y: 0, label: 'C', labelOffset: [-14, 12] },
          { id: 'B', x: 8.053, y: 0, label: 'B', labelOffset: [16, 12] },
          { id: 'A', x: 0, y: 7, label: 'A', labelOffset: [-14, -12] },
        ],
        segments: [
          { from: 'C', to: 'A', label: '7 cm', labelOffset: [-22, 0] },
          { from: 'C', to: 'B', label: '', labelOffset: [0, 14] },
          { from: 'B', to: 'A', label: '', labelOffset: [12, -12] },
        ],
        rightAngles: [
          { vertex: 'C', arm1: 'B', arm2: 'A', size: 14 },
        ],
        angles: [
          { vertex: 'B', from: 'A', to: 'C', label: '41°', radius: 30, color: '#818cf8' },
        ],
      },

      // Subpart (b): Right-angled triangle ABC (right angle at C, AC = 9 m) with altitude CD forming right-angled sub-triangle BCD (right angle at D, angle BCD = 28°)
      b: {
        caption: 'Diagram not to scale',
        points: [
          { id: 'C', x: 0, y: 0, label: 'C', labelOffset: [-14, 12] },
          { id: 'B', x: 4.785, y: 0, label: 'B', labelOffset: [16, 12] },
          { id: 'A', x: 0, y: 9, label: 'A', labelOffset: [-14, -12] },
          { id: 'D', x: 3.731, y: 1.984, label: 'D', labelOffset: [14, -12] },
        ],
        segments: [
          { from: 'C', to: 'A', label: '9 m', labelOffset: [-22, 0] },
          { from: 'C', to: 'B', label: '', labelOffset: [0, 14] },
          { from: 'B', to: 'A', label: '', labelOffset: [12, -12] },
          { from: 'C', to: 'D', dashed: true, color: '#94a3b8' },
        ],
        rightAngles: [
          { vertex: 'C', arm1: 'B', arm2: 'A', size: 14 },
          { vertex: 'D', arm1: 'C', arm2: 'B', size: 12, color: '#94a3b8' },
        ],
        angles: [
          { vertex: 'C', from: 'D', to: 'B', label: '28°', radius: 26, color: '#818cf8' },
        ],
      },
    },
  },

  // Topic 3, Question 13: Rhombus with diagonals of length 5 cm and 8 cm
  topic_3_q20: {
    subparts: {
      // Subpart (a): SAS triangle — angle BAC = 82°, AB = 3 m, AC = 2 m
      a: {
        title: 'Triangle ABC',
        caption: 'Diagram not to scale',
        points: [
          { id: 'A', x: 0,      y: 0,      label: 'A', labelOffset: [-12, 12] },
          { id: 'B', x: 3,      y: 0,      label: 'B', labelOffset: [10,  12] },
          { id: 'C', x: 0.2783, y: 1.9805, label: 'C', labelOffset: [0,  -14] },
        ],
        segments: [
          { from: 'A', to: 'B', label: '3 m',  labelOffset: [0, 14],  color: '#f8fafc', strokeWidth: 2 },
          { from: 'A', to: 'C', label: '2 m',  labelOffset: [-18, 0], color: '#f8fafc', strokeWidth: 2 },
          { from: 'B', to: 'C',                                        color: '#f8fafc', strokeWidth: 2 },
        ],
        angles: [
          { vertex: 'A', from: 'B', to: 'C', label: '82°', radius: 0.55, color: '#818cf8' },
        ],
      },
      // Subpart (b): SSA triangle — BC = 7 cm, AB = 5 cm, angle BAC = 62°, angle ACB = 39°
      b: {
        title: 'Triangle ABC',
        caption: 'Diagram not to scale',
        points: [
          { id: 'A', x: -2.546, y: 4.908, label: 'A', labelOffset: [0,  -16] },
          { id: 'B', x: -3.5,   y: 0,     label: 'B', labelOffset: [-14,  8] },
          { id: 'C', x:  3.5,   y: 0,     label: 'C', labelOffset: [ 12,  8] },
        ],
        segments: [
          { from: 'B', to: 'C', label: '7 cm', labelOffset: [0, 14],  color: '#f8fafc', strokeWidth: 2 },
          { from: 'A', to: 'B', label: '5 cm', labelOffset: [-20, 0], color: '#f8fafc', strokeWidth: 2 },
          { from: 'A', to: 'C',                                        color: '#f8fafc', strokeWidth: 2 },
        ],
        angles: [
          { vertex: 'A', from: 'B', to: 'C', label: '62°', radius: 0.9, color: '#818cf8' },
          { vertex: 'C', from: 'A', to: 'B', label: '39°', radius: 0.9, color: '#818cf8' },
        ],
      },
    },
  },

  topic_3_q13: {
    subparts: {
      // Subpart (a): Draw a diagram and label with half-diagonals 4 cm, 2.5 cm and sides x cm
      a: {
        answerDiagramSpec: {
          title: 'Rhombus with Perpendicular Diagonals',
          caption: 'Diagonals intersect perpendicularly at center O and bisect each other into 4 cm and 2.5 cm legs.',
          points: [
            { id: 'O', x: 0, y: 0, label: 'O', labelOffset: [-10, -10], dot: true },
            { id: 'Left', x: -4, y: 0, label: '', dot: false },
            { id: 'Right', x: 4, y: 0, label: '', dot: false },
            { id: 'Top', x: 0, y: 2.5, label: '', dot: false },
            { id: 'Bottom', x: 0, y: -2.5, label: '', dot: false },
          ],
          segments: [
            // Outer Rhombus Sides (hypotenuses x cm)
            { from: 'Left', to: 'Top', label: 'x cm', labelOffset: [-14, -8], color: '#f8fafc', strokeWidth: 2 },
            { from: 'Top', to: 'Right', label: 'x cm', labelOffset: [14, -8], color: '#f8fafc', strokeWidth: 2 },
            { from: 'Right', to: 'Bottom', label: 'x cm', labelOffset: [14, 8], color: '#f8fafc', strokeWidth: 2 },
            { from: 'Bottom', to: 'Left', label: 'x cm', labelOffset: [-14, 8], color: '#f8fafc', strokeWidth: 2 },
            // Inner Perpendicular Diagonals (dashed)
            { from: 'Left', to: 'O', label: '4 cm', labelOffset: [0, 12], dashed: true, color: '#94a3b8', strokeWidth: 1.5 },
            { from: 'O', to: 'Right', label: '4 cm', labelOffset: [0, 12], dashed: true, color: '#94a3b8', strokeWidth: 1.5 },
            { from: 'Bottom', to: 'O', label: '2.5 cm', labelOffset: [18, 0], dashed: true, color: '#94a3b8', strokeWidth: 1.5 },
            { from: 'O', to: 'Top', label: '2.5 cm', labelOffset: [18, 0], dashed: true, color: '#94a3b8', strokeWidth: 1.5 },
          ],
          rightAngles: [
            { vertex: 'O', arm1: 'Right', arm2: 'Top', size: 14, color: '#cbd5e1' },
          ],
        },
      },
    },
  },

  // Topic 3, Question 6: Artificial ice cream (hemisphere on top of inverted cone, total height 7 m, cone height 4 m)
  topic_3_q6: {
    topLevel: {
      title: 'Hemisphere on Inverted Cone',
      caption: 'Diagram not to scale',
      points: [
        { id: 'O', x: 0, y: 0, label: '', dot: false },
        { id: 'LeftEdge', x: -3, y: 0, label: '', dot: false },
        { id: 'RightEdge', x: 3, y: 0, label: '', dot: false },
        { id: 'Top', x: 0, y: 3, label: '', dot: false },
        { id: 'Apex', x: 0, y: -4, label: '', dot: false },
        { id: 'RightGuide', x: 0.75, y: 0, label: '', dot: false },
        // Left-side total height dimension bracket (7 m)
        { id: 'DimTop', x: -4.2, y: 3, label: '', dot: false },
        { id: 'DimBot', x: -4.2, y: -4, label: '', dot: false },
        { id: 'TickTopL', x: -4.5, y: 3, label: '', dot: false },
        { id: 'TickTopR', x: -3.9, y: 3, label: '', dot: false },
        { id: 'TickBotL', x: -4.5, y: -4, label: '', dot: false },
        { id: 'TickBotR', x: -3.9, y: -4, label: '', dot: false },
      ],
      segments: [
        // Inverted cone outer slant edges
        { from: 'LeftEdge', to: 'Apex', color: '#f8fafc', strokeWidth: 2 },
        { from: 'RightEdge', to: 'Apex', color: '#f8fafc', strokeWidth: 2 },
        // Cone vertical altitude (4 m) and right-angle guide
        { from: 'O', to: 'Apex', label: '4 m', labelOffset: [-16, 2], dashed: true, color: '#38bdf8', strokeWidth: 1.6 },
        { from: 'O', to: 'RightGuide', dashed: true, color: '#38bdf8', strokeWidth: 1.2 },
        // Total height bracket (7 m) and subtle extension guides
        { from: 'DimTop', to: 'DimBot', label: '7 m', labelOffset: [-18, 0], color: '#94a3b8', strokeWidth: 1.4 },
        { from: 'TickTopL', to: 'TickTopR', color: '#94a3b8', strokeWidth: 1.4 },
        { from: 'TickBotL', to: 'TickBotR', color: '#94a3b8', strokeWidth: 1.4 },
        { from: 'DimTop', to: 'Top', dashed: true, color: '#475569', strokeWidth: 1 },
        { from: 'DimBot', to: 'Apex', dashed: true, color: '#475569', strokeWidth: 1 },
      ],
      ellipses: [
        // Shared circular base: solid front half-ellipse, dashed back half-ellipse
        { cx: 0, cy: 0, rx: 3, ry: 0.85, startAngle: 180, endAngle: 360, color: '#f8fafc', strokeWidth: 1.8 },
        { cx: 0, cy: 0, rx: 3, ry: 0.85, startAngle: 0, endAngle: 180, dashed: true, color: '#64748b', strokeWidth: 1.4 },
      ],
      circles: [
        // Upper hemisphere curved outline
        { cx: 0, cy: 0, r: 3, startAngle: 0, endAngle: 180, color: '#f8fafc', strokeWidth: 2 },
      ],
      rightAngles: [
        { vertex: 'O', arm1: 'RightGuide', arm2: 'Apex', size: 10, color: '#38bdf8' },
      ],
    },
    subparts: {
      c: {
        answerDiagramSpec: {
          title: 'Cone Slant Height Right Triangle',
          caption: 'Right triangle inside cone: s² = 3² + 4² ⇒ s = 5 m',
          points: [
            { id: 'O', x: 0, y: 0, label: '', dot: true },
            { id: 'LeftEdge', x: -3, y: 0, label: '', dot: false },
            { id: 'RightEdge', x: 3, y: 0, label: '', dot: true },
            { id: 'Apex', x: 0, y: -4, label: '', dot: true },
          ],
          segments: [
            { from: 'LeftEdge', to: 'Apex', color: '#64748b', strokeWidth: 1.4 },
            // Highlighted 3-4-5 right triangle
            { from: 'O', to: 'RightEdge', label: 'r = 3 m', labelOffset: [4, -12], dashed: true, color: '#38bdf8', strokeWidth: 2 },
            { from: 'O', to: 'Apex', label: 'h = 4 m', labelOffset: [-24, 0], dashed: true, color: '#38bdf8', strokeWidth: 2 },
            { from: 'RightEdge', to: 'Apex', label: 's = 5 m', labelOffset: [22, 8], color: '#818cf8', strokeWidth: 2.2 },
          ],
          ellipses: [
            { cx: 0, cy: 0, rx: 3, ry: 0.85, startAngle: 180, endAngle: 360, color: '#64748b', strokeWidth: 1.4 },
            { cx: 0, cy: 0, rx: 3, ry: 0.85, startAngle: 0, endAngle: 180, dashed: true, color: '#475569', strokeWidth: 1.2 },
          ],
          circles: [
            { cx: 0, cy: 0, r: 3, startAngle: 0, endAngle: 180, color: '#64748b', strokeWidth: 1.4 },
          ],
          rightAngles: [
            { vertex: 'O', arm1: 'RightEdge', arm2: 'Apex', size: 10, color: '#38bdf8' },
          ],
        },
      },
    },
  },

  // Topic 3, Question 7: Volume of 3D solids
  topic_3_q7: {
    subparts: {
      // Subpart (a): Isometric U-shaped solid (back width 16 m, outer length 20 m, inner leg length 15 m, leg width 4 m, height 5 m)
      a: {
        diagramSpec: {
          title: 'U-Shaped Prism',
          caption: 'Diagram not to scale',
          points: [
            // Top face vertices (z = 5)
            { id: 'T0', x: 0.0, y: 5.0, label: '', dot: false },
            { id: 'T1', x: 13.6, y: -1.08, label: '', dot: false },
            { id: 'T2', x: -2.8, y: -9.88, label: '', dot: false },
            { id: 'T3', x: -6.2, y: -8.36, label: '', dot: false },
            { id: 'T4', x: 6.1, y: -1.76, label: '', dot: false },
            { id: 'T5', x: -0.7, y: 1.28, label: '', dot: false },
            { id: 'T6', x: -13.0, y: -5.32, label: '', dot: false },
            { id: 'T7', x: -16.4, y: -3.8, label: '', dot: false },
            // Visible bottom face vertices (z = 0) and exact 3D occlusion point on T3-T4
            { id: 'B1', x: 13.6, y: -6.08, label: '', dot: false },
            { id: 'B2', x: -2.8, y: -14.88, label: '', dot: false },
            { id: 'B3', x: -6.2, y: -13.36, label: '', dot: false },
            { id: 'B5', x: -0.7, y: -3.72, label: '', dot: false },
            { id: 'B6', x: -13.0, y: -10.32, label: '', dot: false },
            { id: 'B7', x: -16.4, y: -8.8, label: '', dot: false },
            { id: 'Occ', x: 1.017, y: -4.488, label: '', dot: false },
            // Equal-width tick marks on both 4 m front bottom edges
            { id: 'TkL1', x: -14.92, y: -10.06, label: '', dot: false },
            { id: 'TkL2', x: -14.48, y: -9.06, label: '', dot: false },
            { id: 'TkR1', x: -4.72, y: -14.62, label: '', dot: false },
            { id: 'TkR2', x: -4.28, y: -13.62, label: '', dot: false },
          ],
          segments: [
            // Top U-shaped face
            { from: 'T0', to: 'T1', label: '16 m', labelOffset: [10, -12], color: '#f8fafc', strokeWidth: 2 },
            { from: 'T1', to: 'T2', color: '#f8fafc', strokeWidth: 2 },
            { from: 'T2', to: 'T3', color: '#f8fafc', strokeWidth: 2 },
            { from: 'T3', to: 'T4', color: '#f8fafc', strokeWidth: 2 },
            { from: 'T4', to: 'T5', color: '#f8fafc', strokeWidth: 2 },
            { from: 'T5', to: 'T6', label: '15 m', labelOffset: [-12, -10], color: '#f8fafc', strokeWidth: 2 },
            { from: 'T6', to: 'T7', color: '#f8fafc', strokeWidth: 2 },
            { from: 'T7', to: 'T0', color: '#f8fafc', strokeWidth: 2 },
            // Visible vertical edges
            { from: 'T1', to: 'B1', color: '#f8fafc', strokeWidth: 2 },
            { from: 'T2', to: 'B2', color: '#f8fafc', strokeWidth: 2 },
            { from: 'T3', to: 'B3', label: '5 m', labelOffset: [-16, 2], color: '#f8fafc', strokeWidth: 2 },
            { from: 'T5', to: 'B5', color: '#f8fafc', strokeWidth: 1.8 },
            { from: 'T6', to: 'B6', color: '#f8fafc', strokeWidth: 2 },
            { from: 'T7', to: 'B7', color: '#f8fafc', strokeWidth: 2 },
            // Visible bottom edges
            { from: 'B1', to: 'B2', label: '20 m', labelOffset: [16, 12], color: '#f8fafc', strokeWidth: 2 },
            { from: 'B2', to: 'B3', label: '4 m', labelOffset: [-8, 16], color: '#f8fafc', strokeWidth: 2 },
            { from: 'B6', to: 'B7', color: '#f8fafc', strokeWidth: 2 },
            { from: 'B5', to: 'B6', color: '#f8fafc', strokeWidth: 1.8 },
            { from: 'B5', to: 'Occ', color: '#f8fafc', strokeWidth: 1.8 },
            // Equal-width tick marks on B6-B7 and B2-B3
            { from: 'TkL1', to: 'TkL2', color: '#38bdf8', strokeWidth: 1.6 },
            { from: 'TkR1', to: 'TkR2', color: '#38bdf8', strokeWidth: 1.6 },
          ],
        },
        answerDiagramSpec: {
          title: 'Decomposition into 3 Rectangular Prisms',
          caption: 'Two legs (15 × 4 × 5 m) + back block (16 × 5 × 5 m); back depth = 20 − 15 = 5 m',
          points: [
            { id: 'T0', x: 0.0, y: 5.0, label: '', dot: false },
            { id: 'T1', x: 13.6, y: -1.08, label: '', dot: false },
            { id: 'T2', x: -2.8, y: -9.88, label: '', dot: false },
            { id: 'T3', x: -6.2, y: -8.36, label: '', dot: false },
            { id: 'T4', x: 6.1, y: -1.76, label: '', dot: false },
            { id: 'T5', x: -0.7, y: 1.28, label: '', dot: false },
            { id: 'T6', x: -13.0, y: -5.32, label: '', dot: false },
            { id: 'T7', x: -16.4, y: -3.8, label: '', dot: false },
            { id: 'B1', x: 13.6, y: -6.08, label: '', dot: false },
            { id: 'B2', x: -2.8, y: -14.88, label: '', dot: false },
            { id: 'B3', x: -6.2, y: -13.36, label: '', dot: false },
            { id: 'B5', x: -0.7, y: -3.72, label: '', dot: false },
            { id: 'B6', x: -13.0, y: -10.32, label: '', dot: false },
            { id: 'B7', x: -16.4, y: -8.8, label: '', dot: false },
            { id: 'Occ', x: 1.017, y: -4.488, label: '', dot: false },
            // Cut points separating back 16x5x5 block from two 15x4x5 legs
            { id: 'CutL', x: -4.1, y: 2.8, label: '', dot: false },
            { id: 'CutR', x: 9.5, y: -3.28, label: '', dot: false },
            { id: 'CutRB', x: 9.5, y: -8.28, label: '', dot: false },
          ],
          segments: [
            { from: 'T0', to: 'T1', label: '16 m', labelOffset: [10, -12], color: '#94a3b8', strokeWidth: 1.6 },
            { from: 'T1', to: 'CutR', label: '5 m', labelOffset: [16, -6], color: '#818cf8', strokeWidth: 2 },
            { from: 'CutR', to: 'T2', color: '#94a3b8', strokeWidth: 1.6 },
            { from: 'T2', to: 'T3', color: '#94a3b8', strokeWidth: 1.6 },
            { from: 'T3', to: 'T4', color: '#94a3b8', strokeWidth: 1.6 },
            { from: 'T4', to: 'T5', color: '#94a3b8', strokeWidth: 1.6 },
            { from: 'T5', to: 'T6', label: '15 m', labelOffset: [-12, -10], color: '#38bdf8', strokeWidth: 1.8 },
            { from: 'T6', to: 'T7', color: '#94a3b8', strokeWidth: 1.6 },
            { from: 'T7', to: 'T0', color: '#94a3b8', strokeWidth: 1.6 },
            { from: 'T1', to: 'B1', color: '#94a3b8', strokeWidth: 1.6 },
            { from: 'T2', to: 'B2', color: '#94a3b8', strokeWidth: 1.6 },
            { from: 'T3', to: 'B3', label: '5 m', labelOffset: [-16, 2], color: '#94a3b8', strokeWidth: 1.6 },
            { from: 'T5', to: 'B5', color: '#94a3b8', strokeWidth: 1.4 },
            { from: 'T6', to: 'B6', color: '#94a3b8', strokeWidth: 1.6 },
            { from: 'T7', to: 'B7', color: '#94a3b8', strokeWidth: 1.6 },
            { from: 'B1', to: 'B2', color: '#94a3b8', strokeWidth: 1.6 },
            { from: 'B2', to: 'B3', label: '4 m', labelOffset: [-8, 16], color: '#38bdf8', strokeWidth: 1.8 },
            { from: 'B6', to: 'B7', color: '#94a3b8', strokeWidth: 1.6 },
            { from: 'B5', to: 'B6', color: '#94a3b8', strokeWidth: 1.4 },
            { from: 'B5', to: 'Occ', color: '#94a3b8', strokeWidth: 1.4 },
            // Dashed decomposition cuts
            { from: 'CutL', to: 'T5', dashed: true, color: '#38bdf8', strokeWidth: 2 },
            { from: 'T4', to: 'CutR', dashed: true, color: '#38bdf8', strokeWidth: 2 },
            { from: 'CutR', to: 'CutRB', dashed: true, color: '#38bdf8', strokeWidth: 2 },
          ],
        },
      },

      // Subpart (b): Vertical Capsule (Cylinder h = 5 cm, r = 2 cm with two hemispherical ends)
      b: {
        diagramSpec: {
          title: 'Cylinder with Hemispherical Ends',
          caption: 'Diagram not to scale',
          points: [
            { id: 'TL', x: -2, y: 2.5, label: '', dot: false },
            { id: 'TR', x: 2, y: 2.5, label: '', dot: false },
            { id: 'BL', x: -2, y: -2.5, label: '', dot: false },
            { id: 'BR', x: 2, y: -2.5, label: '', dot: false },
            { id: 'TopPeak', x: 0, y: 4.5, label: '', dot: false },
            { id: 'BotPeak', x: 0, y: -4.5, label: '', dot: false },
            // Right-side dimension line points (2 cm, 5 cm, 2 cm)
            { id: 'D0', x: 3.0, y: 4.5, label: '', dot: false },
            { id: 'D1', x: 3.0, y: 2.5, label: '', dot: false },
            { id: 'D2', x: 3.0, y: -2.5, label: '', dot: false },
            { id: 'D3', x: 3.0, y: -4.5, label: '', dot: false },
            { id: 'T0L', x: 2.75, y: 4.5, label: '', dot: false },
            { id: 'T0R', x: 3.25, y: 4.5, label: '', dot: false },
            { id: 'T1L', x: 2.75, y: 2.5, label: '', dot: false },
            { id: 'T1R', x: 3.25, y: 2.5, label: '', dot: false },
            { id: 'T2L', x: 2.75, y: -2.5, label: '', dot: false },
            { id: 'T2R', x: 3.25, y: -2.5, label: '', dot: false },
            { id: 'T3L', x: 2.75, y: -4.5, label: '', dot: false },
            { id: 'T3R', x: 3.25, y: -4.5, label: '', dot: false },
          ],
          segments: [
            // Cylinder vertical sides
            { from: 'TL', to: 'BL', color: '#f8fafc', strokeWidth: 2 },
            { from: 'TR', to: 'BR', color: '#f8fafc', strokeWidth: 2 },
            // Right-side vertical dimension segments
            { from: 'D0', to: 'D1', label: '2 cm', labelOffset: [22, 0], color: '#38bdf8', strokeWidth: 1.5 },
            { from: 'D1', to: 'D2', label: '5 cm', labelOffset: [22, 0], color: '#94a3b8', strokeWidth: 1.5 },
            { from: 'D2', to: 'D3', label: '2 cm', labelOffset: [22, 0], color: '#38bdf8', strokeWidth: 1.5 },
            // Extension guides and horizontal tick caps
            { from: 'TopPeak', to: 'D0', dashed: true, color: '#475569', strokeWidth: 1 },
            { from: 'TR', to: 'D1', dashed: true, color: '#475569', strokeWidth: 1 },
            { from: 'BR', to: 'D2', dashed: true, color: '#475569', strokeWidth: 1 },
            { from: 'BotPeak', to: 'D3', dashed: true, color: '#475569', strokeWidth: 1 },
            { from: 'T0L', to: 'T0R', color: '#94a3b8', strokeWidth: 1.4 },
            { from: 'T1L', to: 'T1R', color: '#94a3b8', strokeWidth: 1.4 },
            { from: 'T2L', to: 'T2R', color: '#94a3b8', strokeWidth: 1.4 },
            { from: 'T3L', to: 'T3R', color: '#94a3b8', strokeWidth: 1.4 },
          ],
          ellipses: [
            // Top circular seam
            { cx: 0, cy: 2.5, rx: 2, ry: 0.6, startAngle: 180, endAngle: 360, color: '#f8fafc', strokeWidth: 1.6 },
            { cx: 0, cy: 2.5, rx: 2, ry: 0.6, startAngle: 0, endAngle: 180, dashed: true, color: '#64748b', strokeWidth: 1.3 },
            // Bottom circular seam
            { cx: 0, cy: -2.5, rx: 2, ry: 0.6, startAngle: 180, endAngle: 360, color: '#f8fafc', strokeWidth: 1.6 },
            { cx: 0, cy: -2.5, rx: 2, ry: 0.6, startAngle: 0, endAngle: 180, dashed: true, color: '#64748b', strokeWidth: 1.3 },
          ],
          circles: [
            // Top and bottom hemispherical ends (r = 2 cm)
            { cx: 0, cy: 2.5, r: 2, startAngle: 0, endAngle: 180, color: '#f8fafc', strokeWidth: 2 },
            { cx: 0, cy: -2.5, r: 2, startAngle: 180, endAngle: 360, color: '#f8fafc', strokeWidth: 2 },
          ],
        },
      },

      // Subpart (c): Isosceles Triangular Prism (base 15 cm, slant sides 20 cm, length 18 cm)
      c: {
        diagramSpec: {
          title: 'Triangular Prism',
          caption: 'Diagram not to scale',
          points: [
            // Front isosceles triangle (base = 15, slant = 20, exact height = sqrt(1375)/2 ≈ 18.54)
            { id: 'FL', x: -7.5, y: 0, label: '', dot: false },
            { id: 'FR', x: 7.5, y: 0, label: '', dot: false },
            { id: 'FT', x: 0, y: 18.54, label: '', dot: false },
            // Back isosceles triangle (oblique extrusion dx = 13.5, dy = 9.5)
            { id: 'BL', x: 6.0, y: 9.5, label: '', dot: false },
            { id: 'BR', x: 21.0, y: 9.5, label: '', dot: false },
            { id: 'BT', x: 13.5, y: 28.04, label: '', dot: false },
            // Equal-side tick marks on FL-FT and FR-FT
            { id: 'TkL1', x: -4.40, y: 9.53, label: '', dot: false },
            { id: 'TkL2', x: -3.10, y: 9.01, label: '', dot: false },
            { id: 'TkR1', x: 3.10, y: 9.01, label: '', dot: false },
            { id: 'TkR2', x: 4.40, y: 9.53, label: '', dot: false },
          ],
          segments: [
            // Front triangular face
            { from: 'FL', to: 'FR', label: '15 cm', labelOffset: [0, 14], color: '#f8fafc', strokeWidth: 2 },
            { from: 'FL', to: 'FT', label: '20 cm', labelOffset: [-24, -4], color: '#f8fafc', strokeWidth: 2 },
            { from: 'FR', to: 'FT', color: '#f8fafc', strokeWidth: 2 },
            // Visible extruded and back edges
            { from: 'FR', to: 'BR', label: '18 cm', labelOffset: [18, 12], color: '#f8fafc', strokeWidth: 2 },
            { from: 'FT', to: 'BT', color: '#f8fafc', strokeWidth: 2 },
            { from: 'BR', to: 'BT', color: '#f8fafc', strokeWidth: 2 },
            // Hidden back edges (dashed)
            { from: 'FL', to: 'BL', dashed: true, color: '#64748b', strokeWidth: 1.4 },
            { from: 'BL', to: 'BR', dashed: true, color: '#64748b', strokeWidth: 1.4 },
            { from: 'BL', to: 'BT', dashed: true, color: '#64748b', strokeWidth: 1.4 },
            // Equal-side tick marks
            { from: 'TkL1', to: 'TkL2', color: '#38bdf8', strokeWidth: 1.6 },
            { from: 'TkR1', to: 'TkR2', color: '#38bdf8', strokeWidth: 1.6 },
          ],
        },
        answerDiagramSpec: {
          title: 'Cross-Section Height via Pythagoras',
          caption: 'h² + 7.5² = 20² ⇒ h = √1375 / 2 ≈ 18.54 cm',
          points: [
            { id: 'FL', x: -7.5, y: 0, label: '', dot: false },
            { id: 'FR', x: 7.5, y: 0, label: '', dot: false },
            { id: 'FT', x: 0, y: 18.54, label: '', dot: false },
            { id: 'M', x: 0, y: 0, label: '', dot: true },
          ],
          segments: [
            { from: 'FL', to: 'FT', label: '20 cm', labelOffset: [-24, -4], color: '#f8fafc', strokeWidth: 2 },
            { from: 'FR', to: 'FT', label: '20 cm', labelOffset: [24, -4], color: '#94a3b8', strokeWidth: 1.8 },
            { from: 'FL', to: 'M', label: '7.5 cm', labelOffset: [0, 14], color: '#38bdf8', strokeWidth: 2 },
            { from: 'M', to: 'FR', label: '7.5 cm', labelOffset: [0, 14], color: '#94a3b8', strokeWidth: 1.8 },
            { from: 'FT', to: 'M', label: 'h', labelOffset: [12, 0], dashed: true, color: '#818cf8', strokeWidth: 2 },
          ],
          rightAngles: [
            { vertex: 'M', arm1: 'FL', arm2: 'FT', size: 12, color: '#38bdf8' },
          ],
        },
      },
    },
  },
};

// Course-specific diagram overrides / additions (takes precedence over DIAGRAM_SPECS for that courseId)
export const COURSE_DIAGRAM_SPECS = {
  ib_math_ai_sl: {
    // Topic 3, Question 13: Find all unknown sides (right-angled trigonometry)
    topic_3_q13: {
      subparts: {
        // Subpart (a): Right angle at bottom vertex C, top horizontal hypotenuse y m, angle 40° at top-right B, BC = 20 m, AC = x m
        a: {
          title: 'Right-Angled Triangle',
          caption: 'Diagram not to scale',
          points: [
            { id: 'A', x: 0, y: 0, label: '', dot: false },
            { id: 'B', x: 26.108, y: 0, label: '', dot: false },
            { id: 'C', x: 10.787, y: -12.856, label: '', dot: false },
          ],
          segments: [
            { from: 'A', to: 'B', label: 'y m', labelOffset: [0, -14], color: '#f8fafc', strokeWidth: 2 },
            { from: 'A', to: 'C', label: 'x m', labelOffset: [-18, 10], color: '#f8fafc', strokeWidth: 2 },
            { from: 'B', to: 'C', label: '20 m', labelOffset: [20, 10], color: '#f8fafc', strokeWidth: 2 },
          ],
          rightAngles: [
            { vertex: 'C', arm1: 'A', arm2: 'B', size: 12, color: '#cbd5e1' },
          ],
          angles: [
            { vertex: 'B', from: 'A', to: 'C', label: '40°', radius: 36, color: '#818cf8' },
          ],
        },

        // Subpart (b): Right angle at bottom-right C, vertical leg AC = 3 cm, horizontal leg BC = y cm, hypotenuse AB = x cm, angle B = 58°
        b: {
          title: 'Right-Angled Triangle',
          caption: 'Diagram not to scale',
          points: [
            { id: 'B', x: 0, y: 0, label: '', dot: false },
            { id: 'C', x: 1.875, y: 0, label: '', dot: false },
            { id: 'A', x: 1.875, y: 3.0, label: '', dot: false },
          ],
          segments: [
            { from: 'C', to: 'A', label: '3 cm', labelOffset: [22, 0], color: '#f8fafc', strokeWidth: 2 },
            { from: 'B', to: 'C', label: 'y cm', labelOffset: [0, 16], color: '#f8fafc', strokeWidth: 2 },
            { from: 'B', to: 'A', label: 'x cm', labelOffset: [-22, -6], color: '#f8fafc', strokeWidth: 2 },
          ],
          rightAngles: [
            { vertex: 'C', arm1: 'B', arm2: 'A', size: 12, color: '#cbd5e1' },
          ],
          angles: [
            { vertex: 'B', from: 'C', to: 'A', label: '58°', radius: 30, color: '#818cf8' },
          ],
        },

        // Subpart (c): Right angle at top-left C, horizontal top leg CB = x cm, vertical left leg CA = y cm, hypotenuse AB = 11 cm, angle B = 33°
        c: {
          title: 'Right-Angled Triangle',
          caption: 'Diagram not to scale',
          points: [
            { id: 'A', x: 0, y: 0, label: '', dot: false },
            { id: 'C', x: 0, y: 5.991, label: '', dot: false },
            { id: 'B', x: 9.225, y: 5.991, label: '', dot: false },
          ],
          segments: [
            { from: 'C', to: 'B', label: 'x cm', labelOffset: [0, -14], color: '#f8fafc', strokeWidth: 2 },
            { from: 'C', to: 'A', label: 'y cm', labelOffset: [-22, 0], color: '#f8fafc', strokeWidth: 2 },
            { from: 'A', to: 'B', label: '11 cm', labelOffset: [20, 12], color: '#f8fafc', strokeWidth: 2 },
          ],
          rightAngles: [
            { vertex: 'C', arm1: 'A', arm2: 'B', size: 12, color: '#cbd5e1' },
          ],
          angles: [
            { vertex: 'B', from: 'C', to: 'A', label: '33°', radius: 40, color: '#818cf8' },
          ],
        },
      },
    },

    // Topic 3, Question 14: Find all unknown angles (inverse right-angled trigonometry)
    topic_3_q14: {
      subparts: {
        // Subpart (a): Tilted right triangle, right angle at C, hypotenuse AB = 8 cm, leg AC = 5 cm, θ at A, φ at B
        a: {
          title: 'Right-Angled Triangle',
          caption: 'Diagram not to scale',
          points: [
            { id: 'A', x: 0, y: 0, label: '', dot: false },
            { id: 'C', x: 4.755, y: -1.545, label: '', dot: false },
            { id: 'B', x: 6.685, y: 4.394, label: '', dot: false },
          ],
          segments: [
            { from: 'A', to: 'B', label: '8 cm', labelOffset: [-14, -14], color: '#f8fafc', strokeWidth: 2 },
            { from: 'A', to: 'C', label: '5 cm', labelOffset: [-10, 16], color: '#f8fafc', strokeWidth: 2 },
            { from: 'C', to: 'B', color: '#f8fafc', strokeWidth: 2 },
          ],
          rightAngles: [
            { vertex: 'C', arm1: 'A', arm2: 'B', size: 12, color: '#cbd5e1' },
          ],
          angles: [
            { vertex: 'A', from: 'C', to: 'B', label: 'θ', radius: 28, color: '#818cf8' },
            { vertex: 'B', from: 'A', to: 'C', label: 'φ', radius: 30, color: '#38bdf8' },
          ],
        },

        // Subpart (b): Right angle at bottom-left C, horizontal base CB = 15 m, hypotenuse AB = 19 m, θ at top-left A, φ at bottom-right B
        b: {
          title: 'Right-Angled Triangle',
          caption: 'Diagram not to scale',
          points: [
            { id: 'C', x: 0, y: 0, label: '', dot: false },
            { id: 'B', x: 15, y: 0, label: '', dot: false },
            { id: 'A', x: 0, y: 11.662, label: '', dot: false },
          ],
          segments: [
            { from: 'C', to: 'B', label: '15 m', labelOffset: [0, 15], color: '#f8fafc', strokeWidth: 2 },
            { from: 'A', to: 'B', label: '19 m', labelOffset: [16, -12], color: '#f8fafc', strokeWidth: 2 },
            { from: 'C', to: 'A', color: '#f8fafc', strokeWidth: 2 },
          ],
          rightAngles: [
            { vertex: 'C', arm1: 'B', arm2: 'A', size: 12, color: '#cbd5e1' },
          ],
          angles: [
            { vertex: 'A', from: 'C', to: 'B', label: 'θ', radius: 28, color: '#818cf8' },
            { vertex: 'B', from: 'A', to: 'C', label: 'φ', radius: 34, color: '#38bdf8' },
          ],
        },

        // Subpart (c): Tilted right triangle, right angle at C, leg CA = 7 cm, leg CB = 11 cm, θ at A, φ at B
        c: {
          title: 'Right-Angled Triangle',
          caption: 'Diagram not to scale',
          points: [
            { id: 'C', x: 0, y: 0, label: '', dot: false },
            { id: 'B', x: 10.049, y: -4.474, label: '', dot: false },
            { id: 'A', x: 2.847, y: 6.395, label: '', dot: false },
          ],
          segments: [
            { from: 'C', to: 'A', label: '7 cm', labelOffset: [-22, -6], color: '#f8fafc', strokeWidth: 2 },
            { from: 'C', to: 'B', label: '11 cm', labelOffset: [-12, 18], color: '#f8fafc', strokeWidth: 2 },
            { from: 'A', to: 'B', color: '#f8fafc', strokeWidth: 2 },
          ],
          rightAngles: [
            { vertex: 'C', arm1: 'B', arm2: 'A', size: 12, color: '#cbd5e1' },
          ],
          angles: [
            { vertex: 'A', from: 'C', to: 'B', label: 'θ', radius: 28, color: '#818cf8' },
            { vertex: 'B', from: 'A', to: 'C', label: 'φ', radius: 36, color: '#38bdf8' },
          ],
        },
      },
    },

    // Topic 3, Question 19: Circle geometry & right-angled trigonometry
    topic_3_q19: {
      subparts: {
        // Subpart (a): Circle radius 5 cm, diameter AB through center O, chord AC = 7 cm, angle θ at A (no right-angle marker leaked on stem)
        a: {
          diagramSpec: {
            title: 'Triangle Inscribed in a Circle',
            caption: 'Diagram not to scale',
            points: [
              { id: 'O', x: 0, y: 0, label: '', dot: true },
              { id: 'A', x: -4.415, y: -2.347, label: '', dot: false },
              { id: 'B', x: 4.415, y: 2.347, label: '', dot: false },
              { id: 'C', x: 2.259, y: -4.461, label: '', dot: false },
            ],
            segments: [
              { from: 'A', to: 'O', color: '#f8fafc', strokeWidth: 2 },
              { from: 'O', to: 'B', label: '5 cm', labelOffset: [-6, -14], color: '#f8fafc', strokeWidth: 2 },
              { from: 'A', to: 'C', label: '7 cm', labelOffset: [-4, 14], color: '#f8fafc', strokeWidth: 2 },
              { from: 'B', to: 'C', color: '#f8fafc', strokeWidth: 2 },
            ],
            circles: [
              { cx: 0, cy: 0, r: 5, color: '#94a3b8', strokeWidth: 1.8 },
            ],
            angles: [
              { vertex: 'A', from: 'C', to: 'B', label: 'θ', radius: 28, color: '#818cf8' },
            ],
          },
          answerDiagramSpec: {
            title: 'Angle in a Semicircle (Thales’s Theorem)',
            caption: '∠ACB = 90° and diameter AB = 2 × 5 = 10 cm ⇒ cos θ = 7 / 10',
            points: [
              { id: 'O', x: 0, y: 0, label: '', dot: true },
              { id: 'A', x: -4.415, y: -2.347, label: 'A', labelOffset: [-14, 6], dot: false },
              { id: 'B', x: 4.415, y: 2.347, label: 'B', labelOffset: [14, -6], dot: false },
              { id: 'C', x: 2.259, y: -4.461, label: 'C', labelOffset: [10, 14], dot: false },
            ],
            segments: [
              { from: 'A', to: 'B', label: '10 cm', labelOffset: [-10, -14], color: '#38bdf8', strokeWidth: 2 },
              { from: 'A', to: 'C', label: '7 cm', labelOffset: [-4, 14], color: '#f8fafc', strokeWidth: 2 },
              { from: 'B', to: 'C', color: '#f8fafc', strokeWidth: 2 },
            ],
            circles: [
              { cx: 0, cy: 0, r: 5, color: '#64748b', strokeWidth: 1.5 },
            ],
            rightAngles: [
              { vertex: 'C', arm1: 'B', arm2: 'A', size: 12, color: '#38bdf8' },
            ],
            angles: [
              { vertex: 'A', from: 'C', to: 'B', label: 'θ', radius: 28, color: '#818cf8' },
            ],
          },
        },

        // Subpart (b): Two tangents from external point P to circle (r = 20 m), angle between tangents 36°, tangent length x m
        b: {
          diagramSpec: {
            title: 'Tangents from an External Point',
            caption: 'Diagram not to scale',
            points: [
              { id: 'O', x: 0, y: 0, label: '', dot: true },
              { id: 'P', x: -64.721, y: 0, label: '', dot: false },
              { id: 'T1', x: -6.18, y: 19.021, label: '', dot: false },
              { id: 'T2', x: -6.18, y: -19.021, label: '', dot: false },
              { id: 'R_end', x: 16.383, y: 11.472, label: '', dot: false },
            ],
            segments: [
              { from: 'P', to: 'T1', color: '#f8fafc', strokeWidth: 2 },
              { from: 'P', to: 'T2', label: 'x m', labelOffset: [-6, 16], color: '#f8fafc', strokeWidth: 2 },
              { from: 'O', to: 'R_end', label: '20 m', labelOffset: [4, -14], color: '#38bdf8', strokeWidth: 1.8 },
            ],
            circles: [
              { cx: 0, cy: 0, r: 20, color: '#f8fafc', strokeWidth: 1.8 },
            ],
            angles: [
              { vertex: 'P', from: 'T2', to: 'T1', label: '36°', radius: 40, color: '#818cf8' },
            ],
          },
          answerDiagramSpec: {
            title: 'Constructed Right-Angled Triangle',
            caption: 'Radius ⊥ tangent at point of contact and line to centre bisects 36° into 18°',
            points: [
              { id: 'O', x: 0, y: 0, label: 'O', labelOffset: [12, -10], dot: true },
              { id: 'P', x: -64.721, y: 0, label: '', dot: false },
              { id: 'T1', x: -6.18, y: 19.021, label: '', dot: false },
              { id: 'T2', x: -6.18, y: -19.021, label: '', dot: true },
            ],
            segments: [
              { from: 'P', to: 'T1', color: '#64748b', strokeWidth: 1.4 },
              { from: 'P', to: 'O', dashed: true, color: '#38bdf8', strokeWidth: 1.8 },
              { from: 'O', to: 'T2', label: '20 m', labelOffset: [20, 4], color: '#38bdf8', strokeWidth: 2 },
              { from: 'P', to: 'T2', label: 'x m', labelOffset: [-6, 16], color: '#818cf8', strokeWidth: 2.2 },
            ],
            circles: [
              { cx: 0, cy: 0, r: 20, color: '#64748b', strokeWidth: 1.5 },
            ],
            rightAngles: [
              { vertex: 'T2', arm1: 'O', arm2: 'P', size: 11, color: '#38bdf8' },
            ],
            angles: [
              { vertex: 'P', from: 'T2', to: 'O', label: '18°', radius: 52, color: '#818cf8' },
            ],
          },
        },

        // Subpart (c): Circle radius 4 m, chord 6 m, central angle θ (no altitude leaked on stem)
        c: {
          diagramSpec: {
            title: 'Chord and Central Angle',
            caption: 'Diagram not to scale',
            points: [
              { id: 'O', x: 0, y: 0, label: '', dot: true },
              { id: 'A', x: -0.735, y: 3.932, label: '', dot: false },
              { id: 'B', x: 3.993, y: 0.238, label: '', dot: false },
            ],
            segments: [
              { from: 'O', to: 'A', color: '#f8fafc', strokeWidth: 2 },
              { from: 'O', to: 'B', label: '4 m', labelOffset: [4, 14], color: '#f8fafc', strokeWidth: 2 },
              { from: 'A', to: 'B', label: '6 m', labelOffset: [14, -12], color: '#f8fafc', strokeWidth: 2 },
            ],
            circles: [
              { cx: 0, cy: 0, r: 4, color: '#94a3b8', strokeWidth: 1.8 },
            ],
            angles: [
              { vertex: 'O', from: 'B', to: 'A', label: 'θ', radius: 24, color: '#818cf8' },
            ],
          },
          answerDiagramSpec: {
            title: 'Perpendicular Bisector of Chord',
            caption: 'Altitude bisects chord into 3 m and central angle into θ/2 ⇒ sin(θ/2) = 3/4',
            points: [
              { id: 'O', x: 0, y: 0, label: '', dot: true },
              { id: 'A', x: -0.735, y: 3.932, label: '', dot: false },
              { id: 'B', x: 3.993, y: 0.238, label: '', dot: false },
              { id: 'M', x: 1.629, y: 2.085, label: '', dot: true },
            ],
            segments: [
              { from: 'O', to: 'A', color: '#64748b', strokeWidth: 1.5 },
              { from: 'A', to: 'M', color: '#64748b', strokeWidth: 1.5 },
              { from: 'O', to: 'M', dashed: true, color: '#38bdf8', strokeWidth: 2 },
              { from: 'M', to: 'B', label: '3 m', labelOffset: [16, -8], color: '#38bdf8', strokeWidth: 2.2 },
              { from: 'O', to: 'B', label: '4 m', labelOffset: [4, 14], color: '#818cf8', strokeWidth: 2.2 },
            ],
            circles: [
              { cx: 0, cy: 0, r: 4, color: '#64748b', strokeWidth: 1.5 },
            ],
            rightAngles: [
              { vertex: 'M', arm1: 'B', arm2: 'O', size: 11, color: '#38bdf8' },
            ],
            angles: [
              { vertex: 'O', from: 'B', to: 'M', label: 'θ/2', radius: 34, color: '#818cf8' },
            ],
          },
        },
      },
    },
  },
};

function getSpecsForCourse(courseId) {
  return {
    ...DIAGRAM_SPECS,
    ...(COURSE_DIAGRAM_SPECS[courseId] || {}),
  };
}

function main() {
  const args = process.argv.slice(2);
  if (args.length === 0) {
    console.error('Usage: node scripts/add_diagrams.mjs <courseId> [questionId ...]');
    console.error('Available questions in registry:', Object.keys(DIAGRAM_SPECS).join(', '));
    process.exit(1);
  }

  const courseId = args[0];
  const courseSpecs = getSpecsForCourse(courseId);
  const targetQuestionIds = args.length > 1 ? args.slice(1) : Object.keys(courseSpecs);
  const targetSet = new Set(targetQuestionIds);

  const courseDir = path.join(REPO_ROOT, 'public', 'data', courseId);
  const questionsDir = path.join(courseDir, 'questions');

  if (!fs.existsSync(courseDir)) {
    console.error(`Course directory does not exist: ${courseDir}`);
    process.exit(1);
  }

  const touchedTopics = new Set();
  let updatedCount = 0;

  for (const qId of targetQuestionIds) {
    const qSpecConfig = courseSpecs[qId];
    if (!qSpecConfig) {
      console.warn(`No diagramSpec defined in registry for question ID: "${qId}". Skipping.`);
      continue;
    }

    const qFilePath = path.join(questionsDir, `${qId}.json`);
    if (!fs.existsSync(qFilePath)) {
      console.warn(`Question file not found at: ${qFilePath}. Skipping.`);
      continue;
    }

    // 1. Update standalone question file
    const qData = JSON.parse(fs.readFileSync(qFilePath, 'utf8'));
    let qModified = false;

    // Attach top-level diagramSpec if configured
    if (qSpecConfig.topLevel) {
      qData.diagramSpec = qSpecConfig.topLevel;
      qModified = true;
    }

    // Attach subpart diagramSpecs / answerDiagramSpecs if configured
    if (qSpecConfig.subparts && Array.isArray(qData.subparts)) {
      qData.subparts = qData.subparts.map((sp) => {
        const subLetter = (sp.subpart || '').toLowerCase();
        const subConfig = qSpecConfig.subparts[subLetter];
        if (subConfig) {
          qModified = true;
          const updatedSp = { ...sp };
          if (subConfig.diagramSpec !== undefined) {
            updatedSp.diagramSpec = subConfig.diagramSpec;
          }
          if (subConfig.answerDiagramSpec !== undefined) {
            updatedSp.answerDiagramSpec = subConfig.answerDiagramSpec;
          }
          // Also handle shorthand where subConfig itself is the diagramSpec
          if (!subConfig.diagramSpec && !subConfig.answerDiagramSpec) {
            updatedSp.diagramSpec = subConfig;
          }
          return updatedSp;
        }
        return sp;
      });
    }

    if (qModified) {
      fs.writeFileSync(qFilePath, JSON.stringify(qData, null, 2) + '\n', 'utf8');
      console.log(`✅ Updated ${path.relative(REPO_ROOT, qFilePath)}`);
      updatedCount++;

      if (qData.topic_number !== undefined) {
        touchedTopics.add(qData.topic_number);
      }
    }
  }

  // 2. Sync updated questions into corresponding topic bundle files (topic_<topicNumber>.json)
  for (const topicNum of touchedTopics) {
    const topicBundlePath = path.join(courseDir, `topic_${topicNum}.json`);
    if (!fs.existsSync(topicBundlePath)) {
      console.warn(`Topic bundle not found: ${topicBundlePath}`);
      continue;
    }

    const bundleData = JSON.parse(fs.readFileSync(topicBundlePath, 'utf8'));
    let bundleModified = false;

    if (Array.isArray(bundleData)) {
      for (let i = 0; i < bundleData.length; i++) {
        const item = bundleData[i];
        if (!targetSet.has(item.id)) continue;
        const qSpecConfig = courseSpecs[item.id];
        if (qSpecConfig) {
          if (qSpecConfig.topLevel) {
            item.diagramSpec = qSpecConfig.topLevel;
            bundleModified = true;
          }

          if (qSpecConfig.subparts && Array.isArray(item.subparts)) {
            item.subparts = item.subparts.map((sp) => {
              const subLetter = (sp.subpart || '').toLowerCase();
              const subConfig = qSpecConfig.subparts[subLetter];
              if (subConfig) {
                bundleModified = true;
                const updatedSp = { ...sp };
                if (subConfig.diagramSpec !== undefined) {
                  updatedSp.diagramSpec = subConfig.diagramSpec;
                }
                if (subConfig.answerDiagramSpec !== undefined) {
                  updatedSp.answerDiagramSpec = subConfig.answerDiagramSpec;
                }
                if (!subConfig.diagramSpec && !subConfig.answerDiagramSpec) {
                  updatedSp.diagramSpec = subConfig;
                }
                return updatedSp;
              }
              return sp;
            });
          }
        }
      }
    }

    if (bundleModified) {
      fs.writeFileSync(topicBundlePath, JSON.stringify(bundleData, null, 2) + '\n', 'utf8');
      console.log(`✅ Synced into bundle ${path.relative(REPO_ROOT, topicBundlePath)}`);
    }
  }

  console.log(`Done! Patched ${updatedCount} question(s) with diagrams.`);
}

main();
