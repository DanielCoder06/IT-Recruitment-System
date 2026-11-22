document.addEventListener("DOMContentLoaded", () => {
  const cards = document.querySelectorAll(".job-item");
  const panes = document.querySelectorAll(".job-preview-pane");
  const placeholder = document.getElementById("emptyPreviewPlaceholder");
  const filterInput = document.getElementById("jobFilterInput");
  const emptyFilterMsg = document.getElementById("filterEmptyMsg");

  cards.forEach((card) => {
    card.addEventListener("click", (e) => {
      if (window.innerWidth <= 992) return;

      e.preventDefault();
      const targetIndex = card.dataset.index;

      // Ẩn màn hình chờ khi đã chọn job
      if (placeholder) {
        placeholder.style.display = "none";
      }

      cards.forEach((c) => c.classList.remove("active"));
      card.classList.add("active");

      panes.forEach((pane) => {
        if (pane.dataset.index === targetIndex) {
          pane.classList.add("active");
        } else {
          pane.classList.remove("active");
        }
      });
    });
  });

  if (filterInput) {
    filterInput.addEventListener("input", (e) => {
      const keyword = e.target.value.toLowerCase().trim();
      let visibleCount = 0;

      cards.forEach((card) => {
        const searchData = card.dataset.search || "";
        const isMatch = searchData.includes(keyword);

        card.style.display = isMatch ? "block" : "none";
        if (isMatch) visibleCount++;
      });

      if (emptyFilterMsg) {
        emptyFilterMsg.style.display = visibleCount === 0 ? "block" : "none";
      }
    });
  }
});
