// True 2D Pantograph Scaling Mechanism with Connected Parallelogram Arms.
// Fixed anchor pivot O, player-controlled smaller drawing point P,
// and scaled larger fresco-mosaic brush point Q such that:
//   Q = O + scale * (P - O)
// Because O, P, and Q remain collinear and scale proportionally,
// every shape drawn by P is accurately enlarged onto the plaster wall at Q.

class Pantograph {
  constructor(pivotX, pivotY, offsetX, scale = 1.85) {
    this.pivot = { x: pivotX, y: pivotY };
    this.offsetX = offsetX; // Kept for interface compatibility
    this.scale = scale;     // Enlargement factor (k > 1)
    this.angle = 0;         // Adjustable rotation angle in radians
  }

  // Exact homothetic scaling + optional rotation around fixed pivot O.
  getBrushPoint(tracer) {
    const dx = tracer.x - this.pivot.x;
    const dy = tracer.y - this.pivot.y;
    const cos = Math.cos(this.angle);
    const sin = Math.sin(this.angle);
    const rx = dx * cos - dy * sin;
    const ry = dx * sin + dy * cos;
    return {
      x: this.pivot.x + rx * this.scale,
      y: this.pivot.y + ry * this.scale
    };
  }

  // Solve a 2-link elbow joint position given start A, end B, and bend direction.
  _solveElbow(a, b, armLength, bend = 1) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const dist = Math.hypot(dx, dy) || 1;
    const clamped = Math.min(dist, armLength * 1.98);
    const half = clamped / 2;
    const h = Math.sqrt(Math.max(0, armLength * armLength - half * half));
    const mx = a.x + (dx / dist) * half;
    const my = a.y + (dy / dist) * half;
    return {
      x: mx - (dy / dist) * h * bend,
      y: my + (dx / dist) * h * bend
    };
  }

  // Draw a wooden/brass bar with rounded ends and subtle drop shadow.
  _drawBar(ctx, a, b, width = 6, color = "#8c6239") {
    ctx.save();
    ctx.lineCap = "round";

    // Shadow
    ctx.strokeStyle = "rgba(42, 28, 18, 0.22)";
    ctx.lineWidth = width + 2;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y + 4);
    ctx.lineTo(b.x, b.y + 4);
    ctx.stroke();

    // Wooden arm
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();

    // Highlight edge
    ctx.strokeStyle = "rgba(255, 232, 188, 0.28)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y - 1);
    ctx.lineTo(b.x, b.y - 1);
    ctx.stroke();

    ctx.restore();
  }

  _drawJoint(ctx, pt, r = 5, fill = "#d4a84f") {
    ctx.save();
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#4a321b";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }

  // Draw the connected mechanical pantograph arms (O -> A -> B -> Q and O -> C -> P).
  draw(ctx, tracer, brush, isPainting, pigmentColor) {
    const O = this.pivot;
    const P = tracer;
    const Q = brush;

    // Solve outer elbow B along O -> Q using a length scaled to keep arms taut.
    const distOQ = Math.hypot(Q.x - O.x, Q.y - O.y);
    const armLen = Math.max(190, distOQ * 0.62);
    const B = this._solveElbow(O, Q, armLen, -1);

    // Parallelogram proportional joints:
    // A sits along O -> B at ratio 1/scale, and C sits along B -> Q at ratio 1/scale.
    const ratio = 1 / this.scale;
    const A = {
      x: O.x + (B.x - O.x) * ratio,
      y: O.y + (B.y - O.y) * ratio
    };
    const C = {
      x: B.x + (Q.x - B.x) * ratio,
      y: B.y + (Q.y - B.y) * ratio
    };
    // Opposite parallelogram corner D forms the rigid link A -> P -> C
    const D = {
      x: O.x + (P.x - O.x) + (A.x - O.x),
      y: O.y + (P.y - O.y) + (A.y - O.y)
    };

    ctx.save();

    // Subtle dashed collinearity guide line (O -> P -> Q) showing the scaling ratio
    ctx.strokeStyle = "rgba(184, 138, 68, 0.28)";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(O.x, O.y);
    ctx.lineTo(Q.x, Q.y);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw the connected parallelogram arms
    this._drawBar(ctx, O, B, 7, "#7d5530"); // Main base arm O-B
    this._drawBar(ctx, B, Q, 7, "#7d5530"); // Main outer arm B-Q
    this._drawBar(ctx, A, P, 5.5, "#9a6f42"); // Inner parallel arm A-P
    this._drawBar(ctx, P, C, 5.5, "#9a6f42"); // Inner parallel arm P-C
    this._drawBar(ctx, C, D, 4, "#b08450");   // Stabilizer strut

    // Brass hinge joints
    this._drawJoint(ctx, O, 7.5, "#b84a39"); // Fixed wall anchor pivot
    this._drawJoint(ctx, A, 5);
    this._drawJoint(ctx, B, 6);
    this._drawJoint(ctx, C, 5);

    // Smaller player-controlled drawing point P (stylus)
    this._drawJoint(ctx, P, isPainting ? 7 : 6, isPainting ? "#2c4d75" : "#5a4a3a");

    // Larger scaled mosaic/fresco tracing brush point Q
    ctx.fillStyle = pigmentColor;
    ctx.beginPath();
    ctx.arc(Q.x, Q.y, isPainting ? 10 : 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#3b2f2f";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Scale & angle readout near the pivot
    const deg = Math.round((this.angle * 180) / Math.PI);
    ctx.fillStyle = "rgba(92, 67, 48, 0.85)";
    ctx.font = "bold 11px Georgia, serif";
    ctx.fillText(`Scale ${this.scale.toFixed(2)}×  •  ${deg}°`, O.x + 12, O.y + 4);

    ctx.restore();
  }
}

window.Pantograph = Pantograph;
