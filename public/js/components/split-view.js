document.addEventListener("DOMContentLoaded", () => {
  const cards = document.querySelectorAll(".split-card");
  const panes = document.querySelectorAll(".split-pane");
  const placeholder = document.getElementById("emptyPreviewPlaceholder");
  const filterInput = document.getElementById("splitFilterInput");
  const emptyFilterMsg = document.getElementById("filterEmptyMsg");

  cards.forEach((card) => {
    card.addEventListener("click", (e) => {
      if (window.innerWidth <= 992) {
        if (card.dataset.href) {
          window.location.href = card.dataset.href;
        }
        return;
      }

      e.preventDefault();
      const targetIndex = card.dataset.index;

      if (placeholder) placeholder.style.display = "none";

      cards.forEach((c) => c.classList.remove("active"));
      card.classList.add("active");

      panes.forEach((pane) => {
        pane.classList.toggle("active", pane.dataset.index === targetIndex);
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
