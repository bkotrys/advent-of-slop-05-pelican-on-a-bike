export const turn = Math.PI * 2;
export const startAngle = -0.9;
export const jumpTime = 0.96;
export const initialSpeed = 0.57; // radians per second
const topSpeed = 1.1; // The closest knots are still a full jump apart.

export type Gate = { at: number; fish: boolean; passed: boolean };
export type Reward = 'knot' | 'fish' | 'lap' | 'fall';
export type Mode = 'ready' | 'running' | 'paused' | 'over';
const positions = [
  [0.19, 0.44, 0.67, 0.91],
  [0.14, 0.38, 0.55, 0.82],
  [0.12, 0.3, 0.52, 0.7, 0.9],
];

function gatesFor(lap: number): Gate[] {
  return positions[(lap - 1) % positions.length]!.map((at, i) => ({
    at: at * turn,
    fish: (i + lap) % 3 !== 0,
    passed: false,
  }));
}

export class Ride {
  readonly attempt: number;
  lap = 1;
  distance = 0;
  elapsed = 0;
  jumpAge = jumpTime;
  score = 0;
  fish = 0;
  gates = gatesFor(1);
  fallen = false;

  constructor(attempt = 1) {
    this.attempt = attempt;
  }

  get speed() {
    const boosts = (this.attempt - 1) + (this.lap - 1);
    return initialSpeed + (topSpeed - initialSpeed) * (boosts / (boosts + 4));
  }

  get height() {
    return Math.max(0, (4 * this.jumpAge * (jumpTime - this.jumpAge)) / (jumpTime * jumpTime));
  }
  jump() {
    if (this.jumpAge < jumpTime || this.fallen) return false;
    this.jumpAge = 0;
    return true;
  }
  advance(dt: number): Reward[] {
    if (this.fallen) return [];
    const events: Reward[] = [];
    this.elapsed += dt;
    this.jumpAge = Math.min(jumpTime, this.jumpAge + dt);
    this.distance += this.speed * dt;
    for (const gate of this.gates) {
      if (gate.passed || this.distance < gate.at) continue;
      gate.passed = true;
      if (this.height < 0.28) {
        this.fallen = true;
        return ['fall'];
      }
      this.score += 10;
      if (gate.fish && this.height > 0.76) {
        this.score += 25;
        this.fish++;
        events.push('fish');
      } else events.push('knot');
    }
    if (this.distance >= turn) {
      this.distance -= turn;
      this.lap++;
      this.score += 50;
      this.gates = gatesFor(this.lap);
      events.push('lap');
    }
    return events;
  }
}
