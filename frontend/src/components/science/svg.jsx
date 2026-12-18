/** Force arrow: red, length proportional to the size of the force. */
export function Arrow({ x, y, len, color = '#E63C22', w = 4 }) {
  if (Math.abs(len) < 3) return null;
  const d = len > 0 ? 1 : -1;
  const x2 = x + len;
  return (
    <g>
      <line x1={x} y1={y} x2={x2 - d * 8} y2={y} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <polygon points={`${x2},${y} ${x2 - d * 12},${y - 7} ${x2 - d * 12},${y + 7}`} fill={color} />
    </g>
  );
}
