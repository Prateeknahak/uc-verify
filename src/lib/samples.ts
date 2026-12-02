import { getChecklist, getService } from '../data/catalog';
import { leaveQuestions } from '../data/checklists';
import { useStore } from '../store/useStore';
import type { Booking, ItemAnswer, LeaveValue, Ratings } from '../store/types';
import { todayISO } from './dates';
import { selfReportId } from './ids';

export const SCENARIOS = [
  { n: 1 as const, serviceId: 'ac-general', title: 'AC, fully satisfied', text: 'All items done, 5 stars' },
  { n: 2 as const, serviceId: 'chim-deep', title: 'Chimney, partial', text: 'Motor needed a fix, suction not tested, 4 stars' },
  { n: 3 as const, serviceId: 'plb-leak', title: 'Plumbing, skipped', text: 'Skip the check and the reminder' },
];

function scenarioAnswers(n: 1 | 2 | 3, serviceId: string) {
  const answers: Record<string, ItemAnswer> = {};
  for (const item of getChecklist(serviceId)) answers[item.id] = { value: 'done' };
  if (n === 2) {
    answers['chim-motor'] = { value: 'fix', comment: 'still dusty', fixedOnSpot: true };
    answers['chim-suction'] = { value: 'notdone' };
  }
  const leave: Record<string, LeaveValue> = {};
  for (const q of leaveQuestions) leave[q.id] = 'yes';
  const ratings: Ratings =
    n === 1 ? { overall: 5, quality: 5, professional: 5, comment: 'Quick and neat work.' } : { overall: 4, quality: 4, professional: 4, comment: '' };
  return { answers, leave, ratings };
}

/**
 * Load a test scenario. If the current booking is already in the scenario's category it is filled in place;
 * otherwise a new self-reported sample booking is created. Returns the booking id and the route to open.
 */
export function loadScenario(n: 1 | 2 | 3, current?: Booking): { id: string; to: string } {
  const s = useStore.getState();
  const scenario = SCENARIOS.find((x) => x.n === n)!;
  const service = getService(scenario.serviceId)!;

  let id: string;
  if (current && current.categoryId === service.categoryId && current.verification?.status !== 'verified' && !current.closedAt) {
    id = current.id;
    s.updateBooking(id, { scenario: n, reminder: undefined, email: undefined });
  } else {
    id = selfReportId();
    s.addBooking({
      id,
      kind: 'self',
      sample: true,
      scenario: n,
      categoryId: service.categoryId,
      serviceId: service.id,
      customerName: current?.customerName || s.profile.name || 'Asha',
      proName: 'Ravi',
      serviceDate: todayISO(),
      status: 'in_progress',
      createdAt: Date.now(),
    });
  }

  if (n === 3) {
    s.skipVerification(id);
    return { id, to: `/v/${id}/reminder` };
  }
  const { answers, leave, ratings } = scenarioAnswers(n, service.id);
  s.fillVerification(id, answers, leave, ratings);
  return { id, to: `/v/${id}/check` };
}
