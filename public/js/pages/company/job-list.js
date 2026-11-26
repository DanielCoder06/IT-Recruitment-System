document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".delete-form").forEach((form) => {
    form.addEventListener("submit", (e) => {
      if (!confirm("Bạn có chắc chắn muốn xóa bài đăng này không? Hành động này không thể hoàn tác!")) {
        e.preventDefault();
      }
    });
  });
});
