document.addEventListener("DOMContentLoaded", () => {
  let isDirty = false;
  const editorEl = document.querySelector("#editor");

  if (editorEl && typeof ClassicEditor !== "undefined") {
    ClassicEditor.create(editorEl)
      .then((editor) => {
        editor.model.document.on("change:data", () => {
          isDirty = true;
        });
      })
      .catch((error) => console.error("Lỗi CKEditor:", error));
  }

  document.querySelectorAll("#jobForm input").forEach((input) => {
    input.addEventListener("input", () => {
      isDirty = true;
    });
  });

  const btnCancel = document.getElementById("btn-cancel");
  if (btnCancel) {
    btnCancel.addEventListener("click", (e) => {
      if (isDirty) {
        e.preventDefault();
        if (confirm("Bạn có thay đổi chưa lưu. Bạn có chắc chắn muốn thoát?")) {
          window.location.href = "/company/jobs";
        }
      }
    });
  }
});
