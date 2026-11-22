document.addEventListener("DOMContentLoaded", () => {
  let isDirty = false;

  ClassicEditor.create(document.querySelector("#editor"))
    .then((editor) => {
      editor.model.document.on("change:data", () => {
        isDirty = true;
      });
    })
    .catch((error) => console.error("Lỗi CKEditor:", error));

  document.querySelectorAll("#editForm input").forEach((input) => {
    input.addEventListener("input", () => {
      isDirty = true;
    });
  });

  const btnCancel = document.getElementById("btn-cancel");
  if (btnCancel) {
    btnCancel.addEventListener("click", (e) => {
      if (isDirty) {
        e.preventDefault();
        const confirmLeave = confirm(
          "Bạn có thay đổi chưa lưu. Bạn có chắc chắn muốn thoát?",
        );
        if (confirmLeave) {
          window.location.href = "/company/jobs";
        }
      }
    });
  }
});
