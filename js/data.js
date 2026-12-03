import { state, dispatch, STATUSES } from "./store.js";
import { $ } from "./utils.js";

export function toCSV(apps) {
  const h = [
    "company",
    "role",
    "status",
    "date",
    "location",
    "url",
    "smin",
    "smax",
    "german",
    "visa",
    "notes",
    "interviews",
  ];
  const q = (v) => '"' + String(v ?? "").replace(/"/g, '""') + '"';
  const iv = (a) =>
    (a.interviews || [])
      .map((i) => `${i.date} ${i.who} ${i.notes}`)
      .join(" | ");
  return [
    h.join(","),
    ...apps.map((a) =>
      h.map((c) => q(c === "interviews" ? iv(a) : a[c])).join(","),
    ),
  ].join("\n");
}

// Returns an array of apps, or null if the text is not valid
export function parseApps(text) {
  try {
    const v = JSON.parse(text);
    if (!Array.isArray(v)) return null;
    return v
      .filter((x) => x && x.company && x.role)
      .map((x) => ({
        interviews: [],
        updated: Date.now(),
        ...x,
        id: x.id || crypto.randomUUID(),
        status: STATUSES.includes(x.status) ? x.status : "Saved",
      }));
  } catch (e) {
    return null;
  }
}

export function initData() {
  const dd = $("#dd"),
    box = $("#box");
  const msg = (t) => ($("#msg").textContent = t);
  const pasted = () => {
    const v = parseApps(box.value);
    if (!v)
      msg(
        "That is not a valid list of applications. Paste JSON exported from this tracker.",
      );
    return v;
  };

  $("#data").onclick = () => {
    box.value = JSON.stringify(state.apps, null, 2);
    msg("");
    dd.showModal();
  };
  $("#xj").onclick = () => {
    box.value = JSON.stringify(state.apps, null, 2);
    msg("JSON ready to copy.");
  };
  $("#xc").onclick = () => {
    box.value = toCSV(state.apps);
    msg("CSV ready to copy. Paste it into a spreadsheet.");
  };
  $("#cp").onclick = async () => {
    box.select();
    try {
      await navigator.clipboard.writeText(box.value);
      msg("Copied.");
    } catch (e) {
      msg("Select all and copy manually.");
    }
  };
  $("#im").onclick = () => {
    const v = pasted();
    if (v) {
      dispatch({ type: "merge", apps: v });
      msg(`Merged ${v.length} applications.`);
    }
  };
  $("#ir").onclick = () => {
    const v = pasted();
    if (v) {
      dispatch({ type: "replace", apps: v });
      msg(`Replaced with ${v.length} applications.`);
    }
  };
  $("#file").onchange = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      box.value = r.result;
      msg("File loaded. Choose merge or replace.");
    };
    r.readAsText(f);
  };
  $("#dclose").onclick = () => dd.close();
}
