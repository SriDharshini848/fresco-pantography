// Fresco level definitions.
// Coordinates are defined in the left blueprint zone: x in [60..380], y in [80..460].

window.FRESCO_LEVELS = [
  {
    name: "1. Classical Arch",
    strokes: [
      // Left pillar + arch + right pillar
      [
        { x: 140, y: 400 },
        { x: 140, y: 230 },
        { x: 155, y: 175 },
        { x: 190, y: 140 },
        { x: 230, y: 130 },
        { x: 270, y: 140 },
        { x: 305, y: 175 },
        { x: 320, y: 230 },
        { x: 320, y: 400 }
      ],
      // Base line
      [
        { x: 115, y: 400 },
        { x: 345, y: 400 }
      ]
    ]
  },
  {
    name: "2. Sunburst",
    strokes: [
      // Center circle
      Array.from({ length: 25 }, (_, i) => {
        const a = (i / 24) * Math.PI * 2;
        return { x: 230 + Math.cos(a) * 55, y: 270 + Math.sin(a) * 55 };
      }),
      // Rays
      [{ x: 230, y: 190 }, { x: 230, y: 135 }],
      [{ x: 230, y: 350 }, { x: 230, y: 405 }],
      [{ x: 150, y: 270 }, { x: 95, y: 270 }],
      [{ x: 310, y: 270 }, { x: 365, y: 270 }],
      [{ x: 175, y: 215 }, { x: 135, y: 175 }],
      [{ x: 285, y: 215 }, { x: 325, y: 175 }],
      [{ x: 175, y: 325 }, { x: 135, y: 365 }],
      [{ x: 285, y: 325 }, { x: 325, y: 365 }]
    ]
  },
  {
    name: "3. Amphora Vase",
    strokes: [
      // Left silhouette
      [
        { x: 205, y: 140 },
        { x: 215, y: 185 },
        { x: 170, y: 245 },
        { x: 165, y: 315 },
        { x: 195, y: 385 },
        { x: 230, y: 400 },
        { x: 265, y: 385 },
        { x: 295, y: 315 },
        { x: 290, y: 245 },
        { x: 245, y: 185 },
        { x: 255, y: 140 }
      ],
      // Rim
      [
        { x: 195, y: 140 },
        { x: 265, y: 140 }
      ],
      // Left handle
      [
        { x: 210, y: 165 },
        { x: 165, y: 175 },
        { x: 172, y: 235 }
      ],
      // Right handle
      [
        { x: 250, y: 165 },
        { x: 295, y: 175 },
        { x: 288, y: 235 }
      ]
    ]
  },
  {
    name: "4. Renaissance Star",
    strokes: [
      [
        { x: 230, y: 130 },
        { x: 265, y: 225 },
        { x: 360, y: 230 },
        { x: 285, y: 290 },
        { x: 315, y: 385 },
        { x: 230, y: 330 },
        { x: 145, y: 385 },
        { x: 175, y: 290 },
        { x: 100, y: 230 },
        { x: 195, y: 225 },
        { x: 230, y: 130 }
      ]
    ]
  }
];
