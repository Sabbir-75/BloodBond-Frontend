'use client';

// BloodBond Frontend - animated network particle background.
// Pure white page (#FFFFFF) with brand-red nodes and thin connecting
// lines, drawn on a fixed canvas behind all content. Content
// readability comes first: node opacity 30-55%, line opacity 8-18%,
// moderate density (fewer particles on mobile), pointer-events none,
// and a static frame when the user prefers reduced motion.

import { useEffect, useRef } from 'react';

// Brand red #dc2626 (brand-500) as r, g, b for rgba() strings.
const BRAND_RED = '220, 38, 38';

export default function BackgroundAnimation() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let particles = [];
    let raf = 0;
    let last = 0;
    let running = true;

    // Soft glow sprite, pre-rendered once. Drawing this image is much
    // cheaper than shadowBlur, and keeps the glow subtle.
    const sprite = document.createElement('canvas');
    sprite.width = 64;
    sprite.height = 64;
    const sctx = sprite.getContext('2d');
    const grad = sctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(' + BRAND_RED + ', 0.50)');
    grad.addColorStop(0.35, 'rgba(' + BRAND_RED + ', 0.18)');
    grad.addColorStop(1, 'rgba(' + BRAND_RED + ', 0)');
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, 64, 64);

    function makeParticles() {
      const isMobile = width < 768;
      // Density follows screen area; mobile gets fewer particles.
      const target = Math.round((width * height) / (isMobile ? 26000 : 20000));
      const count = Math.max(isMobile ? 24 : 36, Math.min(isMobile ? 42 : 88, target));
      particles = Array.from({ length: count }, () => {
        const angle = Math.random() * Math.PI * 2;
        const speed = 6 + Math.random() * 14; // px per second - slow drift
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          r: 1.2 + Math.random() * 2.0, // small / medium nodes
          alpha: 0.30 + Math.random() * 0.25, // 30-55% opacity
          pulse: Math.random() < 0.22, // a few nodes pulse gently
          phase: Math.random() * Math.PI * 2,
        };
      });
    }

    function draw(now) {
      ctx.clearRect(0, 0, width, height);
      const linkDist = width < 768 ? 105 : 135;

      // Connecting lines first, under the nodes. Alpha peaks at 18%
      // for close nodes and fades to 0 at the link distance.
      ctx.lineWidth = 1;
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < linkDist * linkDist) {
            const alpha = 0.18 * (1 - Math.sqrt(d2) / linkDist);
            if (alpha > 0.01) {
              ctx.strokeStyle = 'rgba(' + BRAND_RED + ', ' + alpha.toFixed(3) + ')';
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.stroke();
            }
          }
        }
      }

      // Nodes: soft glow sprite + solid core.
      for (const p of particles) {
        let alpha = p.alpha;
        let r = p.r;
        if (p.pulse && !reduced) {
          const s = Math.sin(now / 1600 + p.phase); // slow, gentle pulse
          alpha = Math.min(0.55, Math.max(0.30, p.alpha + s * 0.10));
          r = p.r * (1 + s * 0.18);
        }
        const glow = r * 7;
        ctx.globalAlpha = alpha;
        ctx.drawImage(sprite, p.x - glow / 2, p.y - glow / 2, glow, glow);
        ctx.globalAlpha = 1;
        ctx.fillStyle = 'rgba(' + BRAND_RED + ', ' + alpha.toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      makeParticles();
      if (reduced) draw(0); // one static frame, no movement
    }

    function step(now) {
      if (!running) return;
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      for (const p of particles) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        // Wrap around the edges: seamless, endless field.
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;
        if (p.y < -10) p.y = height + 10;
        if (p.y > height + 10) p.y = -10;
      }
      draw(now);
      raf = requestAnimationFrame(step);
    }

    // Pause while the tab is hidden (saves battery), resume after.
    function onVisibility() {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(raf);
      } else if (!reduced) {
        running = true;
        last = performance.now();
        raf = requestAnimationFrame(step);
      }
    }

    resize();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibility);
    if (!reduced) {
      last = performance.now();
      raf = requestAnimationFrame(step);
    }

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
    />
  );
}
