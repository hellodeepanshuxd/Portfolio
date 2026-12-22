// Hero 3-Layer Parallax Assets (drop files straight into /images/hero/)
const HERO_BG_IMAGE = "images/hero/hero-bg.webp";
const HERO_FG_IMAGE = "images/hero/hero-fg-chair.png";

(() => {
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  const desktopHoverQuery = window.matchMedia(
    "(min-width: 821px) and (hover: hover) and (pointer: fine)"
  );

  // -1. Apple "Liquid Glass" Water Bubble Preloader (once per session)
  const preloader = document.getElementById("liquid-preloader");
  const bubbleCursor = document.getElementById("liquid-bubble-cursor");
  let preloaderSkipped = false;
  try {
    preloaderSkipped = sessionStorage.getItem("portfolio_loaded") === "true";
  } catch {}

  if (preloader && !preloaderSkipped) {
    const startTime = performance.now();
    const minDisplay = 1400;
    const maxDisplay = 3200;
    let dismissed = false;

    // Subtle damped cursor lean on desktop only
    let leanTargetX = 0;
    let leanTargetY = 0;
    let leanX = 0;
    let leanY = 0;
    let leanRaf = null;

    function tickLean() {
      leanX += (leanTargetX - leanX) * 0.08;
      leanY += (leanTargetY - leanY) * 0.08;
      if (bubbleCursor) {
        bubbleCursor.style.transform = `translate3d(${leanX.toFixed(2)}px, ${leanY.toFixed(2)}px, 0)`;
      }
      if (
        !dismissed &&
        (Math.abs(leanTargetX - leanX) > 0.05 || Math.abs(leanTargetY - leanY) > 0.05)
      ) {
        leanRaf = window.requestAnimationFrame(tickLean);
      } else {
        leanRaf = null;
      }
    }

    function onPreloaderMove(e) {
      leanTargetX = (e.clientX / window.innerWidth - 0.5) * 16;
      leanTargetY = (e.clientY / window.innerHeight - 0.5) * 16;
      if (!leanRaf) leanRaf = window.requestAnimationFrame(tickLean);
    }

    if (desktopHoverQuery.matches && !prefersReducedMotion) {
      window.addEventListener("pointermove", onPreloaderMove, { passive: true });
    }

    function waitForImage(src) {
      return new Promise((resolve) => {
        const img = new Image();
        img.onload = resolve;
        img.onerror = resolve;
        img.src = src;
      });
    }

    function dismissPreloader() {
      if (dismissed) return;
      dismissed = true;
      window.removeEventListener("pointermove", onPreloaderMove);
      try {
        sessionStorage.setItem("portfolio_loaded", "true");
      } catch {}

      preloader.classList.add("is-exiting");
      const removeDelay = prefersReducedMotion ? 340 : 950;
      window.setTimeout(() => {
        document.documentElement.classList.remove("is-preloading");
        preloader.remove();
      }, removeDelay);
    }

    const loadPromise = Promise.all([
      waitForImage(HERO_BG_IMAGE),
      waitForImage(HERO_FG_IMAGE),
      new Promise((resolve) => {
        if (document.readyState === "complete") resolve();
        else window.addEventListener("load", resolve, { once: true });
      }),
    ]);

    const capTimer = window.setTimeout(dismissPreloader, maxDisplay);

    loadPromise.then(() => {
      const elapsed = performance.now() - startTime;
      const remaining = Math.max(minDisplay - elapsed, 0);
      window.setTimeout(() => {
        window.clearTimeout(capTimer);
        dismissPreloader();
      }, remaining);
    });
  } else if (preloader) {
    document.documentElement.classList.remove("is-preloading");
    preloader.remove();
  }

  // 0. Hero 3-Layer Sticky Scroll Parallax Runway
  const heroRunway = document.getElementById("hero-runway");
  const parallaxStage = document.getElementById("hero-parallax-stage");
  const bgLayer = document.getElementById("parallax-bg");
  const textLayer = document.getElementById("parallax-text");
  const fgLayer = document.getElementById("parallax-fg");
  const scrollCue = document.getElementById("parallax-scroll-cue");
  const bgImg = document.getElementById("hero-bg-img");
  const fgImg = document.getElementById("hero-fg-img");

  if (bgImg && bgLayer) {
    bgImg.src = HERO_BG_IMAGE;
    bgImg.addEventListener("load", () => {
      bgImg.hidden = false;
      bgLayer.classList.add("has-image");
    });
    bgImg.addEventListener("error", () => {
      bgImg.hidden = true;
    });
    if (bgImg.complete && bgImg.naturalWidth > 0) {
      bgImg.hidden = false;
      bgLayer.classList.add("has-image");
    }
  }

  if (fgImg) {
    fgImg.src = HERO_FG_IMAGE;
    fgImg.addEventListener("load", () => {
      fgImg.hidden = false;
    });
    fgImg.addEventListener("error", () => {
      fgImg.hidden = true;
    });
    if (fgImg.complete && fgImg.naturalWidth > 0) {
      fgImg.hidden = false;
    }
  }

  // Smooth damped pointer shift (desktop fine pointer only)
  let mouseTargetX = 0;
  let mouseTargetY = 0;
  let mouseX = 0;
  let mouseY = 0;
  let pointerRaf = null;

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function applyParallaxTransforms(scrollY) {
    if (!heroRunway || !parallaxStage || prefersReducedMotion) return;

    const runwayTop = heroRunway.offsetTop;
    const runwayScrollable = Math.max(heroRunway.offsetHeight - window.innerHeight, 1);
    const p = Math.min(Math.max((scrollY - runwayTop) / runwayScrollable, 0), 1);

    // Active choreography across 0 -> 0.72; calm grounded hold across 0.72 -> 1.0
    const t = easeInOutCubic(Math.min(Math.max(p / 0.72, 0), 1));
    const isMobile = window.innerWidth < 768;

    // Layer 1 (Background): subtle depth zoom 1.0 -> 1.06 and tiny y 0% -> 2%
    // keeps bottom grass permanently pinned under the chair legs
    if (bgLayer) {
      const bgY = t * 2;
      const bgScale = 1.0 + t * 0.06;
      bgLayer.style.transform = `translate3d(${(mouseX * -6).toFixed(2)}px, ${bgY.toFixed(2)}%, 0) scale(${bgScale.toFixed(4)})`;
    }

    // Layer 2 (Typography): stops cleanly right where "Start" meets shoulders/chair
    // Desktop: y 0% -> 20% | Mobile: y 0% -> 12% | Opacity: 1 -> 0.92
    if (textLayer) {
      const maxTextY = isMobile ? 12 : 20;
      const textY = t * maxTextY;
      const textOpacity = 1 - t * 0.08;
      textLayer.style.transform = `translate3d(${(mouseX * 10).toFixed(2)}px, ${textY.toFixed(2)}%, 0)`;
      textLayer.style.opacity = textOpacity.toFixed(3);
    }

    // Layer 3 (Foreground Chair): starts slightly below edge (15%) -> locked strictly at 0% (bottom: 0)
    // Zero vertical mouse shift so bottom edge never lifts off the grass
    if (fgLayer) {
      const fgY = 15 * (1 - t);
      fgLayer.style.transform = `translate3d(${(mouseX * 12).toFixed(2)}px, ${fgY.toFixed(2)}%, 0)`;
      fgLayer.style.opacity = "1";
    }

    // Subtle scroll cue fades out quickly (0 -> 0.12)
    if (scrollCue) {
      const cueOpacity = 1 - Math.min(Math.max(p / 0.12, 0), 1);
      scrollCue.style.opacity = cueOpacity.toFixed(3);
    }
  }

  if (parallaxStage && desktopHoverQuery.matches && !prefersReducedMotion) {
    function tickPointer() {
      mouseX += (mouseTargetX - mouseX) * 0.08;
      mouseY += (mouseTargetY - mouseY) * 0.08;
      applyParallaxTransforms(window.scrollY);
      if (Math.abs(mouseTargetX - mouseX) > 0.002 || Math.abs(mouseTargetY - mouseY) > 0.002) {
        pointerRaf = window.requestAnimationFrame(tickPointer);
      } else {
        pointerRaf = null;
      }
    }

    parallaxStage.addEventListener("pointermove", (e) => {
      const rect = parallaxStage.getBoundingClientRect();
      mouseTargetX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      mouseTargetY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      if (!pointerRaf) pointerRaf = window.requestAnimationFrame(tickPointer);
    });

    parallaxStage.addEventListener("pointerleave", () => {
      mouseTargetX = 0;
      mouseTargetY = 0;
      if (!pointerRaf) pointerRaf = window.requestAnimationFrame(tickPointer);
    });
  }

  // 1. Scroll-scrubbed vertical choreography (bleibtgleich.dev inspired)
  const header = document.getElementById("site-header");
  const progressBar = document.getElementById("scroll-progress");
  const heroIntroEl = document.querySelector(".hero-intro");
  const scrubbedSections = document.querySelectorAll(".section");
  const scrubItems = document.querySelectorAll(".about-row, .case-row, .section-header, .footer-top");
  const revealEls = document.querySelectorAll(".reveal");

  // Always visible by default if reduced motion is enabled
  if (prefersReducedMotion) {
    revealEls.forEach((el) => {
      el.style.opacity = "1";
      el.style.transform = "none";
    });
    scrubbedSections.forEach((s) => s.style.setProperty("--line-progress", "1"));
  } else {
    let targetScroll = window.scrollY;
    let smoothScroll = window.scrollY;
    let scrubRaf = null;

    function clamp01(v) {
      return Math.min(Math.max(v, 0), 1);
    }

    function easeOutCubic(t) {
      return 1 - Math.pow(1 - t, 3);
    }

    function renderScrollChoreography(scrollY) {
      const vh = window.innerHeight;
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - vh,
        1
      );
      const docProgress = clamp01(scrollY / maxScroll);

      // Header frosted state + razor-thin progress line
      if (header) header.classList.toggle("scrolled", scrollY > 24);
      if (progressBar) {
        progressBar.style.transform = `scaleX(${docProgress.toFixed(4)})`;
      }

      // 3-layer hero parallax depth scrub
      applyParallaxTransforms(scrollY);

      // Hero intro gentle vertical counter-drift as you enter About
      if (heroIntroEl) {
        const rect = heroIntroEl.getBoundingClientRect();
        const exitProgress = clamp01((vh * 0.35 - rect.top) / Math.max(rect.height + vh * 0.35, 1));
        const driftY = exitProgress * -22;
        const fade = 1 - exitProgress * 0.35;
        heroIntroEl.style.transform = `translate3d(0, ${driftY.toFixed(2)}px, 0)`;
        heroIntroEl.style.opacity = fade.toFixed(3);
      }

      // Hairline top dividers draw smoothly left-to-right on scroll
      scrubbedSections.forEach((section) => {
        const rect = section.getBoundingClientRect();
        const lineP = easeOutCubic(clamp01((vh * 0.96 - rect.top) / (vh * 0.42)));
        section.style.setProperty("--line-progress", lineP.toFixed(4));
      });

      // Continuous vertical scrub glide & subtle parallax on tiles, rows, and headers
      scrubItems.forEach((el, idx) => {
        const rect = el.getBoundingClientRect();
        // Progress from entering bottom (0) to reaching upper-mid viewport (1)
        const enterP = easeOutCubic(clamp01((vh * 1.02 - rect.top) / (vh * 0.48)));
        // Gentle parallax drift across viewport traversal
        const centerOffset = (rect.top + rect.height * 0.5 - vh * 0.5) / vh;
        const isBento = el.classList.contains("bento-tile");
        const parallaxAmt = isBento ? ((idx % 2 === 0 ? 1 : -1) * 8) : 6;
        const y = (1 - enterP) * 32 + centerOffset * parallaxAmt;
        const opacity = 0.15 + enterP * 0.85;

        el.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
        el.style.setProperty("--scrub-opacity", opacity.toFixed(3));
      });
    }

    function tickScroll() {
      targetScroll = window.scrollY;
      smoothScroll += (targetScroll - smoothScroll) * 0.14;
      renderScrollChoreography(smoothScroll);

      if (Math.abs(targetScroll - smoothScroll) > 0.35) {
        scrubRaf = window.requestAnimationFrame(tickScroll);
      } else {
        smoothScroll = targetScroll;
        renderScrollChoreography(smoothScroll);
        scrubRaf = null;
      }
    }

    function scheduleScroll() {
      if (!scrubRaf) {
        scrubRaf = window.requestAnimationFrame(tickScroll);
      }
    }

    window.addEventListener("scroll", scheduleScroll, { passive: true });
    window.addEventListener("resize", scheduleScroll, { passive: true });
    renderScrollChoreography(window.scrollY);
  }

  // 3b. Fluid blur-dissolve & glide morph (750ms stagger, ~4.8s calm hold between cycles)
  const swapWords = Array.from(document.querySelectorAll("[data-word-swap]"));
  if (swapWords.length > 0) {
    if (prefersReducedMotion) {
      swapWords.forEach((el) => el.classList.add("is-script"));
    } else {
      let showScript = false;
      setInterval(() => {
        showScript = !showScript;
        swapWords.forEach((el, idx) => {
          window.setTimeout(() => {
            el.classList.toggle("is-script", showScript);
          }, idx * 750);
        });
      }, 7400);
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

    // Clone the row's thumbnail image (or fallback mockup) so there is one source of truth
    const inlineImg = row.querySelector(".inline-preview img.thumb-img");
    floatingArt.innerHTML = "";
    if (inlineImg) {
      floatingArt.classList.add("has-photo");
      floatingArt.appendChild(inlineImg.cloneNode(true));
    } else {
      floatingArt.classList.remove("has-photo");
      const inlineMockup = row.querySelector(".inline-preview .preview-inner > :first-child");
      if (inlineMockup) {
        floatingArt.appendChild(inlineMockup.cloneNode(true));
      }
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

  // 6. Snapshot Instant Camera Polaroid Easter Egg + Mechanical Shutter Sound
  const cameraBtn = document.getElementById("camera-btn");
  const polaroidCard = document.getElementById("polaroid-card");
  if (cameraBtn && polaroidCard) {
    const lensGlint = cameraBtn.querySelector(".camera-lens-glint");
    let audioCtx = null;

    function playShutterSound() {
      const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextCtor) return;
      try {
        if (!audioCtx) {
          audioCtx = new AudioContextCtor();
        }
        if (audioCtx.state === "suspended") {
          audioCtx.resume();
        }

        const now = audioCtx.currentTime;

        function burst(startTime, duration, freq, q, gainPeak) {
          const sampleCount = Math.floor(audioCtx.sampleRate * duration);
          const buffer = audioCtx.createBuffer(1, sampleCount, audioCtx.sampleRate);
          const data = buffer.getChannelData(0);
          for (let i = 0; i < sampleCount; i++) {
            const env = Math.pow(1 - i / sampleCount, 2.2);
            data[i] = (Math.random() * 2 - 1) * env;
          }

          const src = audioCtx.createBufferSource();
          src.buffer = buffer;

          const filter = audioCtx.createBiquadFilter();
          filter.type = "bandpass";
          filter.frequency.setValueAtTime(freq, startTime);
          filter.Q.setValueAtTime(q, startTime);

          const gain = audioCtx.createGain();
          gain.gain.setValueAtTime(0.001, startTime);
          gain.gain.exponentialRampToValueAtTime(gainPeak, startTime + 0.003);
          gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

          src.connect(filter);
          filter.connect(gain);
          gain.connect(audioCtx.destination);
          src.start(startTime);
          src.stop(startTime + duration + 0.01);
        }

        // Part 1: tight high-frequency mechanical shutter snap
        burst(now, 0.032, 3200, 1.4, 0.55);
        burst(now, 0.018, 6200, 2.0, 0.25);

        // Part 2: softer damped return click 45ms later
        burst(now + 0.045, 0.042, 1650, 1.2, 0.34);
      } catch {
        // Ignore audio errors if blocked by browser policy
      }
    }

    let flashEl = document.querySelector(".camera-flash");
    if (!flashEl) {
      flashEl = document.createElement("div");
      flashEl.className = "camera-flash";
      flashEl.setAttribute("aria-hidden", "true");
      document.body.appendChild(flashEl);
    }

    cameraBtn.addEventListener("click", () => {
      playShutterSound();

      // Tactile press pulse
      cameraBtn.classList.add("is-pressed");
      window.setTimeout(() => cameraBtn.classList.remove("is-pressed"), 140);

      // Soft lens glint + gentle flash pulse
      if (!prefersReducedMotion) {
        if (lensGlint) {
          lensGlint.classList.remove("is-glinting");
          void lensGlint.offsetWidth;
          lensGlint.classList.add("is-glinting");
        }
        flashEl.classList.remove("is-flashing");
        void flashEl.offsetWidth;
        flashEl.classList.add("is-flashing");
      }

      // Eject & develop a fresh Polaroid print
      polaroidCard.hidden = false;
      polaroidCard.classList.remove("is-printing");
      void polaroidCard.offsetWidth;
      polaroidCard.classList.add("is-printing");

      const hint = cameraBtn.querySelector(".camera-hint");
      if (hint) hint.textContent = "Tap to reprint";
      if (announce) {
        announce.textContent =
          "Polaroid printed: There's always tomorrow and it always gets better. — Ariana Grande";
      }
    });
  }

  // 7. Per-Letter Iridescent Hover Color (Headlines Only · Excluding Homepage Hero)
  function initHoverHeadlines(selector) {
    const headings = document.querySelectorAll(selector);
    headings.forEach((heading) => {
      if (heading.closest(".hero") || heading.dataset.hoverHeadline === "true") {
        return;
      }

      const plainText = (heading.textContent || "").replace(/\s+/g, " ").trim();
      if (!plainText) return;
      heading.setAttribute("aria-label", plainText);
      heading.dataset.hoverHeadline = "true";

      const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT, null);
      const textNodes = [];
      let current;
      while ((current = walker.nextNode())) {
        if (current.nodeValue && current.nodeValue.trim() !== "") {
          textNodes.push(current);
        }
      }

      textNodes.forEach((node) => {
        const frag = document.createDocumentFragment();
        const parts = node.nodeValue.split(/(\s+)/);
        parts.forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) {
            frag.appendChild(document.createTextNode(part));
            return;
          }
          const wordSpan = document.createElement("span");
          wordSpan.className = "headline-word";
          wordSpan.setAttribute("aria-hidden", "true");
          Array.from(part).forEach((ch) => {
            const charSpan = document.createElement("span");
            charSpan.className = "headline-char";
            charSpan.setAttribute("aria-hidden", "true");
            charSpan.textContent = ch;
            wordSpan.appendChild(charSpan);
          });
          frag.appendChild(wordSpan);
        });
        node.parentNode.replaceChild(frag, node);
      });
    });
  }

  initHoverHeadlines("main h1, main h2, main h3, footer h2, footer h3");

  // 8. Editorial Light / Dark Mode Toggle (persistent via localStorage)
  const themeToggle = document.getElementById("theme-toggle");
  if (themeToggle) {
    function syncThemeA11y(isDark) {
      themeToggle.setAttribute("aria-pressed", String(isDark));
      themeToggle.setAttribute(
        "aria-label",
        isDark ? "Switch to light mode" : "Switch to dark mode"
      );
      themeToggle.setAttribute(
        "title",
        isDark ? "Switch to light mode" : "Switch to dark mode"
      );
    }

    syncThemeA11y(document.documentElement.getAttribute("data-theme") === "dark");

    themeToggle.addEventListener("click", () => {
      const root = document.documentElement;
      const nextDark = root.getAttribute("data-theme") !== "dark";
      root.classList.add("theme-transitioning");
      if (nextDark) {
        root.setAttribute("data-theme", "dark");
        root.classList.add("dark");
      } else {
        root.removeAttribute("data-theme");
        root.classList.remove("dark");
      }
      try {
        localStorage.setItem("theme", nextDark ? "dark" : "light");
      } catch {}
      syncThemeA11y(nextDark);
      window.setTimeout(() => root.classList.remove("theme-transitioning"), 320);
    });
  }
})();
