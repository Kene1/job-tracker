export const $ = (s) => document.querySelector(s);
export const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
export const DAY = 864e5;
export const today = () => new Date().toISOString().slice(0, 10);
export const shortDate = (d) =>
  d
    ? new Date(d + "T00:00").toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
      })
    : "";
export const k = (n) => (n ? Math.round(n / 1000) + "k" : "");
export const pay = (a) =>
  a.smin || a.smax
    ? "€" + (k(a.smin) || "?") + (a.smax ? "–" + k(a.smax) : "+")
    : "";

const $ = (s) => document.querySelector(s);
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[c],
  );
const DAY = 864e5;
const colour = (s) => `style="--cc:var(--c${STATUSES.indexOf(s)})"`;
const stale = (a) =>
  a.status === "Applied" && Date.now() - (a.updated || 0) > 7 * DAY;
const k = (n) => (n ? Math.round(n / 1000) + "k" : "");
const pay = (a) =>
  a.smin || a.smax
    ? "€" + (k(a.smin) || "?") + (a.smax ? "–" + k(a.smax) : "+")
    : "";
const shortDate = (d) =>
  d
    ? new Date(d + "T00:00").toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
      })
    : "";
