// Easy-to-update Figma Make URLs for Case Study 01
const FIGMA_MAKE_URL =
  "https://www.figma.com/make/m6AN1wQ7ZQqDybmWEpaEvD/Salon-Booking-Assistant?code-node-id=0-6&p=f&t=6jQZwwh7eOAw1FUA-0&fullscreen=1";
const EMBED_URL = ""; // Optional: paste a published .figma.site URL here for automatic live inline mode

(() => {
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  // 0. Hero Interactive Prototype Showcase (Preview ↔ Inline Embed)
  const protoStage = document.getElementById("proto-stage");
  const protoPreview = document.getElementById("proto-preview");
  const protoEmbed = document.getElementById("proto-embed");
  const protoIframeWrap = document.getElementById("proto-iframe-wrap");
  const protoSkeleton = document.getElementById("proto-skeleton");
  const protoCoverImg = document.getElementById("proto-cover-img");
  const protoModeBtns = document.querySelectorAll("[data-proto-mode]");

  // Keep all external CTA links synced to FIGMA_MAKE_URL
  ["proto-fullscreen-link", "proto-launch-link", "proto-fallback-link"].forEach(
    (id) => {
      const link = document.getElementById(id);
      if (link) link.href = FIGMA_MAKE_URL;
    }
  );

  // Gracefully show optional cover screenshot if hero-mockup.png exists
  if (protoCoverImg && protoStage) {
    const coverProbe = new Image();
    coverProbe.onload = () => {
      protoCoverImg.hidden = false;
      protoStage.classList.add("has-cover");
    };
    coverProbe.src = protoCoverImg.getAttribute("src") || "";
  }

  function mountPrototypeIframe(url) {
    if (!protoIframeWrap) return;
    protoIframeWrap.innerHTML = "";
    if (protoSkeleton) protoSkeleton.classList.remove("is-hidden");

    const iframe = document.createElement("iframe");
    iframe.src = url;
    iframe.title = "Salon Booking Assistant — Interactive Prototype";
    iframe.loading = "lazy";
    iframe.allowFullscreen = true;
    iframe.setAttribute("allowfullscreen", "");
    iframe.addEventListener("load", () => {
      if (protoSkeleton) protoSkeleton.classList.add("is-hidden");
    });
    protoIframeWrap.appendChild(iframe);
  }

  function setProtoMode(mode) {
    if (!protoStage || !protoPreview || !protoEmbed) return;
    const isEmbed = mode === "embed";
    protoStage.dataset.mode = mode;
    protoPreview.hidden = isEmbed;
    protoEmbed.hidden = !isEmbed;

    protoModeBtns.forEach((btn) => {
      const active = btn.dataset.protoMode === mode;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    if (isEmbed) {
      mountPrototypeIframe(EMBED_URL || FIGMA_MAKE_URL);
    } else if (protoIframeWrap) {
      protoIframeWrap.innerHTML = "";
    }
  }

  if (protoModeBtns.length > 0) {
    protoModeBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        setProtoMode(btn.dataset.protoMode || "preview");
      });
    });

    // If EMBED_URL is populated, default directly into Live Inline Mode
    if (EMBED_URL.trim() !== "") {
      setProtoMode("embed");
    }
  }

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

  // 5. Per-Letter Iridescent Hover Color (Headlines Only)
  function initHoverHeadlines(selector) {
    const headings = document.querySelectorAll(selector);
    headings.forEach((heading) => {
      if (heading.dataset.hoverHeadline === "true") return;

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

  // 6. Editorial Light / Dark Mode Toggle (persistent via localStorage)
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
