import {
  renderInlineMarkdown,
  stripMarkdown,
} from "../../lib/markdownHelpers.js";

// --- DOM refs ---
const formWrapper = document.querySelector("[data-view]");
const editView = document.getElementById("edit-view");
const previewView = document.getElementById("preview-view");
const textarea = document.getElementById("post-content");
const charCount = document.getElementById("char-count");
const charRing = document.getElementById("char-percent-ring");
const contentError = document.getElementById("content-error");
const previewContent = document.getElementById("preview-content");
const previewActions = document.getElementById("preview-actions");
const successBanner = document.getElementById("success-banner");
const failBanner = document.getElementById("fail-banner");
const publishBtn = document.getElementById("publish-btn");
const editBtn = document.getElementById("edit-btn");
const boldMarkdownBtn = document.getElementById("bold-btn");
const italicMarkdownBtn = document.getElementById("italic-btn");

const LIMIT = 300;

let latestPostId = undefined;

const fieldTypes = {
  post: "content",
};

const errorFieldVisible = {
  [fieldTypes.post]: false,
};

function showFieldError(field, errorMsg) {
  const element = document.querySelector(`[data-field-error="${field}"`);

  if (!element) return;
  element.textContent = errorMsg;
  element.classList.remove("hidden");
  errorFieldVisible[field] = true;
}

function hideFieldError(field) {
  const element = document.querySelector(`[data-field-error="${field}"`);

  if (!element) return;
  element.classList.add("hidden");
  errorFieldVisible[field] = false;
}

function handlePublishError(errors) {
  const publishErrorContainer = failBanner.querySelector("#err__container");

  if (errors.length > 0) {
    publishErrorContainer.innerHTML = ""; // Empty default errors;

    errors.forEach((err) => {
      const { msg, path } = err;

      const element = document.createElement("span");
      element.dataset.fieldError = path;
      element.textContent = msg;

      publishErrorContainer.appendChild(element);
    });
  }

  failBanner.showModal();
}

function updateCount() {
  const len = textarea.value.length;
  charCount.textContent = `${len}/${LIMIT}`;
  charRing.textContent = `${Math.min(100, Math.round((len / LIMIT) * 100))}%`;
}

function reportPostValidity(isValid) {
  if (!isValid) {
    textarea.classList.add("animate-shake");
    textarea.dataset.validity = "invalid";
    setTimeout(() => {
      textarea.classList.remove("animate-shake");
    }, 500);
  } else {
    textarea.classList.remove("animate-shake");
    textarea.dataset.validity = "valid";
  }
}

function clearPostValidityReport() {
  textarea.dataset.validity = "default";
  textarea.classList.remove("animate-shake");
}

// --- Bold / Italic toolbar ---

function applyMarker(marker) {
  const value = textarea.value;

  if (value.length >= LIMIT) return;

  const start = textarea.selectionStart;
  const end = textarea.selectionEnd;
  const selected = value.slice(start, end);
  const before = value.slice(0, start);
  const after = value.slice(end);

  const trimmedSelected = selected.trim();

  const needsLeadingSpace = before.length > 0 && !/\s$/.test(before);
  const needsTrailingSpace = after.length > 0 && !/^\s/.test(after);

  const lead = needsLeadingSpace ? " " : "";
  const trail = needsTrailingSpace ? " " : "";

  const newValue =
    `${before}${lead}` +
    `${marker}${trimmedSelected}${marker}` +
    `${trail}${after}`;
  // Marker stays wrapped around actual text
  // Whitespace characters are stripped

  if (newValue.length > 300) {
    showFieldError(fieldTypes.post, "Cannot add markdown due to post length.");
    return;
  }
  textarea.value = newValue;

  // cursor placement
  const markerStart = before.length + lead.length;
  let cursorPos = 0;

  if (trimmedSelected.length === 0) {
    // place cursor between the two empty markers
    cursorPos = markerStart + marker.length;
  } else {
    cursorPos =
      markerStart + marker.length + trimmedSelected.length + marker.length;
  }

  textarea.setSelectionRange(cursorPos, cursorPos);
  textarea.focus();
  updateCount();
}

function showPreview() {
  const content = textarea.value.trim();
  if (content.length === 0) {
    showFieldError(fieldTypes.post, "Post content cannot be empty");
    return;
  }

  hideFieldError(fieldTypes.post);

  previewContent.innerHTML = renderInlineMarkdown(textarea.value);
  formWrapper.dataset.view = "preview";
  previewActions.classList.remove("hidden");
}

function showEdit() {
  formWrapper.dataset.view = "edit";
  textarea.focus();
}

async function publishPost(e) {
  e.preventDefault();

  publishBtn.disabled = true;
  editBtn.disabled = true;
  const originalText = publishBtn.textContent;
  publishBtn.textContent = "Loading...";

  try {
    const res = await fetch("/post/create", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ content: textarea.value }),
    });
    const data = await res.json();

    if (!res.ok) {
      handlePublishError(data.errors);
      return;
    }

    successBanner.showModal();
    latestPostId = data.postId;
  } catch (err) {
    console.error(err);
    handlePublishError([
      {
        path: "network",
        msg: "Failed to create post. Try again!",
      },
    ]);
  } finally {
    publishBtn.disabled = false;
    publishBtn.textContent = originalText;
    editBtn.disabled = false;
  }
}

function resetForm() {
  textarea.value = "";
  updateCount();
  successBanner.close();
  failBanner.close();
  showEdit();
}

boldMarkdownBtn.addEventListener("click", () => applyMarker("*"));

italicMarkdownBtn.addEventListener("click", () => applyMarker("_"));

document.getElementById("preview-btn").addEventListener("click", showPreview);
editBtn.addEventListener("click", showEdit);

publishBtn.addEventListener("click", publishPost);

document.getElementById("retry-btn").addEventListener("click", () => {
  failBanner.close();
  showEdit();
});

document
  .getElementById("new-post-btn-success")
  .addEventListener("click", resetForm);
document
  .getElementById("new-post-btn-fail")
  .addEventListener("click", resetForm);

textarea.addEventListener("input", updateCount);

textarea.addEventListener("input", (e) => {
  const value = e.currentTarget.value;

  const isValid = value.length > 0 && value.length < LIMIT;

  if (!isValid) {
    boldMarkdownBtn.disabled = true;
    italicMarkdownBtn.disabled = true;
  } else {
    boldMarkdownBtn.disabled = false;
    italicMarkdownBtn.disabled = false;
  }
});

textarea.addEventListener("blur", (e) => {
  const value = e.currentTarget.value;

  const isValid = value.length > 0 && value.length <= LIMIT;

  reportPostValidity(isValid);
});

textarea.addEventListener("focus", clearPostValidityReport);

document.querySelector("#view-post-btn").addEventListener("click", () => {
  successBanner.close();
  window.location.href = `/home?highlight=${latestPostId}`;
});

failBanner.addEventListener("click", (e) => {
  if (e.target === failBanner) {
    failBanner.classList.add("animate-shake");
  }
});

successBanner.addEventListener("click", (e) => {
  if (e.target === successBanner) {
    successBanner.classList.add("animate-shake");
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    e.preventDefault();
    if (failBanner.open) {
      failBanner.classList.add("animate-shake");
    }

    if (successBanner.open) {
      successBanner.classList.add("animate-shake");
    }
  }
});

failBanner.addEventListener("animationend", () => {
  failBanner.classList.remove("animate-shake");
});

successBanner.addEventListener("animationend", () => {
  successBanner.classList.remove("animate-shake");
});

updateCount();
