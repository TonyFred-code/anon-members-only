const referralCodeModal = document.querySelector("dialog#referral-code-modal");
const closeReferralCodeModalBtn = referralCodeModal.querySelector(
  "button#close-referral-code-modal"
);
const showReferralCodeModalBtn = document.querySelector(
  "button#referral-code-modal-btn"
);
const copyReferralCodeBtn = referralCodeModal.querySelector("button#copy-code");

function showReferralCodeModal() {
  referralCodeModal.showModal();
}

function closeReferralCodeModal() {
  referralCodeModal.close();
}

async function copyReferralCode() {
  const referralCode = referralCodeModal.dataset.referralCode;
  copyReferralCodeBtn.disabled = true;
  try {
    await navigator.clipboard.writeText(referralCode);
    copyReferralCodeBtn.dataset.copyState = "copied";
    copyReferralCodeBtn.textContent = "copied!";
  } catch (error) {
    copyReferralCodeBtn.dataset.copyState = "failed";
    copyReferralCodeBtn.textContent = "failed!";
  } finally {
    setTimeout(() => {
      copyReferralCodeBtn.textContent = "copy";
      copyReferralCodeBtn.dataset.copyState = "";
      copyReferralCodeBtn.disabled = false;
    }, 300);
  }
}

showReferralCodeModalBtn.addEventListener("click", showReferralCodeModal);

closeReferralCodeModalBtn.addEventListener("click", closeReferralCodeModal);

copyReferralCodeBtn.addEventListener("click", copyReferralCode);
