import { storage } from "./storage.js";

const STATUSES = ["Saved", "Applied", "Interview", "Offer", "Rejected"];
const state = {
  apps: storage.load(),
  q: "",
  f: "all",
  sort: "new",
  view: "board",
};
const listeners = new Set();
const subscribe = (fn) => (listeners.add(fn), () => listeners.delete(fn));
const today = () => new Date().toISOString().slice(0, 10);
function dispatch(a) {
  const find = (id) => state.apps.find((x) => x.id === id);
  switch (a.type) {
    case "save": {
      const i = state.apps.findIndex((x) => x.id === a.app.id);
      const app = { ...a.app, updated: Date.now() };
      i >= 0 ? (state.apps[i] = app) : state.apps.push(app);
      break;
    }
    case "move": {
      const x = find(a.id);
      if (x && x.status !== a.status) {
        x.status = a.status;
        x.updated = Date.now();
      }
      break;
    }
    case "delete":
      state.apps = state.apps.filter((x) => x.id !== a.id);
      break;
    case "replace":
      state.apps = a.apps;
      break;
    case "merge": {
      const m = new Map(state.apps.map((x) => [x.id, x]));
      a.apps.forEach((x) => m.set(x.id, x));
      state.apps = [...m.values()];
      break;
    }
    case "ui":
      Object.assign(state, a.patch);
      listeners.forEach((fn) => fn(state));
      return;
  }
  storage.save(state.apps);
  listeners.forEach((fn) => fn(state));
}

export { subscribe, state, dispatch, STATUSES };
