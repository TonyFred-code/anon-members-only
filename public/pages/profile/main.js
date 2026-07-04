const showModalBtn = document.querySelector("button#logout-btn");
const logoutModal = document.querySelector("dialog#logout-modal");
const confirmLogoutBtn = logoutModal.querySelector("button#confirm");
const cancelLogoutBtn = logoutModal.querySelector("button#cancel");
const tabViewsContainer = document.querySelector("[data-view]");
const tabViewBtns = document.querySelectorAll("[data-show-view]");
const closeViewBtns = document.querySelectorAll("[data-close-view]");

function showLogoutModal() {
  logoutModal.showModal();
}

function closeLogoutModal() {
  logoutModal.close();
}

function changeView(viewName) {
  tabViewsContainer.dataset.view = viewName;
}

tabViewBtns.forEach((btn) => {
  const viewName = btn.dataset.showView;
  btn.addEventListener("click", () => {
    changeView(viewName);
  });
});

closeViewBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    changeView("options");
  });
});

showModalBtn.addEventListener("click", showLogoutModal);

cancelLogoutBtn.addEventListener("click", closeLogoutModal);

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    changeView("options");
    // Escape key always switches back to the options view
  }
});

changeView("options");
