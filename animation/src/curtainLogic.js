export const LDR_THRESHOLD = 700;

export function getCurtainTarget(mode, rule, light, manualTarget) {
  if (mode === 'MANUAL') return manualTarget;
  const isBright = light > LDR_THRESHOLD;
  const shouldOpen = rule === 'STANDARD' ? isBright : !isBright;
  return shouldOpen ? 100 : 0;
}

export function moveCurtain(position, target, dt, speed) {
  if (target === null) return position;
  const difference = target - position;
  const step = dt * 42 * speed;
  return Math.abs(difference) <= step ? target : position + Math.sign(difference) * step;
}
