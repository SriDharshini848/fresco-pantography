// Renaissance artist character who operates the pantograph tracer.
// Supports smooth keyboard movement (WASD / Arrow keys) and Space to paint.

class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.speed = 210; // pixels per second
    this.walkCycle = 0;
    this.isMoving = false;
    this.facing = 1; // 1 = right, -1 = left
    this.keys = {};
  }

  setKey(key, pressed) {
    this.keys[key.toLowerCase()] = pressed;
  }

  isPaintKeyHeld() {
    return Boolean(this.keys[" "]);
  }

  isPrecisionHeld() {
    return Boolean(this.keys["shift"]);
  }

  update(dt, bounds) {
    let dx = 0;
    let dy = 0;

    if (this.keys["arrowleft"] || this.keys["a"]) dx -= 1;
    if (this.keys["arrowright"] || this.keys["d"]) dx += 1;
    if (this.keys["arrowup"] || this.keys["w"]) dy -= 1;
    if (this.keys["arrowdown"] || this.keys["s"]) dy += 1;

    this.isMoving = dx !== 0 || dy !== 0;

    if (this.isMoving) {
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;

      const activeSpeed = this.isPrecisionHeld() ? this.speed * 0.42 : this.speed;
      this.x += dx * activeSpeed * dt;
      this.y += dy * activeSpeed * dt;

      if (dx !== 0) this.facing = dx > 0 ? 1 : -1;
      this.walkCycle += dt * (this.isPrecisionHeld() ? 5 : 10);
    } else {
      this.walkCycle *= 0.85;
    }

    // Clamp smoothly within blueprint bounds
    this.x = Math.max(bounds.minX, Math.min(bounds.maxX, this.x));
    this.y = Math.max(bounds.minY, Math.min(bounds.maxY, this.y));

    return this.isMoving;
  }

  // Draw the stylized Renaissance artist slightly offset from the tracer stylus.
  draw(ctx, isPainting) {
    const bob = this.isMoving ? Math.sin(this.walkCycle) * 2.5 : 0;
    const bodyX = this.x - this.facing * 20;
    const bodyY = this.y + 8 + bob;

    ctx.save();

    // Soft ground shadow
    ctx.fillStyle = "rgba(59, 47, 47, 0.22)";
    ctx.beginPath();
    ctx.ellipse(bodyX, bodyY + 18 - bob, 12, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Painter's tunic / cloak
    ctx.fillStyle = isPainting ? "#2c4d75" : "#4a5d6e";
    ctx.beginPath();
    ctx.roundRect(bodyX - 9, bodyY - 2, 18, 20, 6);
    ctx.fill();
    ctx.strokeStyle = "#2b1f18";
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Cream apron stripe
    ctx.fillStyle = "#f4ebd9";
    ctx.fillRect(bodyX - 3, bodyY + 2, 6, 14);

    // Head
    ctx.fillStyle = "#f0c9a0";
    ctx.beginPath();
    ctx.arc(bodyX, bodyY - 10, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Eye facing the stylus
    ctx.fillStyle = "#2b1f18";
    ctx.beginPath();
    ctx.arc(bodyX + this.facing * 3.5, bodyY - 11, 1.4, 0, Math.PI * 2);
    ctx.fill();

    // Renaissance beret
    ctx.fillStyle = "#b84a39";
    ctx.beginPath();
    ctx.ellipse(bodyX - this.facing * 1.5, bodyY - 17, 10, 4.5, this.facing * -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Arm reaching to hold the pantograph tracer stylus
    ctx.strokeStyle = "#2b1f18";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(bodyX + this.facing * 6, bodyY + 2);
    ctx.lineTo(this.x, this.y);
    ctx.stroke();

    ctx.restore();
  }
}

window.Player = Player;
