// Pointer + keyboard input for the canvas game. Written fresh for this entry.

export function inside(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export class Pointer {
  constructor(canvas) {
    this.x = -100;
    this.y = -100;
    this.down = false;
    this.clicked = null; // {x, y} consumed once per frame by the game
    this.canvas = canvas;
    canvas.addEventListener('pointermove', (e) => {
      const p = this.toGame(e);
      this.x = p.x;
      this.y = p.y;
    });
    canvas.addEventListener('pointerdown', (e) => {
      const p = this.toGame(e);
      this.x = p.x;
      this.y = p.y;
      this.down = true;
      this.clicked = { x: p.x, y: p.y };
    });
    canvas.addEventListener('pointerup', () => { this.down = false; });
    canvas.addEventListener('pointerleave', () => { this.x = -100; this.y = -100; });
  }

  toGame(e) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * this.canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * this.canvas.height,
    };
  }

  takeClick() {
    const c = this.clicked;
    this.clicked = null;
    return c;
  }
}

export class Keys {
  constructor() {
    this.pressed = new Set();
    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      this.pressed.add(e.key.toLowerCase());
    });
  }

  take(key) {
    key = key.toLowerCase();
    if (this.pressed.has(key)) {
      this.pressed.delete(key);
      return true;
    }
    return false;
  }
}
