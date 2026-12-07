import AsyncStorage from '@react-native-async-storage/async-storage';
import { Link, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Sparkle } from '@/components/mimo/decorations';
import { GoalCard } from '@/components/mimo/goal-card';
import { HighlightTitle } from '@/components/mimo/highlight-title';
import { HatchedProgress } from '@/components/mimo/hatched-progress';
import { MimoPet } from '@/components/mimo/mimo-pet';
import { SparksPill } from '@/components/mimo/sparks-pill';
import { TutorialSpacer } from '@/components/mimo/tutorial-coach';
import { HandFonts, Palette, Pastel } from '@/constants/theme';
import { useAuth } from '@/state/auth';
import { useTutorial } from '@/state/tutorial';
import { isScheduledToday } from '@/state/goals';
import { currentNeed, levelFor, type Need, STAT_LABELS, usePet } from '@/state/pet';

/** Sends the user wherever Mimo's current need is met. */
function actOnNeed(need: Need) {
  router.push(need.action === 'rest' ? '/focus' : '/pet');
}

export default function HomeScreen() {
  const { goals } = usePet();
  const todaysGoals = goals.filter(isScheduledToday);

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Header />
        <WelcomeTip />
        <PetCard />
        <TodayCard />

        <View style={styles.sectionHeader}>
          <HighlightTitle>Today&apos;s Mindful Goals</HighlightTitle>
          <Link href="/goals" asChild>
            <Pressable hitSlop={12} accessibilityRole="link" accessibilityLabel="View all goals">
              <Text style={styles.viewAll}>View All →</Text>
            </Pressable>
          </Link>
        </View>

        <View style={styles.goals}>
          {todaysGoals.map((goal) => (
            <GoalCard key={goal.id} goal={goal} compact />
          ))}
          {todaysGoals.length === 0 && (
            <Link href="/goal-editor" asChild>
              <Pressable style={styles.addGoal}>
                <Text style={styles.addGoalText}>+ Set a goal for today</Text>
              </Pressable>
            </Link>
          )}
        </View>
        <TutorialSpacer />
      </ScrollView>
    </SafeAreaView>
  );
}

function Header() {
  const { name, streakDays } = usePet();
  const { user } = useAuth();
  const firstName = user?.name.split(' ')[0];

  return (
    <View style={styles.header}>
      <Link href="/account" asChild>
        <Pressable style={styles.avatar} accessibilityLabel="Account" hitSlop={6}>
          <MimoPet size={32} />
        </Pressable>
      </Link>
      <View style={styles.headerText}>
        <Text style={styles.petName} numberOfLines={1}>
          Hi, {firstName}
        </Text>
        {/* Short enough not to truncate on small phones (DP6); wraps rather than cutting off. */}
        <Text style={styles.streak} numberOfLines={2}>
          {streakDays > 0 ? `${streakDays}-day phone-free streak` : `Start a streak with ${name} today`}
        </Text>
      </View>
      <SparksPill />
      <Pressable
        onPress={() => router.push('/help')}
        accessibilityRole="button"
        accessibilityLabel="How mimo works"
        hitSlop={8}
        style={({ pressed }) => [styles.helpButton, pressed && styles.pressed]}>
        <Text style={styles.helpText}>?</Text>
      </Pressable>
    </View>
  );
}

/**
 * First-run invitation to the interactive tour (DP6: peers asked for guidance "right when you
 * first log in"). Shown until the user starts the tour or says no; remembered per account.
 */
function WelcomeTip() {
  const { user } = useAuth();
  const { start } = useTutorial();
  const key = `mimo:help-seen:${user?.id ?? 'guest'}`;
  const [show, setShow] = useState(false);

  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(key)
      .then((seen) => !cancelled && setShow(!seen))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [key]);

  const dismiss = () => {
    setShow(false);
    AsyncStorage.setItem(key, '1').catch(() => {});
  };

  if (!show) return null;
  return (
    <View style={styles.welcome}>
      <Text style={styles.welcomeTitle}>New here? 👋</Text>
      <Text style={styles.welcomeText}>
        Take a quick tour: three short tasks you do right in the app, one step at a time. Replay it any time from the ?
        button.
      </Text>
      <View style={styles.welcomeActions}>
        <Pressable onPress={dismiss} accessibilityRole="button" hitSlop={8}>
          <Text style={styles.welcomeDismiss}>Not now</Text>
        </Pressable>
        <Pressable
          onPress={() => {
            dismiss();
            start(0);
          }}
          accessibilityRole="button"
          style={({ pressed }) => [styles.welcomeButton, pressed && styles.pressed]}>
          <Text style={styles.welcomeButtonText}>Start the tour</Text>
        </Pressable>
      </View>
    </View>
  );
}

function PetCard() {
  const { name, level, stage, stats, xp, nextLevel } = usePet();
  const need = currentNeed(stats);
  const growth = nextLevel ? (xp - levelFor(xp).xp) / (nextLevel.xp - levelFor(xp).xp) : 1;
  // Same names and same three needs as the Pet tab (DP6 consistency).
  const shownStats = [
    { label: STAT_LABELS.mood, value: stats.mood, color: Pastel.blush },
    { label: STAT_LABELS.energy, value: stats.energy, color: Pastel.blush },
    { label: STAT_LABELS.hunger, value: stats.hunger, color: Pastel.blush },
  ];

  return (
    <View style={styles.card}>
      <View style={styles.cardSparkle}>
        <Sparkle size={18} />
      </View>

      {/* Mimo speaks first: its need is the reason to act */}
      <View style={styles.speech}>
        <Text style={styles.speechText}>{need.says}</Text>
        <View style={styles.speechTail} />
      </View>

      <View style={styles.petRing}>
        <View style={styles.petCircle}>
          <MimoPet size={120} />
        </View>
      </View>

      <Pressable onPress={() => actOnNeed(need)} style={({ pressed }) => [styles.cta, pressed && styles.pressed]}>
        <Text style={styles.ctaText}>{need.cta}</Text>
      </Pressable>

      <View style={styles.growth}>
        <View style={styles.statLabels}>
          <Text style={styles.statLabel}>
            {name} · Level {level} {stage}
          </Text>
          <Text style={styles.statLabel}>
            {nextLevel ? `${nextLevel.xp - xp} growth pts to ${nextLevel.stage}` : 'fully grown'}
          </Text>
        </View>
        <HatchedProgress value={growth} duration={900} color={Pastel.butter} />
      </View>

      <View style={styles.stats}>
        {shownStats.map((stat) => (
          <View key={stat.label} style={styles.stat}>
            <View style={styles.statLabels}>
              <Text style={styles.statLabel}>{stat.label}</Text>
              <Text style={styles.statLabel}>{stat.value}%</Text>
            </View>
            <HatchedProgress value={stat.value / 100} duration={900} color={stat.color} />
          </View>
        ))}
      </View>
    </View>
  );
}

/** Today's phone-free minutes against the daily goal: the habit Mimo is built around. */
function TodayCard() {
  const { phoneFreeMinutes, dailyGoalMinutes, name } = usePet();
  const left = Math.max(0, dailyGoalMinutes - phoneFreeMinutes);

  return (
    <View style={styles.today}>
      <View style={styles.statLabels}>
        <HighlightTitle textStyle={styles.todayTitle}>Phone-free today</HighlightTitle>
        <Text style={styles.todayValue}>
          {phoneFreeMinutes} / {dailyGoalMinutes} min
        </Text>
      </View>
      <HatchedProgress value={Math.min(1, phoneFreeMinutes / dailyGoalMinutes)} duration={900} color={Pastel.butter} />
      <Text style={styles.todayHint}>
        {left > 0
          ? `${left} more phone-free minutes to reach today's goal. ${name}'s energy goes up too.`
          : `Daily goal reached! ${name} is so proud of you.`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Palette.paper,
  },
  content: {
    padding: 20,
    paddingBottom: 32,
    gap: 18,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
  },
  pressed: {
    opacity: 0.7,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: Palette.ink,
    backgroundColor: Palette.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    flex: 1,
  },
  petName: {
    fontFamily: HandFonts.bold,
    fontSize: 24,
    lineHeight: 26,
    color: Palette.ink,
  },
  streak: {
    fontFamily: HandFonts.regular,
    fontSize: 15,
    color: Palette.muted,
  },

  card: {
    alignItems: 'center',
    gap: 14,
    padding: 20,
    borderRadius: 28,
    borderWidth: 2,
    borderColor: Palette.ink,
    backgroundColor: Palette.white,
  },
  cardSparkle: {
    position: 'absolute',
    top: 18,
    left: 20,
  },
  welcome: {
    gap: 8,
    padding: 16,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: Palette.ink,
    backgroundColor: Pastel.butter,
  },
  welcomeTitle: {
    fontFamily: HandFonts.bold,
    fontSize: 20,
    color: Palette.ink,
  },
  welcomeText: {
    fontFamily: HandFonts.regular,
    fontSize: 16,
    lineHeight: 20,
    color: Palette.ink,
  },
  welcomeActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 16,
  },
  welcomeDismiss: {
    fontFamily: HandFonts.bold,
    fontSize: 16,
    color: Palette.ink,
    textDecorationLine: 'underline',
  },
  welcomeButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 18,
    backgroundColor: Palette.ink,
  },
  welcomeButtonText: {
    fontFamily: HandFonts.bold,
    fontSize: 16,
    color: Palette.white,
  },
  helpButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    borderColor: Palette.ink,
    backgroundColor: Palette.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  helpText: {
    fontFamily: HandFonts.bold,
    fontSize: 18,
    lineHeight: 20,
    color: Palette.ink,
  },
  speech: {
    marginTop: 28,
    maxWidth: 260,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: Palette.ink,
    backgroundColor: Palette.paper,
  },
  speechText: {
    fontFamily: HandFonts.bold,
    fontSize: 17,
    lineHeight: 20,
    textAlign: 'center',
    color: Palette.ink,
  },
  speechTail: {
    position: 'absolute',
    bottom: -8,
    alignSelf: 'center',
    width: 14,
    height: 14,
    backgroundColor: Palette.paper,
    borderRightWidth: 2,
    borderBottomWidth: 2,
    borderColor: Palette.ink,
    transform: [{ rotate: '45deg' }],
  },
  petRing: {
    padding: 8,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: Palette.muted,
    borderStyle: 'dashed',
  },
  petCircle: {
    width: 150,
    height: 150,
    borderRadius: 75,
    borderWidth: 2,
    borderColor: Palette.ink,
    backgroundColor: Palette.shade,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cta: {
    alignSelf: 'stretch',
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 24,
    backgroundColor: Palette.ink,
  },
  ctaText: {
    fontFamily: HandFonts.bold,
    fontSize: 20,
    color: Palette.white,
  },
  growth: {
    alignSelf: 'stretch',
    gap: 6,
  },
  stats: {
    flexDirection: 'row',
    gap: 10,
    alignSelf: 'stretch',
  },
  stat: {
    flex: 1,
    gap: 6,
  },
  statLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  statLabel: {
    fontFamily: HandFonts.bold,
    fontSize: 15,
    color: Palette.ink,
  },

  today: {
    gap: 8,
    padding: 16,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: Palette.ink,
    backgroundColor: Palette.white,
  },
  todayTitle: {
    fontFamily: HandFonts.bold,
    fontSize: 20,
    color: Palette.ink,
  },
  todayValue: {
    fontFamily: HandFonts.bold,
    fontSize: 17,
    color: Palette.ink,
  },
  todayHint: {
    fontFamily: HandFonts.regular,
    fontSize: 15,
    color: Palette.ink,
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  viewAll: {
    fontFamily: HandFonts.bold,
    fontSize: 16,
    color: Palette.muted,
  },
  goals: {
    gap: 12,
  },
  addGoal: {
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: Palette.ink,
    borderStyle: 'dashed',
  },
  addGoalText: {
    fontFamily: HandFonts.bold,
    fontSize: 18,
    color: Palette.ink,
  },
});
