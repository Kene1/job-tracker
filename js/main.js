import { dispatch, subscribe, STATUSES } from "./store.js";
import { render } from "./render.js";
import { openForm, initForm } from "./form.js";
import { initData } from "./data.js";
import { $ } from "./utils.js";
import { sampleApps } from "./sample.js";

// 1. Re-render whenever state changes
subscribe(render);

// 2. Toolbar: filter options, search, sort, view toggle
$("#f").innerHTML =
  `<option value="all">All statuses</option>` +
  STATUSES.map((s) => `<option>${s}</option>`).join("");
$("#q").oninput = (e) => dispatch({ type: "ui", patch: { q: e.target.value } });
$("#f").onchange = (e) =>
  dispatch({ type: "ui", patch: { f: e.target.value } });
$("#s").onchange = (e) =>
  dispatch({ type: "ui", patch: { sort: e.target.value } });
document
  .querySelectorAll("[data-v]")
  .forEach(
    (b) =>
      (b.onclick = () =>
        dispatch({ type: "ui", patch: { view: b.dataset.v } })),
  );

// 3. Theme toggle
$("#theme").onclick = () => {
  const r = document.documentElement;
  const dark = matchMedia("(prefers-color-scheme: dark)").matches;
  const cur = r.dataset.theme || (dark ? "dark" : "light");
  r.dataset.theme = cur === "dark" ? "light" : "dark";
};

// 4. Board events: edit, move, drag and drop (event delegation on #main)
const main = $("#main");
main.addEventListener("click", (e) => {
  const b = e.target.closest("[data-edit]");
  if (b) openForm(b.dataset.edit);
});
main.addEventListener("change", (e) => {
  const s = e.target.closest("[data-mv]");
  if (s) dispatch({ type: "move", id: s.dataset.mv, status: s.value });
});

let dragId = null;
main.addEventListener("dragstart", (e) => {
  /* same as the original */
});
main.addEventListener("dragend", () => {
  /* same */
});
main.addEventListener("dragover", (e) => {
  /* same */
});
main.addEventListener("drop", (e) => {
  /* same */
});
$("#sample").onclick = () => dispatch({ type: "merge", apps: sampleApps() });

// 5. Initialise the other modules, then draw the first frame
initForm();
initData();
render();
