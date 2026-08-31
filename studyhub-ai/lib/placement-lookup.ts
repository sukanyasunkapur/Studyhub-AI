/**
 * lib/placement-lookup.ts
 * Maps topics → degree domains and loads stats from placement-stats.json
 */

import placementStats from "@/data/placement-stats.json";

export type Domain = "Sci&Tech" | "Comm&Mgmt" | "Others";

export interface DomainStats {
  domain: Domain;
  rate: string;
  avgDegreeP: string;
  avgSalary: string;
  workexWithRate: string;
  workexWithoutRate: string;
  overallRate: string;
  etestAbove70Rate: string;
}

// ── Topic → Domain map ────────────────────────────────────────────────────────
const TOPIC_DOMAIN_MAP: Record<string, Domain> = {
  dbms: "Sci&Tech",
  database: "Sci&Tech",
  "operating systems": "Sci&Tech",
  "data structures": "Sci&Tech",
  algorithms: "Sci&Tech",
  networking: "Sci&Tech",
  "computer networks": "Sci&Tech",
  oops: "Sci&Tech",
  "object oriented": "Sci&Tech",
  programming: "Sci&Tech",
  software: "Sci&Tech",
  machine: "Sci&Tech",
  "machine learning": "Sci&Tech",
  "artificial intelligence": "Sci&Tech",
  python: "Sci&Tech",
  java: "Sci&Tech",
  "web development": "Sci&Tech",
  cloud: "Sci&Tech",
  cybersecurity: "Sci&Tech",
  mathematics: "Sci&Tech",
  statistics: "Sci&Tech",
  marketing: "Comm&Mgmt",
  finance: "Comm&Mgmt",
  management: "Comm&Mgmt",
  economics: "Comm&Mgmt",
  accounting: "Comm&Mgmt",
  business: "Comm&Mgmt",
  hr: "Comm&Mgmt",
  "human resources": "Comm&Mgmt",
  mba: "Comm&Mgmt",
  sales: "Comm&Mgmt",
};

export function getDomainForTopic(topic: string): Domain {
  const key = topic.toLowerCase();
  for (const [k, v] of Object.entries(TOPIC_DOMAIN_MAP)) {
    if (key.includes(k)) return v;
  }
  return "Sci&Tech"; // default for CS students
}

export function getStatsForDomain(domain: Domain): DomainStats {
  const d = placementStats.byDegree[domain] ?? placementStats.byDegree["Sci&Tech"];
  return {
    domain,
    rate: d.rate,
    avgDegreeP: d.avgDegreeP,
    avgSalary: d.avgSalary,
    workexWithRate: placementStats.workexStats.withWorkex,
    workexWithoutRate: placementStats.workexStats.withoutWorkex,
    overallRate: placementStats.overallRate,
    etestAbove70Rate: placementStats.etestImpact.above70,
  };
}
