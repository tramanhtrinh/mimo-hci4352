import { router } from 'expo-router';
import { type ComponentType, useEffect, useRef, useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import {
  AppleIcon,
  BallIcon,
  BoltIcon,
  ChevronRight,
  HeartIcon,
  SmileIcon,
  ZzzIcon,
} from '@/components/mimo/care-icons';
import { Sparkle } from '@/components/mimo/decorations';
import { HatchedProgress } from '@/components/mimo/hatched-progress';
import { HighlightTitle } from '@/components/mimo/highlight-title';
import { MimoPet } from '@/components/mimo/mimo-pet';
import { SparksPill } from '@/components/mimo/sparks-pill';
import { TutorialSpacer } from '@/components/mimo/tutorial-coach';
import { HandFonts, Palette, Pastel } from '@/constants/theme';
import {
  currentNeed,
  describeStat,
  levelFor,
  MINI_GAME_COST,
  overallStatus,
  type Ritual,
  type RitualId,
  RITUALS,
  SNACKS,
  type SnackId,
  STAT_HELP,
  STAT_LABELS,
  type StatKey,
  usePet,
} from '@/state/pet';
import { TARGET_GLOW, useTutorial } from '@/state/tutorial';

type IconComponent = ComponentType<{ size?: number; color?: string }>;

const VITALS: { key: StatKey; label: string; Icon: IconComponent }[] = [
  { key: 'mood', label: STAT_LABELS.mood, Icon: SmileIcon },
  { key: 'energy', label: STAT_LABELS.energy, Icon: BoltIcon },
  { key: 'hunger', label: STAT_LABELS.hunger, Icon: AppleIcon },
];


const RITUAL_ICONS: Record<RitualId, IconComponent> = {
  rest: ZzzIcon,
  feed: AppleIcon,
  play: BallIcon,
};

export default function PetScreen() {
  const { name, level, stage, xp, nextLevel } = usePet();
  const growth = nextLevel ? (xp - levelFor(xp).xp) / (nextLevel.xp - levelFor(xp).xp) : 1;

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.topBar}>
          <View style={styles.levelPill}>
            <Text style={styles.levelText}>
              {name} · Level {level} {stage}
            </Text>
            <Sparkle size={10} color={Palette.white} />
          </View>
          <View style={styles.sparks}>
            <SparksPill />
          </View>
          <View style={styles.growth}>
            <HatchedProgress value={growth} duration={900} color={Pastel.butter} />
            <Text style={styles.growthText}>
              {nextLevel
                ? `${nextLevel.xp - xp} growth points to ${nextLevel.stage} · 2 points per phone-free minute`
                : 'fully grown'}
            </Text>
          </View>
        </View>

        <View style={styles.stage}>
          <InkBand />
          <PetPortrait />
          <ReactionBubble />
          <VitalHarmony />
        </View>

        <CareRituals />
        <TutorialSpacer />
      </ScrollView>
    </SafeAreaView>
  );
}

/** Ink wave that runs behind the pet portrait and vitals card. */
function InkBand() {
  return (
    <View style={styles.band} pointerEvents="none">
      <Svg width="100%" height="100%" viewBox="0 0 400 400" preserveAspectRatio="none">
        <Path
          d="M0 40 C90 10 170 70 260 40 C320 20 370 25 400 35 L400 330 C330 360 260 340 200 360 C120 385 60 350 0 360 Z"
          fill={Palette.ink}
        />
      </Svg>
    </View>
  );
}

function PetPortrait() {
  const { interaction } = usePet();
  const bounce = useRef(new Animated.Value(1)).current;

  // Hop a little whenever Mimo is cared for.
  useEffect(() => {
    if (interaction === 0) return;
    Animated.sequence([
      Animated.spring(bounce, { toValue: 1.12, useNativeDriver: true, speed: 40 }),
      Animated.spring(bounce, { toValue: 1, useNativeDriver: true, friction: 3 }),
    ]).start();
  }, [interaction, bounce]);

  return (
    <View style={styles.portrait}>
      <View style={[styles.portraitSparkle, { left: 18 }]}>
        <Sparkle size={14} />
      </View>
      <View style={[styles.portraitSparkle, { right: 18 }]}>
        <Sparkle size={12} />
      </View>
      <View style={styles.ring}>
        <View style={styles.petCircle}>
          <Animated.View style={{ transform: [{ scale: bounce }] }}>
            <MimoPet size={140} />
          </Animated.View>
        </View>
      </View>
    </View>
  );
}

/** Mimo's latest reaction, or otherwise what it needs right now. */
function ReactionBubble() {
  const { message, stats } = usePet();
  return (
    <View style={styles.bubbleSlot}>
      <View style={styles.bubble}>
        <Text style={styles.bubbleText}>{message ?? currentNeed(stats).says}</Text>
      </View>
    </View>
  );
}

function VitalHarmony() {
  const { stats, deltas } = usePet();

  return (
    <View style={styles.vitals}>
      <View style={styles.vitalsHeader}>
        <View style={styles.iconBadge}>
          <HeartIcon size={16} />
        </View>
        <Text style={styles.vitalsTitle}>Mimo&apos;s needs</Text>
        <View style={styles.statusPill}>
          <Text style={styles.statusText}>{overallStatus(stats)}</Text>
        </View>
        <Pressable
          onPress={() => router.push('/help')}
          accessibilityRole="button"
          accessibilityLabel="How Mimo's needs work"
          hitSlop={8}
          style={({ pressed }) => [styles.helpButton, pressed && styles.helpPressed]}>
          <Text style={styles.helpText}>?</Text>
        </Pressable>
      </View>
      <View style={styles.dashedRule} />

      {VITALS.map(({ key, label, Icon }) => {
        const delta = deltas[key];
        return (
          <View key={key} style={styles.vitalRow}>
            <View style={styles.vitalTop}>
              <View style={styles.iconBadge}>
                <Icon size={15} />
              </View>
              <Text style={styles.vitalLabel} numberOfLines={1}>
                {label}: {describeStat(key, stats[key])}
              </Text>
              {!!delta && (
                <View style={styles.deltaPill}>
                  <Text style={styles.deltaText}>
                    {delta > 0 ? '+' : ''}
                    {delta}%
                  </Text>
                </View>
              )}
              <Text style={styles.vitalValue}>{stats[key]}%</Text>
            </View>
            <HatchedProgress value={stats[key] / 100} duration={700} color={Pastel.blush} />
            <Text style={styles.vitalHelp}>{STAT_HELP[key]}</Text>
          </View>
        );
      })}
    </View>
  );
}

function CareRituals() {
  const [picking, setPicking] = useState(false);

  return (
    <View style={styles.rituals}>
      <HighlightTitle textStyle={styles.sectionTitle}>Care for Mimo</HighlightTitle>
      <Text style={styles.sectionHint}>Phone-free time earns sparks. Spend them on Mimo.</Text>
      {RITUALS.map((ritual) => (
        <View key={ritual.id} style={styles.ritualGroup}>
          <RitualCard ritual={ritual} onFeed={() => setPicking((p) => !p)} />
          {ritual.id === 'feed' && picking && <SnackPicker cost={ritual.cost} onClose={() => setPicking(false)} />}
        </View>
      ))}
    </View>
  );
}

/**
 * Choose a snack, then confirm. Picking alone no longer spends sparks (DP6: peers fed Mimo
 * by accident while browsing the snacks), and the cost is restated on the confirm button.
 */
function SnackPicker({ cost, onClose }: { cost: number; onClose: () => void }) {
  const { doRitual, sparks } = usePet();
  const { track } = useTutorial();
  const [chosen, setChosen] = useState<SnackId | null>(null);
  const snack = SNACKS.find((s) => s.id === chosen);

  return (
    <View style={styles.snackPanel}>
      <Text style={styles.snackTitle}>Pick a snack</Text>
      <Text style={styles.snackHint}>
        Every snack gives +20 fullness and +5 happiness for {cost} sparks. You have {sparks}.
      </Text>
      <View style={styles.snackRow}>
        {SNACKS.map((s) => {
          const selected = s.id === chosen;
          return (
            <Pressable
              key={s.id}
              onPress={() => setChosen(s.id)}
              role="radio"
              aria-checked={selected}
              accessibilityLabel={s.name}
              style={({ pressed }) => [styles.snack, selected && styles.snackSelected, pressed && styles.ritualPressed]}>
              <Text style={styles.snackEmoji}>{s.emoji}</Text>
              <Text style={styles.snackName}>{s.name}</Text>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.snackActions}>
        <Pressable onPress={onClose} accessibilityRole="button" hitSlop={8} style={styles.snackCancel}>
          <Text style={styles.snackCancelText}>Cancel</Text>
        </Pressable>
        <Pressable
          disabled={!snack}
          onPress={() => {
            if (!snack) return;
            doRitual('feed', snack.id);
            track('feed');
            onClose();
          }}
          accessibilityRole="button"
          accessibilityState={{ disabled: !snack }}
          style={({ pressed }) => [styles.snackConfirm, !snack && styles.disabled, pressed && styles.pressed]}>
          <Text style={styles.snackConfirmText}>
            {snack ? `Feed ${snack.name} · −${cost} sparks` : 'Choose a snack first'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

function RitualCard({ ritual, onFeed }: { ritual: Ritual; onFeed: () => void }) {
  const { doRitual, sparks } = usePet();
  const { isTarget } = useTutorial();
  const Icon = RITUAL_ICONS[ritual.id];
  const cost = ritual.id === 'play' ? MINI_GAME_COST : ritual.cost;
  const affordable = sparks >= cost;
  const featured = ritual.id === 'rest';

  // Can't afford it: the card is visibly disabled and says how to earn more, instead of
  // letting the user start (or finish a whole game) and only then refusing (DP6).
  return (
    <Pressable
      disabled={!affordable}
      accessibilityState={{ disabled: !affordable }}
      onPress={() =>
        featured
          ? router.push('/focus')
          : ritual.id === 'feed'
            ? onFeed()
            : ritual.id === 'play'
              ? router.push('/play')
              : doRitual(ritual.id)
      }
      accessibilityLabel={affordable ? ritual.title : `${ritual.title}, needs ${cost - sparks} more sparks`}
      style={({ pressed }) => [
        styles.ritual,
        !affordable && styles.ritualDisabled,
        isTarget(`ritual:${ritual.id}`) && TARGET_GLOW,
        pressed && styles.ritualPressed,
      ]}>
      <View style={styles.ritualIcon}>
        <Icon size={24} />
      </View>
      <View style={styles.ritualBody}>
        <View style={styles.ritualTitleRow}>
          <Text style={styles.ritualTitle}>{ritual.title}</Text>
          <View style={[styles.effectPill, featured && styles.effectPillInk]}>
            <Text style={[styles.effectText, featured && styles.effectTextInk]}>{ritual.badge}</Text>
          </View>
        </View>
        <Text style={styles.ritualDescription}>{ritual.description}</Text>
        {cost > 0 && (
          <Text style={[styles.ritualCost, !affordable && styles.ritualCostShort]}>
            {affordable
              ? `costs ${cost} sparks`
              : `Needs ${cost - sparks} more sparks. Rest together to earn some!`}
          </Text>
        )}
      </View>
      {affordable ? (
        <View style={styles.goButton}>
          <ChevronRight />
        </View>
      ) : (
        <Text style={styles.lockText}>🔒</Text>
      )}
    </Pressable>
  );
}

const hardShadow = { boxShadow: `4px 4px 0px ${Palette.ink}` };

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Palette.paper,
  },
  scroll: {
    paddingBottom: 32,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
  },

  topBar: {
    alignItems: 'center',
    paddingTop: 12,
    paddingHorizontal: 20,
    gap: 10,
  },
  sparks: {
    position: 'absolute',
    right: 16,
    top: 4,
  },
  levelPill: {
    marginTop: 36,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Palette.ink,
  },
  levelText: {
    fontFamily: HandFonts.bold,
    fontSize: 16,
    color: Palette.white,
  },

  growth: {
    alignSelf: 'stretch',
    gap: 4,
    marginTop: 4,
  },
  growthText: {
    textAlign: 'center',
    fontFamily: HandFonts.regular,
    fontSize: 14,
    color: Palette.muted,
  },
  stage: {
    marginTop: 16,
    paddingHorizontal: 20,
    paddingBottom: 28,
    alignItems: 'center',
  },
  band: {
    position: 'absolute',
    top: 110,
    left: 0,
    right: 0,
    bottom: 0,
  },
  portrait: {
    width: 260,
    height: 230,
    borderRadius: 36,
    borderWidth: 3,
    borderColor: Palette.ink,
    backgroundColor: Palette.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...hardShadow,
  },
  portraitSparkle: {
    position: 'absolute',
    top: 16,
  },
  ring: {
    padding: 8,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: Palette.muted,
    borderStyle: 'dashed',
  },
  petCircle: {
    width: 178,
    height: 178,
    borderRadius: 89,
    borderWidth: 2,
    borderColor: Palette.ink,
    backgroundColor: Palette.shade,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bubbleSlot: {
    minHeight: 46,
    justifyContent: 'center',
    paddingVertical: 8,
  },
  bubble: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: Palette.white,
    borderWidth: 2,
    borderColor: Palette.ink,
  },
  bubbleText: {
    fontFamily: HandFonts.bold,
    fontSize: 15,
    color: Palette.ink,
    textAlign: 'center',
  },

  vitals: {
    alignSelf: 'stretch',
    gap: 12,
    padding: 16,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: Palette.ink,
    backgroundColor: Palette.white,
    ...hardShadow,
  },
  vitalsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  vitalsTitle: {
    flex: 1,
    fontFamily: HandFonts.bold,
    fontSize: 22,
    color: Palette.ink,
  },
  statusPill: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
    backgroundColor: Palette.ink,
  },
  statusText: {
    fontFamily: HandFonts.bold,
    fontSize: 14,
    letterSpacing: 1,
    color: Palette.white,
  },
  dashedRule: {
    borderTopWidth: 2,
    borderColor: Palette.ink,
    borderStyle: 'dashed',
  },
  iconBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: Palette.ink,
    backgroundColor: Palette.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Flat rows: no border or fill, so they read as information, not buttons (DP6).
  vitalRow: {
    gap: 6,
    paddingVertical: 4,
  },
  vitalHelp: {
    fontFamily: HandFonts.regular,
    fontSize: 14,
    lineHeight: 17,
    color: Palette.muted,
  },
  helpButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: Palette.ink,
    backgroundColor: Palette.white,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: `2px 2px 0px ${Palette.ink}`,
  },
  helpPressed: {
    opacity: 0.6,
  },
  helpText: {
    fontFamily: HandFonts.bold,
    fontSize: 18,
    lineHeight: 20,
    color: Palette.ink,
  },
  vitalTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  vitalLabel: {
    flex: 1,
    fontFamily: HandFonts.bold,
    fontSize: 16,
    color: Palette.ink,
  },
  deltaPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: Palette.ink,
    backgroundColor: Palette.white,
  },
  deltaText: {
    fontFamily: HandFonts.bold,
    fontSize: 14,
    color: Palette.ink,
  },
  vitalValue: {
    minWidth: 40,
    textAlign: 'right',
    fontFamily: HandFonts.bold,
    fontSize: 18,
    color: Palette.ink,
  },

  rituals: {
    gap: 14,
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 8,
    backgroundColor: Palette.shade,
  },
  sectionTitle: {
    fontFamily: HandFonts.bold,
    fontSize: 24,
    color: Palette.ink,
  },
  sectionHint: {
    marginTop: -12,
    fontFamily: HandFonts.regular,
    fontSize: 16,
    color: Palette.muted,
  },
  ritual: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 16,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: Palette.ink,
    backgroundColor: Palette.white,
    ...hardShadow,
  },
  ritualDisabled: {
    backgroundColor: Palette.paper,
    borderColor: Palette.muted,
    boxShadow: 'none',
    opacity: 0.75,
  },
  lockText: {
    fontSize: 20,
  },
  ritualPressed: {
    transform: [{ translateX: 2 }, { translateY: 2 }],
    boxShadow: `2px 2px 0px ${Palette.ink}`,
  },
  ritualIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: Palette.ink,
    backgroundColor: Palette.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ritualBody: {
    flex: 1,
    gap: 2,
  },
  ritualTitleRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
  },
  ritualTitle: {
    fontFamily: HandFonts.bold,
    fontSize: 19,
    color: Palette.ink,
  },
  // Flat, borderless label (DP6: the old outlined/ink pills looked like buttons).
  effectPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: Palette.shade,
  },
  effectPillInk: {
    backgroundColor: Pastel.butter,
  },
  effectText: {
    fontFamily: HandFonts.bold,
    fontSize: 14,
    color: Palette.ink,
  },
  effectTextInk: {
    color: Palette.ink,
  },
  ritualDescription: {
    fontFamily: HandFonts.regular,
    fontSize: 15,
    color: Palette.muted,
  },
  ritualCost: {
    alignSelf: 'flex-start',
    marginTop: 2,
    paddingHorizontal: 6,
    borderRadius: 6,
    overflow: 'hidden',
    backgroundColor: Pastel.butter,
    fontFamily: HandFonts.bold,
    fontSize: 14,
    color: Palette.ink,
  },
  ritualCostShort: {
    paddingHorizontal: 0,
    backgroundColor: 'transparent',
    color: Palette.muted,
  },
  ritualGroup: {
    gap: 10,
  },
  snackPanel: {
    gap: 10,
    padding: 14,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: Palette.ink,
    borderStyle: 'dashed',
    backgroundColor: Palette.white,
  },
  snackTitle: {
    fontFamily: HandFonts.bold,
    fontSize: 18,
    color: Palette.ink,
  },
  snackRow: {
    flexDirection: 'row',
    gap: 10,
  },
  snack: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
    paddingVertical: 10,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: Palette.ink,
    backgroundColor: Palette.paper,
  },
  snackSelected: {
    backgroundColor: Pastel.butter,
    borderWidth: 3,
  },
  snackHint: {
    marginTop: -6,
    fontFamily: HandFonts.regular,
    fontSize: 15,
    color: Palette.muted,
  },
  snackActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  snackCancel: {
    paddingHorizontal: 6,
    paddingVertical: 8,
  },
  snackCancelText: {
    fontFamily: HandFonts.bold,
    fontSize: 16,
    color: Palette.ink,
    textDecorationLine: 'underline',
  },
  snackConfirm: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: Palette.ink,
  },
  snackConfirmText: {
    fontFamily: HandFonts.bold,
    fontSize: 16,
    color: Palette.white,
  },
  disabled: {
    opacity: 0.4,
  },
  pressed: {
    opacity: 0.7,
  },
  snackEmoji: {
    fontSize: 30,
  },
  snackName: {
    fontFamily: HandFonts.bold,
    fontSize: 15,
    color: Palette.ink,
  },
  goButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Palette.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
