function initToasts() {
  const toasts = document.querySelectorAll("[data-toast]");

  toasts.forEach((toast) => {
    const progressBar = toast.querySelector(".toast-progress");
    const duration = 4000; // 4 Seconds view time

    requestAnimationFrame(() => {
      toast.classList.remove("opacity-0", "-translate-y-2");

      if (progressBar) {
        progressBar.style.transition = `transform ${duration}ms linear`;
        progressBar.style.transform = "scaleX(0)";
      }
    });

    const dismiss = () => {
      toast.classList.add("opacity-0", "-translate-y-2");
      setTimeout(() => toast.remove(), 300);
    };

    const timer = setTimeout(dismiss, duration);

    toast.addEventListener("click", () => {
      clearTimeout(timer);
      dismiss();
    });

    const closeBtn = toast.querySelector("[data-toast-close]");
    if (closeBtn) {
      closeBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        clearTimeout(timer);
        dismiss();
      });
    }
  });
}

document.addEventListener("DOMContentLoaded", initToasts);
