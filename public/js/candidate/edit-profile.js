document.addEventListener("DOMContentLoaded", () => {
  // 1. Khởi tạo CKEditor cho phần giới thiệu bản thân
  const editorEl = document.querySelector("#editor");
  if (editorEl && typeof ClassicEditor !== "undefined") {
    ClassicEditor.create(editorEl).catch((error) => console.error(error));
  }

  // 2. Xử lý Thêm / Xóa khối Dự án cá nhân
  const addProjectBtn = document.getElementById("addProjectBtn");
  const projectsContainer = document.getElementById("projectsContainer");

  const createProjectCardHTML = () => `
    <div class="project-edit-card">
      <div class="form-row">
        <div class="form-group">
          <label>Tên dự án (*)</label>
          <input type="text" name="projectTitles[]" required placeholder="VD: Website Tuyển dụng IT">
        </div>
        <div class="form-group">
          <label>Thời gian thực hiện</label>
          <input type="text" name="projectTimes[]" placeholder="VD: 01/2025 - 06/2025">
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Công nghệ sử dụng</label>
          <input type="text" name="projectTechs[]" placeholder="VD: Node.js, Express, PostgreSQL">
        </div>
        <div class="form-group">
          <label>Link GitHub / Demo</label>
          <input type="url" name="projectUrls[]" placeholder="https://github.com/...">
        </div>
      </div>
      <div class="form-group project-desc-group">
        <label>Mô tả ngắn dự án</label>
        <textarea name="projectDescs[]" rows="2" placeholder="Mô tả vai trò và các tính năng chính..."></textarea>
      </div>
      <button type="button" class="btn btn-danger btn-sm remove-project-btn">Xóa dự án này</button>
    </div>
  `;

  if (addProjectBtn && projectsContainer) {
    addProjectBtn.addEventListener("click", () => {
      projectsContainer.insertAdjacentHTML(
        "beforeend",
        createProjectCardHTML(),
      );
    });

    // Dùng Event Delegation để bắt sự kiện Xóa cho cả dự án có sẵn lẫn dự án vừa thêm
    projectsContainer.addEventListener("click", (e) => {
      if (e.target.classList.contains("remove-project-btn")) {
        const card = e.target.closest(".project-edit-card");
        if (card) {
          card.remove();
        }
      }
    });
  }
});
