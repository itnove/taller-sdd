import { addDays, dayAt, type Day } from './day.ts';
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
}

export type DayState = 'visited' | 'missed' | 'open';

export class UnknownMember extends Error {}

/** What a member can do in the app. The clock comes from outside so tests can set the date. */
export class GymApp {
  constructor(
    private readonly store: Store,
    private readonly now: () => Date,
  ) {}

  members(): readonly { id: string; name: string }[] {
    return this.store.members();
  }

  home(memberId: string): HomeView {
    const member = this.find(memberId);
    const today = this.today();
    const visits = new Set(member.visits);
    const streak = currentStreak(visits, today);
    const visitedToday = visits.has(today);

    const stateOf = (day: Day): DayState => {
      if (visits.has(day)) return 'visited';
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
    };
  }

  /** Registering a second visit on the same day changes nothing. */
  registerVisit(memberId: string): void {
    const member = this.find(memberId);
    const today = this.today();
    if (member.visits.includes(today)) return;
    this.store.save({ ...member, visits: [...member.visits, today] });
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
