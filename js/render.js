// render.js
import { state, STATUSES } from "./store.js";
import { $, esc, DAY, shortDate, pay } from "./utils.js";

const colour = (s) => `style="--cc:var(--c${STATUSES.indexOf(s)})"`;
const stale = (a) =>
  a.status === "Applied" && Date.now() - (a.updated || 0) > 7 * DAY;

/* ---------- derived: filtered and sorted list ---------- */
function visible() {
  const q = state.q.trim().toLowerCase();
  const L = state.apps.filter(
    (a) =>
      (state.f === "all" || a.status === state.f) &&
      (!q ||
        [a.company, a.role, a.location, a.notes]
          .join(" ")
          .toLowerCase()
          .includes(q)),
  );
  const by = {
    new: (a, b) => (b.date || "").localeCompare(a.date || ""),
    old: (a, b) => (a.date || "9").localeCompare(b.date || "9"),
    co: (a, b) => a.company.localeCompare(b.company),
    sal: (a, b) => (b.smax || b.smin || 0) - (a.smax || a.smin || 0),
  };
  return L.sort(by[state.sort]);
}

/* ---------- cards, board, table ---------- */
function tags(a) {
  return [
    a.date && `<span class="tag">Applied ${shortDate(a.date)}</span>`,
    a.location && `<span class="tag">${esc(a.location)}</span>`,
    pay(a) && `<span class="tag">${pay(a)}</span>`,
    a.german && `<span class="tag">German ${esc(a.german)}</span>`,
    a.visa && `<span class="tag">Visa: ${esc(a.visa)}</span>`,
    a.interviews?.length &&
      `<span class="tag">${a.interviews.length} interview${a.interviews.length > 1 ? "s" : ""}</span>`,
    stale(a) && `<span class="tag warn">Follow up</span>`,
  ]
    .filter(Boolean)
    .join("");
}

const moveSel = (a) =>
  `<select data-mv="${a.id}" aria-label="Move ${esc(a.company)}">${STATUSES.map((s) => `<option${s === a.status ? " selected" : ""}>${s}</option>`).join("")}</select>`;

const card = (a) => `<article class="card" draggable="true" data-id="${a.id}">
  <h4>${a.url ? `<a href="${esc(a.url)}" target="_blank" rel="noopener noreferrer">${esc(a.company)}</a>` : esc(a.company)}</h4>
  <p>${esc(a.role)}</p><div class="tags">${tags(a)}</div>
  <div class="row">${moveSel(a)}<button class="sm" data-edit="${a.id}">Edit</button></div></article>`;

const board = (L) =>
  `<div class="board">${STATUSES.map((s) => {
    const c = L.filter((a) => a.status === s);
    return `<section class="col" data-s="${s}" ${colour(s)} aria-label="${s}"><h3>${s}<span>${c.length}</span></h3>${c.map(card).join("") || '<p class="empty">Drop an application here</p>'}</section>`;
  }).join("")}</div>`;

const table = (L) =>
  `<div class="tw"><table><thead><tr><th>Company</th><th>Role</th><th>Status</th><th>Applied</th><th>Salary</th><th>German</th><th>Visa</th><th></th></tr></thead><tbody>${
    L.map(
      (a) =>
        `<tr><td>${a.url ? `<a href="${esc(a.url)}" target="_blank" rel="noopener noreferrer">${esc(a.company)}</a>` : esc(a.company)}${stale(a) ? ' <span class="tag warn">Follow up</span>' : ""}</td><td>${esc(a.role)}</td><td ${colour(a.status)}><span class="dot"></span>${a.status}</td><td>${shortDate(a.date)}</td><td>${pay(a)}</td><td>${esc(a.german)}</td><td>${esc(a.visa)}</td><td><button class="sm" data-edit="${a.id}">Edit</button></td></tr>`,
    ).join("") ||
    '<tr><td colspan="8" class="empty">No applications match.</td></tr>'
  }</tbody></table></div>`;

/* ---------- stats (inline SVG) ---------- */
function stats() {
  const A = state.apps;
  const applied = A.filter((a) => a.status !== "Saved");
  const interviewed = A.filter(
    (a) => ["Interview", "Offer"].includes(a.status) || a.interviews?.length,
  );
  const offers = A.filter((a) => a.status === "Offer");
  const replied = applied.filter(
    (a) =>
      ["Interview", "Offer", "Rejected"].includes(a.status) ||
      a.interviews?.length,
  );
  const rate = applied.length
    ? Math.round((replied.length / applied.length) * 100) + "%"
    : "–";
  const due = A.filter(stale).length;
  const fun = [
    ["Applied", applied.length, "var(--c1)"],
    ["Interviewed", interviewed.length, "var(--c2)"],
    ["Offers", offers.length, "var(--c3)"],
  ];
  const mx = Math.max(1, applied.length);
  const funnel = `<svg viewBox="0 0 300 96" role="img" aria-label="Funnel: ${fun.map((f) => f[0] + " " + f[1]).join(", ")}">${fun
    .map(
      (f, i) =>
        `<text x="0" y="${i * 32 + 19}">${f[0]}</text><rect x="86" y="${i * 32 + 4}" width="${Math.max(3, (f[1] / mx) * 170)}" height="22" rx="3" fill="${f[2]}"/><text x="${86 + Math.max(3, (f[1] / mx) * 170) + 6}" y="${i * 32 + 19}">${f[1]}</text>`,
    )
    .join("")}</svg>`;
  const wk = Array(8).fill(0);
  applied.forEach((a) => {
    if (!a.date) return;
    const i = Math.floor(
      (Date.now() - new Date(a.date + "T00:00")) / (7 * DAY),
    );
    if (i >= 0 && i < 8) wk[i]++;
  });
  const w = wk.slice().reverse(),
    wm = Math.max(1, ...w);
  const weekly = `<svg viewBox="0 0 300 96" role="img" aria-label="Applications per week over the last 8 weeks: ${w.join(", ")}">${w
    .map((v, i) => {
      const h = (v / wm) * 60;
      return `<rect x="${i * 37 + 6}" y="${72 - h}" width="26" height="${h}" rx="3" fill="var(--c1)"/><text x="${i * 37 + 19}" y="${66 - h}" text-anchor="middle">${v || ""}</text><text x="${i * 37 + 19}" y="90" text-anchor="middle" fill="var(--mu)">${i === 7 ? "now" : "-" + (7 - i) + "w"}</text>`;
    })
    .join("")}</svg>`;
  return `<div class="panel"><h2>Overview</h2><div class="kv"><div><span>Total</span><b class="big">${A.length}</b></div><div><span>Response rate</span><b class="big">${rate}</b></div><div><span>Need follow-up</span><b class="big" style="color:${due ? "var(--amb)" : "inherit"}">${due}</b></div></div></div>
  <div class="panel"><h2>Funnel</h2>${funnel}</div><div class="panel"><h2>Applications per week</h2>${weekly}</div>`;
}

/* ---------- main render ---------- */
export function render() {
  const L = visible();
  $("#sub").textContent = state.apps.length
    ? `${state.apps.length} tracked. Applications with no update for 7 days are flagged.`
    : "Nothing tracked yet. Add your first application.";
  $("#stats").innerHTML = stats();
  $("#main").innerHTML = state.view === "board" ? board(L) : table(L);
  document
    .querySelectorAll("[data-v]")
    .forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === state.view));
}
