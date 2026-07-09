const submitBtn = document.querySelector("button#submit-btn");
const resetBtn = document.querySelector("button#reset-input-fields");

const adminPasscodeValueElm = document.querySelector(
  "input#admin-passcode-value"
);

const submitSuccessModal = document.querySelector(
  "dialog#submit-success-modal"
);
const infoModalElm = document.querySelector("dialog#info-modal");
const showInfoModalElm = document.querySelector("button#help-btn");
const closeInfoModalElm = document.querySelector("button#close-info-modal-btn");

const submitErrElm = document.querySelector("span[data-field-error]");

const MAX_CHAR_LENGTH = 8;

function isValidInput(value) {
  return /\d/.test(value);
}

function showSubmissionError(msg) {
  submitErrElm.textContent = msg;
  submitErrElm.classList.remove("hidden");
}

function hideSubmissionError(msg) {
  submitErrElm.classList.add("hidden");
}

function showResetBtn() {
  resetBtn.classList.remove("hidden");
}

function hideResetBtn() {
  resetBtn.classList.add("hidden");
}

function initAdminPasscodeInputs() {
  const inputs = document.querySelectorAll("input:not(#admin-passcode-value)");

  const updateHiddenField = () => {
    let value = "";
    inputs.forEach((input) => {
      value += input.value;
    });

    adminPasscodeValueElm.value = value;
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

    inputElement.addEventListener(
      "animationend",
      () => {
        inputElement.dataset.validity = "default";
        inputElement.classList.remove("animate-shake");
      },
      {
        once: true,
      }
    );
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

  const handleInput = (
    inputElement,
    inputValue,
    currentIndex,
    inputElements
  ) => {
    if (!inputValue || inputValue.length === 0) return;

    const lastWriteIndex = handleSingleValueInput(
      inputElement,
      inputValue,
      currentIndex,
      inputElements
    );

    updateHiddenField();

    if (
      lastWriteIndex === MAX_CHAR_LENGTH - 1 &&
      adminPasscodeValueElm.value.length === MAX_CHAR_LENGTH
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
      adminPasscodeValueElm.value.length === MAX_CHAR_LENGTH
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

      hideResetBtn();
      hideSubmissionError();
    });
  });

  // Focus first input element
  inputs[0].focus();
}

function handleRetry() {
  const inputs = document.querySelectorAll("input:not(#admin-passcode-value)");

  inputs.forEach((input) => {
    input.value = "";
  });

  adminPasscodeValueElm.value = "";
  hideSubmissionError();
  inputs[0].focus();
  submitBtn.disabled = false;
  submitBtn.textContent = "Apply";
}

async function handleSubmit(e) {
  e.preventDefault();

  const adminPasscode = adminPasscodeValueElm.value;

  if (adminPasscode.length !== MAX_CHAR_LENGTH) {
    showSubmissionError("Passcode must be 8-characters long!");
    return;
  }

  submitBtn.textContent = "Verifying...";
  submitBtn.disabled = true;

  try {
    const res = await fetch("/upgrade/admin", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ adminPasscode }),
    });
    const data = await res.json();

    if (!res.ok) {
      console.error(data.errors);
      showSubmissionError(
        data.errors[0]?.msg || "Request failed. Please try again in a moment!"
      );
      showResetBtn();
      submitBtn.textContent = "Failed!";
      return;
    }

    submitSuccessModal.showModal();
  } catch (error) {
    console.error(error);
    showSubmissionError(
      error.message || "Request failed. Please try again in a moment!"
    );
    showResetBtn();
    submitBtn.textContent = "Failed!";
  }
}

document.addEventListener("DOMContentLoaded", initAdminPasscodeInputs);

submitBtn.addEventListener("click", handleSubmit);

resetBtn.addEventListener("click", handleRetry);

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
