import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { HandFonts, Palette, Pastel } from '@/constants/theme';
import {
  DAY_LETTERS,
  describeGoal,
  formatTime,
  frequencyLabel,
  type Goal,
  isScheduledToday,
  todayIndex,
  todayStatus,
} from '@/state/goals';
import { usePet } from '@/state/pet';
import { TARGET_GLOW, useTutorial } from '@/state/tutorial';

type Props = {
  goal: Goal;
  /** Smaller version for Home: no week history or personal reason. */
  compact?: boolean;
};

/** A user's goal with its schedule, streak and today's honest check-in. */
export function GoalCard({ goal, compact }: Props) {
  const scheduled = isScheduledToday(goal);
  const status = todayStatus(goal);
  const edit = () => router.push({ pathname: '/goal-editor', params: { id: goal.id } });

  return (
    <View
      style={[
        styles.card,
        // Not scheduled today sinks into the page, so today's goals stand out.
        { backgroundColor: scheduled ? Palette.white : Palette.paper },
      ]}>
      <View style={styles.top}>
        <View style={styles.titleBlock}>
          {/* A kept goal gets the sparks-yellow highlighter, like ticking it off a list. */}
          {/* Inline background so the highlight follows every line of a wrapped title (DP6). */}
          <Text style={styles.title}>
            <Text style={status === 'done' ? styles.titleKept : undefined}>{goal.title}</Text>
          </Text>
          <Text style={styles.line}>{describeGoal(goal)}</Text>
        </View>
        <Pressable
          onPress={edit}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={`Edit or delete ${goal.title}`}
          style={({ pressed }) => [styles.editButton, pressed && styles.pressed]}>
          <Text style={styles.editText}>✎ Edit</Text>
        </Pressable>
      </View>

      <View style={styles.meta}>
        <Tag label={frequencyLabel(goal.days)} />
        {goal.time != null && <Tag label={formatTime(goal.time)} />}
        <Tag label={`+${goal.reward} sparks`} sparks />
        {!!goal.personalReward && <Tag label={`+ ${goal.personalReward}`} />}
        {goal.streak > 0 && <Tag label={`${goal.streak} in a row`} />}
      </View>

      {!compact && !!goal.why && <Text style={styles.why}>“{goal.why}”</Text>}
      {!compact && <WeekDots goal={goal} />}

      {scheduled ? <CheckIn goal={goal} /> : <Text style={styles.restDay}>Rest day: not scheduled today</Text>}
    </View>
  );
}

function CheckIn({ goal }: { goal: Goal }) {
  const { checkIn: rawCheckIn, undoCheckIn } = usePet();
  const { track, isTarget } = useTutorial();
  const checkIn = (id: string, status: 'done' | 'skipped') => {
    rawCheckIn(id, status);
    track('checkin');
  };
  const glow = isTarget('checkin') && TARGET_GLOW;
  const status = todayStatus(goal);

  if (status === 'done') {
    return (
      <View style={styles.keptRow}>
        <View style={styles.keptPill}>
          <Text style={styles.keptText}>Kept today ✓</Text>
        </View>
        {/* Rest goals are checked in by a finished focus session, so there's nothing to take back by hand. */}
        {goal.kind !== 'rest' && (
          <Pressable
            onPress={() => undoCheckIn(goal.id)}
            accessibilityRole="button"
            accessibilityLabel={`Undo check-in for ${goal.title}`}
            hitSlop={8}>
            <Text style={styles.linkText}>Undo</Text>
          </Pressable>
        )}
      </View>
    );
  }

  if (status === 'skipped') {
    return (
      <View style={styles.actions}>
        <Text style={styles.skippedText}>Not today, and that&apos;s okay.</Text>
        <Pressable onPress={() => checkIn(goal.id, 'done')} accessibilityRole="button" hitSlop={8}>
          <Text style={styles.linkText}>I did it after all</Text>
        </Pressable>
      </View>
    );
  }

  if (goal.kind === 'rest') {
    return (
      <Pressable
        // Open the timer at this goal's own length so the session can actually keep it (DP6).
        onPress={() => router.push({ pathname: '/focus', params: { minutes: String(goal.minutes), goal: goal.id } })}
        accessibilityRole="button"
        accessibilityLabel={`Start a ${goal.minutes} minute session`}
        style={({ pressed }) => [styles.primary, pressed && styles.pressed]}>
        <Text style={styles.primaryText}>Start a {goal.minutes} min session →</Text>
      </Pressable>
    );
  }

  return (
    <View style={styles.actions}>
      <Pressable
        onPress={() => checkIn(goal.id, 'done')}
        accessibilityRole="button"
        accessibilityLabel="I did it"
        style={({ pressed }) => [styles.primary, styles.flex, glow, pressed && styles.pressed]}>
        <Text style={styles.primaryText}>I did it ✓</Text>
      </Pressable>
      <Pressable
        onPress={() => checkIn(goal.id, 'skipped')}
        accessibilityRole="button"
        style={({ pressed }) => [styles.secondary, glow, pressed && styles.pressed]}>
        <Text style={styles.secondaryText}>Not today</Text>
      </Pressable>
    </View>
  );
}

/** This week at a glance: kept, missed, upcoming and rest days. */
function WeekDots({ goal }: { goal: Goal }) {
  const today = todayIndex();
  return (
    <View style={styles.weekWrap}>
      <View style={styles.week}>
      {DAY_LETTERS.map((letter, i) => {
        const status = goal.week[i];
        const on = goal.days[i];
        return (
          <View key={i} style={styles.dayCol}>
            <View
              style={[
                styles.dot,
                !on && styles.dotOff,
                status === 'done' && styles.dotDone,
                status === 'skipped' && styles.dotSkipped,
                i === today && styles.dotToday,
              ]}>
              <Text style={[styles.dotMark, status === 'done' && styles.dotMarkDone]}>
                {status === 'done' ? '✓' : status === 'skipped' ? '–' : ''}
              </Text>
            </View>
            <Text style={[styles.dayLetter, i === today && styles.dayLetterToday]}>{letter}</Text>
          </View>
        );
      })}
      </View>
    </View>
  );
}

/**
 * Read-only label. Deliberately flat (no border, no shadow, regular weight) so it
 * never looks like the outlined/filled buttons on the same card (DP6).
 */
function Tag({ label, sparks }: { label: string; sparks?: boolean }) {
  return (
    <View style={[styles.tag, sparks && styles.tagSparks]}>
      <Text style={styles.tagText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 12,
    padding: 16,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: Palette.ink,
    backgroundColor: Palette.white,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  titleBlock: {
    flex: 1,
  },
  title: {
    fontFamily: HandFonts.bold,
    fontSize: 20,
    lineHeight: 24,
    color: Palette.ink,
  },
  titleKept: {
    backgroundColor: Pastel.butter,
  },
  line: {
    fontFamily: HandFonts.regular,
    fontSize: 16,
    color: Palette.ink,
  },
  editButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: Palette.ink,
    backgroundColor: Palette.white,
    boxShadow: '2px 2px 0px #1A1A1A',
  },
  editText: {
    fontFamily: HandFonts.bold,
    fontSize: 14,
    color: Palette.ink,
  },
  meta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: Palette.shade,
  },
  tagSparks: {
    backgroundColor: Pastel.butter,
  },
  tagText: {
    fontFamily: HandFonts.regular,
    fontSize: 15,
    color: Palette.ink,
  },
  why: {
    fontFamily: HandFonts.regular,
    fontSize: 16,
    color: Palette.ink,
  },

  weekWrap: {
    gap: 6,
  },
  week: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dayCol: {
    alignItems: 'center',
    gap: 2,
  },
  dot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: Palette.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotOff: {
    borderColor: Palette.ink,
    opacity: 0.25,
  },
  dotDone: {
    backgroundColor: Palette.ink,
  },
  dotSkipped: {
    borderStyle: 'dashed',
    backgroundColor: Palette.white,
  },
  dotToday: {
    borderWidth: 3,
  },
  dotMark: {
    fontFamily: HandFonts.bold,
    fontSize: 14,
    color: Palette.ink,
  },
  dotMarkDone: {
    color: Palette.white,
  },
  dayLetter: {
    fontFamily: HandFonts.regular,
    fontSize: 14,
    color: Palette.ink,
  },
  dayLetterToday: {
    fontFamily: HandFonts.bold,
    color: Palette.ink,
  },

  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  flex: {
    flex: 1,
  },
  primary: {
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: Palette.ink,
    backgroundColor: Palette.ink,
    boxShadow: '2px 2px 0px #696865',
  },
  primaryText: {
    fontFamily: HandFonts.bold,
    fontSize: 17,
    color: Palette.white,
  },
  secondary: {
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: Palette.ink,
    backgroundColor: Palette.white,
    boxShadow: '2px 2px 0px #1A1A1A',
  },
  secondaryText: {
    fontFamily: HandFonts.bold,
    fontSize: 17,
    color: Palette.ink,
  },
  pressed: {
    opacity: 0.7,
  },
  keptRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  keptPill: {
    paddingHorizontal: 12,
    paddingVertical: 3,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: Palette.ink,
    backgroundColor: Pastel.butter,
  },
  keptText: {
    fontFamily: HandFonts.bold,
    fontSize: 15,
    color: Palette.ink,
  },
  skippedText: {
    flex: 1,
    fontFamily: HandFonts.bold,
    fontSize: 16,
    color: Palette.ink,
  },
  linkText: {
    fontFamily: HandFonts.bold,
    fontSize: 15,
    color: Palette.ink,
    textDecorationLine: 'underline',
  },
  restDay: {
    fontFamily: HandFonts.regular,
    fontSize: 15,
    color: Palette.ink,
  },
});
