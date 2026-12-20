(() => {
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  // 1. Generate subtle twilight stars
  const starsContainer = document.getElementById("sky-stars");
  if (starsContainer) {
    const starCount = window.innerWidth < 640 ? 28 : 54;
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < starCount; i++) {
      const star = document.createElement("span");
      star.className = "star";
      const size = (Math.random() * 1.9 + 0.8).toFixed(2);
      star.style.width = `${size}px`;
      star.style.height = `${size}px`;
      star.style.left = `${(Math.random() * 100).toFixed(2)}%`;
      star.style.top = `${(Math.random() * 72).toFixed(2)}%`;
      star.style.setProperty("--dur", `${(Math.random() * 4 + 3.5).toFixed(2)}s`);
      star.style.animationDelay = `${(Math.random() * 4).toFixed(2)}s`;
      fragment.appendChild(star);
    }
    starsContainer.appendChild(fragment);
  }

  // 2. Scroll-linked Flowing River SVG + Moon Parallax + Floating Header
  const header = document.getElementById("site-header");
  const moonStage = document.getElementById("moon-stage");
  const heroContent = document.getElementById("hero-content");
  const riverPaths = document.querySelectorAll(".river-progress");

  const pathLengths = Array.from(riverPaths).map((path) => {
    const len = path.getTotalLength();
    path.style.strokeDasharray = `${len}`;
    path.style.strokeDashoffset = prefersReducedMotion ? "0" : `${len}`;
    return len;
  });

  let ticking = false;

  function updateOnScroll() {
    const scrollY = window.scrollY;
    const docHeight =
      document.documentElement.scrollHeight - window.innerHeight;
    const progress =
      docHeight > 0 ? Math.min(Math.max(scrollY / docHeight, 0), 1) : 0;

    // Floating navbar glass transition
    if (header) {
      header.classList.toggle("scrolled", scrollY > 36);
    }

    if (!prefersReducedMotion) {
      // River smoothly flows & illuminates slightly ahead of viewport center
      const riverProgress = Math.min(progress * 1.12 + 0.04, 1);
      riverPaths.forEach((path, i) => {
        const len = pathLengths[i];
        path.style.strokeDashoffset = `${(len * (1 - riverProgress)).toFixed(2)}`;
      });

      // Emerging moon gentle parallax drift
      if (moonStage && scrollY < window.innerHeight * 1.4) {
        const moonY = scrollY * 0.24;
        const moonScale = 1 + Math.min(scrollY / 3200, 0.08);
        moonStage.style.transform = `translate3d(-50%, ${moonY.toFixed(2)}px, 0) scale(${moonScale.toFixed(3)})`;
      }

      // Soft hero copy lift & fade as you descend toward the river
      if (heroContent && scrollY < window.innerHeight * 1.1) {
        const heroY = scrollY * 0.12;
        const heroOpacity = Math.max(1 - scrollY / (window.innerHeight * 0.85), 0);
        heroContent.style.transform = `translate3d(0, ${heroY.toFixed(2)}px, 0)`;
        heroContent.style.opacity = heroOpacity.toFixed(3);
      }
    }

    ticking = false;
  }

  function requestTick() {
    if (!ticking) {
      window.requestAnimationFrame(updateOnScroll);
      ticking = true;
    }
  }

  window.addEventListener("scroll", requestTick, { passive: true });
  window.addEventListener("resize", requestTick, { passive: true });
  updateOnScroll();

  // 3. Calm scroll-reveal for Bento cards, Case Studies, and Headers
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
      {
        threshold: 0.14,
        rootMargin: "0px 0px -40px 0px",
      }
    );

    revealEls.forEach((el) => observer.observe(el));
  }

  // 4. Email Copy-to-Clipboard interaction in Footer
  const copyBtn = document.getElementById("copy-email-btn");
  const copyToast = document.getElementById("copy-toast");
  let toastTimer;

  if (copyBtn && copyToast) {
    copyBtn.addEventListener("click", async () => {
      const email = copyBtn.dataset.email || "";
      try {
        await navigator.clipboard.writeText(email);
        copyToast.textContent = "Copied email to clipboard";
      } catch {
        // Fallback for older browsers / file:// origins
        const input = document.createElement("input");
        input.value = email;
        document.body.appendChild(input);
        input.select();
        document.execCommand("copy");
        document.body.removeChild(input);
        copyToast.textContent = "Copied email to clipboard";
      }

      copyToast.classList.add("visible");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        copyToast.classList.remove("visible");
      }, 2800);
    });
  }
})();
