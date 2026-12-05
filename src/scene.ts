import riderURL from './art/pelican.webp';
import { Ride, jumpTime, startAngle, turn, type Mode } from './ride';

type Ctx = CanvasRenderingContext2D;
const ink = '#283d3c',
  cream = '#f9dfa5',
  red = '#b83f29';
const bird = new Image();
bird.src = riderURL;

function path(c: Ctx, d: string, color: string, width = 0) {
  const p = new Path2D(d);
  if (width) {
    c.lineWidth = width;
    c.strokeStyle = color;
    c.stroke(p);
  } else {
    c.fillStyle = color;
    c.fill(p);
  }
}
function sparkle(c: Ctx, x: number, y: number, r: number, color: string) {
  c.save();
  c.translate(x, y);
  c.scale(r, r);
  path(c, 'M0 -1 Q.12 -.12 .76 0 Q.13 .12 0 1 Q-.12 .12 -.76 0 Q-.12 -.12 0 -1', color);
  c.restore();
}
function rope(c: Ctx, p: Path2D, size: number) {
  c.lineCap = 'round';
  c.strokeStyle = ink;
  c.lineWidth = size + 2.4;
  c.stroke(p);
  c.strokeStyle = '#dbb67a';
  c.lineWidth = size;
  c.stroke(p);
  c.setLineDash([size * 0.45, size * 1.5]);
  c.strokeStyle = '#5d563f';
  c.lineWidth = size;
  c.stroke(p);
  c.setLineDash([]);
}
function pole(c: Ctx, x: number, y: number, bottom: number, s: number) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  const len = (bottom - y) / s;
  c.fillStyle = '#d8ac6e';
  c.strokeStyle = ink;
  c.lineWidth = 1.6;
  c.fillRect(-3, 0, 6, len);
  c.strokeRect(-3, 0, 6, len);
  c.save();
  c.beginPath();
  c.rect(-3, 0, 6, len);
  c.clip();
  c.strokeStyle = '#9d4730';
  c.lineWidth = 3;
  for (let i = 2; i < len + 8; i += 10) {
    c.beginPath();
    c.moveTo(-5, i + 4);
    c.lineTo(5, i - 3);
    c.stroke();
  }
  c.restore();
  c.restore();
}
function rider(c: Ctx, x: number, y: number, h: number, face: number, tilt = 0, phase?: number) {
  if (!bird.complete || !bird.naturalWidth) return;
  c.save();
  c.translate(x, y);
  c.rotate(tilt);
  c.scale(face, 1);
  const w = (h * bird.naturalWidth) / bird.naturalHeight;
  c.imageSmoothingQuality = 'high';
  c.drawImage(bird, -w * 0.49, -h, w, h);
  if (phase !== undefined) {
    // Highlight spokes sweep around the two printed wheel hubs as the bicycle rolls.
    c.strokeStyle = '#ffebbdcc';
    c.lineWidth = Math.max(0.45, h * 0.006);
    for (const hub of [0.252, 0.731]) {
      const hubX = (hub - 0.49) * w,
        hubY = -0.207 * h;
      c.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = phase + (i * turn) / 6;
        c.moveTo(hubX + Math.cos(a) * h * 0.075, hubY + Math.sin(a) * h * 0.075);
        c.lineTo(hubX + Math.cos(a) * h * 0.18, hubY + Math.sin(a) * h * 0.18);
      }
      c.stroke();
    }
  }
  c.restore();
}
function playbill(c: Ctx, w: number, h: number, mobile: boolean) {
  const x = w * (mobile ? 0.704 : 0.738),
    y = h * (mobile ? 0.895 : 0.76);
  const slope = mobile ? -0.1 : -0.085;
  const left = w * (mobile ? -0.03 : 0.49),
    right = w * 1.02;
  const wireY = (px: number) => y + (px - x) * slope;
  if (!mobile) pole(c, left, wireY(left), h, 0.82);
  const p = new Path2D();
  p.moveTo(left, wireY(left));
  p.lineTo(right, wireY(right));
  rope(c, p, mobile ? 2.3 : 3.6);
  const size = Math.min(w * (mobile ? 0.47 : 0.275), h * (mobile ? 0.4 : 0.63));
  rider(c, x, y, size, 1, Math.atan(slope));
  const sx = mobile ? 0.9 : 1;
  sparkle(c, x - size * 0.78, y - size * 0.72, 8 * sx, '#a85535');
  sparkle(c, x + size * 0.64, y - size * 0.62, 10 * sx, '#814a33');
  sparkle(c, x + size * 0.7, y - size * 0.68, 4 * sx, '#814a33');
}
function knot(c: Ctx, x: number, y: number, scale: number) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  path(c, 'M-3 0 Q-7 -17 -3 -29', ink, 2.8);
  path(c, 'M-3 -29 Q4 -31 14 -26 L8 -22 L15 -19 Q5 -22 -4 -19 Z', red);
  path(c, 'M-3 -29 Q4 -31 14 -26 L8 -22 L15 -19 Q5 -22 -4 -19 Z', ink, 1.4);
  path(c, 'M-4 -25 Q3 -27 8 -24', cream, 1.6);
  for (const offset of [-5, 0, 5]) {
    c.save();
    c.translate(offset, 0);
    c.rotate(-0.32);
    c.beginPath();
    c.ellipse(0, 0, 3.6, 6, 0, 0, turn);
    c.fillStyle = red;
    c.fill();
    c.strokeStyle = ink;
    c.lineWidth = 1.3;
    c.stroke();
    c.restore();
  }
  c.restore();
}
function fish(c: Ctx, x: number, y: number, scale: number, facing: number) {
  c.save();
  c.translate(x, y);
  c.scale(facing * scale, scale);
  c.rotate(-0.15);
  const d = 'M-7 0 Q0 -10 12 -3 Q17 0 12 3 Q1 10 -7 2 L-15 7 L-14 -7 Z';
  path(c, d, '#ffd16c');
  path(c, d, ink, 1.8);
  path(c, 'M5 -4 Q1 0 5 4', ink, 1.2);
  c.beginPath();
  c.arc(10, -1.3, 1.25, 0, turn);
  c.fillStyle = ink;
  c.fill();
  c.restore();
  sparkle(c, x + scale * 16, y - scale * 8, 3.4 * scale, cream);
}

export class Scene {
  private c: Ctx;
  private w = 1;
  private h = 1;
  constructor(canvas: HTMLCanvasElement, redraw: () => void) {
    this.c = canvas.getContext('2d')!;
    const resize = () => {
      const box = canvas.getBoundingClientRect();
      this.w = box.width;
      this.h = box.height;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(box.width * dpr);
      canvas.height = Math.round(box.height * dpr);
      this.c.setTransform(dpr, 0, 0, dpr, 0, 0);
      redraw();
    };
    new ResizeObserver(resize).observe(canvas);
    bird
      .decode()
      .then(redraw)
      .catch(() => {});
  }
  draw(mode: Mode, ride: Ride, message: string, flash: number) {
    const c = this.c,
      w = this.w,
      h = this.h,
      mobile = matchMedia('(max-width: 600px)').matches;
    c.clearRect(0, 0, w, h);
    if (mode === 'ready') {
      playbill(c, w, h, mobile);
      return;
    }
    c.fillStyle = '#ffe5b485';
    c.fillRect(0, 0, w, h);
    const rx = w * (mobile ? 0.383 : 0.39),
      ry = h * (mobile ? 0.205 : 0.196);
    const cx = w * 0.5,
      cy = h * 0.625;
    const point = (a: number) => ({ x: cx + Math.sin(a) * rx, y: cy + Math.cos(a) * ry });
    const base = Math.min(w * 0.188, h * 0.2),
      jump = Math.min(h * 0.17, w * 0.14);
    const depth = (a: number) => 0.82 + 0.18 * Math.cos(a);
    for (const a of [2.5, -2.5, -0.9, 0.9]) {
      const p = point(a);
      pole(c, p.x, p.y, h, depth(a) * (mobile ? 0.68 : 0.94));
    }
    const wire = new Path2D();
    wire.ellipse(cx, cy, rx, ry, 0, 0, turn);
    rope(c, wire, mobile ? 2.6 : 4);
    const items: { y: number; paint: () => void }[] = [];
    for (const gate of ride.gates) {
      if (gate.passed && !ride.fallen) continue;
      if (gate.passed && Math.abs(gate.at - ride.distance) > 0.08) continue;
      const a = startAngle + gate.at,
        p = point(a),
        d = depth(a);
      items.push({
        y: p.y,
        paint: () => {
          const s = d * (mobile ? 0.91 : 1.2);
          knot(c, p.x, p.y, s);
          if (gate.fish)
            fish(
              c,
              p.x,
              p.y - (base * 0.68 + jump * 0.9) * d + Math.sin(ride.elapsed * 3 + gate.at) * 2.5,
              s,
              Math.cos(a) > 0 ? -1 : 1,
            );
        },
      });
    }
    const a = startAngle + ride.distance,
      p = point(a),
      d = depth(a),
      forward = Math.cos(a);
    const facing = Math.tanh(forward * 5.5);
    const face = Math.sign(facing || 1) * (0.26 + 0.74 * Math.abs(facing));
    const pedaling = ride.elapsed * (7 + Math.min(ride.lap, 8) * 0.4);
    const tilt =
      -0.12 * Math.sin(a) * Math.sign(face) -
      Math.sin((ride.jumpAge / jumpTime) * turn) * 0.09 +
      Math.sin(pedaling) * 0.019;
    const height = ride.height * jump * d;
    items.push({
      y: p.y,
      paint: () => {
        c.beginPath();
        c.ellipse(p.x, p.y + 1, base * 0.37 * d, 3 * d, 0, 0, turn);
        c.fillStyle = '#25353554';
        c.fill();
        rider(c, p.x, p.y - height, base * d, face, tilt, pedaling);
        if (flash > 0 && message) {
          const y = p.y - height - base * d - 12 - (1 - flash) * 12;
          c.font = '700 ' + (mobile ? 16 : 21) + 'px "Barlow Condensed", sans-serif';
          c.textAlign = 'center';
          c.lineWidth = 3;
          c.strokeStyle = cream;
          c.strokeText(message, p.x, y);
          c.fillStyle = ink;
          c.fillText(message, p.x, y);
        }
      },
    });
    items.sort((l, r) => l.y - r.y).forEach((it) => it.paint());
  }
}
