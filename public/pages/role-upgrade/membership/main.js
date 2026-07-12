const submitBtn = document.querySelector("button#submit-btn");
const referralCodeValueElm = document.querySelector(
  "input#referral-code-value"
);
const inputInfoElm = document.querySelector("span[data-field-info]");

const submitSuccessModal = document.querySelector(
  "dialog#submit-success-modal"
);
const submitErrorModal = document.querySelector("dialog#submit-error-modal");
const retryBtn = submitErrorModal.querySelector("[data-submit-error-retry]");

const infoModalElm = document.querySelector("dialog#info-modal");
const showInfoModalElm = document.querySelector("button#help-btn");
const closeInfoModalElm = document.querySelector("button#close-info-modal-btn");

const REFERRAL_STATUS_CODES = {
  ALREADY_MEMBER: "already_member",
  SUCCESS: "success",
  INVALID_OR_EXHAUSTED_CODE: "invalid_or_exhausted_code",
  FAILED: "failed",
};

const submitErrorTypes = {
  [REFERRAL_STATUS_CODES.ALREADY_MEMBER]: {
    retry: false,
    heading: "You're already a member",
    body: "No need to enter a code - your account already has member access.",
  },
  [REFERRAL_STATUS_CODES.INVALID_OR_EXHAUSTED_CODE]: {
    retry: true,
    heading: "That code didn't work",
    body: "This referral code is invalid or has already reached its usage limit. Check the code and try again!",
  },
  [REFERRAL_STATUS_CODES.FAILED]: {
    retry: true,
    heading: "Something went wrong",
    body: "We couldn't process your request. Try again in a moment.",
  },
};

const MAX_CHAR_LENGTH = 6;
function isValidInput(value, currentIndex) {
  let valid = false;
  switch (currentIndex % 2) {
    // Odd index takes digits
    case 1:
      valid = /[2-9]/.test(value);
      break;
    // Even index takes letters
    case 0:
      valid = /[A-HJKMNP-Z]/.test(value);
      break;
  }

  return valid;
}

function handleRetry() {
  const inputs = document.querySelectorAll("input:not(#referral-code-value)");

  inputs.forEach((input) => {
    input.value = "";
  });

  referralCodeValueElm.value = "";
  submitErrorModal.close();
  inputs[0].focus();
}

function showSubmissionError(status) {
  const { heading, back, body, retry } = submitErrorTypes[status];

  const headingElm = submitErrorModal.querySelector(
    "[data-submit-error-heading]"
  );
  headingElm.textContent = heading;

  const bodyElm = submitErrorModal.querySelector("[data-submit-error-body]");
  bodyElm.textContent = body;

  const actionBtnGroupElm = submitErrorModal.querySelector(
    "[data-submit-error-btn-group]"
  );

  actionBtnGroupElm.dataset.hasRetry = retry;

  retryBtn.classList.toggle("hidden", !retry);

  submitErrorModal.showModal();
}

function showInputInfo(currentIndex) {
  let msg;
  switch (currentIndex % 2) {
    case 0:
      msg =
        "This field takes only letters. Excluding O, I and L (case insensitive)";
      break;
    case 1:
      msg = "This field takes only digits. Excluding 0 and 1";
      break;
    default:
      msg = "Enter 6-character referral code";
      break;
  }

  inputInfoElm.textContent = msg;
  inputInfoElm.classList.remove("hidden");
}

function clearInputInfo() {
  inputInfoElm.classList.add("hidden");
}

function initReferralCodeInputs() {
  const inputs = document.querySelectorAll("input:not(#referral-code-value)");

  const updateHiddenField = () => {
    let value = "";
    inputs.forEach((input) => {
      value += input.value;
    });

    referralCodeValueElm.value = value;
  };

  const focusNext = (inputElements, currentIndex) => {
    const nextElement =
      currentIndex < inputElements.length - 1
        ? inputElements[currentIndex + 1]
        : inputElements[currentIndex];

    nextElement.focus();
    nextElement.select();
  };

  const focusPrev = (inputElements, currentIndex) => {
    const prevElement =
      currentIndex > 0
        ? inputElements[currentIndex - 1]
        : inputElements[currentIndex];

    prevElement.focus();
    prevElement.select();
  };

  const focusIndex = (inputElements, index) => {
    const element =
      index < inputElements.length
        ? inputElements[index]
        : inputElements[inputElements.length - 1];

    element.focus();
    element.select();
  };

  const setInputValue = (inputElement, value) => {
    inputElement.value = value;
  };

  const clearInputValue = (inputElement) => {
    inputElement.value = "";
  };

  const handleInvalidInput = (inputElement) => {
    inputElement.dataset.validity = "invalid";
    inputElement.classList.add("animate-shake");
    clearInputValue(inputElement);

    inputElement.addEventListener("animationend", () => {
      inputElement.dataset.validity = "default";
      inputElement.classList.remove("animate-shake");
    });
  };

  const handleSingleValueInput = (
    inputElement,
    value,
    currentIndex,
    inputElements
  ) => {
    if (!isValidInput(value, currentIndex)) {
      handleInvalidInput(inputElement);
      return;
    }

    setInputValue(inputElement, value);
    focusNext(inputElements, currentIndex);
    return currentIndex;
  };

  const handleMultiValueInput = (value, currentIndex, inputElements) => {
    if (!value) return;

    const valueLength = value.length;

    let endIndex = -1;
    const inputsToUpdate = Array.from(inputElements).slice(
      currentIndex,
      Math.min(currentIndex + valueLength - 1, inputElements.length - 1) + 1
    );

    for (let i = 0; i < inputsToUpdate.length; i++) {
      const inputElement = inputsToUpdate[i];
      const originalPosition = i + currentIndex;
      endIndex = originalPosition;

      if (!isValidInput(value[i], originalPosition)) {
        handleInvalidInput(inputElement);
        return;
      }

      setInputValue(inputElement, value[i]);
    }

    focusIndex(inputElements, endIndex + 1);
    return endIndex;
  };

  const handleInput = (inputElement, value, currentIndex, inputElements) => {
    if (!value || value.length === 0) return;

    const inputValue = value.toUpperCase();
    const lastWriteIndex = handleSingleValueInput(
      inputElement,
      inputValue,
      currentIndex,
      inputElements
    );

    updateHiddenField();

    if (
      lastWriteIndex === MAX_CHAR_LENGTH - 1 &&
      referralCodeValueElm.value.length === MAX_CHAR_LENGTH
    ) {
      submitBtn.focus();
    }
  };

  const handlePaste = (e, currentIndex, inputElements) => {
    e.preventDefault();

    const value = (e.clipboardData || window.clipboardData).getData("text");

    const lastWriteIndex = handleMultiValueInput(
      value,
      currentIndex,
      inputElements
    );

    updateHiddenField();

    if (
      lastWriteIndex === MAX_CHAR_LENGTH - 1 &&
      referralCodeValueElm.value.length === MAX_CHAR_LENGTH
    ) {
      submitBtn.focus();
    }
  };

  const handleKeydown = (e, inputElement, currentIndex, inputElements) => {
    const key = e.key;
    if (key === "Delete" || key === "Backspace") {
      e.preventDefault();
      if (inputElement.value !== "") {
        clearInputValue(inputElement);
        updateHiddenField();
        return;
      }

      focusPrev(inputElements, currentIndex);
    }

    if (key === "ArrowLeft") {
      e.preventDefault();
      focusPrev(inputElements, currentIndex);
    }

    if (key === "ArrowRight") {
      e.preventDefault();
      focusNext(inputElements, currentIndex);
    }
  };

  inputs.forEach((input, index) => {
    input.addEventListener("input", (e) => {
      handleInput(input, e.data, index, inputs);
    });

    input.addEventListener("paste", (e) => {
      handlePaste(e, index, inputs);
    });

    input.addEventListener("keydown", (e) => {
      handleKeydown(e, input, index, inputs);
    });

    input.addEventListener("focus", (e) => {
      e.target.select();

      showInputInfo(index);
    });
  });
}

async function handleSubmit(e) {
  e.preventDefault();

  const referralCode = referralCodeValueElm.value;

  submitBtn.textContent = "Verifying...";
  submitBtn.disabled = true;

  try {
    const res = await fetch("/upgrade/member", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ referralCode }),
    });
    const data = await res.json();

    if (!res.ok) {
      console.error(data.errors);
      showSubmissionError(data.status || REFERRAL_STATUS_CODES.FAILED);
      return;
    }

    submitSuccessModal.showModal();
  } catch (error) {
    console.error(error);
    showSubmissionError(REFERRAL_STATUS_CODES.FAILED);
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "submit";
  }
}

submitBtn.addEventListener("click", handleSubmit);

submitBtn.addEventListener("focus", () => {
  clearInputInfo();
});

document.addEventListener("DOMContentLoaded", initReferralCodeInputs);

document.addEventListener("keydown", (e) => {
  const key = e.key;

  if (key === "Escape") {
    if (submitSuccessModal.open) {
      e.preventDefault();
      submitSuccessModal.classList.add("animate-shake");
    }

    if (submitErrorModal.open) {
      e.preventDefault();
      submitErrorModal.classList.add("animate-shake");
    }
  }
});

submitSuccessModal.addEventListener("animationend", () => {
  submitSuccessModal.classList.remove("animate-shake");
});

submitErrorModal.addEventListener("animationend", () => {
  submitErrorModal.classList.remove("animate-shake");
});

retryBtn.addEventListener("click", handleRetry);

showInfoModalElm.addEventListener("click", () => {
  infoModalElm.showModal();
});

infoModalElm.addEventListener("click", (e) => {
  if (e.target === infoModalElm) {
    infoModalElm.close();
  }
});

closeInfoModalElm.addEventListener("click", () => {
  infoModalElm.close();
});

// show default input info message
showInputInfo(-1);
