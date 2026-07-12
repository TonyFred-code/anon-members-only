const showModalBtn = document.querySelector("button#logout-btn");
const logoutModal = document.querySelector("dialog#logout-modal");
const confirmLogoutBtn = logoutModal.querySelector("button#confirm-logout");
const cancelLogoutBtn = logoutModal.querySelector("button#cancel-logout");
const tabViewsContainer = document.querySelector("[data-view]");
const tabViewBtns = document.querySelectorAll("[data-show-view]");
const closeViewBtns = document.querySelectorAll("[data-close-view]");

const notifContainer = document.querySelector("#notif-container");
const notifTemplate = document.getElementById("notif-template");

const deletePostModal = document.querySelector("dialog#delete-post");
const confirmPostDelete = deletePostModal.querySelector(
  "#confirm-post-deletion-btn"
);
const cancelPostDelete = deletePostModal.querySelector(
  "#cancel-post-deletion-btn"
);

const deleteAccountModal = document.querySelector(
  "dialog#delete-account-modal"
);
const deleteAccountFormElements =
  deleteAccountModal.querySelector("form").elements;

const confirmDeleteAccountBtn = deleteAccountModal.querySelector(
  "button#confirm-delete-account"
);
const cancelDeleteAccountBtn = deleteAccountModal.querySelector(
  "button#cancel-delete-account"
);
const showDeleteAccountModalBtn = document.querySelector(
  "button#delete-account-btn"
);
const deleteAccountErrElm = deleteAccountModal.querySelector(
  "[data-delete-account-error='password']"
);

const deleteAccountSuccessModal = document.querySelector(
  "dialog#delete-account-success"
);

const deleteAllPostsModal = document.querySelector(
  "dialog#delete-all-posts-modal"
);
const deleteAllPostsFormElements =
  deleteAllPostsModal.querySelector("form").elements;
const confirmDeleteAllPostsBtn = deleteAllPostsModal.querySelector(
  "button#confirm-delete-all-posts"
);
const cancelDeleteAllPostsBtn = deleteAllPostsModal.querySelector(
  "button#cancel-delete-all-posts"
);
const showDeleteAllPostsModalBtn = document.querySelector(
  "button#delete-all-posts-btn"
);
const deleteAllPostsErrElm = deleteAllPostsModal.querySelector(
  "[data-delete-all-posts-error]"
);
const deleteAllPostsSuccessModal = document.querySelector(
  "dialog#delete-all-posts-success"
);

const referralCodeModal = document.querySelector("dialog#referral-code-modal");

const STATUS_CODES = {
  NOT_FOUND: "not_found",
  DELETED: "deleted",
  FORBIDDEN: "forbidden",
};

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

function showLogoutModal() {
  logoutModal.showModal();
}

function closeLogoutModal() {
  logoutModal.close();
}

function changeView(viewName) {
  tabViewsContainer.dataset.view = viewName;
}

function dismissNotif(notif) {
  notif.dataset.notifShow = "false";
  setTimeout(() => {
    notif.remove();
  }, 300);
}

function showNotif(msg, type) {
  const notifDetails = notifTypesDetails[type];

  if (!notifDetails) return;

  const clone = notifTemplate.content.cloneNode(true).firstElementChild; // Deep copy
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

function openDeletePostModal(postId) {
  if (!postId) return;

  deletePostModal.dataset.postId = postId;
  deletePostModal.showModal();
}

function activatePostActions() {
  const posts = document.querySelectorAll("[data-post-id]");

  posts.forEach((post) => {
    const deleteBtn = post.querySelector(".delete-post");
    const postId = post.dataset.postId;

    deleteBtn.addEventListener("click", () => {
      openDeletePostModal(postId);
    });
  });
}

function handleServerErrors(errors) {
  const defaultErrMsg = "Request failed, please try again!";
  const defaultType = notifTypes.error;

  errors.forEach((error) => {
    showNotif(error.msg || defaultErrMsg, error.type || defaultType);
  });
}

function updatePostsContainer(postId) {
  const postCard = document.querySelector(`[data-post-id="${postId}"]`);
  const postsContainer = postCard?.parentElement;
  postCard?.remove();

  if (
    postsContainer &&
    postsContainer.querySelectorAll("[data-post-id]").length === 0
  ) {
    // All posts has been deleted;
    const emptyPost = document.createElement("p");
    emptyPost.textContent = "You have no posts";
    const createPostLink = document.createElement("a");
    createPostLink.textContent = "create post";
    createPostLink.href = "/post/create";

    postsContainer.appendChild(emptyPost);
    postsContainer.appendChild(createPostLink);
  }
}

async function deletePost() {
  const postId = deletePostModal.dataset.postId;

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
    updatePostsContainer(postId);

    if (data.status === STATUS_CODES.NOT_FOUND) {
      showNotif("Post does not exist!", notifTypes.success);
    } else {
      showNotif("Post has been deleted!", notifTypes.success);
    }
  } catch (error) {
    console.error(error);
    handleServerErrors([
      {
        msg: error.message || "Failed to delete post!",
        type: "error",
      },
    ]);
  } finally {
    deletePostModal.dataset.postId = "";
    deletePostModal.close();
  }
}

function handleDeleteAccountError(msg) {
  deleteAccountErrElm.textContent = msg;
  deleteAccountErrElm.classList.remove("hidden");
}

function clearDeleteAccountErr() {
  deleteAccountErrElm.classList.add("hidden");
}

function handleDeleteAllPostsError(msg) {
  deleteAllPostsErrElm.textContent = msg;
  deleteAllPostsErrElm.classList.remove("hidden");
}

function clearDeleteAllPostsError() {
  deleteAllPostsErrElm.classList.add("hidden");
}

function handleAllPostsDeleteSuccess(statusType, deleteCount) {
  deleteAllPostsModal.close();
  deleteAllPostsSuccessModal.showModal();

  const msgContainer = deleteAllPostsSuccessModal.querySelector(
    "[data-msg-container]"
  );
  let msg;
  if (deleteCount === 0 && statusType === "no_posts") {
    msg = "You had no posts to delete.";
  } else {
    msg = "Your posts have been deleted.";
  }

  msgContainer.textContent = msg;
}

function handleDeleteAccountSuccess() {
  deleteAccountModal.close();
  deleteAccountSuccessModal.showModal();
}

function togglePasswordVisibility(visible, passwordInput, toggleCheckbox) {
  if (visible) {
    passwordInput.type = "text";
  } else {
    passwordInput.type = "password";
  }

  toggleCheckbox.checked = visible;
}

async function handleDeleteAccount(e) {
  e.preventDefault();

  const password = deleteAccountFormElements.password.value;

  if (!password) {
    handleDeleteAccountError("Password is required!");
    return;
  }

  deleteAccountFormElements.password.disabled = true;
  confirmDeleteAccountBtn.disabled = true;
  confirmDeleteAccountBtn.textContent = "Loading...";

  try {
    const res = await fetch("/account", {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ password }),
    });
    const data = await res.json();

    if (!res.ok || (data.errors && data.errors.length > 0)) {
      console.error(data.errors[0]);

      if (data.status === "demo_restricted") {
        deleteAccountModal.close();
        showNotif(data.errors[0].msg, notifTypes.info);
        return;
      }

      handleDeleteAccountError(
        data.errors[0]?.msg || "Failed to delete your account. Please try again"
      );
      return;
    }

    handleDeleteAccountSuccess();
  } catch (error) {
    console.error(error);
    handleDeleteAccountError(
      error.message || "Request failed. Please try again!"
    );
  } finally {
    confirmDeleteAccountBtn.textContent = "delete";
    confirmDeleteAccountBtn.disabled = false;
  }
}

async function handleDeleteAllPosts(e) {
  e.preventDefault();

  const password = deleteAllPostsFormElements.password.value;

  if (!password) {
    handleDeleteAllPostsError("Password is required");
    return;
  }

  deleteAllPostsFormElements.password.disabled = true;
  confirmDeleteAllPostsBtn.disabled = true;
  confirmDeleteAllPostsBtn.textContent = "Loading...";

  try {
    const res = await fetch("/posts/delete", {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ password }),
    });
    const data = await res.json();

    if (!res.ok || (data.errors && data.errors.length > 0)) {
      if (data?.status === "demo_restricted") {
        deleteAllPostsModal.close();
        showNotif(data.errors[0].msg, notifTypes.info);
        return;
      }

      handleDeleteAllPostsError(
        data.errors[0]?.msg ||
          "Failed to delete all your posts. Please try again"
      );
      return;
    }

    handleAllPostsDeleteSuccess(data.status, data.deletedPostsCount);
  } catch (error) {
    console.error(error);
    handleDeleteAllPostsError(
      error.message || "Request failed. Please try again!"
    );
  } finally {
    deleteAllPostsFormElements.password.disabled = false;
    deleteAllPostsFormElements.password.value = "";
    confirmDeleteAllPostsBtn.textContent = "Delete";
    confirmDeleteAllPostsBtn.disabled = false;
  }
}

document.addEventListener("DOMContentLoaded", activatePostActions);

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
    if (deletePostModal.open) {
      deletePostModal.close();
      return; // Only close modal if open without view change
    }

    if (referralCodeModal && referralCodeModal.open) {
      referralCodeModal.close();
      return;
    }

    if (deleteAccountModal.open) {
      deleteAccountModal.close();
      return;
    }

    if (deleteAllPostsModal.open) {
      deleteAllPostsModal.close();
      return;
    }

    changeView("options");
    // Escape key always switches back to the options view
  }
});

if (referralCodeModal) {
  referralCodeModal.addEventListener("click", (e) => {
    if (e.target === referralCodeModal) {
      referralCodeModal.close();
    } // Close modal when clicking the backdrop
  });
}

deletePostModal.addEventListener("click", (e) => {
  if (e.target === deletePostModal) {
    deletePostModal.close();
    // Close modal when clicking the backdrop
  }
});

confirmPostDelete.addEventListener("click", deletePost);

cancelPostDelete.addEventListener("click", () => {
  deletePostModal.dataset.postId = "";
  deletePostModal.close();
});

confirmDeleteAccountBtn.addEventListener("click", handleDeleteAccount);

confirmDeleteAllPostsBtn.addEventListener("click", handleDeleteAllPosts);

showDeleteAccountModalBtn.addEventListener("click", () => {
  deleteAccountModal.showModal();
});

deleteAccountModal.addEventListener("click", (e) => {
  if (e.target === deleteAccountModal) {
    deleteAccountModal.close();
  }
});

deleteAccountModal.addEventListener("close", () => {
  deleteAccountFormElements.password.value = "";
  confirmDeleteAccountBtn.textContent = "delete";
  confirmDeleteAccountBtn.disabled = false;
});

cancelDeleteAccountBtn.addEventListener("click", () => {
  deleteAccountModal.close();
});

deleteAccountSuccessModal
  .querySelector("button")
  .addEventListener("click", () => {
    deleteAccountSuccessModal.close();
  });

deleteAccountSuccessModal.addEventListener("click", (e) => {
  if (e.target === deleteAccountSuccessModal) {
    deleteAccountSuccessModal.classList.add("animate-shake");
    deleteAccountSuccessModal.addEventListener(
      "animationend",
      () => {
        deleteAccountSuccessModal.classList.remove("animate-shake");
      },
      {
        once: true,
      }
    );
  }
});

deleteAccountSuccessModal.addEventListener("close", () => {
  window.location.href = "/";
});

deleteAccountFormElements.toggle.addEventListener("change", (e) => {
  togglePasswordVisibility(
    e.currentTarget.checked,
    deleteAccountFormElements.password,
    deleteAccountFormElements.toggle
  );
});

deleteAccountFormElements.password.addEventListener("focus", () => {
  clearDeleteAccountErr();
});

deleteAllPostsFormElements.toggle.addEventListener("change", (e) => {
  togglePasswordVisibility(
    e.currentTarget.checked,
    deleteAllPostsFormElements.password,
    deleteAllPostsFormElements.toggle
  );
});

deleteAllPostsFormElements.password.addEventListener("focus", () => {
  clearDeleteAllPostsError();
});

deleteAllPostsSuccessModal.addEventListener("close", () => {
  window.location.reload();
});

deleteAllPostsSuccessModal.addEventListener("click", (e) => {
  if (e.target === deleteAllPostsSuccessModal) {
    deleteAllPostsSuccessModal.close();
  }
});

deleteAllPostsSuccessModal
  .querySelector("button")
  .addEventListener("click", () => {
    deleteAllPostsSuccessModal.close();
  });

showDeleteAllPostsModalBtn.addEventListener("click", () => {
  deleteAllPostsModal.showModal();
});

cancelDeleteAllPostsBtn.addEventListener("click", () => {
  deleteAllPostsModal.close();
});

changeView("options");
