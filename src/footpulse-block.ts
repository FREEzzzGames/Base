const FOOT_PULSE_CARD_ID = "footpulse";

function addFootPulseCard(): void {
  if (document.querySelector('[data-portal-card="' + FOOT_PULSE_CARD_ID + '"]')) return;
  const grid = document.querySelector<HTMLElement>('[data-home-grid="0"]');
  if (!grid) return;
  const card = document.createElement("a");
  card.className = "card home-card portal-block home-module-card home-module-footpulse";
  card.href = "./footpulse.html";
  card.dataset.portalCard = FOOT_PULSE_CARD_ID;
  card.dataset.portalBlock = FOOT_PULSE_CARD_ID;
  card.dataset.gridSize = "s";
  card.dataset.bentoAuto = "1";
  card.setAttribute("aria-label", "FOOTPULSE — Football Portal");
  card.innerHTML = `<svg class="tile-emblem" aria-hidden="true" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round">
    <circle cx="32" cy="32" r="28"/><path d="M32 20 44 29 39 43 25 43 20 29Z" fill="currentColor" fill-opacity=".26"/>
    <path d="M32 20V10L21 6M32 10 43 6M44 29 54 25 55 16M54 25 60 34M39 43 45 51 54 49M45 51 41 58M25 43 19 51 23 58M19 51 10 49M20 29 10 25 4 34M10 25 9 16"/>
  </svg><span class="home-card-title">FOOTPULSE</span>`;
  const firstModule = grid.querySelector<HTMLElement>('[data-portal-card="game"]');
  if (firstModule) grid.insertBefore(card, firstModule); else grid.append(card);

}

window.addEventListener("freezzz:portal-render", addFootPulseCard);
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", addFootPulseCard, { once: true });
} else {
  addFootPulseCard();
}
