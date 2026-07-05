import { isEmailAddressValid } from "../lib/validators.js";

const emailInput = document.querySelector("input#email");
const passwordInput = document.querySelector("input#password");
const submitBtn = document.querySelector("button#submit");

const togglePasswordVisibilityCheckbox = document.querySelector("input#toggle");

const fieldErrVisible = {
  email: false,
  network: false,
  password: false,
};

function startFormSubmissionState() {
  emailInput.disabled = true;
  passwordInput.disabled = true;
  submitBtn.disabled = true;
  submitBtn.textContent = "Loading...";
}

function endFormSubmissionState() {
  emailInput.disabled = false;
  passwordInput.disabled = false;
  submitBtn.disabled = false;
}

function handleSubmissionSuccessful() {
  submitBtn.textContent = "Welcome!";
}

function handleSubmissionFailure() {
  submitBtn.textContent = "Failed!";
  submitBtn.classList.add("error");
  setTimeout(() => {
    submitBtn.classList.remove("error");
    submitBtn.textContent = "Submit";
  }, 800);
}

function showFieldError(field, errMessage) {
  const element = document.querySelector(`[data-error='${field}']`);

  if (!element) return;
  element.textContent = errMessage;
  element.classList.remove("hidden");
  fieldErrVisible[field] = true;
}

function reportInputValidity(inputField, isValid) {
  const input = document.querySelector(`[data-input='${inputField}']`);

  if (!input) return;
  if (isValid) {
    input.classList.remove("animate-shake");
    input.dataset.validity = "valid";
  } else {
    input.classList.add("animate-shake");
    input.dataset.validity = "invalid";
  }
}

function clearInputValidityReport(inputField) {
  const input = document.querySelector(`[data-input='${inputField}']`);

  if (!input) return;

  input.dataset.validity = "default";
  input.classList.remove("animate-shake");
}

function hideFieldError(field) {
  const element = document.querySelector(`[data-error='${field}']`);

  if (!element) return;

  element.classList.add("hidden");
  fieldErrVisible[field] = false;
}

function togglePasswordVisibility(visible) {
  if (visible) {
    passwordInput.type = "text";
    confirmPasswordInput.type = "text";
  } else {
    passwordInput.type = "password";
    confirmPasswordInput.type = "password";
  }

  togglePasswordVisibilityCheckbox.checked = visible;
}

function handleServerErrors(errors) {
  errors.forEach((error) => {
    showFieldError(error.path, error.msg);
  });
}

emailInput.addEventListener("focus", () => {
  if (fieldErrVisible.email) {
    hideFieldError("email");
  }

  clearInputValidityReport("email");
});

emailInput.addEventListener("input", () => {
  if (fieldErrVisible.email) hideFieldError("email");

  if (fieldErrVisible.network) hideFieldError("network");
});

emailInput.addEventListener("blur", (e) => {
  if (e.relatedTarget && e.relatedTarget.href) {
    return;
  }

  if (
    !emailInput.value ||
    (emailInput.value && !isEmailAddressValid(emailInput.value))
  ) {
    showFieldError("email", "Please enter a valid email address");
    reportInputValidity("email", false);
  } else {
    hideFieldError("email");
    reportInputValidity("email", true);
  }
});

passwordInput.addEventListener("blur", (e) => {
  if (e.relatedTarget && e.relatedTarget.href) {
    return;
  }

  if (!passwordInput.value) {
    showFieldError("password", "This field is required");
    reportInputValidity("password", false);
  } else {
    hideFieldError("password");
    reportInputValidity("password", true);
  }
});

passwordInput.addEventListener("focus", () => {
  if (fieldErrVisible.password) hideFieldError("password");

  clearInputValidityReport("password");
});

passwordInput.addEventListener("input", () => {
  if (fieldErrVisible.password) hideFieldError("password");

  if (fieldErrVisible.network) hideFieldError("network");
});

togglePasswordVisibilityCheckbox.addEventListener("change", (e) => {
  togglePasswordVisibility(e.currentTarget.checked);
});

submitBtn.addEventListener("click", async (e) => {
  e.preventDefault();

  let hasError = false;

  if (!emailInput.value || !isEmailAddressValid(emailInput.value)) {
    showFieldError("email", "Please enter a valid email address");
    reportInputValidity("email", false);
    hasError = true;
  }

  if (!passwordInput.value) {
    showFieldError("password", "Password is required");
    reportInputValidity("password", false);
    hasError = true;
  }

  if (hasError) return;
  startFormSubmissionState();

  try {
    const res = await fetch(`/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        email: emailInput.value,
        password: passwordInput.value,
      }),
    });
    const data = await res.json();

    if (res.ok && data.success) {
      handleSubmissionSuccessful();
      reportInputValidity("email", true);
      reportInputValidity("password", true);
      setTimeout(() => {
        window.location.href = data.redirectUrl;
      }, 800);
    } else if (!res.ok) {
      handleSubmissionFailure();
      handleServerErrors(data.errors);
      reportInputValidity("email", false);
      reportInputValidity("password", false);
      return;
    }
  } catch (error) {
    console.error(error);
    handleSubmissionFailure();
    showFieldError("network", "Something went wrong");
  } finally {
    endFormSubmissionState();
    clearInputValidityReport("email");
    clearInputValidityReport("password");
  }
});
