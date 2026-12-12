/**
 * React Bits — Native Vanilla JS/Canvas Ports
 * ------------------------------------------------------------
 * Inspired by https://reactbits.dev/
 * Components implemented:
 *   1. DotGrid         (Interactive pointer-reactive canvas background)
 *   2. BlurText        (Staggered word blur-to-sharp entrance)
 *   3. TiltedCard      (3D spring-smoothed perspective card with glare)
 *   4. SpotlightCard   (Cursor-following radial spotlight highlight)
 *   5. Magnet          (Subtle magnetic cursor pull on primary CTAs)
 *   6. ClickSpark      (Canvas 2D radial spark burst on clicks)
 *   7. AnimatedContent (Scroll-triggered GPU reveal with stagger)
 *   8. CountUp         (Ease-out numeric counter on enter-view)
 *
 * All pointer and kinetic effects honor prefers-reduced-motion
 * and fine-pointer capability gating.
 */

(function () {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* --------------------------------------------------------------------------
     1. DotGrid (Hero interactive background)
     -------------------------------------------------------------------------- */
  function initDotGrid(canvas) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const host = canvas.parentElement;
    const spacing = 28;
    const baseRadius = 1.25;
    const maxRadius = 2.9;
    const proximity = 125;

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let dots = [];
    let pointer = { x: -9999, y: -9999, active: false };
    let rafId = null;
    let isVisible = true;

    function rebuildGrid() {
      const rect = host.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      dots = [];
      const offsetX = (width % spacing) / 2;
      const offsetY = (height % spacing) / 2;
      for (let y = offsetY; y <= height; y += spacing) {
        for (let x = offsetX; x <= width; x += spacing) {
          dots.push({ x, y, ox: 0, oy: 0, energy: 0 });
        }
      }
      drawFrame();
    }

    function drawFrame() {
      ctx.clearRect(0, 0, width, height);
      let stillMoving = false;

      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        let targetEnergy = 0;
        let targetOx = 0;
        let targetOy = 0;

        if (pointer.active && hasFinePointer && !prefersReducedMotion) {
          const dx = d.x - pointer.x;
          const dy = d.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < proximity && dist > 0.001) {
            const t = 1 - dist / proximity;
            const eased = t * t;
            targetEnergy = eased;
            const push = eased * 5.5;
            targetOx = (dx / dist) * push;
            targetOy = (dy / dist) * push;
          }
        }

        d.energy += (targetEnergy - d.energy) * 0.16;
        d.ox += (targetOx - d.ox) * 0.16;
        d.oy += (targetOy - d.oy) * 0.16;

        if (Math.abs(targetEnergy - d.energy) > 0.003 || Math.abs(d.ox) > 0.05) {
          stillMoving = true;
        }

        const r = baseRadius + (maxRadius - baseRadius) * d.energy;
        // Blend warm cream (#F2EBDF) -> Coral Accent (#FF5A4E) on #1F6F78 main
        const red = Math.round(242 + (255 - 242) * d.energy);
        const green = Math.round(235 + (90 - 235) * d.energy);
        const blue = Math.round(223 + (78 - 223) * d.energy);
        const alpha = 0.24 + d.energy * 0.68;

        ctx.fillStyle = `rgba(${red}, ${green}, ${blue}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(d.x + d.ox, d.y + d.oy, r, 0, Math.PI * 2);
        ctx.fill();
      }

      if ((pointer.active || stillMoving) && isVisible && !prefersReducedMotion) {
        rafId = requestAnimationFrame(drawFrame);
      } else {
        rafId = null;
      }
    }

    function ensureLoop() {
      if (!rafId && isVisible && !prefersReducedMotion) {
        rafId = requestAnimationFrame(drawFrame);
      }
    }

    if (hasFinePointer && !prefersReducedMotion) {
      host.addEventListener("pointermove", (e) => {
        const rect = host.getBoundingClientRect();
        pointer.x = e.clientX - rect.left;
        pointer.y = e.clientY - rect.top;
        pointer.active = true;
        ensureLoop();
      });

      host.addEventListener("pointerleave", () => {
        pointer.active = false;
        ensureLoop();
      });
    }

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          isVisible = entries[0]?.isIntersecting ?? true;
          if (isVisible) drawFrame();
        },
        { threshold: 0.01 }
      );
      io.observe(host);
    }

    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(rebuildGrid, 120);
    });

    rebuildGrid();
  }

  /* --------------------------------------------------------------------------
     2. BlurText (Word-by-word blur-to-sharp entrance)
     -------------------------------------------------------------------------- */
  function initBlurText() {
    const targets = document.querySelectorAll("[data-rb-blur-text]");
    if (!targets.length) return;

    targets.forEach((el) => {
      if (prefersReducedMotion) {
        el.classList.add("rb-blur-ready");
        return;
      }

      const nodes = Array.from(el.childNodes);
      const frag = document.createDocumentFragment();
      let wordIndex = 0;

      nodes.forEach((node) => {
        if (node.nodeType === Node.TEXT_NODE) {
          const parts = node.textContent.split(/(\s+)/);
          parts.forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              frag.appendChild(document.createTextNode(part));
            } else {
              const span = document.createElement("span");
              span.className = "rb-blur-word";
              span.style.setProperty("--rb-delay", `${wordIndex * 52}ms`);
              span.textContent = part;
              frag.appendChild(span);
              wordIndex++;
            }
          });
        } else if (node.nodeType === Node.ELEMENT_NODE) {
          const clone = node.cloneNode(true);
          clone.classList.add("rb-blur-word");
          clone.style.setProperty("--rb-delay", `${wordIndex * 52}ms`);
          frag.appendChild(clone);
          wordIndex++;
        }
      });

      el.textContent = "";
      el.appendChild(frag);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          el.classList.add("rb-blur-ready");
        });
      });
    });
  }

  /* --------------------------------------------------------------------------
     3. TiltedCard (3D spring-smoothed perspective + subtle glare)
     -------------------------------------------------------------------------- */
  function initTiltedCards() {
    if (prefersReducedMotion || !hasFinePointer) return;
    const cards = document.querySelectorAll("[data-rb-tilt]");
    cards.forEach((card) => {
      const maxTilt = parseFloat(card.dataset.rbTilt) || 6;
      const glare = card.querySelector(".rb-tilt-glare");
      let rx = 0;
      let ry = 0;
      let trx = 0;
      let tryVal = 0;
      let gx = 50;
      let gy = 50;
      let hovering = false;
      let rafId = null;

      function tick() {
        rx += (trx - rx) * 0.14;
        ry += (tryVal - ry) * 0.14;
        const scale = hovering ? 1.015 : 1;
        card.style.transform = `perspective(950px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale3d(${scale}, ${scale}, 1)`;

        if (glare) {
          glare.style.background = `radial-gradient(circle at ${gx}% ${gy}%, rgba(255,255,255,0.28), transparent 62%)`;
          glare.style.opacity = hovering ? "1" : "0";
        }

        if (hovering || Math.abs(rx) > 0.04 || Math.abs(ry) > 0.04) {
          rafId = requestAnimationFrame(tick);
        } else {
          card.style.transform = "";
          rafId = null;
        }
      }

      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        trx = (0.5 - py) * maxTilt * 2;
        tryVal = (px - 0.5) * maxTilt * 2;
        gx = Math.round(px * 100);
        gy = Math.round(py * 100);
        hovering = true;
        if (!rafId) rafId = requestAnimationFrame(tick);
      });

      card.addEventListener("pointerleave", () => {
        hovering = false;
        trx = 0;
        tryVal = 0;
        if (!rafId) rafId = requestAnimationFrame(tick);
      });
    });
  }

  /* --------------------------------------------------------------------------
     4. SpotlightCard (Cursor-following spotlight radial highlight)
     -------------------------------------------------------------------------- */
  function attachSpotlight(el) {
    if (!el || el.dataset.rbSpotlightBound || prefersReducedMotion || !hasFinePointer) return;
    el.dataset.rbSpotlightBound = "true";
    el.classList.add("rb-spotlight-card");

    el.addEventListener("pointermove", (e) => {
      const rect = el.getBoundingClientRect();
      el.style.setProperty("--spot-x", `${e.clientX - rect.left}px`);
      el.style.setProperty("--spot-y", `${e.clientY - rect.top}px`);
      el.style.setProperty("--spot-opacity", "1");
    });

    el.addEventListener("pointerleave", () => {
      el.style.setProperty("--spot-opacity", "0");
    });
  }

  function initSpotlightCards(root = document) {
    root.querySelectorAll("[data-rb-spotlight]").forEach(attachSpotlight);
  }

  /* --------------------------------------------------------------------------
     5. Magnet (Subtle magnetic cursor pull on key CTAs)
     -------------------------------------------------------------------------- */
  function initMagnets() {
    if (prefersReducedMotion || !hasFinePointer) return;
    document.querySelectorAll("[data-rb-magnet]").forEach((el) => {
      const strength = parseFloat(el.dataset.rbMagnet) || 0.2;
      const maxOffset = 7;

      el.addEventListener("pointermove", (e) => {
        const rect = el.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = Math.max(-maxOffset, Math.min(maxOffset, (e.clientX - cx) * strength));
        const dy = Math.max(-maxOffset, Math.min(maxOffset, (e.clientY - cy) * strength));
        el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });

      el.addEventListener("pointerleave", () => {
        el.style.transform = "";
      });
    });
  }

  /* --------------------------------------------------------------------------
     6. ClickSpark (Canvas 2D radial spark burst on interactive clicks)
     -------------------------------------------------------------------------- */
  function initClickSpark() {
    if (prefersReducedMotion) return;

    const canvas = document.createElement("canvas");
    canvas.className = "rb-click-spark-canvas";
    canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(canvas);

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let sparks = [];
    let rafId = null;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw(now) {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      sparks = sparks.filter((s) => {
        const elapsed = now - s.start;
        if (elapsed >= s.duration) return false;
        const t = elapsed / s.duration;
        const eased = 1 - Math.pow(1 - t, 3);
        const dist = eased * s.radius;
        const lineLen = s.size * (1 - eased);

        const x1 = s.x + Math.cos(s.angle) * dist;
        const y1 = s.y + Math.sin(s.angle) * dist;
        const x2 = s.x + Math.cos(s.angle) * (dist + lineLen);
        const y2 = s.y + Math.sin(s.angle) * (dist + lineLen);

        ctx.strokeStyle = s.color;
        ctx.globalAlpha = 1 - eased;
        ctx.lineWidth = 2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        return true;
      });

      ctx.globalAlpha = 1;
      if (sparks.length > 0) {
        rafId = requestAnimationFrame(draw);
      } else {
        rafId = null;
      }
    }

    document.addEventListener("click", (e) => {
      const interactive = e.target.closest("button, a.btn, .filter-chip, .store-btn");
      if (!interactive) return;

      const onAccentBtn = interactive.classList.contains("btn-primary") || interactive.classList.contains("btn-light") || interactive.classList.contains("is-active");
      const color = onAccentBtn ? "#F2EBDF" : "#FF5A4E";
      const count = 8;
      const now = performance.now();

      for (let i = 0; i < count; i++) {
        sparks.push({
          x: e.clientX,
          y: e.clientY,
          angle: (Math.PI * 2 * i) / count,
          start: now,
          duration: 380,
          radius: 22,
          size: 9,
          color,
        });
      }

      if (!rafId) rafId = requestAnimationFrame(draw);
    });

    window.addEventListener("resize", resize);
    resize();
  }

  /* --------------------------------------------------------------------------
     7. AnimatedContent (Scroll-triggered GPU reveal)
     -------------------------------------------------------------------------- */
  let revealObserver = null;

  function ensureRevealObserver() {
    if (revealObserver || prefersReducedMotion || !("IntersectionObserver" in window)) return;
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("rb-visible");
          revealObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -36px 0px" }
    );
  }

  function initAnimatedContent(root = document) {
    const items = root.querySelectorAll("[data-rb-reveal]");
    if (!items.length) return;

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("rb-visible"));
      return;
    }

    ensureRevealObserver();
    items.forEach((el) => {
      if (el.dataset.rbRevealBound) return;
      el.dataset.rbRevealBound = "true";
      const delay = el.dataset.rbDelay;
      if (delay) el.style.setProperty("--rb-reveal-delay", `${delay}ms`);
      revealObserver.observe(el);
    });
  }

  /* --------------------------------------------------------------------------
     8. CountUp (Smooth ease-out numeric counter on view)
     -------------------------------------------------------------------------- */
  function initCountUp() {
    const counters = document.querySelectorAll("[data-rb-count]");
    if (!counters.length) return;

    function animateCounter(el) {
      const target = parseFloat(el.dataset.rbCount);
      const decimals = parseInt(el.dataset.rbDecimals || "0", 10);
      const suffix = el.dataset.rbSuffix || "";
      if (Number.isNaN(target)) return;

      if (prefersReducedMotion) {
        el.textContent = `${target.toFixed(decimals)}${suffix}`;
        return;
      }

      const duration = 900;
      const start = performance.now();

      function step(now) {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const current = target * eased;
        el.textContent = `${current.toFixed(decimals)}${suffix}`;
        if (t < 1) {
          requestAnimationFrame(step);
        } else {
          el.textContent = `${target.toFixed(decimals)}${suffix}`;
        }
      }

      requestAnimationFrame(step);
    }

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      counters.forEach(animateCounter);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animateCounter(entry.target);
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.4 }
    );
    counters.forEach((el) => io.observe(el));
  }

  /* --------------------------------------------------------------------------
     Scroll Progress Hairline (GPU scaleX under sticky header)
     -------------------------------------------------------------------------- */
  function initScrollProgress() {
    const bar = document.getElementById("scroll-progress");
    if (!bar) return;

    function update() {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;
      bar.style.transform = `scaleX(${progress.toFixed(4)})`;
    }

    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    update();
  }

  window.ReactBits = {
    init() {
      initDotGrid(document.getElementById("hero-dot-grid"));
      initBlurText();
      initTiltedCards();
      initSpotlightCards(document);
      initMagnets();
      initClickSpark();
      initAnimatedContent(document);
      initCountUp();
      initScrollProgress();
    },
    refresh(root = document) {
      initSpotlightCards(root);
      initAnimatedContent(root);
    },
  };
})();
