function handleLatestUserPostHighlight() {
  const params = new URLSearchParams(window.location.search);
  const highlightId = params.get("highlight");

  if (highlightId) {
    const postEl = document.querySelector(`[data-post-id="${highlightId}"]`);
    if (postEl) {
      postEl.scrollIntoView({ behavior: "smooth", block: "center" });
      postEl.classList.add("post--highlight");

      // Clean the URL without triggering a reload
      window.history.replaceState({}, "", "/");
    }
  }
}

document.addEventListener("DOMContentLoaded", handleLatestUserPostHighlight);
