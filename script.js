(() => {
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );
  if (prefersReducedMotion.matches) return;

  const heroLayers = document.querySelectorAll("[data-parallax]");
  const cardThumbs = document.querySelectorAll("[data-parallax-card]");
  let ticking = false;

  function updateParallax() {
    const scrollY = window.scrollY;
    const viewportCenter = window.innerHeight / 2;

    heroLayers.forEach((el) => {
      const speed = parseFloat(el.dataset.parallax) || 0;
      const offset = scrollY * speed;
      el.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0)`;
    });

    cardThumbs.forEach((el) => {
      const rect = el.parentElement.getBoundingClientRect();
      const elementCenter = rect.top + rect.height / 2;
      const distanceFromCenter = elementCenter - viewportCenter;
      const speed = parseFloat(el.dataset.parallaxCard) || 0;
      const offset = distanceFromCenter * speed;
      el.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0)`;
    });

    ticking = false;
  }

  function onScroll() {
    if (!ticking) {
      window.requestAnimationFrame(updateParallax);
      ticking = true;
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  updateParallax();
})();
