(() => {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const levelNameEl = document.getElementById("levelName");
  const coverageEl = document.getElementById("coverageValue");
  const accuracyEl = document.getElementById("accuracyValue");
  const scoreEl = document.getElementById("scoreValue");
  const statusEl = document.getElementById("statusValue");
  const resetBtn = document.getElementById("resetBtn");
  const nextBtn = document.getElementById("nextBtn");
  const menuBtn = document.getElementById("menuBtn");
  const levelProgressBar = document.getElementById("levelProgressBar");
  const swatches = document.querySelectorAll(".swatch");

  // Menu & modal elements
  const startScreen = document.getElementById("startScreen");
  const instructionsModal = document.getElementById("instructionsModal");
  const settingsModal = document.getElementById("settingsModal");
  const exitScreen = document.getElementById("exitScreen");
  const victoryScreen = document.getElementById("victoryScreen");
  const victoryScoreEl = document.getElementById("victoryScore");
  const victoryLevelsEl = document.getElementById("victoryLevels");
  const playAgainBtn = document.getElementById("playAgainBtn");
  const victoryMenuBtn = document.getElementById("victoryMenuBtn");

  const playBtn = document.getElementById("playBtn");
  const instructionsBtn = document.getElementById("instructionsBtn");
  const settingsBtn = document.getElementById("settingsBtn");
  const exitBtn = document.getElementById("exitBtn");
  const closeInstructionsBtn = document.getElementById("closeInstructionsBtn");
  const closeSettingsBtn = document.getElementById("closeSettingsBtn");
  const backFromExitBtn = document.getElementById("backFromExitBtn");

  const brushSizeSelect = document.getElementById("brushSizeSelect");
  const targetPctSelect = document.getElementById("targetPctSelect");

  // Offscreen layer for persistent fresco paint strokes
  const paintLayer = document.createElement("canvas");
  paintLayer.width = canvas.width;
  paintLayer.height = canvas.height;
  const paintCtx = paintLayer.getContext("2d");

  const OFFSET_X = 480;
  const BOUNDS = { minX: 40, maxX: 440, minY: 40, maxY: 500 };
  const pantograph = new window.Pantograph(60, 70, OFFSET_X);
  const player = new window.Player(230, 270);

  let lastFrameTime = performance.now();
  let wasKeyPainting = false;

  let currentLevelIdx = 0;
  let pigmentColor = "#b84a39";
  let brushSize = 9;
  let targetPct = 75;
  let isDrawing = false;
  let pointer = { x: 230, y: 270 };
  let lastBrush = null;
  let checkpoints = [];
  let levelCompleted = false;
  const completedLevels = new Set();
  let totalSamples = 0;
  let onPathSamples = 0;
  let feedbackText = "";
  let currentAccuracy = 0;
  let currentCoverage = 0;
  let totalScore = 0;
  let lastLevelBonus = 0;
  let timeRemaining = null;
  let plasterDried = false;
  let tideElapsed = 0;
  let currentTideX = 0;
  let bumpFlash = 0;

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

  function renderLevelProgress() {
    if (!levelProgressBar) return;
    levelProgressBar.innerHTML = "";
    window.FRESCO_LEVELS.forEach((lvl, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "level-dot";
      if (idx === currentLevelIdx) btn.classList.add("active");
      else if (completedLevels.has(idx)) btn.classList.add("completed");
      btn.textContent = String(idx + 1);
      btn.title = lvl.name;
      btn.addEventListener("click", () => loadLevel(idx));
      levelProgressBar.appendChild(btn);
    });
  }

  function loadLevel(idx) {
    currentLevelIdx = idx % window.FRESCO_LEVELS.length;
    const level = window.FRESCO_LEVELS[currentLevelIdx];
    checkpoints = buildCheckpoints(level);
    levelCompleted = false;
    lastBrush = null;
    totalSamples = 0;
    onPathSamples = 0;
    feedbackText = "";
    currentAccuracy = 0;
    currentCoverage = 0;
    lastLevelBonus = 0;
    timeRemaining = level.dryTime || 60;
    plasterDried = false;
    tideElapsed = 0;
    currentTideX = 0;
    bumpFlash = 0;

    paintCtx.clearRect(0, 0, paintLayer.width, paintLayer.height);
    levelNameEl.textContent = level.name;
    nextBtn.disabled = true;
    statusEl.textContent = "Tracing";
    renderLevelProgress();
    updateCoverage();
  }

  function getFeedbackMessage(accuracy) {
    if (accuracy >= 88) return "Magnifico! Masterpiece Match!";
    if (accuracy >= 75) return "Well Traced, Maestro!";
    return "Good Trace — Try Next or Redo!";
  }

  function updateCoverage() {
    if (checkpoints.length === 0) return;
    const hitCount = checkpoints.filter((c) => c.hit).length;
    currentCoverage = Math.round((hitCount / checkpoints.length) * 100);
    const precision = totalSamples > 0 ? Math.round((onPathSamples / totalSamples) * 100) : 0;
    currentAccuracy = Math.round(currentCoverage * 0.65 + precision * 0.35);

    coverageEl.textContent = `${currentCoverage}%`;
    accuracyEl.textContent = `${currentAccuracy}%`;

    const minAccuracy = Math.max(55, targetPct - 15);
    if (currentCoverage >= targetPct && currentAccuracy >= minAccuracy && !levelCompleted) {
      levelCompleted = true;
      completedLevels.add(currentLevelIdx);
      renderLevelProgress();
      const lvl = window.FRESCO_LEVELS[currentLevelIdx];
      const basePts = lvl && lvl.isGrandFinale ? 300 : 100;
      const accBonus = currentAccuracy * 3;
      const speedBonus = Math.ceil(timeRemaining || 0) * 5;
      lastLevelBonus = basePts + accBonus + speedBonus;
      totalScore += lastLevelBonus;
      scoreEl.textContent = String(totalScore);
      feedbackText = lvl && lvl.isGrandFinale
        ? `★ Grand Master! +${lastLevelBonus} pts ★`
        : `${getFeedbackMessage(currentAccuracy)} (+${lastLevelBonus} pts)`;
      statusEl.textContent = lvl && lvl.isGrandFinale ? "Grand Master!" : "Complete!";
      nextBtn.disabled = false;
      if (lvl && lvl.isGrandFinale) {
        setTimeout(showVictoryScreen, 1200);
      }
    } else if (currentCoverage >= targetPct && !levelCompleted) {
      statusEl.textContent = `Need ${minAccuracy}% Acc`;
    }
  }

  function markCheckpointsNear(x, y) {
    const hitRadius = 18;
    const precisionRadius = 24;
    let minDist = Infinity;
    let changed = false;

    for (const cp of checkpoints) {
      const d = Math.hypot(cp.x - x, cp.y - y);
      if (d < minDist) minDist = d;
      if (!cp.hit && d <= hitRadius) {
        cp.hit = true;
        changed = true;
      }
    }

    // Track drawing precision (how closely the player follows the blueprint shape)
    totalSamples += 1;
    if (minDist <= precisionRadius) {
      onPathSamples += 1;
    }

    if (changed || totalSamples % 4 === 0) updateCoverage();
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
      x: Math.max(BOUNDS.minX, Math.min(BOUNDS.maxX, pt.x)),
      y: Math.max(BOUNDS.minY, Math.min(BOUNDS.maxY, pt.y))
    };
  }

  function paintSegment(from, to) {
    paintCtx.save();
    paintCtx.strokeStyle = pigmentColor;
    paintCtx.lineWidth = brushSize;
    paintCtx.lineCap = "round";
    paintCtx.lineJoin = "round";
    paintCtx.globalAlpha = 0.85;
    paintCtx.beginPath();
    paintCtx.moveTo(from.x, from.y);
    paintCtx.lineTo(to.x, to.y);
    paintCtx.stroke();
    // Draw secondary connected brush when dualBrush is active (Level 4)
    const activeLvl = window.FRESCO_LEVELS[currentLevelIdx];
    if (activeLvl && activeLvl.dualBrush) {
      paintCtx.save();
      paintCtx.strokeStyle = pigmentColor;
      paintCtx.globalAlpha = 0.55;
      paintCtx.lineWidth = Math.max(4, brushSize - 2);
      paintCtx.lineCap = "round";
      paintCtx.beginPath();
      paintCtx.moveTo(from.x + 28, from.y + 18);
      paintCtx.lineTo(to.x + 28, to.y + 18);
      paintCtx.stroke();
      paintCtx.restore();
    }
    paintCtx.restore();
  }

  canvas.addEventListener("pointerdown", (e) => {
    isDrawing = true;
    pointer = clampToBlueprint(getCanvasCoords(e));
    player.x = pointer.x;
    player.y = pointer.y;
    const brush = pantograph.getBrushPoint(pointer);
    lastBrush = brush;
    paintSegment(brush, brush);
    markCheckpointsNear(pointer.x, pointer.y);
  });

  window.addEventListener("pointermove", (e) => {
    const pt = clampToBlueprint(getCanvasCoords(e));
    pointer = pt;
    player.x = pt.x;
    player.y = pt.y;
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

  // Keyboard controls for the player character:
  // WASD / Arrow keys to move, Shift for precision, Space to paint,
  // [ / ] to adjust pantograph scale, C to clear plaster.
  window.addEventListener("keydown", (e) => {
    const key = e.key.toLowerCase();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) {
      e.preventDefault();
    }
    if (key === "[" || key === "-") {
      pantograph.scale = Math.max(1.4, Number((pantograph.scale - 0.05).toFixed(2)));
    } else if (key === "]" || key === "=") {
      pantograph.scale = Math.min(2.15, Number((pantograph.scale + 0.05).toFixed(2)));
    } else if (key === "q") {
      pantograph.angle = Math.max(-0.44, pantograph.angle - (5 * Math.PI) / 180);
    } else if (key === "e") {
      pantograph.angle = Math.min(0.44, pantograph.angle + (5 * Math.PI) / 180);
    } else if (key === "c") {
      loadLevel(currentLevelIdx);
    }
    player.setKey(key, true);
  });

  window.addEventListener("keyup", (e) => {
    player.setKey(e.key, false);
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

  // Screen navigation helpers
  function hideAllOverlays() {
    startScreen.classList.add("hidden");
    instructionsModal.classList.add("hidden");
    settingsModal.classList.add("hidden");
    exitScreen.classList.add("hidden");
    victoryScreen.classList.add("hidden");
  }

  function showVictoryScreen() {
    hideAllOverlays();
    victoryScoreEl.textContent = String(totalScore);
    victoryLevelsEl.textContent = `${completedLevels.size} / ${window.FRESCO_LEVELS.length}`;
    victoryScreen.classList.remove("hidden");
  }

  playAgainBtn.addEventListener("click", () => {
    totalScore = 0;
    scoreEl.textContent = "0";
    completedLevels.clear();
    hideAllOverlays();
    loadLevel(0);
  });
  victoryMenuBtn.addEventListener("click", showMenu);

  function showMenu() {
    hideAllOverlays();
    startScreen.classList.remove("hidden");
    isDrawing = false;
    lastBrush = null;
  }

  playBtn.addEventListener("click", () => hideAllOverlays());
  menuBtn.addEventListener("click", showMenu);

  instructionsBtn.addEventListener("click", () => {
    hideAllOverlays();
    instructionsModal.classList.remove("hidden");
  });
  closeInstructionsBtn.addEventListener("click", showMenu);

  settingsBtn.addEventListener("click", () => {
    hideAllOverlays();
    settingsModal.classList.remove("hidden");
  });
  closeSettingsBtn.addEventListener("click", () => {
    brushSize = Number(brushSizeSelect.value) || 9;
    targetPct = Number(targetPctSelect.value) || 75;
    updateCoverage();
    showMenu();
  });

  exitBtn.addEventListener("click", () => {
    hideAllOverlays();
    exitScreen.classList.remove("hidden");
  });
  backFromExitBtn.addEventListener("click", showMenu);

  function drawDome(cx, baseY, radius, height, color, ribColor) {
    ctx.save();
    // Main dome silhouette
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx - radius, baseY);
    ctx.bezierCurveTo(
      cx - radius, baseY - height * 0.65,
      cx - radius * 0.45, baseY - height,
      cx, baseY - height
    );
    ctx.bezierCurveTo(
      cx + radius * 0.45, baseY - height,
      cx + radius, baseY - height * 0.65,
      cx + radius, baseY
    );
    ctx.closePath();
    ctx.fill();

    // Subtle ribs on the dome
    ctx.strokeStyle = ribColor;
    ctx.lineWidth = 1.5;
    for (const f of [-0.65, -0.32, 0, 0.32, 0.65]) {
      ctx.beginPath();
      ctx.moveTo(cx + radius * f, baseY);
      ctx.quadraticCurveTo(cx + radius * f * 0.55, baseY - height * 0.62, cx, baseY - height);
      ctx.stroke();
    }

    // Lantern cupola at the top
    ctx.fillStyle = color;
    ctx.fillRect(cx - 8, baseY - height - 20, 16, 22);
    ctx.beginPath();
    ctx.moveTo(cx - 10, baseY - height - 20);
    ctx.lineTo(cx, baseY - height - 36);
    ctx.lineTo(cx + 10, baseY - height - 20);
    ctx.closePath();
    ctx.fill();

    // Drum / base cylinder with arched windows
    ctx.fillRect(cx - radius * 1.04, baseY, radius * 2.08, 42);
    ctx.fillStyle = "rgba(255, 228, 178, 0.32)";
    const winCount = 5;
    for (let i = 0; i < winCount; i++) {
      const wx = cx - radius * 0.72 + (i * radius * 1.44) / (winCount - 1);
      ctx.beginPath();
      ctx.arc(wx, baseY + 18, 6, Math.PI, 0);
      ctx.lineTo(wx + 6, baseY + 32);
      ctx.lineTo(wx - 6, baseY + 32);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawScaffolding(x, y, width, height, rows, cols) {
    ctx.save();
    ctx.strokeStyle = "rgba(92, 62, 36, 0.42)";
    ctx.lineWidth = 2;

    // Vertical poles
    for (let c = 0; c <= cols; c++) {
      const px = x + (c * width) / cols;
      ctx.beginPath();
      ctx.moveTo(px, y);
      ctx.lineTo(px, y + height);
      ctx.stroke();
    }

    // Horizontal platforms and diagonal cross-braces
    for (let r = 0; r <= rows; r++) {
      const py = y + (r * height) / rows;
      ctx.beginPath();
      ctx.moveTo(x - 6, py);
      ctx.lineTo(x + width + 6, py);
      ctx.stroke();

      if (r < rows) {
        const nextY = y + ((r + 1) * height) / rows;
        ctx.lineWidth = 1.2;
        for (let c = 0; c < cols; c++) {
          const px = x + (c * width) / cols;
          const nx = x + ((c + 1) * width) / cols;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(nx, nextY);
          ctx.moveTo(nx, py);
          ctx.lineTo(px, nextY);
          ctx.stroke();
        }
        ctx.lineWidth = 2;
      }
    }
    ctx.restore();
  }

  function drawBackground() {
    const mid = canvas.width / 2;

    // Warm Renaissance golden-hour sky gradient across the backdrop
    const sky = ctx.createLinearGradient(0, 0, 0, canvas.height);
    sky.addColorStop(0, "#f5d7a3");
    sky.addColorStop(0.55, "#e6b888");
    sky.addColorStop(1, "#c89065");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Distant rolling hills
    ctx.fillStyle = "rgba(138, 92, 62, 0.24)";
    ctx.beginPath();
    ctx.moveTo(0, canvas.height);
    ctx.lineTo(0, 405);
    ctx.quadraticCurveTo(220, 345, 480, 395);
    ctx.quadraticCurveTo(740, 335, canvas.width, 390);
    ctx.lineTo(canvas.width, canvas.height);
    ctx.closePath();
    ctx.fill();

    // Distant Renaissance domes & bell tower silhouette
    drawDome(185, 360, 72, 92, "rgba(128, 78, 52, 0.28)", "rgba(255, 224, 172, 0.24)");
    drawDome(690, 340, 108, 138, "rgba(128, 78, 52, 0.3)", "rgba(255, 224, 172, 0.26)");

    // Subtle timber scaffolding on both sides of the great domes
    drawScaffolding(68, 250, 72, 230, 4, 2);
    drawScaffolding(812, 210, 96, 270, 5, 2);

    // Translucent parchment blueprint panel (left)
    ctx.fillStyle = "rgba(247, 238, 217, 0.72)";
    ctx.fillRect(14, 14, mid - 24, canvas.height - 28);
    ctx.strokeStyle = "rgba(150, 114, 68, 0.55)";
    ctx.lineWidth = 2;
    ctx.strokeRect(14, 14, mid - 24, canvas.height - 28);

    // Translucent wet plaster fresco panel (right)
    ctx.fillStyle = "rgba(238, 224, 198, 0.76)";
    ctx.fillRect(mid + 10, 14, mid - 24, canvas.height - 28);
    ctx.strokeStyle = "rgba(150, 114, 68, 0.65)";
    ctx.lineWidth = 2;
    ctx.strokeRect(mid + 10, 14, mid - 24, canvas.height - 28);

    // Subtle inner gilt border on plaster panel
    ctx.strokeStyle = "rgba(184, 138, 68, 0.38)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(mid + 20, 24, mid - 44, canvas.height - 48);

    // Center divider
    ctx.strokeStyle = "rgba(110, 78, 48, 0.5)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(mid, 0);
    ctx.lineTo(mid, canvas.height);
    ctx.stroke();

    // Panel labels
    ctx.fillStyle = "#5c4330";
    ctx.font = "bold 14px Georgia, serif";
    ctx.fillText("BLUEPRINT (TRACE HERE)", 28, 36);
    ctx.fillText("FRESCO PLASTER", mid + 28, 36);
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

    // Split drawing lanes divider for Level 2
    if (level.hasSplitLanes) {
      ctx.save();
      ctx.strokeStyle = "rgba(184, 74, 57, 0.5)";
      ctx.lineWidth = 2;
      ctx.setLineDash([10, 6]);
      ctx.beginPath();
      ctx.moveTo(26, 218);
      ctx.lineTo(canvas.width / 2 - 22, 218);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "rgba(122, 68, 52, 0.85)";
      ctx.font = "bold 10px Georgia, serif";
      ctx.fillText("UPPER LANE", 30, 108);
      ctx.fillText("LOWER LANE", 30, 236);
      ctx.restore();
    }

    // Pulsing START marker on the first point of the blueprint (great for beginners)
    if (!levelCompleted && level.strokes.length > 0 && level.strokes[0].length > 0) {
      const startPt = level.strokes[0][0];
      const pulse = 9 + Math.sin(performance.now() / 260) * 3;
      ctx.save();
      ctx.strokeStyle = "rgba(184, 74, 57, 0.85)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(startPt.x, startPt.y, pulse, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = "#b84a39";
      ctx.font = "bold 10px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText("START", startPt.x, startPt.y - 14);
      ctx.restore();
    }

    // Scaled faint guide on the large plaster wall using the true pantograph formula
    ctx.save();
    ctx.strokeStyle = "rgba(122, 104, 85, 0.22)";
    ctx.lineWidth = 5;
    ctx.setLineDash([6, 8]);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const stroke of level.strokes) {
      ctx.beginPath();
      stroke.forEach((pt, i) => {
        const scaled = pantograph.getBrushPoint(pt);
        if (i === 0) ctx.moveTo(scaled.x, scaled.y);
        else ctx.lineTo(scaled.x, scaled.y);
      });
      ctx.stroke();
    }
    ctx.restore();
  }

  function render(now = performance.now()) {
    const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
    lastFrameTime = now;

    // Update character position when keyboard keys are held
    const menuVisible = !startScreen.classList.contains("hidden")
      || !instructionsModal.classList.contains("hidden")
      || !settingsModal.classList.contains("hidden")
      || !exitScreen.classList.contains("hidden");

    const activeLevel = window.FRESCO_LEVELS[currentLevelIdx];

    // Update plaster drying timer and changing tide current when active
    if (!menuVisible && !levelCompleted && !plasterDried && activeLevel) {
      if (timeRemaining !== null) {
        timeRemaining = Math.max(0, timeRemaining - dt);
        statusEl.textContent = `${Math.ceil(timeRemaining)}s`;
        if (timeRemaining === 0) {
          plasterDried = true;
          feedbackText = "Plaster Dried! Click Clear Plaster to retry.";
          statusEl.textContent = "Dried!";
        }
      }
      if (activeLevel.tideCurrent) {
        tideElapsed += dt;
        // Dynamic 8-second cycle switching between EBB (calm) and FLOOD (strong surge)
        const cycleLen = 8;
        const cyclePos = tideElapsed % (cycleLen * 2);
        const isDynamicFlood = activeLevel.floodTide || cyclePos >= cycleLen;
        const secsToSwitch = Math.ceil(cycleLen - (cyclePos % cycleLen));
        const mult = isDynamicFlood ? 1.35 : 0.85;

        currentTideX = Math.sin(tideElapsed * activeLevel.tideCurrent.freq) * activeLevel.tideCurrent.strength * mult;
        const tideY = isDynamicFlood
          ? Math.cos(tideElapsed * activeLevel.tideCurrent.freq * 1.15) * (activeLevel.tideCurrent.strength * 0.42)
          : 0;

        activeLevel._dynamicFlood = isDynamicFlood;
        activeLevel._secsToSwitch = secsToSwitch;

        if (isDrawing || player.isPaintKeyHeld()) {
          pointer = clampToBlueprint({
            x: pointer.x + currentTideX * dt,
            y: pointer.y + tideY * dt
          });
          player.x = pointer.x;
          player.y = pointer.y;
        }
      } else {
        currentTideX = 0;
      }
    }

    const keyPainting = !menuVisible && !plasterDried && player.isPaintKeyHeld();
    if (!menuVisible && !plasterDried && player.update(dt, BOUNDS)) {
      pointer = { x: player.x, y: player.y };
    }

    // Handle keyboard painting (hold Space while moving)
    if (keyPainting) {
      const brush = pantograph.getBrushPoint(pointer);
      if (!wasKeyPainting || !lastBrush) {
        paintSegment(brush, brush);
      } else {
        paintSegment(lastBrush, brush);
      }
      lastBrush = brush;
      markCheckpointsNear(pointer.x, pointer.y);
    } else if (wasKeyPainting && !isDrawing) {
      lastBrush = null;
    }
    wasKeyPainting = keyPainting;

    const activePainting = isDrawing || keyPainting;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawBackground();
    drawBlueprintGuide();

    // Draw painted fresco strokes
    ctx.drawImage(paintLayer, 0, 0);

    // Draw pantograph linkage and player character
    const brush = pantograph.getBrushPoint(pointer);
    pantograph.draw(ctx, pointer, brush, activePainting, pigmentColor);
    player.draw(ctx, activePainting);

    // Draw completion feedback banner OR gentle tutorial tip banner
    if ((levelCompleted || plasterDried) && feedbackText) {
      ctx.save();
      const bx = canvas.width / 2 - 210;
      const by = canvas.height - 84;
      ctx.fillStyle = "rgba(253, 246, 231, 0.94)";
      ctx.strokeStyle = "#b58d52";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(bx, by, 420, 62, 10);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.fillStyle = "#3b261d";
      ctx.font = "bold 17px Georgia, serif";
      ctx.fillText(feedbackText, canvas.width / 2, by + 26);

      ctx.fillStyle = "#7a6855";
      ctx.font = "13px Georgia, serif";
      ctx.fillText(
        `Coverage: ${currentCoverage}%  •  Accuracy: ${currentAccuracy}%  •  Click Next Fresco`,
        canvas.width / 2,
        by + 48
      );
      ctx.restore();
    } else if (activeLevel && activeLevel.hint) {
      ctx.save();
      const bx = canvas.width / 2 - 280;
      const by = canvas.height - 54;
      ctx.fillStyle = "rgba(253, 246, 231, 0.88)";
      ctx.strokeStyle = "rgba(181, 141, 82, 0.75)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(bx, by, 560, 34, 8);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.fillStyle = "#4a3525";
      ctx.font = "13px Georgia, serif";
      ctx.fillText(activeLevel.hint, canvas.width / 2, by + 21);
      ctx.restore();
    }

    // Draw moving obstacles (Level 3) and gently deflect stylus on contact
    if (activeLevel && activeLevel.obstacles && !menuVisible) {
      const nowSec = now / 1000;
      for (const ob of activeLevel.obstacles) {
        const ox = ob.cx + Math.sin(nowSec * ob.speed + ob.phase) * ob.ampX;
        const oy = ob.cy;

        ctx.save();
        ctx.fillStyle = "rgba(156, 62, 42, 0.85)";
        ctx.strokeStyle = "#4a2318";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(ox - ob.w / 2, oy - ob.h / 2, ob.w, ob.h, 4);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // Check collision with player drawing point
        if (
          !levelCompleted &&
          !plasterDried &&
          Math.abs(pointer.x - ox) < ob.w / 2 + 6 &&
          Math.abs(pointer.y - oy) < ob.h / 2 + 6
        ) {
          const pushDir = pointer.y < oy ? -1 : 1;
          pointer.y = oy + pushDir * (ob.h / 2 + 9);
          player.y = pointer.y;
          lastBrush = null;
          bumpFlash = 0.35;
        }
      }
    }

    // Brief bump warning vignette when colliding with an obstacle
    if (bumpFlash > 0) {
      ctx.save();
      ctx.fillStyle = `rgba(184, 52, 42, ${bumpFlash * 0.5})`;
      ctx.fillRect(14, 14, canvas.width / 2 - 24, canvas.height - 28);
      ctx.restore();
      bumpFlash = Math.max(0, bumpFlash - dt * 1.4);
    }

    // Draw dynamic tide current indicator & upcoming switch countdown
    if (activeLevel && activeLevel.tideCurrent && !menuVisible) {
      ctx.save();
      const arrow = currentTideX >= 0 ? "→" : "←";
      const isFloodNow = Boolean(activeLevel._dynamicFlood);
      const nextState = isFloodNow ? "EBB" : "FLOOD";
      const secs = activeLevel._secsToSwitch ?? 8;
      const label = `${isFloodNow ? "FLOOD" : "EBB"} ${arrow} ${Math.abs(Math.round(currentTideX))}  |  ${nextState} in ${secs}s`;

      ctx.fillStyle = isFloodNow ? "rgba(148, 44, 44, 0.92)" : "rgba(44, 77, 117, 0.88)";
      ctx.beginPath();
      ctx.roundRect(canvas.width / 2 - 220, 20, 206, 26, 6);
      ctx.fill();
      ctx.fillStyle = "#fffaf0";
      ctx.font = "bold 11px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText(label, canvas.width / 2 - 117, 37);
      ctx.restore();
    }

    // Draw plaster drying progress bar & subtle wall drying tint on timed levels
    const effectiveDryTime = (activeLevel && activeLevel.dryTime) || 60;
    if (activeLevel && timeRemaining !== null && !menuVisible) {
      const ratio = Math.max(0, Math.min(1, timeRemaining / effectiveDryTime));
      const driedAmt = 1 - ratio;

      // Subtle warm drying overlay over the right plaster panel
      if (driedAmt > 0.05) {
        ctx.save();
        ctx.fillStyle = `rgba(184, 118, 68, ${driedAmt * 0.22})`;
        ctx.fillRect(canvas.width / 2 + 10, 14, canvas.width / 2 - 24, canvas.height - 28);
        ctx.restore();
      }

      // Visual progress bar at top of the plaster panel
      const barX = canvas.width / 2 + 165;
      const barY = 22;
      const barW = 240;
      const barH = 14;
      const barColor = ratio > 0.5 ? "#3c7a57" : ratio > 0.25 ? "#c98a2c" : "#b84a39";

      ctx.save();
      ctx.fillStyle = "rgba(59, 47, 47, 0.22)";
      ctx.beginPath();
      ctx.roundRect(barX, barY, barW, barH, 7);
      ctx.fill();

      if (ratio > 0) {
        ctx.fillStyle = barColor;
        ctx.beginPath();
        ctx.roundRect(barX, barY, Math.max(6, barW * ratio), barH, 7);
        ctx.fill();
      }

      ctx.strokeStyle = "rgba(59, 47, 47, 0.45)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(barX, barY, barW, barH, 7);
      ctx.stroke();

      ctx.fillStyle = "#3b2f2f";
      ctx.font = "bold 11px Georgia, serif";
      ctx.textAlign = "right";
      ctx.fillText(`Dry: ${Math.ceil(timeRemaining)}s`, barX + barW + 52, barY + 11);
      ctx.restore();
    }

    requestAnimationFrame(render);
  }

  loadLevel(0);
  render();
})();
