import { describe, expect, it } from "vitest";
import {
  personCount,
  queueSections,
  riskQueue,
  searchStatusLabel,
  thresholdDistance,
  type QueueApplication,
} from "./queue";

const entries: QueueApplication[] = [
  {
    id: "late",
    candidateName: "Zofia Later",
    headline: "Product Manager",
    score: 80,
    searchStatus: "searching",
    daysWithoutContact: 18,
  },
  {
    id: "threshold",
    candidateName: "Adam Threshold",
    headline: "Product Manager",
    score: 70,
    searchStatus: "searching",
    daysWithoutContact: 14,
  },
  {
    id: "close",
    candidateName: "Marta Close",
    headline: "Product Manager",
    score: 60,
    searchStatus: "searching",
    daysWithoutContact: 12,
  },
  {
    id: "fresh",
    candidateName: "Piotr Fresh",
    headline: "Product Manager",
    score: 50,
    searchStatus: "searching",
    daysWithoutContact: 1,
  },
  {
    id: "quiet",
    candidateName: "Ewa Quiet",
    headline: "Product Manager",
    score: 90,
    searchStatus: "no_declaration",
    daysWithoutContact: 16,
  },
];

describe("first-contact queue", () => {
  it("separates overdue applications and sorts both groups by days without contact", () => {
    const result = queueSections(entries, [], true, 14);
    expect(result.overdue.map((item) => item.id)).toEqual(["late", "threshold"]);
    expect(result.upcoming.map((item) => item.id)).toEqual(["close", "fresh"]);
    expect(result.invited).toHaveLength(0);
  });

  it("hides applications without a declaration only when the filter is on", () => {
    expect(queueSections(entries, [], true, 14).overdue.map((item) => item.id)).not.toContain(
      "quiet",
    );
    expect(queueSections(entries, [], false, 14).overdue.map((item) => item.id)).toEqual([
      "late",
      "quiet",
      "threshold",
    ]);
  });

  it("removes invited rows from the working queue and keeps them visible as invited", () => {
    const result = queueSections(entries, ["close", "missing"], true, 14);
    expect(result.upcoming.map((item) => item.id)).toEqual(["fresh"]);
    expect(result.invited.map((item) => item.id)).toEqual(["close"]);
  });

  it("returns an empty queue when every visible application was invited", () => {
    const all = entries.filter((item) => item.searchStatus === "searching").map((item) => item.id);
    const result = queueSections(entries, all, true, 14);
    expect(result.overdue).toHaveLength(0);
    expect(result.upcoming).toHaveLength(0);
  });

  it("describes the distance to and beyond the threshold", () => {
    expect(thresholdDistance(14, 14)).toBe("na progu");
    expect(thresholdDistance(16, 14)).toBe("po terminie: 2 dni");
    expect(thresholdDistance(1, 14)).toBe("13 dni do progu");
    expect(thresholdDistance(13, 14)).toBe("1 dzień do progu");
    expect(searchStatusLabel("searching")).toBe("Szuka pracy");
    expect(searchStatusLabel("no_declaration")).toBe("Brak deklaracji");
  });

  it("uses the correct Polish plural for people counts", () => {
    expect([1, 2, 4, 5, 12, 22, 25].map(personCount)).toEqual([
      "osoba",
      "osoby",
      "osoby",
      "osób",
      "osób",
      "osoby",
      "osób",
    ]);
  });

  it("ships a prepared one-role fixture with 50 applications", () => {
    expect(riskQueue.applications).toHaveLength(50);
    expect(new Set(riskQueue.applications.map((item) => item.id)).size).toBe(50);
    expect(
      riskQueue.applications.filter((item) => item.daysWithoutContact >= riskQueue.thresholdDays),
    ).toHaveLength(9);
    expect(riskQueue.job.title).toBe("AI Product Manager");
  });
});
