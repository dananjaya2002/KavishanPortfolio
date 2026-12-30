const TURN = Math.PI * 2;
const STEPS = 112;

const orbits = [
  { angle: 1.52, tilt: 1.18, period: 12, phase: 2.7 },
  { angle: .51, tilt: -1.16, period: -15, phase: 5.7 },
  { angle: 2.59, tilt: 1.24, period: 18, phase: 3.15 },
].map(({ angle, tilt, ...orbit }) => {
  const cosAngle = Math.cos(angle);
  const sinAngle = Math.sin(angle);
  const cosTilt = Math.cos(tilt);
  const sinTilt = Math.sin(tilt);
  const point = (phase) => {
    const a = Math.cos(phase);
    const b = Math.sin(phase) * cosTilt;
    return { x: a * cosAngle - b * sinAngle, y: a * sinAngle + b * cosAngle, z: Math.sin(phase) * sinTilt };
  };
  return { ...orbit, point, path: Array.from({ length: STEPS }, (_, i) => point(i / STEPS * TURN)) };
});

const themes = {
  dark: {
    rings: ["#5ee2ff", "#84afff", "#37c9ee"],
    nucleus: ["#e2fcff", "#58d8f5", "#17659a", "#102e50"],
    rim: ["#a5eeff", "#2480a6"],
    shadow: "#020b1ee0",
  },
  light: {
    rings: ["#087d9f", "#4066aa", "#0a8aa6"],
    nucleus: ["#f0fdff", "#5ebedc", "#216898", "#153956"],
    rim: ["#b6e9f8", "#1c6082"],
    shadow: "#214c7047",
  },
};

// A filled ribbon tapers with depth. Split at the view plane so the nucleus
// can cover the distant arcs while the near arcs pass cleanly in front.
function traceOrbit(ctx, points, front, color, dark) {
  const edges = points.map(({ x, y, depth }, index) => {
    const before = points[(index + points.length - 1) % points.length];
    const after = points[(index + 1) % points.length];
    const dx = after.x - before.x;
    const dy = after.y - before.y;
    const length = Math.hypot(dx, dy) || 1;
    const halfWidth = .37 + (depth + 1) ** 2 * .25;
    const nx = -dy / length * halfWidth;
    const ny = dx / length * halfWidth;
    return { leftX: x + nx, leftY: y + ny, rightX: x - nx, rightY: y - ny, depth };
  });

  ctx.beginPath();
  for (let i = 0; i < edges.length; i++) {
    let start = edges[i];
    let end = edges[(i + 1) % edges.length];
    const startVisible = (start.depth >= 0) === front;
    const endVisible = (end.depth >= 0) === front;
    if (!startVisible && !endVisible) continue;
    if (startVisible !== endVisible) {
      const t = start.depth / (start.depth - end.depth);
      const crossing = {
        leftX: start.leftX + (end.leftX - start.leftX) * t,
        leftY: start.leftY + (end.leftY - start.leftY) * t,
        rightX: start.rightX + (end.rightX - start.rightX) * t,
        rightY: start.rightY + (end.rightY - start.rightY) * t,
      };
      if (startVisible) end = crossing;
      else start = crossing;
    }
    ctx.moveTo(start.leftX, start.leftY);
    ctx.lineTo(end.leftX, end.leftY);
    ctx.lineTo(end.rightX, end.rightY);
    ctx.lineTo(start.rightX, start.rightY);
    ctx.closePath();
  }
  ctx.fillStyle = color;
  ctx.globalAlpha = front ? (dark ? .84 : .8) : (dark ? .43 : .47);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function sphere(ctx, { x, y }, radius, [light, middle, shadow, rim]) {
  const fill = ctx.createRadialGradient(x - radius * .33, y - radius * .41, radius * .02, x, y, radius);
  fill.addColorStop(0, light);
  fill.addColorStop(.43, middle);
  fill.addColorStop(.84, shadow);
  fill.addColorStop(1, rim);
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, TURN);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function drawAtom(ctx, width, height, view, elapsed, dark) {
  const radius = Math.min(width, height) * .423;
  const center = { x: width / 2, y: height / 2 };
  const palette = dark ? themes.dark : themes.light;
  const cosX = Math.cos(view.x);
  const sinX = Math.sin(view.x);
  const cosY = Math.cos(view.y);
  const sinY = Math.sin(view.y);
  // Rotate the whole atom around its local origin before applying the user's view.
  const rockPhase = elapsed / 16 * TURN;
  const yaw = Math.sin(rockPhase) * .36;
  const pitch = Math.sin(rockPhase * 2) * .18;
  const cosYaw = Math.cos(yaw);
  const sinYaw = Math.sin(yaw);
  const cosPitch = Math.cos(pitch);
  const sinPitch = Math.sin(pitch);
  const project = ({ x, y, z }) => {
    const localX = x * cosYaw + z * sinYaw;
    const afterYawZ = z * cosYaw - x * sinYaw;
    const localY = y * cosPitch - afterYawZ * sinPitch;
    const localZ = y * sinPitch + afterYawZ * cosPitch;
    const turnX = localX * cosY + localZ * sinY;
    const turnZ = localZ * cosY - localX * sinY;
    const turnY = localY * cosX - turnZ * sinX;
    const depth = localY * sinX + turnZ * cosX;
    const perspective = 1 / (1 - depth * .16);
    return { x: center.x + turnX * radius * perspective, y: center.y + turnY * radius * perspective, depth, perspective };
  };

  ctx.clearRect(0, 0, width, height);
  const rings = orbits.map(({ path, point, period, phase }, index) => ({
    path: path.map(project),
    electron: project(point(phase + elapsed / period * TURN)),
    color: palette.rings[index],
  }));

  const paintHalf = (front) => {
    for (const ring of rings) traceOrbit(ctx, ring.path, front, ring.color, dark);
    const electrons = rings.filter(({ electron }) => (electron.depth >= 0) === front)
      .sort((a, b) => a.electron.depth - b.electron.depth);
    for (const { electron, color } of electrons) {
      const size = radius * .036 * electron.perspective;
      ctx.shadowColor = color;
      ctx.shadowBlur = size * (dark ? 1.65 : .7);
      ctx.globalAlpha = .84 + (electron.depth + 1) * .08;
      sphere(ctx, electron, size, ["#f8feff", "#b9edff", color, color]);
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
    }
  };

  paintHalf(false);
  const coreRadius = radius * .28;
  ctx.shadowColor = palette.shadow;
  ctx.shadowOffsetY = coreRadius * .12;
  ctx.shadowBlur = coreRadius * .27;
  sphere(ctx, center, coreRadius, palette.nucleus);
  ctx.shadowOffsetY = 0;
  ctx.shadowBlur = 0;

  const reflection = ctx.createLinearGradient(center.x - coreRadius, center.y - coreRadius, center.x + coreRadius, center.y + coreRadius);
  reflection.addColorStop(0, palette.rim[0]);
  reflection.addColorStop(.57, "rgba(105,203,240,0)");
  reflection.addColorStop(1, palette.rim[1]);
  ctx.strokeStyle = reflection;
  ctx.lineWidth = 1;
  ctx.stroke();

  paintHalf(true);
}
