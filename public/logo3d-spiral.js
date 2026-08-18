// Project-showcase rings around the original 3D stars logo (logo3d-landing.js
// stays untouched as the centerpiece). Three rings of project cards:
// one raised above the logo, one at the logo's level, one lowered below --
// top and bottom symmetric. Each ring spins on its OWN slow idle rotation and
// is dragged INDEPENDENTLY (grab in a ring's vertical band to spin just that
// ring, with inertia). Cards are image placeholders until real project
// pictures are dropped in.
//
// Cards start hidden and are revealed by window.__revealSquares(), called
// from logo3d-landing.js when the logo is clicked.

(function () {
  const layer = document.getElementById("spiral-layer");
  if (!layer) return;

  const RECTS_PER_RING = 8; // fewer cards per ring = wider gap between projects
  const TILT = -11; // per-card tilt so rings read as ellipses
  const SENS = 0.22; // deg per px dragged

  // NOTE: the stack deliberately has NO transform. A transform here would make
  // it a single stacking context, forcing every card to paint as one layer
  // either wholly in front of or wholly behind the logo. Instead each card is
  // its own context (via will-change) whose depth-based z-index lives in the
  // ROOT context alongside the logo layer (z-index 200), so a card composites
  // in FRONT of the logo on the near half of its orbit and BEHIND it on the
  // far half. The ellipse tilt is baked into each card's transform in frame().
  const stack = document.createElement("div");
  stack.id = "spiral-stack";
  stack.style.cssText = "position:absolute;inset:0;";
  layer.appendChild(stack);

  // Full-viewport drag catcher, enabled only after reveal so the logo stays
  // clickable beforehand.
  const catcher = document.createElement("div");
  catcher.style.cssText =
    "position:fixed;inset:0;z-index:900;pointer-events:none;touch-action:pan-y;cursor:grab;";
  document.body.appendChild(catcher);

  let R = 0; // orbit radius
  let H = 0; // vertical offset of top/bottom rings
  function measure() {
    const vmin = Math.min(window.innerWidth, window.innerHeight);
    const cardHalf = 100; // ~half a card's width, keep it fully on-screen
    // Radius the ring rotates through; its horizontal reach across a full orbit
    // equals R, so cap R so a card never crosses the viewport edge.
    R = Math.min(Math.max(360, vmin * 0.52), window.innerWidth / 2 - cardHalf);
    // Big vertical offset so the top and bottom rings sit mostly off-screen
    // (cropped) while the middle ring is center stage. A scroll feature to
    // reveal the other two comes later.
    H = window.innerHeight * 0.6;
    window.__carouselRadius = vmin * 0.68; // kept for logo3d-landing.js
  }
  measure();
  window.addEventListener("resize", measure);

  const savedRots = (() => {
    try {
      return JSON.parse(localStorage.getItem("ringRots")) || [];
    } catch (e) {
      return [];
    }
  })();

  const rings = [];
  const yFactors = [-1, 0, 1]; // top, middle (logo level), bottom — symmetric
  // One photo per project across all rings (24 cards). There are enough
  // uploads to give each its own; shuffled so placement is random.
  const allPhotos = [
    "/photos/p1.jpg", "/photos/p2.jpg", "/photos/p3.jpg", "/photos/p4.jpg",
    "/photos/p5.jpg", "/photos/p6.jpg", "/photos/p7.jpg", "/photos/p8.jpg",
    "/photos/p9.jpg", "/photos/p10.jpg", "/photos/p11.jpg", "/photos/p12.jpg",
    "/photos/p13.jpg", "/photos/p14.jpg", "/photos/p15.jpg", "/photos/p16.jpg",
    "/photos/p17.jpg", "/photos/p18.jpg", "/photos/p19.jpg", "/photos/p20.jpg",
    "/photos/p21.jpg", "/photos/p22.jpg", "/photos/p23.jpg",
  ].sort(() => Math.random() - 0.5);
  const idleSpeeds = [0.012, 0.012, 0.012]; // all rings, significantly slower
  let cardCounter = 0;
  for (let r = 0; r < 3; r++) {
    const items = [];
    for (let i = 0; i < RECTS_PER_RING; i++) {
      cardCounter++;
      const img = allPhotos[(cardCounter - 1) % allPhotos.length];
      const el = buildCard("Project " + cardCounter, img);
      stack.appendChild(el);
      items.push({
        el,
        inner: el.firstChild,
        angleOffset: (i / RECTS_PER_RING) * 360,
        reveal: 0,
        depth: 0,
        hover: 0,
        hoverTarget: 0,
        title: "Project " + cardCounter,
      });
    }
    rings.push({
      yFactor: yFactors[r],
      ringScale: r === 1 ? 1 : 0.62, // middle ring (beside the logo) full size; top/bottom shrunk
      phase: r * 15,
      rot: savedRots[r] || 0,
      vel: idleSpeeds[r],
      idle: idleSpeeds[r],
      dragging: false,
      items,
    });
  }

  function buildCard(title, imgSrc) {
    const outer = document.createElement("div");
    outer.style.cssText =
      "position:absolute;left:50%;top:50%;width:clamp(120px,11vw,150px);height:clamp(180px,16.5vw,225px);" +
      "margin-left:clamp(-75px,-5.5vw,-60px);margin-top:clamp(-112.5px,-8.25vw,-90px);" +
      "transform-style:preserve-3d;will-change:transform;opacity:0;pointer-events:none;";
    const face = document.createElement("div");
    face.style.cssText =
      "width:100%;height:100%;overflow:hidden;background:#fff;backface-visibility:visible;" +
      "border:1px solid rgba(15,23,42,0.08);box-shadow:0 12px 30px rgba(15,23,42,0.16);" +
      "display:flex;align-items:center;justify-content:center;will-change:transform,filter;";
    if (imgSrc) {
      // background-size:cover fills the frame and crops surplus white space so
      // the subject (t-shirt, poster, etc.) fills the card.
      face.style.backgroundImage = `url("${imgSrc}")`;
      face.style.backgroundSize = "cover";
      face.style.backgroundPosition = "center";
    } else {
      const ph = document.createElement("div");
      ph.style.cssText =
        "display:flex;flex-direction:column;align-items:center;gap:6px;padding:10px;text-align:center;";
      const mark = document.createElement("div");
      mark.style.cssText =
        "width:26px;height:26px;border-radius:7px;border:2px solid #f472b6;opacity:.6;";
      const label = document.createElement("span");
      label.style.cssText = "font:600 12px/1.2 system-ui,sans-serif;color:#334155;";
      label.textContent = title;
      ph.appendChild(mark);
      ph.appendChild(label);
      face.appendChild(ph);
    }
    outer.appendChild(face);
    return outer;
  }

  // ---------- Per-ring drag with inertia ----------
  let active = null;
  let lastX = 0;
  let downX = 0;
  let downY = 0;
  let moved = false;
  let frozen = false; // true while a card is focused — freezes spin/scroll
  let overlay = null;
  const logoContainer = document.querySelector(".container");

  // Frontmost near-side card whose screen rect contains (x,y).
  function cardAt(x, y) {
    let best = null;
    let bd = 0.12; // ignore the far half of each ring
    rings.forEach((ring) =>
      ring.items.forEach((it) => {
        if (it.depth <= bd || it.reveal < 0.5) return;
        const r = it.inner.getBoundingClientRect();
        if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom && it.depth > bd) {
          bd = it.depth;
          best = it;
        }
      })
    );
    return best;
  }

  function detailHTML(item) {
    return (
      '<button data-close style="position:absolute;top:14px;right:14px;width:34px;height:34px;border:none;border-radius:50%;background:rgba(15,23,42,0.06);color:#334155;font:600 18px/1 system-ui;cursor:pointer;display:flex;align-items:center;justify-content:center;">&times;</button>' +
      '<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;height:100%;padding:32px;text-align:center;box-sizing:border-box;">' +
      '<div style="width:64px;height:64px;border-radius:16px;border:3px solid #f472b6;opacity:.7;"></div>' +
      '<h2 style="margin:0;font:700 clamp(22px,3vw,34px)/1.1 system-ui,sans-serif;color:#0f172a;">' +
      item.title +
      "</h2>" +
      '<p style="margin:0;max-width:38ch;font:400 15px/1.5 system-ui,sans-serif;color:#64748b;">A placeholder for this project. Drop in the case study, imagery and links here.</p>' +
      "</div>"
    );
  }

  function focusCard(item) {
    if (frozen) return;
    frozen = true;
    const r = item.inner.getBoundingClientRect();

    gsap.to([stack, logoContainer], { filter: "blur(8px)", duration: 0.5, ease: "power2.out" });

    const backdrop = document.createElement("div");
    backdrop.style.cssText =
      "position:fixed;inset:0;z-index:1500;background:rgba(15,23,42,0.30);opacity:0;";
    document.body.appendChild(backdrop);
    gsap.to(backdrop, { opacity: 1, duration: 0.45, ease: "power2.out" });

    const clone = document.createElement("div");
    clone.style.cssText =
      "position:fixed;left:" + r.left + "px;top:" + r.top + "px;width:" + r.width +
      "px;height:" + r.height + "px;z-index:2000;border-radius:14px;overflow:hidden;background:#fff;" +
      "box-shadow:0 30px 90px rgba(15,23,42,0.35);will-change:left,top,width,height;";
    clone.innerHTML = detailHTML(item);
    const content = clone.querySelector("div");
    content.style.opacity = "0";
    document.body.appendChild(clone);

    const tw = Math.min(window.innerWidth * 0.44, 560);
    const th = Math.min(tw * 0.72, window.innerHeight * 0.7);
    gsap.to(clone, {
      left: (window.innerWidth - tw) / 2,
      top: (window.innerHeight - th) / 2,
      width: tw,
      height: th,
      borderRadius: 22,
      duration: 0.6,
      ease: "power3.inOut",
    });
    gsap.to(content, { opacity: 1, duration: 0.4, delay: 0.28 });

    overlay = { backdrop, clone, item, rect: r };
    backdrop.addEventListener("click", closeFocus);
    clone.querySelector("[data-close]").addEventListener("click", (e) => {
      e.stopPropagation();
      closeFocus();
    });
  }

  function closeFocus() {
    if (!overlay) return;
    const { backdrop, clone, rect } = overlay;
    overlay = null;
    gsap.to(clone.querySelector("div"), { opacity: 0, duration: 0.2 });
    gsap.to(backdrop, { opacity: 0, duration: 0.5, ease: "power2.in" });
    gsap.to([stack, logoContainer], { filter: "blur(0px)", duration: 0.5, ease: "power2.out" });
    gsap.to(clone, {
      left: rect.left,
      top: rect.top,
      width: rect.width,
      height: rect.height,
      borderRadius: 14,
      duration: 0.55,
      ease: "power3.inOut",
      onComplete() {
        clone.remove();
        backdrop.remove();
        frozen = false;
      },
    });
  }

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeFocus();
  });

  function pickRing(clientY) {
    // Rings move with scroll, so pick the one whose CURRENT on-screen band is
    // nearest the pointer rather than a fixed Y range.
    const rel = clientY - window.innerHeight / 2;
    let best = rings[0];
    let bestD = Infinity;
    rings.forEach((r) => {
      const d = Math.abs(rel - (r.currentY || 0));
      if (d < bestD) {
        bestD = d;
        best = r;
      }
    });
    return best;
  }
  catcher.addEventListener("pointerdown", (e) => {
    if (frozen) return;
    downX = e.clientX;
    downY = e.clientY;
    moved = false;
    active = pickRing(e.clientY);
    active.dragging = true;
    active.vel = 0;
    lastX = e.clientX;
    catcher.setPointerCapture?.(e.pointerId);
    catcher.style.cursor = "grabbing";
  });
  window.addEventListener("pointermove", (e) => {
    // Hover hit-test (geometric — cards have pointer-events:none, but their
    // real screen rects are still measurable). Near-side, frontmost card wins.
    if (revealed && !frozen && !active) {
      const it = cardAt(e.clientX, e.clientY);
      rings.forEach((r) => r.items.forEach((c) => (c.hoverTarget = 0)));
      if (it) it.hoverTarget = 1;
      catcher.style.cursor = it ? "pointer" : "grab";
    }
    if (!active) return;
    if (Math.abs(e.clientX - downX) > 5 || Math.abs(e.clientY - downY) > 5) moved = true;
    const dx = e.clientX - lastX;
    lastX = e.clientX;
    const d = dx * SENS;
    active.rot += d;
    active.vel = d;
  });
  function endDrag(e) {
    const wasActive = active;
    if (active) {
      active.dragging = false;
      active = null;
      catcher.style.cursor = "grab";
    }
    // A tap (no meaningful drag) on a near card focuses it.
    if (wasActive && !moved && !frozen && e) {
      const it = cardAt(e.clientX, e.clientY);
      if (it) focusCard(it);
    }
  }
  window.addEventListener("pointerup", endDrag);
  window.addEventListener("pointercancel", endDrag);

  // ---------- Endless scroll ----------
  // Wheel scroll drives a virtual position. Vertically the three rings wrap
  // through a 3*H period so scrolling in either direction is endless — a ring
  // leaving the top re-enters from the bottom (off-screen, so seamless) while
  // the logo stays put. The scroll also nudges every ring's rotation a little
  // so the projects spin slightly in response. GSAP eases the raw wheel input
  // into a smooth, inertial value.
  const scrollProxy = { val: 0 };
  let scrollTarget = 0;
  const SCROLL_SPIN = 0.03; // deg of ring rotation per px scrolled
  window.addEventListener(
    "wheel",
    (e) => {
      if (!revealed || frozen) return;
      e.preventDefault(); // stop the page from scroll-bouncing (which made the logo jump)
      scrollTarget += e.deltaY * 0.4; // dampen wheel input so top speed is gentler
    },
    { passive: false }
  );

  setInterval(() => {
    try {
      localStorage.setItem("ringRots", JSON.stringify(rings.map((r) => r.rot)));
    } catch (e) {}
  }, 3000);

  let revealed = false;
  const view = { zoom: 1 }; // ring/logo scale — animated up on reveal for a zoom-in
  window.__revealSquares = function () {
    if (revealed) return;
    revealed = true;
    catcher.style.pointerEvents = "auto";
    // Drop the "Click the logo" hint once the rings are revealed.
    const hint = document.querySelector("h4");
    if (hint) gsap.to(hint, { autoAlpha: 0, duration: 0.4 });
    // Zoom in: enlarge the logo and push the ring radius out so the cards read
    // bigger and only ~3 sit fully on screen at once (the rest rotate off).
    gsap.to(view, { zoom: 1.35, duration: 1.2, ease: "power3.inOut" });
    const logo = document.querySelector(".carousel");
    if (logo) gsap.to(logo, { scale: 1.05, duration: 1.2, ease: "power3.inOut" });
    rings.forEach((ring, r) => {
      ring.items.forEach((item, i) => {
        gsap.to(item, { reveal: 1, duration: 0.6, delay: r * 0.05 + i * 0.02, ease: "power2.out" });
      });
    });
  };

  const DEG = Math.PI / 180;
  function frame() {
    requestAnimationFrame(frame);
    if (frozen) return; // focused: keep the last transforms so the card can fly back into place
    // Continuously ease the scroll value toward its target — smooth and
    // jump-free no matter how the wheel events arrive.
    scrollProxy.val += (scrollTarget - scrollProxy.val) * 0.04;
    const scroll = scrollProxy.val;
    const period = 3 * H;
    const scrollSpin = scroll * SCROLL_SPIN;
    rings.forEach((ring) => {
      if (!ring.dragging) ring.vel += (ring.idle - ring.vel) * 0.03;
      ring.rot += ring.vel;
      const base = ring.yFactor * H;
      // Wrap into [-1.5H, 1.5H) so rings recycle endlessly off-screen.
      const yPx =
        ((((base - scroll + 1.5 * H) % period) + period) % period) - 1.5 * H;
      ring.currentY = yPx;
      ring.items.forEach((item) => {
        const angle = ring.rot + ring.phase + item.angleOffset + scrollSpin;
        const depth = Math.cos(angle * DEG);
        item.depth = depth;
        item.hover += (item.hoverTarget - item.hover) * 0.18;
        const Rz = R * view.zoom;
        // Per-ring tilt so each ring reads as a real 3D disc: a ring above the
        // eye is tilted to reveal its UNDERSIDE, one below reveals its TOP.
        // Driven by the ring's live screen Y so the perspective shifts as you
        // scroll it past center.
        const ringTilt = TILT + (-yPx / H) * 22;
        item.el.style.transform = `rotateX(${ringTilt}deg) translateY(${yPx}px) rotateY(${angle}deg) translateZ(${Rz}px)`;
        // Depth-based layering in the ROOT stacking context. The logo layer is
        // z-index 200. A card on the FRONT half of its rotation (depth >= 0,
        // including the side-crossings where it grazes the logo) gets a +10
        // bias so it decisively beats the logo; the BACK half gets -10 so it
        // slips behind. Without the bias, side-crossing cards sit at depth ~ 0,
        // tie the logo at 200, and the whole ring reads as "behind."
        const frontBias = depth >= 0 ? 10 : -10;
        item.el.style.zIndex = String(
          200 + frontBias + Math.round(depth * 90) + Math.round(item.hover * 60)
        );
        // Seamless recycle: fade a ring out as it approaches the wrap edge and
        // in as it re-enters, so fast scrolls never show a card popping in.
        const edge = Math.max(0, (Math.abs(yPx) - H) / (0.5 * H));
        const edgeFade = Math.max(0, 1 - edge);
        item.el.style.opacity = String(item.reveal * edgeFade);
        // Billboard: keep each card facing the camera, plus a hover lift/scale.
        // Front-of-ring emphasis: the ~3 cards facing the logo (depth near 1)
        // stay large; as a card rotates toward the back (depth→-1) it shrinks
        // hard, so out-of-frame projects read small. A sharpening curve keeps
        // only the front arc big.
        const d01 = Math.pow((depth + 1) / 2, 1.7);
        const depthScale = 0.32 + 0.68 * d01;
        const centerT = Math.max(0, 1 - Math.abs(yPx) / (H * 1.1));
        const posScale = 0.85 + 0.15 * centerT;
        const scale = (1 + 0.09 * item.hover) * view.zoom * depthScale * posScale;
        // Cards stay TANGENT to the ring (no billboard counter-rotation), so
        // they face outward and the ring reads as a real circle: side cards
        // (angle ±90°) turn edge-on into slits, and from above/below you see a
        // true circle. Only scale is applied here.
        item.inner.style.transform = `scale(${scale})`;
        const bright = (0.72 + 0.28 * (depth + 1) / 2 + 0.14 * item.hover).toFixed(3);
        item.inner.style.filter = `brightness(${bright})`;
        item.inner.style.boxShadow = item.hover > 0.05
          ? `0 ${(14 + 16 * item.hover).toFixed(0)}px ${(30 + 24 * item.hover).toFixed(0)}px rgba(15,23,42,${(0.16 + 0.12 * item.hover).toFixed(3)})`
          : "0 12px 30px rgba(15,23,42,0.16)";
      });
    });
  }
  requestAnimationFrame(frame);
})();
