// BloodBond Frontend - subtle blood-themed background animation.
// A fixed layer BEHIND everything (z-index -1, pointer-events none):
// 3 large soft red orbs slowly drifting + small blood cells floating up.
// Very light red with low opacity, so all text and cards stay 100% clear.
// Keyframes live in app/globals.css (.bg-animation, .bg-orb, .bg-cell);
// prefers-reduced-motion turns the movement off there.

// Blood cells: left = horizontal position, size = diameter in px,
// duration/delay in seconds. Negative delays spread the cells over the
// whole screen on load, so the loop already looks full.
const CELLS = [
  { left: '4%', size: 10, duration: 26, delay: -4, alpha: 0.08 },
  { left: '11%', size: 7, duration: 20, delay: -13, alpha: 0.06 },
  { left: '18%', size: 14, duration: 32, delay: -21, alpha: 0.05 },
  { left: '26%', size: 8, duration: 22, delay: -8, alpha: 0.09 },
  { left: '33%', size: 16, duration: 35, delay: -27, alpha: 0.05 },
  { left: '41%', size: 6, duration: 18, delay: -2, alpha: 0.10 },
  { left: '48%', size: 11, duration: 28, delay: -17, alpha: 0.07 },
  { left: '55%', size: 8, duration: 21, delay: -10, alpha: 0.08 },
  { left: '62%', size: 15, duration: 34, delay: -30, alpha: 0.05 },
  { left: '69%', size: 7, duration: 19, delay: -6, alpha: 0.09 },
  { left: '76%', size: 12, duration: 29, delay: -23, alpha: 0.06 },
  { left: '83%', size: 9, duration: 24, delay: -15, alpha: 0.08 },
  { left: '90%', size: 17, duration: 33, delay: -11, alpha: 0.05 },
  { left: '96%', size: 7, duration: 20, delay: -19, alpha: 0.07 },
];

export default function BackgroundAnimation() {
  return (
    <div className="bg-animation" aria-hidden="true">
      {/* Soft red orbs (glass-like glow, very light) */}
      <div className="bg-orb bg-orb-1" />
      <div className="bg-orb bg-orb-2" />
      <div className="bg-orb bg-orb-3" />

      {/* Small blood cells floating slowly upward */}
      {CELLS.map((c, i) => (
        <span
          key={i}
          className="bg-cell"
          style={{
            left: c.left,
            width: c.size + 'px',
            height: c.size + 'px',
            backgroundColor: 'rgba(220, 38, 38, ' + c.alpha + ')',
            animationDuration: c.duration + 's',
            animationDelay: c.delay + 's',
          }}
        />
      ))}
    </div>
  );
}
