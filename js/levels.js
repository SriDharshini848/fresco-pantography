// Miniature blueprint fresco levels.
// Coordinates are defined in the left blueprint zone: x in [120..340], y in [110..330]
// so the scaled pantograph (1.85x from pivot O) projects cleanly onto the right plaster wall.

window.FRESCO_LEVELS = [
  {
    name: "1. Tutorial: Simple Line & Box",
    isTutorial: true,
    hint: "Drag the small blue point (or press WASD/Arrows + Space) from the pulsing START dot.",
    strokes: [
      // Friendly straight horizontal guide line to practice
      [
        { x: 195, y: 185 },
        { x: 305, y: 185 }
      ],
      // Simple open square below it
      [
        { x: 205, y: 215 },
        { x: 295, y: 215 },
        { x: 295, y: 270 },
        { x: 205, y: 270 },
        { x: 205, y: 215 }
      ]
    ]
  },
  {
    name: "2. Twin Lanes & Tide",
    hasSplitLanes: true,
    tideCurrent: { strength: 22, freq: 0.9 },
    dryTime: 45,
    hint: "Two lanes! Watch the shifting tide arrow and finish both shapes before the plaster dries.",
    strokes: [
      // Upper lane target: Triangle
      [
        { x: 250, y: 120 },
        { x: 300, y: 192 },
        { x: 200, y: 192 },
        { x: 250, y: 120 }
      ],
      // Lower lane target: Diamond
      [
        { x: 250, y: 242 },
        { x: 302, y: 280 },
        { x: 250, y: 318 },
        { x: 198, y: 280 },
        { x: 250, y: 242 }
      ]
    ]
  },
  {
    name: "3. Master Mosaic & Obstacles",
    tideCurrent: { strength: 34, freq: 1.35 },
    dryTime: 55,
    obstacles: [
      { cx: 250, cy: 175, w: 38, h: 10, ampX: 68, speed: 1.4, phase: 0 },
      { cx: 250, cy: 258, w: 34, h: 10, ampX: 64, speed: 1.8, phase: Math.PI }
    ],
    hint: "Master stage! Dodge moving brass bars, fight stronger tides, and complete all mosaic shapes.",
    strokes: [
      // Larger outer octagon mosaic frame
      [
        { x: 215, y: 125 },
        { x: 285, y: 125 },
        { x: 332, y: 172 },
        { x: 332, y: 258 },
        { x: 285, y: 305 },
        { x: 215, y: 305 },
        { x: 168, y: 258 },
        { x: 168, y: 172 },
        { x: 215, y: 125 }
      ],
      // Inner mosaic star rosette
      [
        { x: 250, y: 152 },
        { x: 270, y: 196 },
        { x: 312, y: 215 },
        { x: 270, y: 234 },
        { x: 250, y: 278 },
        { x: 230, y: 234 },
        { x: 188, y: 215 },
        { x: 230, y: 196 },
        { x: 250, y: 152 }
      ],
      // Central mosaic diamond
      [
        { x: 250, y: 195 },
        { x: 270, y: 215 },
        { x: 250, y: 235 },
        { x: 230, y: 215 },
        { x: 250, y: 195 }
      ]
    ]
  },
  {
    name: "4. Flood Tide & Dual Brush",
    dualBrush: true,
    floodTide: true,
    tideCurrent: { strength: 42, freq: 1.8 },
    dryTime: 38,
    obstacles: [
      { cx: 250, cy: 165, w: 36, h: 10, ampX: 74, speed: 1.9, phase: 0 },
      { cx: 250, cy: 265, w: 36, h: 10, ampX: 74, speed: 2.1, phase: Math.PI / 2 }
    ],
    hint: "Flood Tide! Dual brushes active & limited time — trace carefully through alternating currents.",
    strokes: [
      // Outer diamond frame
      [
        { x: 250, y: 120 },
        { x: 338, y: 215 },
        { x: 250, y: 310 },
        { x: 162, y: 215 },
        { x: 250, y: 120 }
      ],
      // Cross arms
      [
        { x: 250, y: 138 },
        { x: 250, y: 292 }
      ],
      [
        { x: 180, y: 215 },
        { x: 320, y: 215 }
      ],
      // Inner sanctuary square
      [
        { x: 222, y: 187 },
        { x: 278, y: 187 },
        { x: 278, y: 243 },
        { x: 222, y: 243 },
        { x: 222, y: 187 }
      ]
    ]
  },
  {
    name: "5. Grand Dome Finale",
    isGrandFinale: true,
    hasSplitLanes: true,
    dualBrush: true,
    floodTide: true,
    tideCurrent: { strength: 46, freq: 2.0 },
    dryTime: 50,
    obstacles: [
      { cx: 250, cy: 150, w: 36, h: 10, ampX: 70, speed: 2.0, phase: 0 },
      { cx: 250, cy: 218, w: 42, h: 10, ampX: 76, speed: 2.3, phase: Math.PI / 2 },
      { cx: 250, cy: 280, w: 36, h: 10, ampX: 70, speed: 2.1, phase: Math.PI }
    ],
    hint: "FINALE: Complete both the Grand Arch & Royal Star inside the Dome before the plaster dries!",
    strokes: [
      // Upper lane: Grand Dome Arch
      [
        { x: 205, y: 196 },
        { x: 205, y: 152 },
        { x: 222, y: 128 },
        { x: 250, y: 118 },
        { x: 278, y: 128 },
        { x: 295, y: 152 },
        { x: 295, y: 196 }
      ],
      [{ x: 188, y: 196 }, { x: 312, y: 196 }],
      // Lower lane: Royal 4-Point Star
      [
        { x: 250, y: 234 },
        { x: 266, y: 264 },
        { x: 300, y: 276 },
        { x: 266, y: 288 },
        { x: 250, y: 318 },
        { x: 234, y: 288 },
        { x: 200, y: 276 },
        { x: 234, y: 264 },
        { x: 250, y: 234 }
      ]
    ]
  },
  {
    name: "6. Circle",
    hint: "Trace slowly around the ring — hold Shift with keyboard for extra precision!",
    strokes: [
      Array.from({ length: 33 }, (_, i) => {
        const a = (i / 32) * Math.PI * 2;
        return { x: 250 + Math.cos(a) * 58, y: 215 + Math.sin(a) * 58 };
      })
    ]
  },
  {
    name: "2. Triangle",
    strokes: [
      [
        { x: 250, y: 155 },
        { x: 315, y: 265 },
        { x: 185, y: 265 },
        { x: 250, y: 155 }
      ]
    ]
  },
  {
    name: "3. Square",
    strokes: [
      [
        { x: 195, y: 160 },
        { x: 305, y: 160 },
        { x: 305, y: 270 },
        { x: 195, y: 270 },
        { x: 195, y: 160 }
      ],
      // Inner diamond motif
      [
        { x: 250, y: 175 },
        { x: 290, y: 215 },
        { x: 250, y: 255 },
        { x: 210, y: 215 },
        { x: 250, y: 175 }
      ]
    ]
  },
  {
    name: "4. Classical Arch",
    strokes: [
      [
        { x: 205, y: 280 },
        { x: 205, y: 205 },
        { x: 215, y: 175 },
        { x: 232, y: 160 },
        { x: 250, y: 155 },
        { x: 268, y: 160 },
        { x: 285, y: 175 },
        { x: 295, y: 205 },
        { x: 295, y: 280 }
      ],
      [
        { x: 190, y: 280 },
        { x: 310, y: 280 }
      ]
    ]
  },
  {
    name: "5. Sunburst",
    strokes: [
      Array.from({ length: 25 }, (_, i) => {
        const a = (i / 24) * Math.PI * 2;
        return { x: 250 + Math.cos(a) * 32, y: 215 + Math.sin(a) * 32 };
      }),
      [{ x: 250, y: 172 }, { x: 250, y: 145 }],
      [{ x: 250, y: 258 }, { x: 250, y: 285 }],
      [{ x: 207, y: 215 }, { x: 180, y: 215 }],
      [{ x: 293, y: 215 }, { x: 320, y: 215 }],
      [{ x: 220, y: 185 }, { x: 198, y: 163 }],
      [{ x: 280, y: 185 }, { x: 302, y: 163 }],
      [{ x: 220, y: 245 }, { x: 198, y: 267 }],
      [{ x: 280, y: 245 }, { x: 302, y: 267 }]
    ]
  },
  {
    name: "6. Amphora Vase",
    strokes: [
      [
        { x: 238, y: 155 },
        { x: 242, y: 178 },
        { x: 218, y: 206 },
        { x: 216, y: 242 },
        { x: 232, y: 274 },
        { x: 250, y: 282 },
        { x: 268, y: 274 },
        { x: 284, y: 242 },
        { x: 282, y: 206 },
        { x: 258, y: 178 },
        { x: 262, y: 155 }
      ],
      [{ x: 232, y: 155 }, { x: 268, y: 155 }],
      [{ x: 240, y: 170 }, { x: 218, y: 176 }, { x: 220, y: 202 }],
      [{ x: 260, y: 170 }, { x: 282, y: 176 }, { x: 280, y: 202 }]
    ]
  },
  {
    name: "7. Renaissance Star",
    strokes: [
      [
        { x: 250, y: 145 },
        { x: 268, y: 195 },
        { x: 320, y: 198 },
        { x: 279, y: 228 },
        { x: 295, y: 278 },
        { x: 250, y: 248 },
        { x: 205, y: 278 },
        { x: 221, y: 228 },
        { x: 180, y: 198 },
        { x: 232, y: 195 },
        { x: 250, y: 145 }
      ]
    ]
  }
];
