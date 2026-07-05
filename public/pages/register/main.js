import { isEmailAddressValid } from "../lib/validators.js";

const emailInput = document.querySelector("input#email");

const passwordInput = document.querySelector("input#password");
const confirmPasswordInput = document.querySelector("input#confirm_password");
const passwordReqListContainer = document.querySelector(
  "div#container__req-list"
);
const togglePasswordVisibilityCheckbox = document.querySelector("input#toggle");

const usernamePreviewElement = document.querySelector("#username-preview");
const selectAdjectivesElement = document.querySelector("select#adjectives");
const selectNounsElement = document.querySelector("select#nouns");
const randomUsernameBtn = document.querySelector("button#random-username");
const avatarIconElement = document.querySelector(".avatar span");

const continueBtn = document.querySelector("button#continue-btn");
const previousRegStepBtn = document.querySelector("button#restart-reg");
const submitRegistrationBtn = document.querySelector("button#submit-reg");

const usernameInfoDialog = document.querySelector(
  "dialog#dialog__username-info"
);
const closeUsernameInfoDialogBtn = usernameInfoDialog.querySelector("button");
const openUsernameInfoDialogBtn = document.querySelector(
  "button#username_info"
);

let emailErrorVisible = false;
let emailCheckValid = false;
let emailAbortController = null;

const errorFieldVisible = {
  email: false,
  network: false,
  password: false,
  username: false,
  confirmPassword: false,
  adjectives: false,
  nouns: false,
};

function showFieldError(field, msg) {
  const element = document.querySelector(`[data-error='${field}']`);

  if (!element) return;
  element.textContent = msg;
  element.classList.remove("hidden");
  errorFieldVisible[field] = true;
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
    setTimeout(() => {
      input.classList.remove("animate-shake");
    }, 500);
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
  errorFieldVisible[field] = false;
}

function showSection(targetSection) {
  const element = document.querySelector(`[data-step='${targetSection}']`);

  if (!element) return;
  element.classList.remove("hidden");
}

function hideSection(targetSection) {
  const element = document.querySelector(`[data-step='${targetSection}']`);

  if (!element) return;
  element.classList.add("hidden");
}

const fieldToSection = {
  email: "step-1",
  username: "step-2",
  password: "step-1",
  network: "step-1",
  adjectives: "step-2",
  nouns: "step-2",
};

function handleServerErrors(errors) {
  const sectionsWithErrors = errors.map((err) => fieldToSection[err.path]);
  const targetSection = sectionsWithErrors.includes("step-1")
    ? "step-1"
    : "step-2";

  showSection(targetSection);
  hideSection(targetSection === "step-1" ? "step-2" : "step-1");

  errors.forEach((err) => {
    showFieldError(err.path, err.msg);
  });
}

function passwordsMatch() {
  return (
    confirmPasswordInput.value.length > 0 &&
    confirmPasswordInput.value === passwordInput.value
  );
}

function meetsPasswordStrengthRequirements(password) {
  // Min 8 characters long
  // must contain at least one upper case
  // must contain at least one lowercase characters
  // must contain at least one digit
  // must contain at least on symbol
  return (
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /[0-9]/.test(password) &&
    /[^A-Za-z0-9]/.test(password)
  );
}

function updateUsernamePreview() {
  const adjective = selectAdjectivesElement.value;
  const noun = selectNounsElement.value;
  const adjectiveContainer = usernamePreviewElement.querySelector(
    "#username_adjective"
  );
  const nounContainer = usernamePreviewElement.querySelector("#username_noun");

  adjectiveContainer.textContent = adjective;
  nounContainer.textContent = noun;
  avatarIconElement.textContent = `${adjective.charAt(0)}${noun.charAt(0)}`;
}

function pickRandomOption(selectEl) {
  const options = selectEl.options;
  const randomIndex = Math.floor(Math.random() * options.length);
  selectEl.selectedIndex = randomIndex;
}

function generateSuffix() {
  return Math.floor(1000 + Math.random() * 9000); // Last 4 digits of username
}

function updatePasswordReqVisibility() {
  const met = meetsPasswordStrengthRequirements(passwordInput.value);
  passwordReqListContainer.classList.toggle("hidden", met);
}

function updateRequirements(password) {
  toggleRequirement("req__length", password.length >= 8);
  toggleRequirement("req__upper", /[A-Z]/.test(password));
  toggleRequirement("req__lower", /[a-z]/.test(password));
  toggleRequirement("req__number", /[0-9]/.test(password));
  toggleRequirement("req__special", /[^A-Za-z0-9]/.test(password));
}

function toggleRequirement(id, met) {
  const el = document.getElementById(id);
  el.classList.toggle("met", met);
  el.classList.toggle("unmet", !met);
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

async function checkEmailUniqueAndValid(e) {
  if (e.relatedTarget && e.relatedTarget.href) {
    return;
  }

  const emailValid = isEmailAddressValid(emailInput.value);
  reportInputValidity("email", emailValid);

  if (!emailInput.value) {
    showFieldError("email", "This field is required");
    return;
  }

  if (!emailValid) {
    showFieldError("email", "Invalid email address");
    return;
  } else {
    clearInputValidityReport("email");
    hideFieldError("email");
  }

  emailAbortController = new AbortController();

  try {
    const res = await fetch(`/register/check-email?email=${emailInput.value}`, {
      signal: emailAbortController.signal,
    });
    const { taken } = await res.json();
    emailCheckValid = !taken;

    taken
      ? showFieldError("email", "Email is already in use!")
      : hideFieldError("email");

    reportInputValidity("email", !taken);
  } catch (error) {
    if (error.name === "AbortError") return; // Cancelled in-flight;
    showFieldError("email", error.message || "Email check failed");
    reportInputValidity("email", false);
    console.error(error);
  }
}

emailInput.addEventListener("focus", () => {
  emailAbortController?.abort(); // cancel in-flight request
  if (errorFieldVisible.email) {
    hideFieldError("email");
  }
  clearInputValidityReport("email");
});

emailInput.addEventListener("input", () => {
  if (!errorFieldVisible.email) return;

  hideFieldError("email");
});

emailInput.addEventListener("blur", checkEmailUniqueAndValid);

passwordInput.addEventListener("input", () => {
  if (confirmPasswordInput.value.length > 0) {
    if (!passwordsMatch()) {
      showFieldError("confirmPassword", "Passwords do not match");
    } else {
      hideFieldError("confirmPassword");
    }
  }

  updatePasswordReqVisibility();
  updateRequirements(passwordInput.value);
});

passwordInput.addEventListener("blur", (e) => {
  if (e.relatedTarget && e.relatedTarget.href) {
    return;
  }
  updatePasswordReqVisibility();
  const isStrongPassword = meetsPasswordStrengthRequirements(
    passwordInput.value
  );
  if (isStrongPassword) {
    hideFieldError("password");
  } else {
    showFieldError("password", "Enter a stronger password");
  }

  reportInputValidity("password", isStrongPassword);
  updateRequirements(passwordInput.value);
});

passwordInput.addEventListener("focus", () => {
  if (errorFieldVisible.password) {
    hideFieldError("password");
  }

  updatePasswordReqVisibility();
  updateRequirements(passwordInput.value);
  clearInputValidityReport("password");
});

confirmPasswordInput.addEventListener("input", () => {
  if (passwordInput.value.length > 0) {
    if (!passwordsMatch()) {
      showFieldError("confirmPassword", "Passwords do not match");
    } else {
      hideFieldError("confirmPassword");
    }
  }
});

confirmPasswordInput.addEventListener("focus", () => {
  if (errorFieldVisible.confirmPassword) {
    hideFieldError("confirmPassword");
  }

  clearInputValidityReport("confirmPassword");
});

confirmPasswordInput.addEventListener("blur", (e) => {
  if (e.relatedTarget && e.relatedTarget.href) {
    return;
  }
  const isStrongPassword = meetsPasswordStrengthRequirements(
    passwordInput.value
  );
  reportInputValidity("confirmPassword", isStrongPassword && passwordsMatch());
});

togglePasswordVisibilityCheckbox.addEventListener("change", (e) => {
  togglePasswordVisibility(e.currentTarget.checked);
});

continueBtn.addEventListener("click", () => {
  // not checking if email is unique
  // server will return the right error if the emailInput event listener is bypassed (e.g. curl type commands)
  const emailValid = isEmailAddressValid(emailInput.value);
  const passwordValid = meetsPasswordStrengthRequirements(passwordInput.value);
  const confirmPasswordMatch = passwordsMatch();

  let hasError = false;
  if (!emailValid) {
    showFieldError("email", "Please enter a valid email address");
    reportInputValidity("email", false);
    hasError = true;
  }

  if (!passwordInput.value) {
    showFieldError("password", "This field is required");
    hasError = true;
  } else if (!passwordValid) {
    showFieldError("password", "Please enter a strong password");
    hasError = true;
  }

  if (!confirmPasswordInput.value) {
    showFieldError("confirmPassword", "This field is required");
    hasError = true;
  } else if (!confirmPasswordMatch) {
    showFieldError("confirmPassword", "Passwords do not match");
    hasError = true;
  }

  reportInputValidity("password", passwordValid);
  reportInputValidity("confirmPassword", passwordValid && passwordsMatch);

  if (hasError) return;

  pickRandomOption(selectAdjectivesElement);
  pickRandomOption(selectNounsElement);
  updateUsernamePreview();
  showSection("step-2");
  hideSection("step-1");
  togglePasswordVisibility(false);
});

previousRegStepBtn.addEventListener("click", () => {
  showSection("step-1");
  hideSection("step-2");
  togglePasswordVisibility(false);
});

selectAdjectivesElement.addEventListener("change", () => {
  updateUsernamePreview();
});

selectNounsElement.addEventListener("change", () => {
  updateUsernamePreview();
});

randomUsernameBtn.addEventListener("click", () => {
  pickRandomOption(selectAdjectivesElement);
  pickRandomOption(selectNounsElement);
  updateUsernamePreview();
});

submitRegistrationBtn.addEventListener("click", async (e) => {
  e.preventDefault();

  hideFieldError("username");
  hideFieldError("network");
  hideFieldError("adjectives");
  hideFieldError("nouns");

  const emailAddress = emailInput.value;
  const password = passwordInput.value;
  const adjective = selectAdjectivesElement.value;
  const noun = selectNounsElement.value;

  const emailValid = isEmailAddressValid(emailAddress);
  const passwordValid = meetsPasswordStrengthRequirements(password);
  const confirmPasswordMatch = passwordsMatch();

  let hasError = false;
  if (!emailValid) {
    showFieldError("email", "Please enter a valid email address");
    reportInputValidity("email", false);
    hasError = true;
  }

  if (!passwordInput.value) {
    showFieldError("password", "This field is required");
    hasError = true;
  } else if (!passwordValid) {
    showFieldError("password", "Please enter a strong password");
    hasError = true;
  }

  if (!confirmPasswordInput.value) {
    showFieldError("confirmPassword", "This field is required");
    hasError = true;
  } else if (!confirmPasswordMatch) {
    showFieldError("confirmPassword", "Passwords do not match");
    hasError = true;
  }

  reportInputValidity("password", passwordValid);
  reportInputValidity("confirmPassword", passwordValid && passwordsMatch);

  if (hasError) {
    hideSection("step-2");
    showSection("step-1"); // Ensures email+password error is in view
    return;
  }

  if (!adjective) {
    showFieldError("adjectives", "Adjective selection is required");
    reportInputValidity("adjectives", false);
    hasError = true;
  }

  if (!noun) {
    showFieldError("nouns", "Noun selection is required");
    reportInputValidity("nouns", false);
    hasError = true;
  }

  if (hasError) return;

  try {
    const res = await fetch(`/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        email: emailAddress,
        adjectives: adjective,
        nouns: noun,
        password,
      }),
    });

    if (res.redirected) {
      window.location.href = res.url; // follow the server's redirect
    } else if (!res.ok) {
      const data = await res.json();
      handleServerErrors(data.errors);
      return;
    }
  } catch (error) {
    showFieldError("network", "Something went wrong. Please try again.");
    console.error(error);
  }
});

openUsernameInfoDialogBtn.addEventListener("click", () => {
  usernameInfoDialog.showModal();
});

closeUsernameInfoDialogBtn.addEventListener("click", () => {
  usernameInfoDialog.close();
});

showSection("step-1");
updateUsernamePreview();
