import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { type LayoutChangeEvent, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Sparkle } from '@/components/mimo/decorations';
import { HighlightTitle } from '@/components/mimo/highlight-title';
import { MimoPet } from '@/components/mimo/mimo-pet';
import { HandFonts, Palette, Pastel, Tint } from '@/constants/theme';
import { MINI_GAME_COST, miniGameEffect, STAT_LABELS, type StatKey, usePet } from '@/state/pet';

const ROUND_SECONDS = 15;
const BALL_SIZE = 52;
/** The ring is a little bigger than the ball so a centred ball sits visibly inside it. */
const RING_SIZE = 66;
/** Vertical centre of the yarn's path. The ring uses the same line, so the two always line up (DP6). */
const LANE_Y = 78;
/** How far along the lane (0 = left end, 1 = right end) the ball moves each tick. */
const STEP = 0.055;
/** How close to the ring's centre counts as a catch, as a share of the lane. */
const HIT_TOLERANCE = 0.09;
const BOARD_HEIGHT = 340;

/**
 * Yarn toss: the yarn slides back and forth along a rail; tap "Catch it!" while it's
 * inside the ring and Mimo (just below) catches it. Positions are worked out from the
 * board's measured width, so the ball and ring stay aligned on any screen size.
 */
export default function PlayScreen() {
  const { playMiniGame, sparks, name } = usePet();
  const [phase, setPhase] = useState<'ready' | 'playing' | 'done'>('ready');
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const [score, setScore] = useState(0);
  const [pos, setPos] = useState(0);
  const [boardWidth, setBoardWidth] = useState(320);
  const [catchState, setCatchState] = useState<'idle' | 'hit' | 'miss'>('idle');
  const directionRef = useRef(1);
  // The round is paid for once, when it ends; this stops a re-render paying twice.
  const charged = useRef(false);
  const affordable = sparks >= MINI_GAME_COST;

  useEffect(() => {
    if (phase !== 'playing') return;
    const timer = setInterval(() => {
      setTimeLeft((current) => {
        if (current <= 1) {
          clearInterval(timer);
          setPhase('done');
          return 0;
        }
        return current - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'playing') return;
    const mover = setInterval(() => {
      setPos((current) => {
        let next = current + directionRef.current * STEP;
        if (next <= 0) {
          directionRef.current = 1;
          next = 0;
        }
        if (next >= 1) {
          directionRef.current = -1;
          next = 1;
        }
        return next;
      });
    }, 90);
    return () => clearInterval(mover);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'done' || charged.current) return;
    charged.current = true;
    playMiniGame(score);
  }, [phase, playMiniGame, score]);

  useEffect(() => {
    if (catchState === 'idle') return;
    const timeout = setTimeout(() => setCatchState('idle'), 420);
    return () => clearTimeout(timeout);
  }, [catchState]);

  // Lane geometry from the measured board width.
  const laneLeft = BALL_SIZE / 2 + 16;
  const laneRight = boardWidth - BALL_SIZE / 2 - 16;
  const ballCenter = laneLeft + pos * (laneRight - laneLeft);
  const ringCenter = boardWidth / 2;

  const catchYarn = () => {
    if (phase !== 'playing') return;
    const hit = Math.abs(pos - 0.5) <= HIT_TOLERANCE;
    setCatchState(hit ? 'hit' : 'miss');
    if (hit) {
      setScore((current) => current + 1);
      setPos(0);
      directionRef.current = 1;
    }
  };

  const startRound = () => {
    if (!affordable) return;
    charged.current = false;
    setPhase('playing');
    setScore(0);
    setTimeLeft(ROUND_SECONDS);
    setPos(0);
    directionRef.current = 1;
  };

  const onBoardLayout = (e: LayoutChangeEvent) => setBoardWidth(e.nativeEvent.layout.width);

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/pet'))}
          hitSlop={10}
          accessibilityRole="button"
          style={styles.backButton}>
          <Text style={styles.backText}>← {phase === 'playing' ? 'Quit (free)' : 'Back'}</Text>
        </Pressable>
        <View style={styles.scoreBox} accessibilityLabel={`Score ${score}`}>
          <Text style={styles.scoreLabel}>Score</Text>
          <Text style={styles.scoreValue}>{score}</Text>
        </View>
        <View style={styles.timerBox} accessibilityLabel={`${timeLeft} seconds left`}>
          <Text style={styles.timerValue}>{timeLeft}s</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.gameBoard} onLayout={onBoardLayout}>
          <View style={styles.sparkleLeft}>
            <Sparkle size={16} />
          </View>
          <View style={styles.sparkleRight}>
            <Sparkle size={14} />
          </View>

          {/* The rail the yarn slides along, with the catch ring sitting right on it. */}
          <View style={[styles.rail, { top: LANE_Y - 2 }]} />
          <View
            style={[
              styles.targetRing,
              { left: ringCenter - RING_SIZE / 2, top: LANE_Y - RING_SIZE / 2 },
              catchState === 'hit' && styles.targetRingHit,
              catchState === 'miss' && styles.targetRingMiss,
            ]}
          />
          <View
            style={[
              styles.yarnBall,
              {
                left: ballCenter - BALL_SIZE / 2,
                top: LANE_Y - BALL_SIZE / 2,
                transform: [{ scale: catchState === 'hit' ? 1.18 : 1 }],
              },
            ]}>
            <Text style={styles.yarnText}>🧶</Text>
          </View>

          {/* Mimo waits underneath the ring, clear of the yarn's path. */}
          <View style={styles.mimoLane} pointerEvents="none">
            <Text style={styles.arrow}>↑</Text>
            <MimoPet size={130} mood={catchState === 'miss' ? 'calm' : 'joyful'} />
          </View>

          {catchState !== 'idle' && (
            <View style={[styles.catchBadge, catchState === 'hit' ? styles.catchBadgeHit : styles.catchBadgeMiss]}>
              <Text style={styles.catchBadgeText}>{catchState === 'hit' ? 'Caught!' : 'Missed, try again'}</Text>
            </View>
          )}
        </View>

        <View style={styles.footer}>
          {phase === 'ready' && (
            <HowToPlay
              affordable={affordable}
              sparks={sparks}
              name={name}
              onStart={startRound}
            />
          )}

          {phase === 'playing' && (
            <>
              <Text style={styles.message}>Tap when the yarn is inside the ring.</Text>
              <Pressable
                onPress={catchYarn}
                accessibilityRole="button"
                style={({ pressed }) => [styles.primaryButton, styles.catchButton, pressed && styles.pressed]}>
                <Text style={styles.primaryText}>Catch it!</Text>
              </Pressable>
            </>
          )}

          {phase === 'done' && (
            <GameOver
              score={score}
              name={name}
              canReplay={affordable}
              onReplay={() => {
                setPhase('ready');
                setScore(0);
                setTimeLeft(ROUND_SECONDS);
                setPos(0);
              }}
            />
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

/** Instructions and the cost, shown before every round (DP6: first-time players didn't know what to do). */
function HowToPlay({
  affordable,
  sparks,
  name,
  onStart,
}: {
  affordable: boolean;
  sparks: number;
  name: string;
  onStart: () => void;
}) {
  return (
    <View style={styles.card}>
      <HighlightTitle textStyle={styles.title}>How to play</HighlightTitle>
      <Text style={styles.step}>1. The yarn slides left and right along the line.</Text>
      <Text style={styles.step}>2. Tap “Catch it!” when it&apos;s inside the ring above {name}.</Text>
      <Text style={styles.step}>3. Catch as many as you can in {ROUND_SECONDS} seconds.</Text>
      <Text style={styles.costLine}>
        Costs {MINI_GAME_COST} sparks, paid when the round ends. You have {sparks}.
      </Text>
      <Pressable
        onPress={onStart}
        disabled={!affordable}
        accessibilityRole="button"
        accessibilityState={{ disabled: !affordable }}
        style={({ pressed }) => [styles.primaryButton, !affordable && styles.disabled, pressed && styles.pressed]}>
        <Text style={styles.primaryText}>
          {affordable ? `Start · ${MINI_GAME_COST} sparks` : `Need ${MINI_GAME_COST - sparks} more sparks`}
        </Text>
      </Pressable>
      {!affordable && (
        <Text style={styles.costLine}>Rest together (phone-free time) earns 2 sparks a minute.</Text>
      )}
    </View>
  );
}

/** Clear end-of-round summary: score, what was spent and what Mimo got (DP6). */
function GameOver({
  score,
  name,
  canReplay,
  onReplay,
}: {
  score: number;
  name: string;
  canReplay: boolean;
  onReplay: () => void;
}) {
  const effect = miniGameEffect(score);
  const verdict =
    score >= 8 ? 'Amazing teamwork!' : score >= 4 ? 'Great game!' : score > 0 ? 'Cute try!' : `${name} still had fun!`;

  return (
    <View style={styles.card}>
      <HighlightTitle textStyle={styles.title}>Game over</HighlightTitle>
      <Text style={styles.finalScore}>
        {score} {score === 1 ? 'catch' : 'catches'} · {verdict}
      </Text>
      <View style={styles.resultRow}>
        <ResultChip label={`−${MINI_GAME_COST} sparks`} sparks />
        {(Object.keys(effect) as StatKey[]).map((k) => (
          <ResultChip key={k} label={`${effect[k] > 0 ? '+' : ''}${effect[k]} ${STAT_LABELS[k].toLowerCase()}`} />
        ))}
      </View>
      <View style={styles.doneActions}>
        <Pressable
          onPress={() => router.dismissTo('/pet')}
          accessibilityRole="button"
          style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}>
          <Text style={styles.secondaryText}>Back to {name}</Text>
        </Pressable>
        <Pressable
          onPress={onReplay}
          disabled={!canReplay}
          accessibilityRole="button"
          accessibilityState={{ disabled: !canReplay }}
          style={({ pressed }) => [styles.primaryButton, styles.flex, !canReplay && styles.disabled, pressed && styles.pressed]}>
          <Text style={styles.primaryText}>{canReplay ? 'Play again' : 'Out of sparks'}</Text>
        </Pressable>
      </View>
    </View>
  );
}

function ResultChip({ label, sparks }: { label: string; sparks?: boolean }) {
  return (
    <View style={[styles.resultChip, sparks && styles.resultChipSparks]}>
      <Text style={styles.resultChipText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Palette.paper,
  },
  scroll: {
    paddingHorizontal: 18,
    paddingBottom: 24,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 16,
    paddingBottom: 12,
    paddingHorizontal: 18,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
  },
  backButton: {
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
  scoreBox: {
    alignItems: 'center',
    backgroundColor: Palette.white,
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 4,
    borderWidth: 2,
    borderColor: Palette.ink,
  },
  scoreLabel: {
    fontFamily: HandFonts.bold,
    fontSize: 14,
    color: Palette.ink,
  },
  scoreValue: {
    fontFamily: HandFonts.bold,
    fontSize: 22,
    lineHeight: 24,
    color: Palette.ink,
  },
  timerBox: {
    backgroundColor: Pastel.blush,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 2,
    borderColor: Palette.ink,
  },
  timerValue: {
    fontFamily: HandFonts.bold,
    fontSize: 18,
    color: Palette.ink,
  },
  gameBoard: {
    height: BOARD_HEIGHT,
    borderRadius: 28,
    overflow: 'hidden',
    backgroundColor: Tint.sky,
    borderWidth: 3,
    borderColor: Palette.ink,
  },
  sparkleLeft: {
    position: 'absolute',
    left: 18,
    bottom: 24,
  },
  sparkleRight: {
    position: 'absolute',
    right: 22,
    bottom: 40,
  },
  rail: {
    position: 'absolute',
    left: 16,
    right: 16,
    height: 4,
    borderRadius: 2,
    backgroundColor: Palette.ink,
    opacity: 0.35,
  },
  targetRing: {
    position: 'absolute',
    width: RING_SIZE,
    height: RING_SIZE,
    borderRadius: RING_SIZE / 2,
    borderWidth: 3,
    borderStyle: 'dashed',
    borderColor: Palette.ink,
    backgroundColor: 'rgba(255,255,255,0.45)',
  },
  targetRingHit: {
    borderStyle: 'solid',
    borderColor: '#2f9d65',
    backgroundColor: 'rgba(115, 220, 170, 0.55)',
  },
  targetRingMiss: {
    borderStyle: 'solid',
    borderColor: '#c24a4a',
    backgroundColor: 'rgba(255, 165, 165, 0.4)',
  },
  yarnBall: {
    position: 'absolute',
    width: BALL_SIZE,
    height: BALL_SIZE,
    borderRadius: BALL_SIZE / 2,
    backgroundColor: Pastel.butter,
    borderWidth: 2,
    borderColor: Palette.ink,
    justifyContent: 'center',
    alignItems: 'center',
  },
  yarnText: {
    fontSize: 24,
  },
  mimoLane: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: LANE_Y + RING_SIZE / 2 + 4,
    alignItems: 'center',
  },
  arrow: {
    fontFamily: HandFonts.bold,
    fontSize: 22,
    lineHeight: 24,
    color: Palette.ink,
    opacity: 0.6,
  },
  catchBadge: {
    position: 'absolute',
    top: 12,
    alignSelf: 'center',
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: Palette.ink,
  },
  catchBadgeHit: {
    backgroundColor: '#dff7e9',
  },
  catchBadgeMiss: {
    backgroundColor: '#ffe1e1',
  },
  catchBadgeText: {
    fontFamily: HandFonts.bold,
    fontSize: 16,
    color: Palette.ink,
  },
  footer: {
    paddingTop: 16,
    alignItems: 'stretch',
    gap: 10,
  },
  card: {
    gap: 8,
    padding: 16,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: Palette.ink,
    backgroundColor: Palette.white,
    boxShadow: `4px 4px 0px ${Palette.ink}`,
  },
  title: {
    fontFamily: HandFonts.bold,
    fontSize: 24,
    color: Palette.ink,
  },
  step: {
    fontFamily: HandFonts.regular,
    fontSize: 17,
    lineHeight: 21,
    color: Palette.ink,
  },
  costLine: {
    fontFamily: HandFonts.regular,
    fontSize: 15,
    color: Palette.muted,
  },
  finalScore: {
    fontFamily: HandFonts.bold,
    fontSize: 20,
    color: Palette.ink,
  },
  resultRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  resultChip: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: Palette.shade,
  },
  resultChipSparks: {
    backgroundColor: Pastel.butter,
  },
  resultChipText: {
    fontFamily: HandFonts.regular,
    fontSize: 15,
    color: Palette.ink,
  },
  doneActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 6,
  },
  flex: {
    flex: 1,
  },
  message: {
    fontFamily: HandFonts.regular,
    fontSize: 17,
    color: Palette.ink,
    textAlign: 'center',
  },
  primaryButton: {
    backgroundColor: Palette.ink,
    borderRadius: 999,
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Palette.ink,
  },
  catchButton: {
    paddingVertical: 20,
  },
  primaryText: {
    fontFamily: HandFonts.bold,
    fontSize: 18,
    color: Palette.white,
  },
  secondaryButton: {
    borderRadius: 999,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Palette.ink,
    backgroundColor: Palette.white,
  },
  secondaryText: {
    fontFamily: HandFonts.bold,
    fontSize: 16,
    color: Palette.ink,
  },
  disabled: {
    opacity: 0.4,
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
});
