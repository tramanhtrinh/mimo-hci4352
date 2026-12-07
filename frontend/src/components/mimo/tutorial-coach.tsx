import { Pressable, StyleSheet, Text, View } from 'react-native';

import { MimoCharacter } from '@/components/mimo/mimo-bear';
import { HandFonts, Palette, Pastel } from '@/constants/theme';
import { usePet } from '@/state/pet';
import { TUTORIAL_TASKS, useTutorial } from '@/state/tutorial';

/** Turns "Tap **Pet**" into text with the button name in bold, and uses the pet's real name. */
function Rich({ text, name }: { text: string; name: string }) {
  const parts = text.replaceAll('Mimo', name).split('**');
  return (
    <Text style={styles.text}>
      {parts.map((p, i) =>
        i % 2 ? (
          <Text key={i} style={styles.bold}>
            {p}
          </Text>
        ) : (
          p
        ),
      )}
    </Text>
  );
}

/**
 * The tour's quest card: which task, which step, what to do now. Action steps finish by
 * doing them; explanation steps have a Next button. Every step can be skipped and the tour
 * can be left at any time.
 */
export function TutorialCoach() {
  const { active, next, exit } = useTutorial();
  const { name } = usePet();
  if (!active) return null;

  const task = TUTORIAL_TASKS[active.task];
  const label = `Task ${active.task + 1} of ${TUTORIAL_TASKS.length} · ${task.title.replaceAll('Mimo', name)}`;

  if ('finished' in active) {
    const last = active.task === TUTORIAL_TASKS.length - 1;
    return (
      <View style={[styles.card, styles.cardDone]} role="status" accessibilityLiveRegion="polite">
        <View style={styles.row}>
          <MimoCharacter size={40} mood="joyful" />
          <View style={styles.flex}>
            <Text style={styles.label}>{label}</Text>
            <Text style={styles.doneTitle}>Task complete! 🎉</Text>
            <Text style={styles.text}>{task.outro.replaceAll('Mimo', name)}</Text>
          </View>
        </View>
        <View style={styles.actions}>
          {!last && (
            <Pressable onPress={exit} accessibilityRole="button" hitSlop={8}>
              <Text style={styles.link}>Later</Text>
            </Pressable>
          )}
          <Pressable
            onPress={next}
            accessibilityRole="button"
            style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
            <Text style={styles.buttonText}>{last ? 'Finish tour' : 'Next task →'}</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const step = task.steps[active.step];
  const isRead = !step.done;
  const isLastStep = active.step === task.steps.length - 1;

  return (
    <View style={styles.card} role="status" accessibilityLiveRegion="polite">
      <View style={styles.top}>
        <Text style={styles.label} numberOfLines={1}>
          {label}
        </Text>
        <Pressable onPress={exit} accessibilityRole="button" accessibilityLabel="Exit the tour" hitSlop={10}>
          <Text style={styles.exit}>✕ Exit</Text>
        </Pressable>
      </View>
      {/* Progress dots for this task's steps. */}
      <View style={styles.dots}>
        {task.steps.map((_, i) => (
          <View key={i} style={[styles.dot, i < active.step && styles.dotDone, i === active.step && styles.dotNow]} />
        ))}
      </View>
      <Rich text={step.text} name={name} />
      <View style={styles.actions}>
        {!isRead && (
          <Pressable onPress={next} accessibilityRole="button" hitSlop={8}>
            <Text style={styles.link}>Skip step</Text>
          </Pressable>
        )}
        {isRead && (
          <Pressable
            onPress={next}
            accessibilityRole="button"
            style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
            <Text style={styles.buttonText}>{isLastStep ? 'Done ✓' : 'Next →'}</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

/** Space at the end of a scrolling screen so the quest card never hides the last items. */
export function TutorialSpacer() {
  const { active } = useTutorial();
  return active ? <View style={{ height: 150 }} /> : null;
}

const styles = StyleSheet.create({
  card: {
    gap: 6,
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: Palette.ink,
    backgroundColor: Pastel.butter,
    boxShadow: `3px 3px 0px ${Palette.ink}`,
  },
  cardDone: {
    backgroundColor: Palette.white,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  flex: {
    flex: 1,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  label: {
    flexShrink: 1,
    fontFamily: HandFonts.bold,
    fontSize: 14,
    color: Palette.muted,
  },
  exit: {
    fontFamily: HandFonts.bold,
    fontSize: 14,
    color: Palette.ink,
  },
  dots: {
    flexDirection: 'row',
    gap: 5,
  },
  dot: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    backgroundColor: Palette.white,
    borderWidth: 1,
    borderColor: Palette.ink,
  },
  dotDone: {
    backgroundColor: Palette.ink,
  },
  dotNow: {
    backgroundColor: Palette.muted,
  },
  doneTitle: {
    fontFamily: HandFonts.bold,
    fontSize: 20,
    color: Palette.ink,
  },
  text: {
    fontFamily: HandFonts.regular,
    fontSize: 17,
    lineHeight: 21,
    color: Palette.ink,
  },
  bold: {
    fontFamily: HandFonts.bold,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 16,
  },
  link: {
    fontFamily: HandFonts.bold,
    fontSize: 15,
    color: Palette.ink,
    textDecorationLine: 'underline',
  },
  button: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 16,
    backgroundColor: Palette.ink,
  },
  buttonText: {
    fontFamily: HandFonts.bold,
    fontSize: 16,
    color: Palette.white,
  },
  pressed: {
    opacity: 0.7,
  },
});
