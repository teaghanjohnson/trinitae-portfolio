// Shooting-star cursor trail: spawns small star sprites that fade + shrink
// behind the pointer, giving a short comet tail.
(function () {
  const MAX = 14;          // pool size (keeps the tail short)
  const pool = [];
  let idx = 0;
  for (let i = 0; i < MAX; i++) {
    const s = document.createElement("img");
    s.src = "/trail-star.png";
    s.style.cssText =
      "position:fixed;left:0;top:0;width:16px;height:16px;pointer-events:none;" +
      "z-index:3000;opacity:0;will-change:transform,opacity;margin:-8px 0 0 -8px;";
    document.body.appendChild(s);
    pool.push(s);
  }
  let lastX = 0, lastY = 0, lastSpawn = 0;
  window.addEventListener("pointermove", (e) => {
    const now = performance.now();
    const dx = e.clientX - lastX, dy = e.clientY - lastY;
    const dist = Math.hypot(dx, dy);
    // Only spawn when the pointer has actually moved a bit, and throttle.
    if (dist < 6 || now - lastSpawn < 16) return;
    lastSpawn = now;
    lastX = e.clientX; lastY = e.clientY;
    const s = pool[idx = (idx + 1) % MAX];
    const rot = Math.random() * 60 - 30;
    if (window.gsap) {
      gsap.killTweensOf(s);
      gsap.set(s, { x: e.clientX, y: e.clientY, opacity: 0.9, scale: 0.9, rotation: rot });
      gsap.to(s, { opacity: 0, scale: 0.2, duration: 0.55, ease: "power2.out" });
    } else {
      s.style.transform = `translate(${e.clientX}px,${e.clientY}px)`;
      s.style.opacity = "0.9";
      s.style.transition = "opacity .55s";
      requestAnimationFrame(() => (s.style.opacity = "0"));
    }
  });
})();
