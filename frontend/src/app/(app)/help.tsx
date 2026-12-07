import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { HighlightTitle } from '@/components/mimo/highlight-title';
import { MimoPet } from '@/components/mimo/mimo-pet';
import { HandFonts, Palette, Pastel } from '@/constants/theme';
import { MINI_GAME_COST, RITUALS, SPARKS_PER_MINUTE, usePet } from '@/state/pet';
import { TUTORIAL_TASKS, useTutorial } from '@/state/tutorial';

const FEED_COST = RITUALS.find((r) => r.id === 'feed')?.cost ?? 15;

/**
 * Help (DP6). The main way to learn mimo is the interactive tour: three tasks done for real,
 * step by step. Below it, the essentials in a few lines. Numbers come from the app's own
 * constants so they never go out of date.
 */
export default function HelpScreen() {
  const { name } = usePet();
  const { start, completed } = useTutorial();

  const close = () => (router.canGoBack() ? router.back() : router.replace('/home'));
  const startTask = (i: number) => {
    start(i);
    close();
  };

  const essentials = [
    `Put your phone down → ${name} rests, you earn ${SPARKS_PER_MINUTE} sparks a minute, and ${name} grows.`,
    `Spend sparks on snacks (${FEED_COST}), the yarn game (${MINI_GAME_COST}) and accessories.`,
    `${name}'s bubble tells you what it needs: Happiness, Energy or Fullness.`,
    'Goals are self-reported. Check in honestly; “Not today” costs nothing.',
    'Your streak counts days in a row with phone-free time or a kept goal. Everything resets each Sunday.',
  ];

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable onPress={close} hitSlop={10} accessibilityRole="button" style={styles.backButton}>
          <Text style={styles.backText}>← Back</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.hero}>
          <MimoPet size={80} />
          <HighlightTitle textStyle={styles.title}>How mimo works</HighlightTitle>
        </View>

        <View style={styles.tourCard}>
          <Text style={styles.tourTitle}>Learn by doing</Text>
          <Text style={styles.body}>Pick a task. {name} will guide you through it, one step at a time.</Text>
          {TUTORIAL_TASKS.map((t, i) => (
            <Pressable
              key={t.title}
              onPress={() => startTask(i)}
              accessibilityRole="button"
              accessibilityLabel={`${completed[i] ? 'Replay' : 'Start'} task ${i + 1}: ${t.title.replaceAll('Mimo', name)}`}
              style={({ pressed }) => [styles.taskRow, pressed && styles.pressed]}>
              <View style={[styles.taskNum, completed[i] && styles.taskNumDone]}>
                <Text style={[styles.taskNumText, completed[i] && styles.taskNumTextDone]}>
                  {completed[i] ? '✓' : i + 1}
                </Text>
              </View>
              <Text style={styles.taskText}>{t.title.replaceAll('Mimo', name)}</Text>
              <Text style={styles.taskAction}>{completed[i] ? 'Replay' : 'Start'} →</Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>The essentials</Text>
          {essentials.map((e) => (
            <View key={e} style={styles.bulletRow}>
              <Text style={styles.bulletDot}>•</Text>
              <Text style={styles.bulletText}>{e}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Palette.paper,
  },
  pressed: {
    opacity: 0.7,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 4,
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
  },
  backButton: {
    alignSelf: 'flex-start',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: Palette.ink,
    backgroundColor: Palette.white,
  },
  backText: {
    fontFamily: HandFonts.bold,
    fontSize: 16,
    color: Palette.ink,
  },
  scroll: {
    gap: 16,
    padding: 20,
    paddingBottom: 40,
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
  },
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  title: {
    fontFamily: HandFonts.bold,
    fontSize: 30,
    color: Palette.ink,
  },
  tourCard: {
    gap: 8,
    padding: 16,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: Palette.ink,
    backgroundColor: Pastel.butter,
    boxShadow: `4px 4px 0px ${Palette.ink}`,
  },
  tourTitle: {
    fontFamily: HandFonts.bold,
    fontSize: 22,
    color: Palette.ink,
  },
  body: {
    fontFamily: HandFonts.regular,
    fontSize: 17,
    lineHeight: 21,
    color: Palette.ink,
  },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: Palette.ink,
    backgroundColor: Palette.white,
  },
  taskNum: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Palette.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  taskNumDone: {
    backgroundColor: Pastel.butter,
    borderWidth: 2,
    borderColor: Palette.ink,
  },
  taskNumText: {
    fontFamily: HandFonts.bold,
    fontSize: 16,
    color: Palette.white,
  },
  taskNumTextDone: {
    color: Palette.ink,
  },
  taskText: {
    flex: 1,
    fontFamily: HandFonts.bold,
    fontSize: 17,
    color: Palette.ink,
  },
  taskAction: {
    fontFamily: HandFonts.bold,
    fontSize: 15,
    color: Palette.muted,
  },
  card: {
    gap: 8,
    padding: 16,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: Palette.ink,
    backgroundColor: Palette.white,
  },
  cardTitle: {
    fontFamily: HandFonts.bold,
    fontSize: 20,
    color: Palette.ink,
  },
  bulletRow: {
    flexDirection: 'row',
    gap: 8,
  },
  bulletDot: {
    fontFamily: HandFonts.bold,
    fontSize: 17,
    lineHeight: 21,
    color: Palette.ink,
  },
  bulletText: {
    flex: 1,
    fontFamily: HandFonts.regular,
    fontSize: 17,
    lineHeight: 21,
    color: Palette.ink,
  },
});
