const openTabBtns = document.querySelectorAll("button[data-toggle-tab]");
const tabContainerElements = document.querySelectorAll("[data-tab-name]");

function openTab(tabName) {
  tabContainerElements.forEach((tabContainerElm) => {
    if (tabContainerElm.dataset.tabName === tabName) {
      const tabState = tabContainerElm.dataset.tabState;

      if (tabState === "open") {
        tabContainerElm.dataset.tabState = "closed";
      } else {
        tabContainerElm.dataset.tabState = "open";
        tabContainerElm.scrollIntoView({ behavior: "smooth" });
      }
    } else {
      tabContainerElm.dataset.tabState = "closed";
    }
  });
}

openTabBtns.forEach((openTabBtn) => {
  openTabBtn.addEventListener("click", () => {
    const tabName = openTabBtn.dataset.toggleTab;
    openTab(tabName);
  });
});

function handleTabHighlight() {
  const params = new URLSearchParams(window.location.search);
  const tabName = params.get("tab");

  if (tabName) {
    const tabToggleBtn = document.querySelector(
      `[data-toggle-tab="${tabName}"]`
    );

    if (tabToggleBtn) {
      tabToggleBtn.scrollIntoView({ behavior: "smooth", block: "center" });
      tabToggleBtn.classList.add("animate-pulse-highlight");

      window.history.replaceState({}, "", "/about");

      tabToggleBtn.addEventListener(
        "animationend",
        () => {
          tabToggleBtn.classList.remove("animate-pulse-highlight");
        },
        {
          once: true,
        }
      );
    }
  }
}

document.addEventListener("DOMContentLoaded", handleTabHighlight);
