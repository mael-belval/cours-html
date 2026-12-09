/* Démos — Démos communes à plusieurs pages */

export const DEMOS = {};

/* ===================== Checklists persistantes ===================== */
DEMOS.checklist = (root) => {
  const key = "check:" + root.dataset.key;
  const boxes = [...root.querySelectorAll('input[type="checkbox"]')];
  const meter = root.querySelector(".meter > span");
  const count = root.querySelector("[data-count]");
  const state = window.R102.store.get(key, {});
  boxes.forEach((b, i) => {
    const k = b.name || String(i);
    b.checked = !!state[k];
    b.addEventListener("change", () => {
      state[k] = b.checked;
      window.R102.store.set(key, state);
      update();
    });
  });
  function update() {
    const n = boxes.filter((b) => b.checked).length;
    if (meter) meter.style.width = (n / boxes.length) * 100 + "%";
    if (count) count.textContent = `${n} / ${boxes.length}`;
  }
  update();
};
