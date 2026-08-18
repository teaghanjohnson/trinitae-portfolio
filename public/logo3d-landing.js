// Landing-page version of the 3D Trinitae Designs logo.
// Sequence: stars orbit flat around the (empty) center and are drag/inertia
// spinnable from the start -> the script text pops in at center (static) ->
// clicking the logo flies in the flair squares (app-landing.js) and switches
// the WHOLE assembly (text+stars) into the original 3D drag-to-spin behavior.

(function () {
  const container = document.getElementById("logo3d");
  if (!container) return;

  // gsap/three/opentype load from external CDNs (see layout.js) with no
  // retry — an occasional network blip leaves one of them undefined. Bail
  // out cleanly instead of throwing into a permanently blank canvas, and
  // (critically) don't mark the intro as "played" below, so the next reload
  // gets a real second attempt instead of skipping straight to a ring view
  // that was never actually built.
  // Libraries (three.js / gsap / opentype.js) come from external CDNs. Every
  // Home-link navigation is a full reload that re-runs this script, and a slow
  // or dropped CDN response can leave one of these globals still undefined at
  // the moment this runs. Bailing on the first miss (the old behaviour) killed
  // the whole logo silently — leaving only the "Click the logo" hint on screen
  // with no 3D logo and nothing clickable. Instead, poll briefly for the core
  // libs and only build once they're actually present; if they truly never
  // arrive, turn the hint into a tap-to-retry rather than a dead end.
  const hintEl = document.querySelector(".container h4");
  let booted = false;
  function libsReady() {
    return typeof THREE !== "undefined" && typeof gsap !== "undefined";
  }
  function showRetry() {
    if (!hintEl) return;
    hintEl.textContent = "Couldn't load the logo — tap to retry";
    hintEl.style.display = "";
    hintEl.style.cursor = "pointer";
    hintEl.onclick = () => location.reload();
  }
  function whenReady() {
    const start = Date.now();
    (function poll() {
      if (booted) return;
      if (libsReady()) {
        booted = true;
        try {
          boot();
        } catch (err) {
          console.error("[logo3d-landing] boot failed", err);
          showRetry();
        }
        return;
      }
      if (Date.now() - start > 8000) {
        console.error(
          "[logo3d-landing] THREE/gsap never loaded after 8s — offering retry",
        );
        showRetry();
        return;
      }
      setTimeout(poll, 100);
    })();
  }

  function boot() {
    // The star-streak/text-reveal intro is a first-impression moment, not
    // something a returning visitor should re-sit-through on every reload or
    // Home click. Play it once per tab session; every load after that lands
    // straight on the assembled, already-"clicked" ring view. The "played" flag
    // is only WRITTEN once the renderer below actually comes up — read here,
    // written later — so a failed attempt doesn't burn the one shot.
    let skipIntro = false;
    let sessionStorageOK = true;
    try {
      skipIntro = sessionStorage.getItem("introPlayed") === "1";
    } catch (e) {
      sessionStorageOK = false; // private mode, etc. — just play the intro every time
    }
    if (skipIntro) {
      const hint = document.querySelector(".container h4");
      if (hint) hint.style.display = "none";
    }

    const carousel = document.querySelector(".center-carousel");
    const perspective =
      parseFloat(getComputedStyle(carousel).perspective) || 800;

    function positionLogo() {
      const radius =
        window.__carouselRadius ||
        Math.min(window.innerWidth, window.innerHeight) * 0.68;
      const compensate = (perspective + radius) / perspective;
      container.style.transform = `translate(-50%, -50%) translateY(0%) translateZ(${-radius}px) scale(${compensate})`;
    }
    positionLogo();
    window.addEventListener("resize", () =>
      requestAnimationFrame(positionLogo),
    );

    // ---------- Renderer / scene / camera ----------
    // WebGL context creation can throw on its own (GPU/driver issues, or too
    // many live contexts from rapid reloads) even when THREE itself loaded
    // fine, so this gets its own guard rather than relying on the checks above.
    let scene, camera, renderer;
    try {
      scene = new THREE.Scene();
      scene.background = null;

      camera = new THREE.PerspectiveCamera(
        45,
        container.clientWidth / container.clientHeight,
        0.1,
        5000,
      );
      camera.position.set(0, 20, 480);
      camera.lookAt(0, 0, 0);

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setSize(container.clientWidth, container.clientHeight);
      renderer.setPixelRatio(window.devicePixelRatio);
      renderer.outputEncoding = THREE.sRGBEncoding;
      container.appendChild(renderer.domElement);
    } catch (err) {
      console.error(
        "[logo3d-landing] renderer setup failed — skipping logo render for this page load",
        err,
      );
      return;
    }

    // Renderer is up — this load is committed to actually showing something,
    // so it's now safe to mark the intro as played.
    if (sessionStorageOK && !skipIntro) {
      try {
        sessionStorage.setItem("introPlayed", "1");
      } catch (e) {
        /* ignore */
      }
    }

    scene.add(new THREE.AmbientLight(0xffffff, 0.55));
    const key = new THREE.DirectionalLight(0xffffff, 1.15);
    key.position.set(150, 220, 300);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xffd6ec, 0.55);
    fill.position.set(-200, 50, -150);
    scene.add(fill);
    const rim = new THREE.DirectionalLight(0xffffff, 0.6);
    rim.position.set(0, -100, -300);
    scene.add(rim);

    const PINK = 0xf472b6;
    const TEXT_DEPTH = 20;
    const TARGET_HEIGHT = 360;

    function pointInShape(point, polygon) {
      let inside = false;
      for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
        const xi = polygon[i].x,
          yi = polygon[i].y;
        const xj = polygon[j].x,
          yj = polygon[j].y;
        const intersect =
          yi > point.y !== yj > point.y &&
          point.x < ((xj - xi) * (point.y - yi)) / (yj - yi) + xi;
        if (intersect) inside = !inside;
      }
      return inside;
    }

    function resolveShapesFromSubpaths(shapePath) {
      const subs = shapePath.subPaths
        .map((sp) => sp.getPoints())
        .filter((pts) => pts.length >= 3);
      const areas = subs.map((pts) => Math.abs(THREE.ShapeUtils.area(pts)));
      const order = subs.map((_, i) => i).sort((a, b) => areas[b] - areas[a]);
      const isHole = new Array(subs.length).fill(false);
      const accepted = [];
      order.forEach((idx) => {
        const pt = subs[idx][0];
        let containCount = 0;
        accepted.forEach((prev) => {
          if (pointInShape(pt, subs[prev])) containCount++;
        });
        isHole[idx] = containCount % 2 === 1;
        accepted.push(idx);
      });
      const solids = [];
      subs.forEach((pts, idx) => {
        if (!isHole[idx])
          solids.push({ idx, shape: new THREE.Shape(pts), pts });
      });
      subs.forEach((pts, idx) => {
        if (!isHole[idx]) return;
        let best = null;
        let bestArea = Infinity;
        solids.forEach((s) => {
          if (pointInShape(pts[0], s.pts) && areas[s.idx] < bestArea) {
            bestArea = areas[s.idx];
            best = s;
          }
        });
        if (best) {
          let holePts = pts;
          const solidCW = THREE.ShapeUtils.isClockWise(best.pts);
          const holeCW = THREE.ShapeUtils.isClockWise(holePts);
          if (holeCW === solidCW) holePts = holePts.slice().reverse();
          best.shape.holes.push(new THREE.Path(holePts));
        }
      });
      return solids.map((s) => s.shape);
    }

    function buildWordMesh(font, text, fontSize, material) {
      const glyphs = font.stringToGlyphs(text);
      const fontScale = (1 / font.unitsPerEm) * fontSize;
      const group = new THREE.Group();
      let x = 0;
      glyphs.forEach((glyph, i) => {
        const glyphPath = glyph.getPath(x, 0, fontSize);
        if (glyphPath.commands.length) {
          const shapePath = new THREE.ShapePath();
          glyphPath.commands.forEach((cmd) => {
            switch (cmd.type) {
              case "M":
                shapePath.moveTo(cmd.x, -cmd.y);
                break;
              case "L":
                shapePath.lineTo(cmd.x, -cmd.y);
                break;
              case "C":
                shapePath.bezierCurveTo(
                  cmd.x1,
                  -cmd.y1,
                  cmd.x2,
                  -cmd.y2,
                  cmd.x,
                  -cmd.y,
                );
                break;
              case "Q":
                shapePath.quadraticCurveTo(cmd.x1, -cmd.y1, cmd.x, -cmd.y);
                break;
              case "Z":
                shapePath.currentPath.closePath();
                break;
            }
          });
          const shapes = resolveShapesFromSubpaths(shapePath);
          if (shapes.length) {
            const geometry = new THREE.ExtrudeGeometry(shapes, {
              depth: TEXT_DEPTH,
              bevelEnabled: true,
              bevelThickness: 1,
              bevelSize: 0.7,
              bevelSegments: 2,
              curveSegments: 10,
            });
            geometry.translate(0, 0, -TEXT_DEPTH / 2);
            group.add(new THREE.Mesh(geometry, material));
          }
        }
        x += glyph.advanceWidth * fontScale;
        const nextGlyph = glyphs[i + 1];
        if (nextGlyph) x += font.getKerningValue(glyph, nextGlyph) * fontScale;
      });

      group.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(group);
      const width = box.max.x - box.min.x;
      const height = box.max.y - box.min.y;
      group.children.forEach((mesh) => {
        mesh.geometry.translate(
          -(box.min.x + width / 2),
          -(box.min.y + height / 2),
          0,
        );
      });
      group.userData.width = width;
      group.userData.height = height;
      return group;
    }

    function buildStarGeometry(outerR, innerR, depth) {
      const shape = new THREE.Shape();
      const points = 5;
      for (let i = 0; i < points * 2; i++) {
        const r = i % 2 === 0 ? outerR : innerR;
        const angle = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
        const x = Math.cos(angle) * r;
        const y = Math.sin(angle) * r;
        if (i === 0) shape.moveTo(x, y);
        else shape.lineTo(x, y);
      }
      shape.closePath();
      return new THREE.ExtrudeGeometry(shape, {
        depth,
        bevelEnabled: true,
        bevelThickness: 1,
        bevelSize: 0.8,
        bevelSegments: 2,
        curveSegments: 4,
      });
    }

    // ---------- Manual drag-to-spin, retargeted between phases ----------
    // Phase A: spins starRing.rotation.z (flat spin around the still-empty
    // center). Phase C (after the logo is clicked): spins logo.rotation.y (the
    // whole text+stars assembly), matching the original carousel page.
    // Implemented with plain pointer events (not GSAP Draggable's proxy/x
    // tracking) so the math is fully explicit and doesn't depend on a second
    // element's transform state.
    const ROTATION_PER_PX = (Math.PI * 2) / 600;
    let autoTween = null;
    let spinTarget = null; // { obj, prop }
    let dragging = false;
    let startClientX = 0;
    let startValue = 0;
    let lastClientX = 0;
    let lastTime = 0;
    let velocity = 0; // px per ms
    let onLogoTap = null;
    let tapMoved = false;

    function startAutoSpin(obj, prop, duration, draggable) {
      if (autoTween) autoTween.kill();
      autoTween = gsap.to(obj, {
        [prop]: "+=" + Math.PI * 2,
        duration,
        ease: "none",
        repeat: -1,
      });
      spinTarget = draggable === false ? null : { obj, prop };
      return autoTween;
    }

    // Real hit-testing on a 3D-transformed (rotateX'd, perspective) element
    // resolves to a much SMALLER on-screen quad than its CSS bounding box, so
    // listening on #logo3d/its canvas directly misses most real clicks over
    // the star ring. .center-carousel (the untilted-at-that-depth ancestor
    // that actually receives those hits) is what we listen on instead.
    carousel.addEventListener("pointerdown", (e) => {
      if (!spinTarget) return;
      dragging = true;
      tapMoved = false;
      if (autoTween) autoTween.pause();
      startClientX = e.clientX;
      startValue = spinTarget.obj[spinTarget.prop];
      lastClientX = e.clientX;
      lastTime = performance.now();
      velocity = 0;
      if (carousel.setPointerCapture) {
        try {
          carousel.setPointerCapture(e.pointerId);
        } catch (err) {
          /* ignore */
        }
      }
      container.style.cursor = "grabbing";
    });

    window.addEventListener("pointermove", (e) => {
      if (!dragging || !spinTarget) return;
      const now = performance.now();
      const dt = Math.max(now - lastTime, 1);
      velocity = (e.clientX - lastClientX) / dt;
      lastClientX = e.clientX;
      lastTime = now;
      const totalDx = startClientX - e.clientX;
      if (Math.abs(totalDx) > 3) tapMoved = true;
      spinTarget.obj[spinTarget.prop] = startValue + totalDx * ROTATION_PER_PX;
    });

    function endDrag() {
      if (!dragging) return;
      dragging = false;
      container.style.cursor = textVisible ? "pointer" : "grab";
      if (!tapMoved) {
        if (onLogoTap) onLogoTap();
        if (autoTween) autoTween.play();
        return;
      }
      if (!spinTarget || !autoTween) return;
      const exitVelocity = -velocity * 1000 * ROTATION_PER_PX; // rad/sec
      if (Math.abs(exitVelocity) < 0.05) {
        autoTween.play();
        return;
      }
      const coastDuration = 1.2;
      const coastDistance = exitVelocity * coastDuration * 0.5;
      gsap.to(spinTarget.obj, {
        [spinTarget.prop]: "+=" + coastDistance,
        duration: coastDuration,
        ease: "power2.out",
        onComplete() {
          autoTween.play();
        },
      });
    }
    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);

    // Fallback: the logo lives on a 3D-tilted, perspective-transformed layer,
    // so a real click's on-screen hit quad can miss the .center-carousel
    // listener above. Before the transition, treat a genuine (non-dragged) click
    // ANYWHERE as the logo tap. onLogoClick guards on transitioned/textVisible,
    // so this is a no-op once the rings are revealed.
    window.addEventListener("click", () => {
      if (!transitioned && !tapMoved && onLogoTap) onLogoTap();
    });

    let logo, starRing, textGroup;
    let textVisible = false;
    let transitioned = false;

    // Try several font sources — the script text needs a real TTF/OTF, and any
    // single CDN path (especially the raw google/fonts@main mirror) is flaky. If
    // every source fails we STILL build the interactive star ring, just without
    // the script text, so the page is never dead.
    const FONT_URLS = [
      "https://cdn.jsdelivr.net/gh/google/fonts@main/ofl/greatvibes/GreatVibes-Regular.ttf",
      "https://raw.githubusercontent.com/google/fonts/main/ofl/greatvibes/GreatVibes-Regular.ttf",
      "https://cdn.statically.io/gh/google/fonts/main/ofl/greatvibes/GreatVibes-Regular.ttf",
    ];

    function loadFontWithFallback(urls, cb) {
      // opentype is optional — if its CDN didn't load, build the ring without the
      // script text instead of throwing a ReferenceError that kills everything.
      if (typeof opentype === "undefined") {
        console.warn(
          "[logo3d-landing] opentype.js not available — building the star ring without script text",
        );
        cb(null);
        return;
      }
      let i = 0;
      let done = false;
      const finish = (f) => {
        if (done) return;
        done = true;
        cb(f);
      };
      (function tryNext() {
        if (i >= urls.length) return finish(null);
        const url = urls[i++];
        let settled = false;
        // Bound each attempt: a hung fetch would otherwise never call back and
        // the logo would never build.
        const to = setTimeout(() => {
          if (settled) return;
          settled = true;
          console.warn("[logo3d-landing] font source timed out:", url);
          tryNext();
        }, 2500);
        opentype.load(url, (err, font) => {
          if (settled) return;
          settled = true;
          clearTimeout(to);
          if (err || !font) {
            console.warn(
              "[logo3d-landing] font source failed:",
              url,
              err && err.message,
            );
            tryNext();
          } else {
            finish(font);
          }
        });
      })();
    }

    function build(font) {
      try {
        const textMaterial = new THREE.MeshStandardMaterial({
          color: PINK,
          metalness: 0.25,
          roughness: 0.32,
          side: THREE.DoubleSide,
        });
        const starMaterial = new THREE.MeshStandardMaterial({
          color: PINK,
          metalness: 0.15,
          roughness: 0.4,
        });

        textGroup = new THREE.Group();
        let ringRadius = 260;
        if (font) {
          const line1 = buildWordMesh(font, "Trinitae", 130, textMaterial);
          const line2 = buildWordMesh(font, "Designs", 150, textMaterial);
          const gap = 8;
          const combinedHeight =
            line1.userData.height + line2.userData.height + gap;
          line1.position.y = combinedHeight / 2 - line1.userData.height / 2;
          line2.position.y = -combinedHeight / 2 + line2.userData.height / 2;
          textGroup.add(line1, line2);
          const textWidth = Math.max(
            line1.userData.width,
            line2.userData.width,
          );
          ringRadius = Math.max(combinedHeight, textWidth) / 2 + 60;
        }
        starRing = new THREE.Group();
        const starCount = 18;
        const gap = (Math.PI * 2) / starCount;
        const a0 = Math.PI / 4; // enter the ring at its TOP-RIGHT (45°)
        const P0 = {
          x: Math.cos(a0) * ringRadius,
          y: Math.sin(a0) * ringRadius,
        };
        // Clockwise tangent at the entry point. Coming in ALONG this line means
        // the straight streak is collinear with the ring sweep — no kink. Backing
        // up along it lands the start well off-screen toward the TOP-LEFT, so the
        // stars appear to fly in from the corner of the screen.
        const T = { x: Math.sin(a0), y: -Math.cos(a0) };
        const entry = {
          x: P0.x - T.x * ringRadius * 8,
          y: P0.y - T.y * ringRadius * 8,
          z: 300,
        };
        const starData = [];
        for (let i = 0; i < starCount; i++) {
          const sizeJitter = 0.75 + ((i * 37) % 50) / 100;
          const outerR = 20 * sizeJitter;
          const innerR = outerR * 0.42;
          const starGeo = buildStarGeometry(outerR, innerR, TEXT_DEPTH * 0.6);
          const star = new THREE.Mesh(starGeo, starMaterial);
          // Single-file train: the lead star (i=0) sweeps almost a full lap and
          // lays the circle; each later star sweeps a little less and starts a
          // little later, so they trail behind and peel off into their own slot.
          const sweep = Math.PI * 2 - gap * (i + 1);
          const finalAngle = a0 - sweep;
          const finalRotZ = finalAngle + ((i * 53) % 30) * (Math.PI / 180);
          // Placed at the FINAL slot for now so the fit-scale below measures the
          // real logo size; moved to the entry point once scaling is done.
          star.position.set(
            Math.cos(finalAngle) * ringRadius,
            Math.sin(finalAngle) * ringRadius,
            0,
          );
          star.rotation.z = finalRotZ;
          starRing.add(star);
          starData.push({ star, sweep, finalAngle, finalRotZ });
        }

        // Position a star along its intro path for progress p in [0,1]:
        //   p<straight : streak in from the top-left to the ring entry point
        //   p>=straight: ride clockwise around the ring to its final slot
        const STRAIGHT = 0.24;
        function placeStar(d, p) {
          let x, y, z;
          if (p < STRAIGHT) {
            const t = p / STRAIGHT;
            const e = 1 - Math.pow(1 - t, 3);
            x = entry.x + (P0.x - entry.x) * e;
            y = entry.y + (P0.y - entry.y) * e;
            z = entry.z * (1 - e);
          } else {
            const t = (p - STRAIGHT) / (1 - STRAIGHT);
            const ang = a0 - d.sweep * t;
            x = Math.cos(ang) * ringRadius;
            y = Math.sin(ang) * ringRadius;
            z = 0;
          }
          d.star.position.set(x, y, z);
        }

        logo = new THREE.Group();
        logo.add(starRing, textGroup);

        // Fit-scale the whole assembly (measured at full size) before hiding
        // the text for the intro.
        logo.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(logo);
        const size = new THREE.Vector3();
        box.getSize(size);
        logo.scale.setScalar(TARGET_HEIGHT / (size.y || TARGET_HEIGHT));
        scene.add(logo);

        if (skipIntro) {
          // Already sat through the intro this session: land directly on the
          // fully assembled, already-"clicked" ring view — no star streak, no
          // text pop-in.
          starData.forEach((d) => {
            placeStar(d, 1);
            d.star.scale.setScalar(1);
            d.star.rotation.z = d.finalRotZ;
          });
          if (font) textGroup.scale.setScalar(1);
          textVisible = true;
          container.style.cursor = "pointer";
        } else {
          // Now that the fit-scale is measured, park every star at the off-screen
          // entry point ready for the intro streak.
          starData.forEach((d) => {
            placeStar(d, 0);
            d.star.scale.setScalar(0.35);
            d.star.rotation.z = d.finalRotZ - Math.PI * 3;
          });

          // ---------- Phase 0: Paramount-style intro ----------
          // Stars stream in from the top-left and converge into their circle, then
          // the flat idle spin begins, then the script text rises in the middle.
          spinTarget = null; // not draggable until the intro settles
          const introTl = gsap.timeline({
            onComplete() {
              startAutoSpin(starRing.rotation, "z", 26);
              if (font) {
                gsap.to(textGroup.scale, {
                  x: 1,
                  y: 1,
                  z: 1,
                  duration: 1,
                  ease: "back.out(1.6)",
                  onStart() {
                    textVisible = true;
                    container.style.cursor = "pointer";
                  },
                });
              } else {
                textVisible = true;
                container.style.cursor = "pointer";
              }
            },
          });
          if (font) textGroup.scale.setScalar(0.0001);
          starData.forEach((d, i) => {
            const prog = { p: 0 };
            introTl.to(
              prog,
              {
                p: 1,
                duration: 2.4,
                ease: "power2.inOut",
                onUpdate() {
                  placeStar(d, prog.p);
                },
              },
              i * 0.13, // each star launches a beat after the one ahead — they trail
            );
            introTl.to(
              d.star.rotation,
              { z: d.finalRotZ, duration: 2.4, ease: "power2.out" },
              i * 0.13,
            );
            introTl.to(
              d.star.scale,
              { x: 1, y: 1, z: 1, duration: 0.6, ease: "back.out(1.7)" },
              i * 0.13 + 0.1,
            );
          });
        }

        onLogoTap = onLogoClick;
        if (skipIntro) onLogoClick();

        function onLogoClick() {
          if (!textVisible || transitioned) return;
          transitioned = true;
          container.style.cursor = "grab";

          if (window.__revealSquares) window.__revealSquares();

          // ---------- Phase C: squares fly in and spin; the logo itself keeps
          // spinning but is no longer draggable ----------
          startAutoSpin(logo.rotation, "y", 20, false);
        }
      } catch (buildErr) {
        console.error(
          "[logo3d-landing] failed to build logo geometry —",
          buildErr,
        );
        container.style.outline = "2px dashed red";
        container.title = "Logo geometry build failed - see console";
      }
    }

    loadFontWithFallback(FONT_URLS, (font) => {
      if (!font) {
        console.warn(
          "[logo3d-landing] all font sources failed — showing the star ring without script text",
        );
      }
      build(font);
    });

    function animate() {
      requestAnimationFrame(animate);
      renderer.render(scene, camera);
    }
    animate();

    window.addEventListener("resize", () => {
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    });
  } // end boot()

  whenReady();
})();
