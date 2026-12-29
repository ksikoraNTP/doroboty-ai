import posthog from "posthog-js";
import { currentPerson, type Action, type State } from "./model";

export function track(event: string, properties?: Record<string, unknown>) {
  if (posthog.__loaded) posthog.capture(event, properties);
}

// Sends a record to PostHog Logs only. Same rule as events: never user-entered text.
export function log(
  level: "info" | "warn" | "error",
  body: string,
  attributes?: Record<string, string>,
) {
  if (posthog.__loaded) posthog.logger[level](body, attributes);
}

// Called after an action has been applied. Only ids, enums and counts: never user-entered text.
export function trackAction(before: State, after: State, action: Action) {
  switch (action.type) {
    case "select_person": {
      const person = currentPerson(after);
      if (person) track("demo_persona_selected", { persona_role: person.role });
      break;
    }
    case "profile":
      track("profile_updated");
      break;
    case "toggle_saved":
      track(after.saved.length > before.saved.length ? "job_saved" : "job_unsaved", {
        job_id: action.jobId,
      });
      break;
    case "draft":
      track("application_draft_saved", { job_id: action.jobId });
      break;
    case "submit": {
      const job = after.jobs.find((x) => x.id === action.jobId);
      track("application_submitted", {
        job_id: action.jobId,
        company_id: job?.companyId,
        job_category: job?.category,
        answer_length: action.answer.trim().length,
      });
      break;
    }
    case "withdraw":
    case "stage": {
      const previous = before.applications.find((x) => x.id === action.applicationId);
      const properties = { job_id: previous?.jobId, previous_stage: previous?.stage };
      if (action.type === "withdraw") track("application_withdrawn", properties);
      else
        track("application_stage_changed", {
          ...properties,
          stage: action.stage,
          has_note: action.note.trim().length > 0,
        });
      break;
    }
    case "publish":
      track("job_published", {
        job_id: action.job.id,
        job_category: action.job.category,
        is_new_job: !before.jobs.some((x) => x.id === action.job.id),
        used_generated_description: Boolean(action.job.generatedDescription),
      });
      break;
  }
}
