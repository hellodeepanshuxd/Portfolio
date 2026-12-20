(() => {
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  const desktopHoverQuery = window.matchMedia(
    "(min-width: 821px) and (hover: hover) and (pointer: fine)"
  );

  // 1. Subtle sticky header transition on scroll
  const header = document.getElementById("site-header");
  let headerTicking = false;
  function updateHeader() {
    if (header) {
      header.classList.toggle("scrolled", window.scrollY > 24);
    }
    headerTicking = false;
  }
  window.addEventListener(
    "scroll",
    () => {
      if (!headerTicking) {
        window.requestAnimationFrame(updateHeader);
        headerTicking = true;
      }
    },
    { passive: true }
  );
  updateHeader();

  // 2. Weighted scroll-reveal animation (opacity + subtle translateY)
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
      { threshold: 0.1, rootMargin: "0px 0px -30px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
  }

  // 3. Ambient Hero Video Player + Graceful Placeholder Fallback
  const videoFrame = document.getElementById("hero-video-frame");
  const heroVideo = document.getElementById("hero-video");
  const playBtn = document.getElementById("video-play-btn");
  const playLabel = document.getElementById("video-play-label");
  const muteBtn = document.getElementById("video-mute-btn");
  const muteLabel = document.getElementById("video-mute-label");

  if (videoFrame && heroVideo && playBtn && muteBtn) {
    function activateVideo() {
      videoFrame.setAttribute("data-loaded", "true");
      playBtn.disabled = false;
      muteBtn.disabled = false;
      if (prefersReducedMotion) {
        heroVideo.pause();
        playBtn.classList.add("is-paused");
        playBtn.setAttribute("aria-label", "Play video");
        playBtn.setAttribute("aria-pressed", "true");
        if (playLabel) playLabel.textContent = "Play";
      }
    }

    if (heroVideo.readyState >= 2) {
      activateVideo();
    } else {
      heroVideo.addEventListener("loadeddata", activateVideo, { once: true });
      heroVideo.addEventListener("canplay", activateVideo, { once: true });
    }

    playBtn.addEventListener("click", () => {
      if (heroVideo.paused) {
        heroVideo.play().catch(() => {});
        playBtn.classList.remove("is-paused");
        playBtn.setAttribute("aria-label", "Pause video");
        playBtn.setAttribute("aria-pressed", "false");
        if (playLabel) playLabel.textContent = "Pause";
      } else {
        heroVideo.pause();
        playBtn.classList.add("is-paused");
        playBtn.setAttribute("aria-label", "Play video");
        playBtn.setAttribute("aria-pressed", "true");
        if (playLabel) playLabel.textContent = "Play";
      }
    });

    muteBtn.addEventListener("click", () => {
      heroVideo.muted = !heroVideo.muted;
      const isMuted = heroVideo.muted;
      muteBtn.classList.toggle("is-unmuted", !isMuted);
      muteBtn.setAttribute("aria-label", isMuted ? "Unmute video" : "Mute video");
      muteBtn.setAttribute("aria-pressed", String(isMuted));
      if (muteLabel) muteLabel.textContent = isMuted ? "Unmute" : "Mute";
    });
  }

  // 3b. Animated Pinyon Script word toggle (500ms loop, zero layout shift)
  const swapWords = document.querySelectorAll("[data-word-swap]");
  if (swapWords.length > 0) {
    if (prefersReducedMotion) {
      swapWords.forEach((el) => el.classList.add("is-script"));
    } else {
      let showScript = false;
      setInterval(() => {
        showScript = !showScript;
        swapWords.forEach((el) => el.classList.toggle("is-script", showScript));
      }, 500);
    }
  }

  // 4. Case Studies: View Toggle (Index / Grid) + Floating Hover/Focus Preview
  const workList = document.getElementById("work-list");
  const toggleBtns = document.querySelectorAll(".toggle-btn");
  const caseRows = document.querySelectorAll(".case-row");
  const floatingPreview = document.getElementById("floating-preview");
  const floatingThumb = document.getElementById("floating-thumb");
  const floatingArt = document.getElementById("floating-art");
  const floatingLabel = document.getElementById("floating-label");

  let currentView = "index";
  let activeRow = null;
  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  let rafId = null;

  function setView(view) {
    currentView = view;
    if (workList) {
      workList.classList.toggle("is-index", view === "index");
      workList.classList.toggle("is-grid", view === "grid");
      workList.classList.remove("has-active");
    }
    toggleBtns.forEach((btn) => {
      const selected = btn.dataset.view === view;
      btn.classList.toggle("is-active", selected);
      btn.setAttribute("aria-selected", String(selected));
    });
    hideFloatingPreview();
  }

  toggleBtns.forEach((btn, idx) => {
    btn.addEventListener("click", () => setView(btn.dataset.view || "index"));
    btn.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        const nextIdx = (idx + 1) % toggleBtns.length;
        toggleBtns[nextIdx].focus();
        setView(toggleBtns[nextIdx].dataset.view || "index");
      }
    });
  });

  function renderFloatingContent(row) {
    if (!floatingThumb || !floatingArt || !floatingLabel) return;
    const styleClass = row.dataset.thumbStyle || "thumb-01";
    floatingThumb.className = `floating-thumb ${styleClass}`;

    // Clone the row's inline mockup so there is one source of truth
    const inlineMockup = row.querySelector(".inline-preview .preview-inner > :first-child");
    floatingArt.innerHTML = "";
    if (inlineMockup) {
      floatingArt.appendChild(inlineMockup.cloneNode(true));
    }

    floatingLabel.textContent = row.dataset.thumbLabel || "";
  }

  function clampPosition(x, y) {
    const cardW = 320;
    const cardH = 290;
    const margin = 20;
    const clampedX = Math.max(margin, Math.min(x, window.innerWidth - cardW - margin));
    const clampedY = Math.max(margin, Math.min(y, window.innerHeight - cardH - margin));
    return { x: clampedX, y: clampedY };
  }

  function tickFloat() {
    if (prefersReducedMotion) {
      currentX = targetX;
      currentY = targetY;
    } else {
      currentX += (targetX - currentX) * 0.14;
      currentY += (targetY - currentY) * 0.14;
    }

    if (floatingPreview) {
      const scale = floatingPreview.classList.contains("is-visible") ? 1 : 0.96;
      floatingPreview.style.transform = `translate3d(${currentX.toFixed(1)}px, ${currentY.toFixed(1)}px, 0) scale(${scale})`;
    }

    if (
      activeRow &&
      (Math.abs(targetX - currentX) > 0.25 || Math.abs(targetY - currentY) > 0.25)
    ) {
      rafId = window.requestAnimationFrame(tickFloat);
    } else {
      rafId = null;
    }
  }

  function scheduleFloat() {
    if (!rafId) {
      rafId = window.requestAnimationFrame(tickFloat);
    }
  }

  function showFloatingPreview(row, clientX, clientY, anchorToRow = false) {
    if (!floatingPreview || !workList || currentView !== "index" || !desktopHoverQuery.matches) {
      return;
    }

    const isNewRow = activeRow !== row;
    activeRow = row;
    workList.classList.add("has-active");
    caseRows.forEach((r) => r.classList.toggle("is-active", r === row));
    renderFloatingContent(row);

    let desiredX;
    let desiredY;
    if (anchorToRow) {
      const rect = row.getBoundingClientRect();
      desiredX = rect.right - 360;
      desiredY = rect.top + rect.height / 2 - 145;
    } else {
      desiredX = clientX + 28;
      desiredY = clientY - 140;
    }

    const pos = clampPosition(desiredX, desiredY);
    targetX = pos.x;
    targetY = pos.y;
    if (isNewRow && !floatingPreview.classList.contains("is-visible")) {
      currentX = pos.x;
      currentY = pos.y + 10;
    }

    floatingPreview.classList.add("is-visible");
    scheduleFloat();
  }

  function hideFloatingPreview() {
    activeRow = null;
    if (workList) workList.classList.remove("has-active");
    caseRows.forEach((r) => r.classList.remove("is-active"));
    if (floatingPreview) {
      floatingPreview.classList.remove("is-visible");
    }
  }

  caseRows.forEach((row) => {
    row.addEventListener("pointerenter", (e) => {
      showFloatingPreview(row, e.clientX, e.clientY, false);
    });
    row.addEventListener("pointermove", (e) => {
      if (currentView !== "index" || !desktopHoverQuery.matches) return;
      const pos = clampPosition(e.clientX + 28, e.clientY - 140);
      targetX = pos.x;
      targetY = pos.y;
      scheduleFloat();
    });
    row.addEventListener("pointerleave", hideFloatingPreview);

    // Keyboard accessibility: focus triggers identical preview reveal
    row.addEventListener("focus", () => {
      showFloatingPreview(row, 0, 0, true);
    });
    row.addEventListener("blur", hideFloatingPreview);
  });

  window.addEventListener("scroll", () => {
    if (activeRow) hideFloatingPreview();
  }, { passive: true });

  // 5. Copy Email CTA (Hero & Footer buttons share identical feedback)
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
      const original = label ? label.textContent : "Copy Email";
      if (label) label.textContent = "Copied!";
      btn.classList.add("is-copied");
      if (announce) announce.textContent = `Copied ${email} to clipboard`;

      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        copyTriggers.forEach((t) => {
          t.classList.remove("is-copied");
          const l = t.querySelector(".copy-label");
          if (l) l.textContent = original === "Copied!" ? "Copy Email" : original;
        });
      }, 2200);
    });
  });
})();
