document.addEventListener("DOMContentLoaded", () => {
  const withdrawForms = document.querySelectorAll(".withdraw-form");

  withdrawForms.forEach((form) => {
    form.addEventListener("submit", (e) => {
      const message = "Bạn có chắc chắn muốn rút đơn ứng tuyển này không ?";
      if (!confirm(message)) {
        e.preventDefault();
      }
    });
  });
});
