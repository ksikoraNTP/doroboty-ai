import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { MatchScore } from "./match-score";
import {
  dayCount,
  personCount,
  queueSections,
  riskQueue,
  searchStatusLabel,
  thresholdDistance,
  type QueueApplication,
} from "./queue";
import { track } from "./analytics";
import { Empty, PageTitle } from "./shell";
import { usePrototype } from "./store";

const asOfLabel = new Date(`${riskQueue.asOf}T12:00:00`).toLocaleDateString("pl-PL", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

function QueueRow({
  application,
  invited,
  onInvite,
}: {
  application: QueueApplication;
  invited?: boolean;
  onInvite?: (application: QueueApplication) => void;
}) {
  const overdue = application.daysWithoutContact >= riskQueue.thresholdDays;
  return (
    <li className="queue-row" data-overdue={overdue && !invited} data-invited={invited}>
      <div className="queue-person">
        <strong>{application.candidateName}</strong>
        <span>{application.headline}</span>
      </div>
      <div className="queue-status">
        <span className="queue-pill" data-status={application.searchStatus}>
          {searchStatusLabel(application.searchStatus)}
        </span>
        {application.searchStatus === "searching" && (
          <span className="queue-source">status z profilu</span>
        )}
      </div>
      <div className="queue-days">
        <strong>{dayCount(application.daysWithoutContact)}</strong>
        <span>
          {invited
            ? "bez kontaktu przed zaproszeniem"
            : thresholdDistance(application.daysWithoutContact, riskQueue.thresholdDays)}
        </span>
      </div>
      <div className="queue-score">
        <MatchScore score={application.score} />
      </div>
      {invited ? (
        <span className="queue-invited-mark">Zaproszono</span>
      ) : (
        onInvite && (
          <Button
            size="sm"
            aria-label={`Zaproś teraz: ${application.candidateName}`}
            onClick={() => onInvite(application)}
          >
            Zaproś teraz
          </Button>
        )
      )}
    </li>
  );
}

function QueueGroup({
  id,
  title,
  description,
  applications,
  onInvite,
}: {
  id: string;
  title: string;
  description: string;
  applications: QueueApplication[];
  onInvite: (application: QueueApplication) => void;
}) {
  if (applications.length === 0) return null;
  return (
    <section className="queue-group" aria-labelledby={id}>
      <header className="queue-group-head">
        <div>
          <h2 id={id}>{title}</h2>
          <p>{description}</p>
        </div>
        <span className="queue-group-count">
          {applications.length} {personCount(applications.length)}
        </span>
      </header>
      <ul className="queue-list">
        {applications.map((application) => (
          <QueueRow key={application.id} application={application} onInvite={onInvite} />
        ))}
      </ul>
    </section>
  );
}

export function EmployerQueue() {
  const { state, run } = usePrototype();
  const [onlySearching, setOnlySearching] = useState(true);
  const [inviteTarget, setInviteTarget] = useState<QueueApplication | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const invitedHeading = useRef<HTMLHeadingElement>(null);
  const pendingInviteFocus = useRef(false);
  const sections = queueSections(
    riskQueue.applications,
    state.queueInviteIds,
    onlySearching,
    riskQueue.thresholdDays,
  );
  const queueCount = sections.overdue.length + sections.upcoming.length;
  const invitedCount = sections.invited.length;
  const withoutDeclaration = riskQueue.applications.filter(
    (application) => application.searchStatus === "no_declaration",
  ).length;

  useEffect(() => {
    if (!pendingInviteFocus.current || invitedCount === 0) return;
    pendingInviteFocus.current = false;
    const timeout = window.setTimeout(() => invitedHeading.current?.focus(), 0);
    return () => window.clearTimeout(timeout);
  }, [invitedCount]);

  function confirmInvite() {
    if (!inviteTarget) return;
    if (!run({ type: "queue_invite", applicationId: inviteTarget.id })) return;
    track("candidate_invited", {
      days_without_contact: inviteTarget.daysWithoutContact,
      is_overdue: inviteTarget.daysWithoutContact >= riskQueue.thresholdDays,
      search_status: inviteTarget.searchStatus,
      match_score: inviteTarget.score,
    });
    pendingInviteFocus.current = true;
    setAnnouncement(
      `Zapisano zaproszenie: ${inviteTarget.candidateName}. Wiersz przeniesiono do sekcji „Zaproszone w tym scenariuszu”.`,
    );
    setInviteTarget(null);
  }

  return (
    <>
      <PageTitle action={<span className="queue-asof">Dane na {asOfLabel}</span>}>
        Kolejka pierwszego kontaktu
      </PageTitle>
      <p className="queue-intro">
        Rola: <strong>{riskQueue.job.title}</strong> · {riskQueue.job.companyName},{" "}
        {riskQueue.job.location}. Kolejność pokazuje ryzyko opóźnienia: najpierw zgłoszenia po
        14-dniowym progu, potem te najbliżej progu. Przy każdym widać status z profilu i liczbę dni
        bez kontaktu.
      </p>
      <p className="queue-crosslink">
        <Link to="/app/kandydaci">Przejdź do pełnej listy kandydatów</Link>
      </p>

      {announcement && (
        <p className="queue-announcement" role="status">
          {announcement}
        </p>
      )}

      <section className="queue-summary" aria-label="Podsumowanie kolejki">
        <div>
          <span>W kolejce</span>
          <strong>{queueCount}</strong>
          <small>{onlySearching ? "z deklaracją szukania pracy" : "wszystkie zgłoszenia"}</small>
        </div>
        <div data-risk="true">
          <span>Po terminie</span>
          <strong>{sections.overdue.length}</strong>
          <small>14 dni lub więcej bez kontaktu</small>
        </div>
        <div>
          <span>Przed progiem</span>
          <strong>{sections.upcoming.length}</strong>
          <small>mniej niż 14 dni bez kontaktu</small>
        </div>
        <div>
          <span>Zaproszone</span>
          <strong>{invitedCount}</strong>
          <small>w tym scenariuszu</small>
        </div>
      </section>

      <div className="queue-toolbar">
        <label className="queue-filter">
          <Checkbox
            checked={onlySearching}
            onCheckedChange={(checked) => setOnlySearching(checked)}
            aria-label="Pokaż tylko osoby, które zadeklarowały szukanie pracy"
          />
          <span>Pokaż tylko osoby, które zadeklarowały szukanie pracy</span>
        </label>
        <span className="queue-filter-note">
          {onlySearching
            ? `${withoutDeclaration} zgłoszeń bez deklaracji jest ukrytych`
            : "Widoczne są też zgłoszenia bez deklaracji"}
        </span>
      </div>

      <QueueGroup
        id="queue-overdue-title"
        title="Po terminie"
        description="Kontakt po 14 dniach; odmowy rosną z 4,20% przy 0–3 dniach do 22,91% przy 22+ dniach."
        applications={sections.overdue}
        onInvite={setInviteTarget}
      />
      <QueueGroup
        id="queue-upcoming-title"
        title="Przed progiem"
        description="Najpierw osoby najbliżej 14-dniowego progu."
        applications={sections.upcoming}
        onInvite={setInviteTarget}
      />

      {queueCount === 0 && (
        <Empty>
          <p>Brak zgłoszeń w kolejce dla wybranego filtra.</p>
        </Empty>
      )}

      {invitedCount > 0 && (
        <section className="queue-group queue-invited" aria-labelledby="queue-invited-title">
          <header className="queue-group-head">
            <div>
              <h2 id="queue-invited-title" ref={invitedHeading} tabIndex={-1}>
                Zaproszone w tym scenariuszu
              </h2>
              <p>Zapis lokalny; zaproszenie nie zostało wysłane.</p>
            </div>
            <span className="queue-group-count">
              {invitedCount} {personCount(invitedCount)}
            </span>
          </header>
          <ul className="queue-list">
            {sections.invited.map((application) => (
              <QueueRow key={application.id} application={application} invited />
            ))}
          </ul>
        </section>
      )}

      <Dialog
        open={inviteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setInviteTarget(null);
        }}
      >
        <DialogContent className="queue-dialog">
          {inviteTarget && (
            <>
              <DialogHeader>
                <DialogTitle>Zaproszenie dla: {inviteTarget.candidateName}</DialogTitle>
                <DialogDescription>
                  Zaproszenie dotyczy roli {riskQueue.job.title} w {riskQueue.job.companyName}.
                  Osoba czeka bez kontaktu {dayCount(inviteTarget.daysWithoutContact)}. To zwykłe
                  zaproszenie do rozmowy, nie zmiana treści aplikacji ani oceny dopasowania.
                </DialogDescription>
              </DialogHeader>
              <dl className="queue-dialog-facts">
                <dt>Status z profilu</dt>
                <dd>{searchStatusLabel(inviteTarget.searchStatus)}</dd>
                <dt>Bez kontaktu</dt>
                <dd>{dayCount(inviteTarget.daysWithoutContact)}</dd>
                <dt>Próg</dt>
                <dd>
                  {thresholdDistance(inviteTarget.daysWithoutContact, riskQueue.thresholdDays)}
                </dd>
                <dt>Match Score</dt>
                <dd>{inviteTarget.score}%</dd>
              </dl>
              <div className="queue-message">
                <span>Treść zaproszenia (przykład)</span>
                <p>
                  Dzień dobry, dziękujemy za aplikację na stanowisko {riskQueue.job.title}.
                  Chcielibyśmy porozmawiać o Twoim doświadczeniu. Czy w tym tygodniu znajdziesz 30
                  minut?
                </p>
              </div>
              <p className="queue-dialog-note">
                Prototyp: zaproszenie zostanie zapisane tylko w tym scenariuszu przeglądarki i nie
                zostanie wysłane.
              </p>
              <DialogFooter>
                <Button variant="outline" onClick={() => setInviteTarget(null)}>
                  Anuluj
                </Button>
                <Button onClick={confirmInvite}>Wyślij zaproszenie</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
