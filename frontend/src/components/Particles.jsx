const PARTICLES = Array.from({ length: 28 }, (_, i) => {
  const size = 2 + Math.random() * 3;
  return {
    id: i,
    size,
    left: `${Math.random() * 100}%`,
    delay: `${-(Math.random() * 20).toFixed(1)}s`,
    duration: `${12 + Math.random() * 18}s`,
    opacity: 0.15 + Math.random() * 0.25,
    drift: `${-30 + Math.random() * 60}px`,
  };
});

function Particles() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {PARTICLES.map((p) => (
        <span
          key={p.id}
          className="absolute bottom-0 block animate-rise rounded-full bg-white"
          style={{
            width: p.size,
            height: p.size,
            left: p.left,
            opacity: p.opacity,
            animationDuration: p.duration,
            animationDelay: p.delay,
            "--drift": p.drift,
          }}
        />
      ))}
    </div>
  );
}

export default Particles;
