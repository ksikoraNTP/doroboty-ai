import fixture from "./data/risk-queue.json" with { type: "json" };

export type SearchStatus = "searching" | "no_declaration";

export interface QueueApplication {
  id: string;
  candidateName: string;
  headline: string;
  score: number;
  searchStatus: SearchStatus;
  daysWithoutContact: number;
}

export interface QueueFixture {
  asOf: string;
  thresholdDays: number;
  job: {
    title: string;
    companyName: string;
    location: string;
  };
  applications: QueueApplication[];
}

export interface QueueSections {
  overdue: QueueApplication[];
  upcoming: QueueApplication[];
  invited: QueueApplication[];
}

export const riskQueue = fixture as QueueFixture;

function byDaysThenName(a: QueueApplication, b: QueueApplication) {
  return (
    b.daysWithoutContact - a.daysWithoutContact ||
    a.candidateName.localeCompare(b.candidateName, "pl")
  );
}

export function queueSections(
  applications: QueueApplication[],
  invitedIds: readonly string[],
  onlySearching: boolean,
  thresholdDays: number,
): QueueSections {
  const invitedSet = new Set(invitedIds);
  const visible = applications.filter(
    (application) =>
      !invitedSet.has(application.id) &&
      (!onlySearching || application.searchStatus === "searching"),
  );
  return {
    overdue: visible
      .filter((application) => application.daysWithoutContact >= thresholdDays)
      .sort(byDaysThenName),
    upcoming: visible
      .filter((application) => application.daysWithoutContact < thresholdDays)
      .sort(byDaysThenName),
    invited: applications
      .filter((application) => invitedSet.has(application.id))
      .sort((a, b) => a.candidateName.localeCompare(b.candidateName, "pl")),
  };
}

export function dayCount(days: number) {
  return `${days} ${days === 1 ? "dzień" : "dni"}`;
}

export function personCount(count: number) {
  const last = count % 10;
  const lastTwo = count % 100;
  if (count === 1) return "osoba";
  if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) return "osoby";
  return "osób";
}

export function thresholdDistance(days: number, thresholdDays: number) {
  if (days >= thresholdDays) {
    const overdue = days - thresholdDays;
    return overdue === 0 ? "na progu" : `po terminie: ${dayCount(overdue)}`;
  }
  return `${dayCount(thresholdDays - days)} do progu`;
}

export function searchStatusLabel(status: SearchStatus) {
  return status === "searching" ? "Szuka pracy" : "Brak deklaracji";
}
