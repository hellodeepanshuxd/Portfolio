// Easy-to-update Figma Prototype URLs for Case Study 03
const FIGMA_PROTO_URL =
  "https://www.figma.com/proto/BniCkFRM1ulHZ7Fp1hwQX5?content-scaling=fixed&kind=proto&node-id=2140-23751&page-id=1959%3A6043&scaling=scale-down&starting-point-node-id=2140%3A23751&fuid=1292308537771690640";
const FIGMA_EMBED_URL =
  "https://www.figma.com/embed?embed_host=share&url=" +
  encodeURIComponent(FIGMA_PROTO_URL);

(() => {
  const stage = document.getElementById("ir-proto-stage");
  const preview = document.getElementById("ir-proto-preview");
  const embed = document.getElementById("ir-proto-embed");
  const iframeWrap = document.getElementById("ir-iframe-wrap");
  const skeleton = document.getElementById("ir-proto-skeleton");
  const coverImg = document.getElementById("ir-cover-img");
  const launchBtn = document.getElementById("ir-launch-btn");
  const modeBtns = document.querySelectorAll("[data-ir-mode]");

  // Keep every external Figma link synced to FIGMA_PROTO_URL
  document.querySelectorAll("[data-figma-link]").forEach((el) => {
    el.setAttribute("href", FIGMA_PROTO_URL);
  });

  // Gracefully display optional hero cover screenshot if present
  if (coverImg && stage) {
    const probe = new Image();
    probe.onload = () => {
      coverImg.hidden = false;
      stage.classList.add("has-cover");
    };
    probe.src = coverImg.getAttribute("src") || "";
  }

  function setMode(mode) {
    if (!stage || !preview || !embed || !iframeWrap) return;
    const isEmbed = mode === "embed";
    stage.dataset.mode = mode;
    preview.hidden = isEmbed;
    embed.hidden = !isEmbed;

    modeBtns.forEach((btn) => {
      const active = btn.dataset.irMode === mode;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    if (isEmbed) {
      iframeWrap.innerHTML = "";
      if (skeleton) skeleton.classList.remove("is-hidden");
      const iframe = document.createElement("iframe");
      iframe.src = FIGMA_EMBED_URL;
      iframe.title = "InstaRead Redesign — Interactive Figma Prototype";
      iframe.loading = "lazy";
      iframe.allowFullscreen = true;
      iframe.setAttribute("allowfullscreen", "");
      iframe.addEventListener("load", () => {
        if (skeleton) skeleton.classList.add("is-hidden");
      });
      iframeWrap.appendChild(iframe);
    } else {
      iframeWrap.innerHTML = "";
    }
  }

  modeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      setMode(btn.dataset.irMode || "preview");
    });
  });

  if (launchBtn) {
    launchBtn.addEventListener("click", () => {
      // On narrow mobile screens, open fullscreen directly in Figma for better ergonomics
      if (window.innerWidth <= 640) {
        window.open(FIGMA_PROTO_URL, "_blank", "noopener,noreferrer");
      } else {
        setMode("embed");
      }
    });
  }
})();
