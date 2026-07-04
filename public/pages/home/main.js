const deleteModal = document.querySelector("#delete-post");
const confirmDelete = deleteModal.querySelector("#confirm-post-deletion-btn");
const cancelDelete = deleteModal.querySelector("#cancel-post-deletion-btn");
const notifContainer = document.querySelector("#notif-container");
const notifClone = notifContainer.querySelector("[data-notif-clone]");

const notifTypes = {
  info: "info",
  error: "error",
  success: "success",
};

const notifTypesDetails = {
  [notifTypes.info]: {
    icon: "ℹ️",
    title: "info",
  },
  [notifTypes.error]: {
    icon: "",
    title: "error",
  },

  [notifTypes.success]: {
    icon: "",
    title: "success",
  },
};

const STATUS_CODES = {
  NOT_FOUND: "not_found",
  DELETED: "deleted",
  FORBIDDEN: "forbidden",
};

function dismissNotif(notif) {
  notif.dataset.notifShow = "false";
  setTimeout(() => {
    notif.remove();
  }, 300);
}

function showNotif(msg, type) {
  const notifDetails = notifTypesDetails[type];

  if (!notifDetails) return;

  const clone = notifClone.cloneNode(true); // Deep copy
  delete clone.dataset.notifClone;
  clone.dataset.notif = type;

  const headerElement = clone.querySelector("[data-notif-header]");
  headerElement.textContent = notifDetails.title;

  const msgElement = clone.querySelector("[data-notif-msg]");
  msgElement.textContent = msg;

  const progressBar = clone.querySelector("[data-notif-progress]");

  const closeBtn = clone.querySelector("[data-notif-close]");

  notifContainer.appendChild(clone);
  const duration = 4000;

  requestAnimationFrame(() => {
    clone.dataset.notifShow = "true";

    if (progressBar) {
      progressBar.style.transition = `transform ${duration}ms linear`;
      progressBar.style.transform = "scaleX(0)";
    }
  });

  const timer = setTimeout(() => {
    dismissNotif(clone);
  }, duration);

  clone.addEventListener("click", () => {
    clearTimeout(timer);
    dismissNotif(clone);
  });

  if (closeBtn) {
    closeBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      clearTimeout(timer);
      dismissNotif(clone);
    });
  }
}

function handleServerErrors(errors) {
  const defaultErrMsg = "Request failed, please try again!";
  const defaultType = notifTypes.error;

  errors.forEach((error) => {
    showNotif(error.msg || defaultErrMsg, error.type || defaultType);
  });
}

async function deletePost() {
  const postId = deleteModal.dataset.postId;

  if (!postId) return;

  try {
    const res = await fetch(`/post/${postId}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    });
    const data = await res.json();

    if (!res.ok) {
      console.error(data.errors);
      handleServerErrors(data.errors);
      return;
    }

    // Post confirmed deletion; now safe to update the DOM
    const postCard = document.querySelector(`[data-post-id="${postId}"]`);
    postCard?.remove();

    if (data.status === STATUS_CODES.NOT_FOUND) {
      showNotif("Post does not exist!", notifTypes.success);
    } else {
      showNotif("Post has been deleted!", notifTypes.success);
    }
  } catch (error) {
    console.error(error);
    handleServerErrors([
      {
        msg: error.msg || "Failed to delete post!",
        type: "error",
      },
    ]);
  } finally {
    deleteModal.dataset.postId = "";
    deleteModal.close();
  }
}

function openDeleteModal(postId) {
  if (!postId) return;

  deleteModal.dataset.postId = postId;
  deleteModal.showModal();
}

function activatePostActions() {
  const posts = document.querySelectorAll("[data-post-id]");

  posts.forEach((post) => {
    const editLink = post.querySelector(".edit-post");
    const deleteBtn = post.querySelector(".delete-post");
    const popover = post.querySelector(".popover");
    const toggleOptionsBtn = post.querySelector(".options-menu-btn");

    if (!toggleOptionsBtn) return;
    const postId = post.dataset.postId;

    const openPopover = () => {
      popover.classList.remove("hidden");
      requestAnimationFrame(() => popover.removeAttribute("data-closed"));
    };

    const closePopover = () => {
      popover.setAttribute("data-closed", "");
      setTimeout(() => popover.classList.add("hidden"), 75); // match data-leave:duration-75
    };

    const togglePopover = (e) => {
      e.stopPropagation();
      popover.hasAttribute("data-closed") ? openPopover() : closePopover();
    };

    toggleOptionsBtn.addEventListener("click", togglePopover);

    document.addEventListener("click", () => {
      closePopover();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closePopover();
      }
    });

    if (editLink) {
      editLink.href = `/post/${postId}/edit`;
    }

    if (deleteBtn) {
      deleteBtn.addEventListener("click", () => {
        openDeleteModal(postId);
      });
    }
  });
}

document.addEventListener("DOMContentLoaded", activatePostActions);

function handleLatestUserPostHighlight() {
  const params = new URLSearchParams(window.location.search);
  const highlightId = params.get("highlight");

  if (highlightId) {
    const postEl = document.querySelector(`[data-post-id="${highlightId}"]`);
    if (postEl) {
      postEl.scrollIntoView({ behavior: "smooth", block: "center" });
      postEl.classList.add("post--highlight");

      // Clean the URL without triggering a reload
      window.history.replaceState({}, "", "/home");
    }
  }
}

document.addEventListener("DOMContentLoaded", handleLatestUserPostHighlight);

confirmDelete.addEventListener("click", deletePost);

cancelDelete.addEventListener("click", () => {
  deleteModal.dataset.postId = "";
  deleteModal.close();
});
