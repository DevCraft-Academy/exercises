const API_URL = "https://randomfox.ca/floof/";
const CACHE_DURATION = 5 * 60 * 1000;
const cache = new Map();

const button = document.querySelector("#load-fox");
const result = document.querySelector("#result");
const status = document.querySelector("#status");
const image = document.querySelector("#fox-image");

function showFox(data, source, message) {
  image.src = data.image;
  image.hidden = false;
  result.dataset.source = source;
  status.textContent = message;
}

button.addEventListener("click", async () => {
  const cached = cache.get(API_URL);

  if (cached && Date.now() - cached.savedAt < CACHE_DURATION) {
    showFox(cached.data, "cache", "Aus dem Cache geladen.");
    return;
  }

  button.disabled = true;
  status.textContent = "Fuchs wird geladen …";

  try {
    const response = await fetch(API_URL);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    if (typeof data?.image !== "string" || !data.image.startsWith("https://")) {
      throw new Error("Die API hat keine gültige Bildadresse geliefert.");
    }

    cache.set(API_URL, { data, savedAt: Date.now() });
    showFox(data, "network", "Frisch aus dem Netzwerk geladen.");
  } catch (error) {
    console.error("Fuchs konnte nicht geladen werden:", error);
    if (cached) {
      showFox(cached.data, "stale", "Anfrage fehlgeschlagen. Ein älteres Bild aus dem Cache wird angezeigt.");
    } else {
      result.dataset.source = "error";
      image.hidden = true;
      status.textContent = "Der Fuchs konnte nicht geladen werden. Bitte versuche es erneut.";
    }
  } finally {
    button.disabled = false;
  }
});