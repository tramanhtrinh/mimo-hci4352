import AsyncStorage from '@react-native-async-storage/async-storage';
import { usePathname } from 'expo-router';
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

/**
 * Interactive tour: the three main tasks, done for real on the real screens, one step
 * at a time, like the opening quests of a game.
 *
 * A step is finished in one of three ways:
 * - `done: 'route:/pet'`: the user arrives on that screen (checked automatically, so a
 *   step also counts if they're already there);
 * - `done: 'feed'` and other event names: a screen calls `track('feed')` when the user
 *   does that thing;
 * - no `done`: an explanation step, finished with the coach card's Next button.
 *
 * `where` keeps the tour honest: if a step needs a certain screen and the user leaves it,
 * the tour steps back to the step that tells them how to get there.
 */

export type TutorialEvent = 'feed' | 'goal-named' | 'goal-saved' | 'flow-day' | 'checkin';

export type TutorialStep = {
  /** Instruction; **double asterisks** mark button or tab names, shown in bold. */
  text: string;
  done?: `route:${string}` | TutorialEvent;
  /** Screen this step happens on. */
  where?: string;
  /** Element to glow, so the user can see where to tap. */
  target?: string;
};

export type TutorialTask = {
  title: string;
  short: string;
  steps: TutorialStep[];
  /** Shown when the task is finished. */
  outro: string;
};

export const TUTORIAL_TASKS: TutorialTask[] = [
  {
    title: 'Care for Mimo',
    short: 'Care for Mimo',
    steps: [
      { text: 'Tap **Pet** in the bar below to visit Mimo.', done: 'route:/pet', target: 'tab:pet' },
      {
        text: "Mimo's bubble says what it needs most. The bars show its **Happiness**, **Energy** and **Fullness**.",
        where: '/pet',
      },
      {
        text: 'Scroll down and tap **Feed Snack**, pick a snack, then tap **Feed** to confirm.',
        done: 'feed',
        where: '/pet',
        target: 'ritual:feed',
      },
      {
        text: 'Fullness went up! When Energy is low, **Rest Together** puts your phone down and earns sparks.',
        target: 'ritual:rest',
      },
    ],
    outro: 'You know how to read Mimo and care for it.',
  },
  {
    title: 'Set a goal',
    short: 'Set a goal',
    steps: [
      { text: 'Tap **Goals** in the bar below.', done: 'route:/goals', target: 'tab:goals' },
      { text: 'Tap **+ Create a goal**.', done: 'route:/goal-editor', target: 'create-goal' },
      {
        text: 'Pick an idea under **Start from an idea**, or type your own name.',
        done: 'goal-named',
        where: '/goal-editor',
        target: 'templates',
      },
      {
        text: 'Scroll to tap **Set this goal**. You can change the days and reward first if you like.',
        done: 'goal-saved',
        where: '/goal-editor',
        target: 'save-goal',
      },
      { text: 'Your goal is on **Goals** and **Home** now, ready for daily check-ins.' },
    ],
    outro: 'Your first goal is set.',
  },
  {
    title: 'Build a routine',
    short: 'Build a routine',
    steps: [
      { text: 'Tap **Goals** in the bar below.', done: 'route:/goals', target: 'tab:goals' },
      {
        text: "Tap any day in **Weekly Flow** to see what's planned.",
        done: 'flow-day',
        where: '/goals',
        target: 'weekly-flow',
      },
      {
        text: "Check in on one of today's goals: **I did it ✓** or **Not today**. Be honest, either is fine!",
        done: 'checkin',
        target: 'checkin',
      },
      { text: 'Tap **Progress** in the bar below.', done: 'route:/progress', target: 'tab:progress' },
      {
        text: 'Here is your week: phone-free minutes, goals kept and milestones. Come back daily to grow your streak.',
      },
    ],
    outro: 'That is the daily routine: plan, check in, look back.',
  },
];

type Active = { task: number; step: number } | { task: number; finished: true };

type TutorialValue = {
  active: Active | null;
  /** Which tasks the user has finished at least once. */
  completed: boolean[];
  start: (task: number) => void;
  next: () => void;
  exit: () => void;
  track: (event: TutorialEvent) => void;
  isTarget: (id: string) => boolean;
};

const TutorialContext = createContext<TutorialValue | null>(null);

export function TutorialProvider({ userId, children }: { userId: string; children: ReactNode }) {
  const pathname = usePathname();
  const storageKey = `mimo:tutorial:${userId}`;
  const [active, setActive] = useState<Active | null>(null);
  const [completed, setCompleted] = useState<boolean[]>(TUTORIAL_TASKS.map(() => false));
  const activeRef = useRef(active);
  activeRef.current = active;

  useEffect(() => {
    AsyncStorage.getItem(storageKey)
      .then((raw) => raw && setCompleted(JSON.parse(raw)))
      .catch(() => {});
  }, [storageKey]);

  const finishTask = useCallback(
    (task: number) => {
      setActive({ task, finished: true });
      setCompleted((prev) => {
        const next = prev.map((c, i) => c || i === task);
        AsyncStorage.setItem(storageKey, JSON.stringify(next)).catch(() => {});
        return next;
      });
    },
    [storageKey],
  );

  const next = useCallback(() => {
    const a = activeRef.current;
    if (!a) return;
    if ('finished' in a) {
      setActive(a.task + 1 < TUTORIAL_TASKS.length ? { task: a.task + 1, step: 0 } : null);
      return;
    }
    if (a.step + 1 < TUTORIAL_TASKS[a.task].steps.length) setActive({ task: a.task, step: a.step + 1 });
    else finishTask(a.task);
  }, [finishTask]);

  const track = useCallback(
    (event: TutorialEvent) => {
      const a = activeRef.current;
      if (!a || 'finished' in a) return;
      if (TUTORIAL_TASKS[a.task].steps[a.step].done === event) next();
    },
    [next],
  );

  const step = active && !('finished' in active) ? TUTORIAL_TASKS[active.task].steps[active.step] : null;

  // Screen steps finish as soon as the user is on that screen, even if they were already there.
  useEffect(() => {
    if (!step || !active || 'finished' in active) return;
    if (step.done === `route:${pathname}`) {
      next();
      return;
    }
    // Left the screen this step needs: go back to the step that leads there.
    if (step.where && step.where !== pathname) {
      const steps = TUTORIAL_TASKS[active.task].steps;
      for (let i = active.step - 1; i >= 0; i--) {
        if (steps[i].done === `route:${step.where}`) {
          setActive({ task: active.task, step: i });
          return;
        }
      }
    }
  }, [step, active, pathname, next]);

  const value = useMemo<TutorialValue>(
    () => ({
      active,
      completed,
      start: (task) => setActive({ task, step: 0 }),
      next,
      exit: () => setActive(null),
      track,
      isTarget: (id) => step?.target === id,
    }),
    [active, completed, next, track, step],
  );

  return <TutorialContext.Provider value={value}>{children}</TutorialContext.Provider>;
}

export function useTutorial() {
  const value = useContext(TutorialContext);
  if (!value) throw new Error('useTutorial must be used inside <TutorialProvider>');
  return value;
}

/** Glow drawn around whatever the current step wants tapped. */
export const TARGET_GLOW = {
  boxShadow: '0px 0px 0px 4px #F5C518',
} as const;
