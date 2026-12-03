// form.js
import { state, dispatch, STATUSES } from "./store.js";
import { $, esc, today } from "./utils.js";

const dlg = $("#dlg"),
  form = $("#form");
let editing = null,
  armed = false;

function ivRow(v = {}) {
  const d = document.createElement("div");
  d.className = "iv";
  d.innerHTML = `<input type="date" value="${esc(v.date || "")}" aria-label="Interview date"><input placeholder="Interviewer" value="${esc(v.who || "")}" aria-label="Interviewer"><input placeholder="Questions asked, outcome" value="${esc(v.notes || "")}" aria-label="Interview notes"><button type="button" class="sm" aria-label="Remove interview">Remove</button>`;
  d.querySelector("button").onclick = () => d.remove();
  $("#ivs").append(d);
}

export function openForm(id) {
  const a = state.apps.find((x) => x.id === id);
  editing = a || null;
  armed = false;
  $("#dt").textContent = a ? "Edit application" : "Add application";
  $("#del").style.display = a ? "" : "none";
  $("#del").textContent = "Delete";
  form.reset();
  $("#ivs").innerHTML = "";
  const v = a || { status: "Applied", date: today() };
  for (const [n, val] of Object.entries(v)) {
    if (form.elements[n] && typeof val !== "object")
      form.elements[n].value = val ?? "";
  }
  (a?.interviews || []).forEach(ivRow);
  dlg.showModal();
}

export function initForm() {
  $("#fs").innerHTML = STATUSES.map((s) => `<option>${s}</option>`).join("");

  $("#new").onclick = () => openForm();
  $("#addiv").onclick = () => ivRow({ date: today() });
  $("#cancel").onclick = () => dlg.close();

  $("#del").onclick = () => {
    if (!armed) {
      armed = true;
      $("#del").textContent = "Click again to confirm";
      return;
    }
    dispatch({ type: "delete", id: editing.id });
    dlg.close();
  };

  form.onsubmit = (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(form));
    const interviews = [...$("#ivs").children]
      .map((r) => {
        const i = r.querySelectorAll("input");
        return {
          date: i[0].value,
          who: i[1].value.trim(),
          notes: i[2].value.trim(),
        };
      })
      .filter((i) => i.date || i.who || i.notes);
    const app = {
      ...(editing || {}),
      ...f,
      company: f.company.trim(),
      role: f.role.trim(),
      smin: +f.smin || 0,
      smax: +f.smax || 0,
      interviews,
      id: editing?.id || crypto.randomUUID(),
    };
    dispatch({ type: "save", app });
    dlg.close();
  };
}
