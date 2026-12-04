import { DAY } from "./utils.js";

const ago = (n) => new Date(Date.now() - n * DAY).toISOString().slice(0, 10);

//n = days since applying
const a = (id, n, o) => ({
  id: "sample-" + id,
  date: n == null ? "" : ago(n),
  updated: Date.now() - Math.min(n ?? 0, o.touched ?? n ?? 0) * DAY,
  interviews: [],
  notes: "Sample data",
  ...o,
});

export const sampleApps = () => [
  a(1, 9, {
    company: "Drillworks",
    role: "Frontend Engineer",
    status: "Interview",
    location: "London",
    smin: 45000,
    smax: 55000,
    url: "https://example.com/jobs/1",
    touched: 1,
    interviews: [
      {
        date: ago(6),
        who: "Recruiter",
        notes: "Intro call, salary expectations, notice period",
      },
      {
        date: ago(1),
        who: "Engineering manager",
        notes: "System design: offline-first dashboard",
      },
    ],
  }),
  a(2, 12, {
    company: "Linda's Eatery",
    role: "Full-Stack Engineer - Intern",
    status: "Applied",
    location: "Cape Town",
    smin: 18000,
    smax: 25000,
  }),
  a(3, 3, {
    company: "SoftPick.ai",
    role: "Frontend Lead",
    status: "Applied",
    location: "Remote",
    smin: 80000,
    smax: 95000,
  }),
  a(4, null, {
    company: "Whitestock ltd",
    role: "Backend Developer",
    status: "Saved",
    location: "Remote",
  }),
  a(6, 30, {
    company: "Brightminds Software",
    role: "Web developer",
    status: "Offer",
    location: "Remote",
    smin: 45000,
    smax: 50000,
    touched: 2,
    interviews: [
      { date: ago(24), who: "Recruiter", notes: "Screening call" },
      { date: ago(16), who: "Tech lead", notes: "Take-home review" },
      { date: ago(8), who: "CTO", notes: "Final round, offer received" },
    ],
  }),
];
