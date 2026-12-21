(() => {
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  // 1. Sticky header frosted transition + scroll progress hairline
  const header = document.getElementById("site-header");
  const progressBar = document.getElementById("scroll-progress");
  let tick = false;

  function updateHeaderAndProgress() {
    const y = window.scrollY;
    const maxScroll = Math.max(
      document.documentElement.scrollHeight - window.innerHeight,
      1
    );
    const p = Math.min(Math.max(y / maxScroll, 0), 1);

    if (header) header.classList.toggle("scrolled", y > 24);
    if (progressBar) {
      progressBar.style.transform = `scaleX(${p.toFixed(4)})`;
    }
    tick = false;
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!tick) {
        window.requestAnimationFrame(updateHeaderAndProgress);
        tick = true;
      }
    },
    { passive: true }
  );
  updateHeaderAndProgress();

  // 2. Calm scroll reveals
  const revealEls = document.querySelectorAll(".cs-reveal, .reveal");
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
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
  }

  // 3. Reusable <MediaSlot /> loader + Click-to-Expand Lightbox
  const lightbox = document.getElementById("media-lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxClose = document.getElementById("lightbox-close");
  let lastFocused = null;

  function openLightbox(src, alt, caption) {
    if (!lightbox || !lightboxImg) return;
    lastFocused = document.activeElement;
    lightboxImg.src = src;
    lightboxImg.alt = alt || "";
    if (lightboxCaption) lightboxCaption.textContent = caption || alt || "";
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    if (lightboxImg) lightboxImg.src = "";
    document.body.style.overflow = "";
    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }
  }

  if (lightbox && lightboxClose) {
    lightboxClose.addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeLightbox();
    });
  }

  const mediaSlots = document.querySelectorAll(".media-slot[data-src]");
  mediaSlots.forEach((slot) => {
    const src = slot.dataset.src;
    const fit = slot.dataset.fit === "contain" ? "fit-contain" : "fit-cover";
    const label = slot.dataset.label || "";
    const enableLightbox = slot.dataset.lightbox === "true";

    const probe = new Image();
    probe.onload = () => {
      probe.alt = label;
      probe.className = fit;
      slot.appendChild(probe);
      const placeholder = slot.querySelector(".media-slot-placeholder");
      if (placeholder) placeholder.remove();

      if (enableLightbox) {
        slot.classList.add("is-zoomable");
        slot.setAttribute("role", "button");
        slot.setAttribute("tabindex", "0");
        slot.setAttribute("aria-label", `Expand ${label}`);
        slot.addEventListener("click", () => openLightbox(src, label, label));
        slot.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openLightbox(src, label, label);
          }
        });
      }
    };
    probe.src = src;
  });

  // 4. Footer Copy Email button
  const copyTriggers = document.querySelectorAll(".copy-trigger");
  const announce = document.getElementById("copy-announce");
  let resetTimer;

  copyTriggers.forEach((btn) => {
    btn.addEventListener("click", async () => {
      const email = btn.dataset.email || "";
      try {
        await navigator.clipboard.writeText(email);
      } catch {
        const temp = document.createElement("input");
        temp.value = email;
        document.body.appendChild(temp);
        temp.select();
        document.execCommand("copy");
        document.body.removeChild(temp);
      }

      const label = btn.querySelector(".copy-label");
      if (label) label.textContent = "Copied!";
      btn.classList.add("is-copied");
      if (announce) announce.textContent = `Copied ${email} to clipboard`;

      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        copyTriggers.forEach((t) => {
          t.classList.remove("is-copied");
          const l = t.querySelector(".copy-label");
          if (l) l.textContent = "Copy Email";
        });
      }, 2200);
    });
  });
})();
