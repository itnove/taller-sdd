import { addDays, dayAt, yearOf, type Day } from './day.ts';
import type { Flags } from './flags.ts';
import { balance, canUndo, hasStarted, isFrozen, rejection, undo, type Freeze } from './freeze.ts';
import type { Member, Store } from './store.ts';
import { celebration, currentStreak, streakMessage } from './streak.ts';

export interface HomeView {
  readonly memberId: string;
  readonly name: string;
  readonly today: Day;
  readonly streak: number;
  readonly message: string;
  readonly celebration: string | undefined;
  readonly visitedToday: boolean;
  readonly lastDays: readonly { day: Day; state: DayState }[];
  /** Undefined while the feature is off. */
  readonly freezing: FreezingView | undefined;
}

export interface FreezingView {
  /** This year, and any later one with days already asked for. */
  readonly balances: readonly { year: number; left: number }[];
  /** Last day of the freeze that covers today. */
  readonly frozenUntil: Day | undefined;
  /** The ones that have not finished yet, in order. */
  readonly freezes: readonly (Freeze & { undo: 'cancel' | 'end' | undefined })[];
}

export type DayState = 'visited' | 'frozen' | 'missed' | 'open';

/** What happened with a request: accepted, or the reason why not, in words for the member. */
export type Outcome = { ok: true } | { ok: false; reason: string };

export class UnknownMember extends Error {}

/** What a member can do in the app. The clock comes from outside so tests can set the date. */
export class GymApp {
  constructor(
    private readonly store: Store,
    private readonly now: () => Date,
    private readonly flags: () => Flags,
  ) {}

  members(): readonly { id: string; name: string }[] {
    return this.store.members();
  }

  home(memberId: string): HomeView {
    const member = this.find(memberId);
    const today = this.today();
    const visits = new Set(member.visits);
    const freezeStreak = this.flags().freezeStreak;
    const frozen = (day: Day) => freezeStreak && isFrozen(member.freezes, day);
    const streak = currentStreak(visits, today, frozen);
    const visitedToday = visits.has(today);

    const stateOf = (day: Day): DayState => {
      if (visits.has(day)) return 'visited';
      if (frozen(day)) return 'frozen';
      return day === today ? 'open' : 'missed';
    };

    return {
      memberId,
      name: member.name,
      today,
      streak,
      message: streakMessage(streak),
      celebration: celebration(streak, visitedToday),
      visitedToday,
      lastDays: [-6, -5, -4, -3, -2, -1, 0].map((offset) => {
        const day = addDays(today, offset);
        return { day, state: stateOf(day) };
      }),
      freezing: freezeStreak ? freezingView(member.freezes, visits, today) : undefined,
    };
  }

  /** Registering a second visit on the same day changes nothing. */
  registerVisit(memberId: string): void {
    const member = this.find(memberId);
    const today = this.today();
    if (member.visits.includes(today)) return;
    this.store.save({ ...member, visits: [...member.visits, today] });
  }

  freezeStreak(memberId: string, wanted: Freeze): Outcome {
    const member = this.find(memberId);
    if (!this.flags().freezeStreak) return NOT_AVAILABLE;

    const reason = rejection(wanted, member.freezes, new Set(member.visits), this.today());
    if (reason) return { ok: false, reason };

    this.store.save({ ...member, freezes: sorted([...member.freezes, wanted]) });
    return { ok: true };
  }

  /** Freezes never overlap, so the first day is enough to know which one it is. */
  undoFreeze(memberId: string, start: Day): Outcome {
    const member = this.find(memberId);
    if (!this.flags().freezeStreak) return NOT_AVAILABLE;

    const today = this.today();
    const freeze = member.freezes.find((candidate) => candidate.start === start);
    if (!freeze || !canUndo(freeze, today)) {
      return { ok: false, reason: 'Esa congelación ya no se puede cambiar.' };
    }

    const others = member.freezes.filter((other) => other !== freeze);
    const left = undo(freeze, today);
    this.store.save({ ...member, freezes: sorted(left ? [...others, left] : others) });
    return { ok: true };
  }

  private today(): Day {
    return dayAt(this.now());
  }

  private find(memberId: string): Member {
    const member = this.store.members().find(({ id }) => id === memberId);
    if (!member) throw new UnknownMember(memberId);
    return member;
  }
}

const NOT_AVAILABLE: Outcome = { ok: false, reason: 'Congelar la racha no está disponible ahora mismo.' };

function sorted(freezes: readonly Freeze[]): Freeze[] {
  return freezes.toSorted((a, b) => (a.start < b.start ? -1 : 1));
}

function freezingView(freezes: readonly Freeze[], visits: ReadonlySet<Day>, today: Day): FreezingView {
  const thisYear = yearOf(today);
  const later = freezes.map(({ end }) => yearOf(end)).filter((year) => year > thisYear);
  const years = [thisYear, ...new Set(later)].sort((a, b) => a - b);
  return {
    balances: years.map((year) => ({ year, left: balance(freezes, visits, year) })),
    frozenUntil: freezes.find((freeze) => isFrozen([freeze], today))?.end,
    freezes: freezes
      .filter(({ end }) => end >= today)
      .map((freeze) => ({ ...freeze, undo: undoKind(freeze, today) })),
  };
}

function undoKind(freeze: Freeze, today: Day): 'cancel' | 'end' | undefined {
  if (!canUndo(freeze, today)) return undefined;
  return hasStarted(freeze, today) ? 'end' : 'cancel';
}
