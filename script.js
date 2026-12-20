(() => {
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  const isPointerFine = window.matchMedia(
    "(hover: hover) and (pointer: fine)"
  ).matches;

  // 1. Scattered multi-colored stardust speckles in the Hero sky
  const specklesContainer = document.getElementById("hero-speckles");
  if (specklesContainer) {
    const palette = ["#FFD180", "#F9B872", "#E898A8", "#7CE8F5", "#F6F1E7"];
    const count = window.innerWidth < 640 ? 30 : 62;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const dot = document.createElement("span");
      dot.className = "speckle";
      const size = (Math.random() * 2.4 + 1.0).toFixed(2);
      const color = palette[Math.floor(Math.random() * palette.length)];
      dot.style.width = `${size}px`;
      dot.style.height = `${size}px`;
      dot.style.left = `${(Math.random() * 100).toFixed(2)}%`;
      dot.style.top = `${(Math.random() * 94).toFixed(2)}%`;
      dot.style.background = color;
      dot.style.boxShadow = `0 0 ${size * 3}px ${color}`;
      dot.style.setProperty("--dur", `${(Math.random() * 3.5 + 2.8).toFixed(2)}s`);
      dot.style.animationDelay = `${(Math.random() * 3.5).toFixed(2)}s`;
      frag.appendChild(dot);
    }
    specklesContainer.appendChild(frag);
  }

  // 2. Smooth header transition & gentle moon parallax drift on scroll
  const header = document.getElementById("site-header");
  const moonStage = document.getElementById("moon-stage");
  const heroContent = document.getElementById("hero-content");
  let scrollTicking = false;

  function updateScroll() {
    const y = window.scrollY;
    if (header) {
      header.classList.toggle("scrolled", y > 36);
    }

    if (!prefersReducedMotion) {
      if (moonStage && y < window.innerHeight * 1.4) {
        const moonY = y * 0.22;
        const scale = 1 + Math.min(y / 3400, 0.08);
        moonStage.style.transform = `translate3d(-50%, ${moonY.toFixed(2)}px, 0) scale(${scale.toFixed(3)})`;
      }
      if (heroContent && y < window.innerHeight * 1.1) {
        const copyY = y * 0.1;
        const opacity = Math.max(1 - y / (window.innerHeight * 0.85), 0);
        heroContent.style.transform = `translate3d(0, ${copyY.toFixed(2)}px, 0)`;
        heroContent.style.opacity = opacity.toFixed(3);
      }
    }

    scrollTicking = false;
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTicking) {
        window.requestAnimationFrame(updateScroll);
        scrollTicking = true;
      }
    },
    { passive: true }
  );
  updateScroll();

  // 3. Fluid scroll-reveal for Bento cards, Case Studies, and Section Headers
  const revealEls = document.querySelectorAll(".reveal");
  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  } else {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -36px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
  }

  // 4. Interactive Stardust Cursor (Canvas overlay, desktop pointer only)
  const canvas = document.getElementById("stardust-canvas");
  if (canvas && isPointerFine && !prefersReducedMotion) {
    const ctx = canvas.getContext("2d");
    const colors = ["#FFD180", "#F9B872", "#7CE8F5", "#F6F1E7", "#E898A8"];
    const particles = [];
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let lastX = -100;
    let lastY = -100;
    let lastEmitTime = 0;
    let hoveringInteractive = false;
    let rafId = null;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function spawnParticle(x, y, burst = false) {
      const angle = Math.random() * Math.PI * 2;
      const speed = burst ? Math.random() * 1.6 + 0.4 : Math.random() * 0.55 + 0.1;
      particles.push({
        x: x + (Math.random() - 0.5) * (burst ? 12 : 6),
        y: y + (Math.random() - 0.5) * (burst ? 12 : 6),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (burst ? 0.25 : 0.18),
        size: burst ? Math.random() * 2.5 + 1.1 : Math.random() * 1.9 + 0.8,
        alpha: burst ? 0.95 : 0.72,
        life: 0,
        maxLife: burst ? 42 + Math.random() * 22 : 34 + Math.random() * 18,
        color: colors[Math.floor(Math.random() * colors.length)],
        sparkle: Math.random() > 0.62,
      });

      // Cap total particles to keep 60fps silky smooth
      if (particles.length > 90) {
        particles.splice(0, particles.length - 90);
      }
    }

    function drawFourPointStar(x, y, r, color, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.6);
      ctx.lineTo(r * 0.42, -r * 0.42);
      ctx.lineTo(r * 1.6, 0);
      ctx.lineTo(r * 0.42, r * 0.42);
      ctx.lineTo(0, r * 1.6);
      ctx.lineTo(-r * 0.42, r * 0.42);
      ctx.lineTo(-r * 1.6, 0);
      ctx.lineTo(-r * 0.42, -r * 0.42);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    function animate() {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life++;
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.97;
        p.vy *= 0.97;

        const progress = p.life / p.maxLife;
        const alpha = p.alpha * (1 - progress);
        if (alpha <= 0.01) {
          particles.splice(i, 1);
          continue;
        }

        if (p.sparkle) {
          drawFourPointStar(p.x, p.y, p.size, p.color, alpha);
        } else {
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.65, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      if (particles.length > 0) {
        rafId = window.requestAnimationFrame(animate);
      } else {
        rafId = null;
      }
    }

    function ensureLoop() {
      if (!rafId) {
        rafId = window.requestAnimationFrame(animate);
      }
    }

    window.addEventListener("resize", resize, { passive: true });
    resize();

    window.addEventListener(
      "pointermove",
      (e) => {
        const now = performance.now();
        const dist = Math.hypot(e.clientX - lastX, e.clientY - lastY);
        const minInterval = hoveringInteractive ? 26 : 38;
        if (dist > 4 && now - lastEmitTime > minInterval) {
          spawnParticle(e.clientX, e.clientY, hoveringInteractive);
          lastX = e.clientX;
          lastY = e.clientY;
          lastEmitTime = now;
          ensureLoop();
        }
      },
      { passive: true }
    );

    const interactiveEls = document.querySelectorAll(
      "[data-stardust], a, button, .bento-card, .case-card"
    );
    interactiveEls.forEach((el) => {
      el.addEventListener("pointerenter", (e) => {
        hoveringInteractive = true;
        // Soft concentrated stardust burst on hover
        for (let i = 0; i < 7; i++) {
          spawnParticle(e.clientX, e.clientY, true);
        }
        ensureLoop();
      });
      el.addEventListener("pointerleave", () => {
        hoveringInteractive = false;
      });
    });
  }

  // 5. Click-to-copy Email CTA in Footer
  const copyBtn = document.getElementById("copy-email-btn");
  const copyToast = document.getElementById("copy-toast");
  let toastTimer;

  if (copyBtn && copyToast) {
    copyBtn.addEventListener("click", async () => {
      const email = copyBtn.dataset.email || "";
      try {
        await navigator.clipboard.writeText(email);
        copyToast.textContent = "Email copied to clipboard";
      } catch {
        const input = document.createElement("input");
        input.value = email;
        document.body.appendChild(input);
        input.select();
        document.execCommand("copy");
        document.body.removeChild(input);
        copyToast.textContent = "Email copied to clipboard";
      }

      copyToast.classList.add("visible");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        copyToast.classList.remove("visible");
      }, 2800);
    });
  }
})();
