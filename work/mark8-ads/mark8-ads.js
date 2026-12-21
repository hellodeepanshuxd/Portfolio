// Easy-to-update live product URL for Case Study 02
const LIVE_PRODUCT_URL = "https://www.mark8iq.com/products/ads";

(() => {
  // Keep every live CTA link synced to LIVE_PRODUCT_URL
  document.querySelectorAll("[data-live-link]").forEach((el) => {
    el.setAttribute("href", LIVE_PRODUCT_URL);
  });

  // Gracefully display the hero live screenshot if hero-live-page.png exists
  const liveStage = document.getElementById("live-stage");
  const liveCoverImg = document.getElementById("live-cover-img");
  if (liveStage && liveCoverImg) {
    const probe = new Image();
    probe.onload = () => {
      liveCoverImg.hidden = false;
      liveStage.classList.add("has-cover");
    };
    probe.src = liveCoverImg.getAttribute("src") || "";
  }
})();
