/**
 * process-placement-data.js
 * Run once after downloading the Kaggle dataset:
 *   kaggle datasets download -d benroshan/factors-affecting-campus-placement
 *   unzip factors-affecting-campus-placement.zip -d data/raw
 *   node scripts/process-placement-data.js
 */

const fs = require("fs");
const path = require("path");
const Papa = require("papaparse");

const CSV_PATH = path.join(__dirname, "../data/raw/Placement_Data_Full_Class.csv");
const OUT_STATS = path.join(__dirname, "../data/placement-stats.json");
const OUT_FULL = path.join(__dirname, "../data/placement-full.json");

if (!fs.existsSync(CSV_PATH)) {
  console.error("❌  CSV not found at", CSV_PATH);
  console.error("   Download it with: kaggle datasets download -d benroshan/factors-affecting-campus-placement");
  process.exit(1);
}

const csv = fs.readFileSync(CSV_PATH, "utf8");
const { data } = Papa.parse(csv, { header: true, skipEmptyLines: true });

const placed = data.filter((r) => r.status === "Placed");
const total = data.length;

// ── By degree type ────────────────────────────────────────────────────────────
const byDegree = {};
["Sci&Tech", "Comm&Mgmt", "Others"].forEach((type) => {
  const group = data.filter((r) => r.degree_t === type);
  const placedGroup = group.filter((r) => r.status === "Placed");
  const withSalary = placedGroup.filter((r) => r.salary && !isNaN(parseFloat(r.salary)));
  byDegree[type] = {
    total: group.length,
    placed: placedGroup.length,
    rate: group.length ? ((placedGroup.length / group.length) * 100).toFixed(1) : "0",
    avgDegreeP: placedGroup.length
      ? (placedGroup.reduce((s, r) => s + parseFloat(r.degree_p || 0), 0) / placedGroup.length).toFixed(1)
      : "0",
    avgSalary: withSalary.length
      ? (withSalary.reduce((s, r) => s + parseFloat(r.salary), 0) / withSalary.length).toFixed(0)
      : "0",
  };
});

// ── Work experience impact ────────────────────────────────────────────────────
const withWorkex = data.filter((r) => r.workex === "Yes");
const withoutWorkex = data.filter((r) => r.workex === "No");
const workexStats = {
  withWorkex: withWorkex.length
    ? ((withWorkex.filter((r) => r.status === "Placed").length / withWorkex.length) * 100).toFixed(1)
    : "0",
  withoutWorkex: withoutWorkex.length
    ? ((withoutWorkex.filter((r) => r.status === "Placed").length / withoutWorkex.length) * 100).toFixed(1)
    : "0",
};

// ── Stream stats ──────────────────────────────────────────────────────────────
const streamStats = {};
["Science", "Commerce", "Arts"].forEach((stream) => {
  const group = data.filter((r) => r.hsc_s === stream);
  streamStats[stream] = {
    total: group.length,
    rate: group.length
      ? ((group.filter((r) => r.status === "Placed").length / group.length) * 100).toFixed(1)
      : "0",
  };
});

// ── Etest percentile impact ───────────────────────────────────────────────────
const above70 = data.filter((r) => parseFloat(r.etest_p) >= 70);
const below70 = data.filter((r) => parseFloat(r.etest_p) < 70);
const etestImpact = {
  above70: above70.length
    ? ((above70.filter((r) => r.status === "Placed").length / above70.length) * 100).toFixed(1)
    : "0",
  below70: below70.length
    ? ((below70.filter((r) => r.status === "Placed").length / below70.length) * 100).toFixed(1)
    : "0",
};

const stats = {
  total,
  placedTotal: placed.length,
  overallRate: ((placed.length / total) * 100).toFixed(1),
  byDegree,
  workexStats,
  streamStats,
  etestImpact,
};

fs.writeFileSync(OUT_STATS, JSON.stringify(stats, null, 2));
console.log("✅  placement-stats.json written to", OUT_STATS);

// Optional: full cleaned dataset
const cleaned = data.map((r) => ({
  ssc_p: parseFloat(r.ssc_p),
  hsc_p: parseFloat(r.hsc_p),
  hsc_s: r.hsc_s,
  degree_p: parseFloat(r.degree_p),
  degree_t: r.degree_t,
  workex: r.workex,
  etest_p: parseFloat(r.etest_p),
  status: r.status,
  salary: r.salary ? parseFloat(r.salary) : null,
}));
fs.writeFileSync(OUT_FULL, JSON.stringify(cleaned, null, 2));
console.log("✅  placement-full.json written to", OUT_FULL);
