(() => {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const levelNameEl = document.getElementById("levelName");
  const coverageEl = document.getElementById("coverageValue");
  const statusEl = document.getElementById("statusValue");
  const resetBtn = document.getElementById("resetBtn");
  const nextBtn = document.getElementById("nextBtn");
  const swatches = document.querySelectorAll(".swatch");

  // Offscreen layer for persistent fresco paint strokes
  const paintLayer = document.createElement("canvas");
  paintLayer.width = canvas.width;
  paintLayer.height = canvas.height;
  const paintCtx = paintLayer.getContext("2d");

  const OFFSET_X = 480;
  const pantograph = new window.Pantograph(60, 70, OFFSET_X);

  let currentLevelIdx = 0;
  let pigmentColor = "#b84a39";
  let isDrawing = false;
  let pointer = { x: 230, y: 270 };
  let lastBrush = null;
  let checkpoints = [];
  let levelCompleted = false;

  function buildCheckpoints(level) {
    const pts = [];
    for (const stroke of level.strokes) {
      for (let i = 0; i < stroke.length - 1; i++) {
        const a = stroke[i];
        const b = stroke[i + 1];
        const dist = Math.hypot(b.x - a.x, b.y - a.y);
        const steps = Math.max(2, Math.floor(dist / 12));
        for (let s = 0; s <= steps; s++) {
          const t = s / steps;
          pts.push({
            x: a.x + (b.x - a.x) * t,
            y: a.y + (b.y - a.y) * t,
            hit: false
          });
        }
      }
    }
    return pts;
  }

  function loadLevel(idx) {
    currentLevelIdx = idx % window.FRESCO_LEVELS.length;
    const level = window.FRESCO_LEVELS[currentLevelIdx];
    checkpoints = buildCheckpoints(level);
    levelCompleted = false;
    lastBrush = null;

    paintCtx.clearRect(0, 0, paintLayer.width, paintLayer.height);
    levelNameEl.textContent = level.name;
    nextBtn.disabled = true;
    statusEl.textContent = "Tracing";
    updateCoverage();
  }

  function updateCoverage() {
    if (checkpoints.length === 0) return;
    const hitCount = checkpoints.filter((c) => c.hit).length;
    const pct = Math.round((hitCount / checkpoints.length) * 100);
    coverageEl.textContent = `${pct}%`;

    if (pct >= 75 && !levelCompleted) {
      levelCompleted = true;
      statusEl.textContent = "Complete!";
      nextBtn.disabled = false;
    }
  }

  function markCheckpointsNear(x, y) {
    const radius = 18;
    let changed = false;
    for (const cp of checkpoints) {
      if (!cp.hit && Math.hypot(cp.x - x, cp.y - y) <= radius) {
        cp.hit = true;
        changed = true;
      }
    }
    if (changed) updateCoverage();
  }

  function getCanvasCoords(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    };
  }

  function clampToBlueprint(pt) {
    return {
      x: Math.max(40, Math.min(440, pt.x)),
      y: Math.max(40, Math.min(500, pt.y))
    };
  }

  function paintSegment(from, to) {
    paintCtx.save();
    paintCtx.strokeStyle = pigmentColor;
    paintCtx.lineWidth = 9;
    paintCtx.lineCap = "round";
    paintCtx.lineJoin = "round";
    paintCtx.globalAlpha = 0.85;
    paintCtx.beginPath();
    paintCtx.moveTo(from.x, from.y);
    paintCtx.lineTo(to.x, to.y);
    paintCtx.stroke();
    paintCtx.restore();
  }

  canvas.addEventListener("pointerdown", (e) => {
    isDrawing = true;
    pointer = clampToBlueprint(getCanvasCoords(e));
    const brush = pantograph.getBrushPoint(pointer);
    lastBrush = brush;
    paintSegment(brush, brush);
    markCheckpointsNear(pointer.x, pointer.y);
  });

  window.addEventListener("pointermove", (e) => {
    const pt = clampToBlueprint(getCanvasCoords(e));
    pointer = pt;
    if (!isDrawing) return;

    const brush = pantograph.getBrushPoint(pointer);
    if (lastBrush) {
      paintSegment(lastBrush, brush);
    }
    lastBrush = brush;
    markCheckpointsNear(pointer.x, pointer.y);
  });

  window.addEventListener("pointerup", () => {
    isDrawing = false;
    lastBrush = null;
  });

  swatches.forEach((btn) => {
    btn.addEventListener("click", () => {
      swatches.forEach((s) => s.classList.remove("active"));
      btn.classList.add("active");
      pigmentColor = btn.dataset.color;
    });
  });

  resetBtn.addEventListener("click", () => loadLevel(currentLevelIdx));
  nextBtn.addEventListener("click", () => loadLevel(currentLevelIdx + 1));

  function drawBackground() {
    // Left blueprint parchment
    ctx.fillStyle = "#f4ebd9";
    ctx.fillRect(0, 0, canvas.width / 2, canvas.height);

    // Right wet plaster wall
    ctx.fillStyle = "#e8dcc6";
    ctx.fillRect(canvas.width / 2, 0, canvas.width / 2, canvas.height);

    // Center divider
    ctx.strokeStyle = "#c7b299";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.stroke();

    // Panel labels
    ctx.fillStyle = "#7a6855";
    ctx.font = "bold 14px Georgia, serif";
    ctx.fillText("BLUEPRINT (TRACE HERE)", 24, 30);
    ctx.fillText("FRESCO PLASTER", canvas.width / 2 + 24, 30);
  }

  function drawBlueprintGuide() {
    const level = window.FRESCO_LEVELS[currentLevelIdx];
    ctx.save();
    ctx.strokeStyle = "rgba(122, 104, 85, 0.45)";
    ctx.lineWidth = 6;
    ctx.setLineDash([8, 6]);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    for (const stroke of level.strokes) {
      ctx.beginPath();
      stroke.forEach((pt, i) => {
        if (i === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();
    }
    ctx.restore();

    // Subtle faint guide on the plaster side too
    ctx.save();
    ctx.strokeStyle = "rgba(122, 104, 85, 0.14)";
    ctx.lineWidth = 4;
    ctx.setLineDash([4, 8]);
    for (const stroke of level.strokes) {
      ctx.beginPath();
      stroke.forEach((pt, i) => {
        if (i === 0) ctx.moveTo(pt.x + OFFSET_X, pt.y);
        else ctx.lineTo(pt.x + OFFSET_X, pt.y);
      });
      ctx.stroke();
    }
    ctx.restore();
  }

  function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawBackground();
    drawBlueprintGuide();

    // Draw painted fresco strokes
    ctx.drawImage(paintLayer, 0, 0);

    // Draw pantograph linkage on top
    const brush = pantograph.getBrushPoint(pointer);
    pantograph.draw(ctx, pointer, brush, isDrawing, pigmentColor);

    requestAnimationFrame(render);
  }

  loadLevel(0);
  render();
})();
