const deleteModal = document.querySelector("#delete-post");
const confirmDelete = deleteModal.querySelector("#confirm-post-deletion-btn");
const cancelDelete = deleteModal.querySelector("#cancel-post-deletion-btn");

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
      // TODO: Show error msg
      return;
    }
  } catch (error) {
    console.error(error);
    // TODO: show error msg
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
