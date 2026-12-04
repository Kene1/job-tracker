const KEY = "job-tracker-v1";
export const storage = {
  load() {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || [];
    } catch (e) {
      return [];
    }
  },
  save(v) {
    try {
      localStorage.setItem(KEY, JSON.stringify(v));
      return true;
    } catch (e) {
      return false;
    }
  },
};
