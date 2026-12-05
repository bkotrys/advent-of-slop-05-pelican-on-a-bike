// Small engraved-style cabinet pictograms, drawn at the display's pixel density.
export function drawIcon(canvas: HTMLCanvasElement, kind: string): void {
  const c = canvas.getContext('2d');
  if (!c) return;
  canvas.width = canvas.height = 100;
  c.scale(100 / 32, 100 / 32);
  c.strokeStyle = c.fillStyle = getComputedStyle(canvas).color;
  c.lineWidth = 1.5;
  c.lineJoin = c.lineCap = 'round';
  const path = (d: string, fill = false) => {
    const p = new Path2D(d);
    if (fill) c.fill(p);
    else c.stroke(p);
  };
  switch (kind) {
    case 'tent':
      path('M3 20 Q10 17 16 7 Q21 15 29 20 Z M6 20 L5 28 H27 L26 20 M16 7 V2 L23 4 L16 6 M1.5 29 H30');
      path('M8 20 Q14 14 16 7 Q15 16 13 20 Z M20 20 Q18 15 16 7 Q21 16 25 20 Z M12 28 L16 21 L21 28 Z', true);
      path('M7 22 V26 M25 22 V26');
      break;
    case 'ticket':
      c.translate(16, 16);
      c.rotate(-0.35);
      c.translate(-16, -16);
      path('M3 8 H29 V13 Q24 16 29 19 V24 H3 V19 Q8 16 3 13 Z M22 10 V12 M22 15 V17 M22 20 V22');
      path(
        'M13.5 11.5 L15 14.3 L18.2 14.8 L15.8 17 L16.5 20 L13.5 18.4 L10.8 20 L11.2 17 L9 14.8 L12.2 14.3 Z',
        true,
      );
      break;
    case 'loop':
      path('M25 12 A10.5 10.5 0 1 0 26.3 18 M25 5.5 V12.5 H18');
      path('M13 15 H19 M16 12 V18');
      break;
    case 'trophy':
      path(
        'M9 6 H23 L22 15 Q20 20 16 21 Q12 20 10 15 Z M9 8 H5 V11 Q5 16 11 16 M23 8 H27 V11 Q27 16 21 16 M16 21 V25 M11 27 L13 25 H19 L21 27 Z',
      );
      break;
    case 'pause':
      path('M9 6 H13 V26 H9 Z M19 6 H23 V26 H19 Z', true);
      break;
    case 'play':
      path('M9 5 L26 16 L9 27 Z', true);
      break;
    case 'sound':
    case 'mute':
      path('M3 12 H8 L15 6 V26 L8 20 H3 Z');
      path(kind === 'sound' ? 'M20 11 Q25 16 20 21 M24 7 Q33 16 24 25' : 'M20 12 L28 20 M28 12 L20 20');
  }
}
