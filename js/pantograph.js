// 2D Pantograph linkage kinematics and rendering.
// Maps a tracer point (left blueprint) to a brush point (right fresco plaster)
// and draws an articulated mechanical linkage from a fixed pivot.

class Pantograph {
  constructor(pivotX, pivotY, offsetX) {
    this.pivot = { x: pivotX, y: pivotY };
    this.offsetX = offsetX; // Horizontal shift between blueprint and fresco
  }

  // Compute the mirrored/translated brush position from the tracer position.
  getBrushPoint(tracer) {
    return {
      x: tracer.x + this.offsetX,
      y: tracer.y
    };
  }

  // Draw the mechanical pantograph arms connecting pivot -> tracer -> brush.
  draw(ctx, tracer, brush, isPainting, pigmentColor) {
    const midX = (this.pivot.x + tracer.x) / 2;
    const midY = (this.pivot.y + tracer.y) / 2 - 42;

    const arm2X = (tracer.x + brush.x) / 2;
    const arm2Y = (tracer.y + brush.y) / 2 - 58;

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Shadow
    ctx.strokeStyle = "rgba(59, 47, 47, 0.18)";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(this.pivot.x, this.pivot.y + 4);
    ctx.lineTo(midX, midY + 4);
    ctx.lineTo(tracer.x, tracer.y + 4);
    ctx.lineTo(arm2X, arm2Y + 4);
    ctx.lineTo(brush.x, brush.y + 4);
    ctx.stroke();

    // Wooden/brass linkage arms
    ctx.strokeStyle = "#8c6239";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(this.pivot.x, this.pivot.y);
    ctx.lineTo(midX, midY);
    ctx.lineTo(tracer.x, tracer.y);
    ctx.lineTo(arm2X, arm2Y);
    ctx.lineTo(brush.x, brush.y);
    ctx.stroke();

    // Brass joints
    const joints = [this.pivot, { x: midX, y: midY }, { x: arm2X, y: arm2Y }];
    for (const j of joints) {
      ctx.fillStyle = "#d4a84f";
      ctx.beginPath();
      ctx.arc(j.x, j.y, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#4d3620";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Tracer stylus
    ctx.fillStyle = isPainting ? "#2c4d75" : "#5a4a3a";
    ctx.beginPath();
    ctx.arc(tracer.x, tracer.y, 6, 0, Math.PI * 2);
    ctx.fill();

    // Fresco brush tip
    ctx.fillStyle = pigmentColor;
    ctx.beginPath();
    ctx.arc(brush.x, brush.y, isPainting ? 7 : 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#3b2f2f";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.restore();
  }
}

window.Pantograph = Pantograph;
