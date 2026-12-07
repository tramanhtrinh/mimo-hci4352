import { router, useLocalSearchParams } from 'expo-router';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, type ScrollViewInstance, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ChoiceChip } from '@/components/mimo/choice-chip';
import { TutorialCoach } from '@/components/mimo/tutorial-coach';
import { Sparkle } from '@/components/mimo/decorations';
import { MimoCharacter } from '@/components/mimo/mimo-bear';
import { HandFonts, Palette, Pastel } from '@/constants/theme';
import {
  achievabilityTip,
  APP_LABELS,
  type AppGroup,
  APPS_BY_GROUP,
  DAY_LETTERS,
  describeGoal,
  DURATION_OPTIONS,
  EVERY_DAY,
  formatTime,
  frequencyLabel,
  type GoalDraft,
  type GoalKind,
  KIND_LABELS,
  REWARD_OPTIONS,
  SUGGESTED_TIME,
  TEMPLATES,
  type TimeOfDay,
  WEEKDAYS,
  WEEKENDS,
  WHEN_LABELS,
} from '@/state/goals';
import { usePet } from '@/state/pet';
import { TARGET_GLOW, useTutorial } from '@/state/tutorial';

const DURATION_LABEL: Record<GoalKind, string> = {
  avoid: 'Stay off for',
  limit: 'Daily budget',
  rest: 'Session length',
};

const BLANK: GoalDraft = {
  title: '',
  kind: 'avoid',
  apps: 'social',
  when: 'bed',
  minutes: 30,
  days: EVERY_DAY,
  time: null,
  reward: 20,
  personalReward: '',
  why: '',
};

type PrefillParams = Partial<Record<'title' | 'kind' | 'apps' | 'appNames' | 'when' | 'minutes', string | string[]>>;

const firstParam = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const isKey = <T extends string>(labels: Record<T, string>, v: string | undefined): v is T =>
  v != null && Object.prototype.hasOwnProperty.call(labels, v);

/**
 * A new goal can start pre-filled from route params, e.g. from the Progress tab's
 * "Make a goal for this". Anything missing or invalid falls back to the blank goal.
 */
function draftFromParams(params: PrefillParams): GoalDraft {
  const draft: GoalDraft = { ...BLANK };
  const title = firstParam(params.title)?.trim();
  if (title) draft.title = title.slice(0, 48);
  const kind = firstParam(params.kind);
  if (isKey(KIND_LABELS, kind)) draft.kind = kind;
  const apps = firstParam(params.apps);
  if (isKey(APP_LABELS, apps)) draft.apps = apps;
  const names = (firstParam(params.appNames) ?? '').split(',').map((n) => n.trim());
  const valid = APPS_BY_GROUP[draft.apps].filter((n) => names.includes(n));
  if (valid.length) draft.appNames = [...new Set(names.filter((n) => valid.includes(n)))];
  const when = firstParam(params.when);
  if (isKey(WHEN_LABELS, when)) draft.when = when;
  const minutes = Number(firstParam(params.minutes));
  if (DURATION_OPTIONS.includes(minutes)) draft.minutes = minutes;
  return draft;
}

const ERROR_RED = '#B3261E';

/** Create or edit a goal. Every part of it is the user's choice. */
export default function GoalEditorScreen() {
  const { id, ...prefill } = useLocalSearchParams<PrefillParams & { id?: string }>();
  const { goals, saveGoal, deleteGoal } = usePet();
  const existing = goals.find((g) => g.id === id);

  const [initial] = useState<GoalDraft>(() => {
    if (!id) return draftFromParams(prefill);
    if (!existing) return BLANK;
    const { streak: _streak, week: _week, ...rest } = existing;
    return rest;
  });
  const [draft, setDraftState] = useState<GoalDraft>(initial);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  /** A template waiting for "Replace?" confirmation, so it can't silently wipe what's typed (DP6). */
  const [pendingTemplate, setPendingTemplate] = useState<{ label: string; draft: GoalDraft } | null>(null);
  /** Errors show once the user has tried to save or left the name field, not while they're still typing. */
  const [showErrors, setShowErrors] = useState(false);
  // Optional fields start folded away for a new goal (DP6: the form felt long), open when editing one that uses them.
  const [moreOpen, setMoreOpen] = useState(
    () => initial.time != null || !!initial.personalReward || !!initial.why,
  );
  const scrollRef = useRef<ScrollViewInstance>(null);
  /** Any change hides the "discard changes?" prompt, since the user is clearly still editing. */
  const setDraft = (next: GoalDraft | ((d: GoalDraft) => GoalDraft)) => {
    setConfirmDiscard(false);
    setDraftState(next);
  };
  const set = (patch: Partial<GoalDraft>) => setDraft((d) => ({ ...d, ...patch }));
  const dirty = JSON.stringify(draft) !== JSON.stringify(initial);
  const pickedApps = draft.appNames ?? [];
  const toggleApp = (name: string) =>
    set({ appNames: pickedApps.includes(name) ? pickedApps.filter((n) => n !== name) : [...pickedApps, name] });

  const tip = achievabilityTip(draft);
  const hasName = draft.title.trim().length > 0;
  const hasDays = draft.days.some(Boolean);
  const canSave = hasName && hasDays;
  const duplicate = goals.find(
    (g) => g.id !== id && g.title.trim().toLowerCase() === draft.title.trim().toLowerCase() && hasName,
  );

  /** Anything typed or changed beyond the blank form counts as the user's own work. */
  const hasOwnWork = JSON.stringify(draft) !== JSON.stringify(initial) || (!!draft.title.trim() && !id);
  const isTemplate = (d: GoalDraft) => TEMPLATES.some((t) => t.title === d.title);
  const pickTemplate = (label: string, template: GoalDraft) => {
    if (hasOwnWork && !isTemplate(draft)) setPendingTemplate({ label, draft: template });
    else setDraft(template);
  };

  const { track, isTarget, active: touring } = useTutorial();
  // Tour step "pick an idea or type a name" finishes once the goal has a name.
  useEffect(() => {
    if (hasName) track('goal-named');
  }, [hasName, track]);

  const close = () => (router.canGoBack() ? router.back() : router.replace('/goals'));
  /** Leaving with unsaved changes asks first, so a stray tap doesn't throw away a half-built goal. */
  const cancel = () => (dirty ? setConfirmDiscard(true) : close());
  const save = () => {
    if (!canSave) {
      // Show what's missing right where it is, and bring the name field into view.
      setShowErrors(true);
      if (!hasName) scrollRef.current?.scrollTo({ y: 0, animated: true });
      return;
    }
    saveGoal({ ...draft, title: draft.title.trim(), personalReward: draft.personalReward.trim(), why: draft.why.trim() });
    track('goal-saved');
    close();
  };

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.topBar}>
        <Pressable
          onPress={cancel}
          accessibilityRole="button"
          hitSlop={12}
          style={({ pressed }) => [styles.cancelButton, pressed && styles.pressed]}>
          <Text style={styles.cancel}>← Cancel</Text>
        </Pressable>
        <Text style={styles.heading}>{existing ? 'Edit goal' : 'New goal'}</Text>
        <View style={styles.topSpacer} />
      </View>

      {/* The tour's quest card sits just under the top bar here, so it never covers the form's buttons. */}
      {touring && (
        <View style={styles.coach}>
          <TutorialCoach />
        </View>
      )}

      {confirmDiscard && (
        <View style={styles.discard} accessibilityRole="alert">
          <Text style={styles.discardText}>Discard your changes to this goal?</Text>
          <View style={styles.discardActions}>
            <Pressable
              onPress={() => setConfirmDiscard(false)}
              accessibilityRole="button"
              style={({ pressed }) => [styles.discardKeep, pressed && styles.pressed]}>
              <Text style={styles.discardKeepText}>Keep editing</Text>
            </Pressable>
            <Pressable
              onPress={close}
              accessibilityRole="button"
              style={({ pressed }) => [styles.discardLeave, pressed && styles.pressed]}>
              <Text style={styles.discardLeaveText}>Discard</Text>
            </Pressable>
          </View>
        </View>
      )}

      <ScrollView ref={scrollRef} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Preview draft={draft} />
        <Text style={styles.selfReport}>
          Goals are self-reported. mimo can&apos;t see or block other apps; you check in yourself each day.
        </Text>

        {!existing && (
          <Section title="Start from an idea" hint="or build your own below">
            <View style={[styles.wrap, isTarget('templates') && styles.targetBox]}>
              {TEMPLATES.map(({ label, ...template }) => (
                <ChoiceChip
                  key={label}
                  label={label}
                  selected={draft.title === template.title}
                  onPress={() => pickTemplate(label, template)}
                />
              ))}
            </View>
            {pendingTemplate && (
              <View style={styles.confirm} accessibilityRole="alert">
                <Text style={styles.confirmText}>
                  Replace what you&apos;ve entered with “{pendingTemplate.label}”?
                </Text>
                <View style={styles.discardActions}>
                  <Pressable
                    onPress={() => setPendingTemplate(null)}
                    accessibilityRole="button"
                    style={({ pressed }) => [styles.discardKeep, pressed && styles.pressed]}>
                    <Text style={styles.discardKeepText}>Keep mine</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => {
                      setDraft(pendingTemplate.draft);
                      setPendingTemplate(null);
                    }}
                    accessibilityRole="button"
                    style={({ pressed }) => [styles.discardLeave, pressed && styles.pressed]}>
                    <Text style={styles.discardLeaveText}>Replace</Text>
                  </Pressable>
                </View>
              </View>
            )}
          </Section>
        )}

        <Section title="Name your goal" hint="required">
          <TextInput
            value={draft.title}
            onChangeText={(title) => set({ title })}
            onBlur={() => setShowErrors(true)}
            accessibilityLabel="Name your goal, required"
            accessibilityHint={showErrors && !hasName ? 'Needs a name before it can be saved' : undefined}
            aria-invalid={showErrors && !hasName}
            placeholder="e.g. No TikTok after 11pm"
            placeholderTextColor={Palette.muted}
            style={[styles.input, showErrors && !hasName && styles.inputError]}
            maxLength={48}
          />
          {/* Validation sits right under the field it's about (DP6), not at the bottom of the form. */}
          {showErrors && !hasName && (
            <Text style={styles.errorText} accessibilityLiveRegion="polite">
              ⚠ Give your goal a name so you can save it.
            </Text>
          )}
          {duplicate && (
            <Text style={styles.warnText}>
              You already have a goal called “{duplicate.title}”. Saving makes a second one; edit that one instead?
            </Text>
          )}
        </Section>

        <Section title="What kind of goal?">
          <View style={styles.wrap}>
            {(Object.keys(KIND_LABELS) as GoalKind[]).map((kind) => (
              <ChoiceChip key={kind} label={KIND_LABELS[kind]} selected={draft.kind === kind} onPress={() => set({ kind })} />
            ))}
          </View>
        </Section>

        {draft.kind !== 'rest' && (
          <>
            <Section title="Which apps?" hint={draft.apps !== 'all' ? 'optional, pick specific apps' : undefined}>
              <View style={styles.wrap}>
                {(Object.keys(APP_LABELS) as AppGroup[]).map((apps) => (
                  <ChoiceChip
                    key={apps}
                    label={APP_LABELS[apps]}
                    selected={draft.apps === apps}
                    onPress={() => draft.apps !== apps && set({ apps, appNames: [] })}
                  />
                ))}
              </View>
              {draft.apps !== 'all' && (
                <View style={styles.wrap}>
                  {APPS_BY_GROUP[draft.apps].map((name) => (
                    <ChoiceChip key={name} label={name} selected={pickedApps.includes(name)} onPress={() => toggleApp(name)} />
                  ))}
                </View>
              )}
            </Section>
            <Section title="When?">
              <View style={styles.wrap}>
                {(Object.keys(WHEN_LABELS) as TimeOfDay[]).map((when) => (
                  <ChoiceChip
                    key={when}
                    label={WHEN_LABELS[when]}
                    selected={draft.when === when}
                    // A picked clock time follows the new time of day, so "Before bed" never shows 7:30 AM.
                    onPress={() => set(draft.time != null ? { when, time: SUGGESTED_TIME[when] } : { when })}
                  />
                ))}
              </View>
            </Section>
          </>
        )}

        <Section title={DURATION_LABEL[draft.kind]}>
          <View style={styles.wrap}>
            {DURATION_OPTIONS.map((minutes) => (
              <ChoiceChip
                key={minutes}
                label={minutes >= 60 ? `${minutes / 60} hr` : `${minutes} min`}
                selected={draft.minutes === minutes}
                onPress={() => set({ minutes })}
              />
            ))}
          </View>
        </Section>

        <Section title="How often?" hint={hasDays ? frequencyLabel(draft.days) : 'pick at least one day'}>
          <View style={styles.wrap}>
            <ChoiceChip label="Every day" selected={frequencyLabel(draft.days) === 'Every day'} onPress={() => set({ days: EVERY_DAY })} />
            <ChoiceChip label="Weekdays" selected={frequencyLabel(draft.days) === 'Weekdays'} onPress={() => set({ days: WEEKDAYS })} />
            <ChoiceChip label="Weekends" selected={frequencyLabel(draft.days) === 'Weekends'} onPress={() => set({ days: WEEKENDS })} />
          </View>
          <View style={styles.days}>
            {DAY_LETTERS.map((letter, i) => (
              <ChoiceChip
                key={i}
                round
                label={letter}
                selected={draft.days[i]}
                onPress={() => set({ days: draft.days.map((on, j) => (j === i ? !on : on)) })}
              />
            ))}
          </View>
          {showErrors && !hasDays && (
            <Text style={styles.errorText}>⚠ Pick at least one day.</Text>
          )}
        </Section>

        <Section title="Your reward" hint="sparks for each day you keep it">
          <View style={styles.wrap}>
            {REWARD_OPTIONS.map((reward) => (
              <ChoiceChip
                key={reward}
                label={`${reward} sparks`}
                selected={draft.reward === reward}
                onPress={() => set({ reward })}
              />
            ))}
          </View>
        </Section>

        <Pressable
          onPress={() => setMoreOpen((o) => !o)}
          accessibilityRole="button"
          aria-expanded={moreOpen}
          style={({ pressed }) => [styles.moreToggle, pressed && styles.pressed]}>
          <Text style={styles.moreToggleText}>{moreOpen ? '▾' : '▸'} More options</Text>
          <Text style={styles.moreHint}>optional: time, treat, why</Text>
        </Pressable>

        {moreOpen && (
          <>

        <Section title="What time?" hint="optional, shows on your Weekly Flow">
          <View style={styles.wrap}>
            <ChoiceChip label="No set time" selected={draft.time == null} onPress={() => set({ time: null })} />
            <ChoiceChip
              label="Pick a time"
              selected={draft.time != null}
              onPress={() => draft.time == null && set({ time: SUGGESTED_TIME[draft.when] })}
            />
          </View>
          {draft.time != null && <TimePicker value={draft.time} onChange={(time) => set({ time })} />}
        </Section>

        <Section title="Treat yourself" hint="for each kept day">
          <TextInput
            value={draft.personalReward}
            onChangeText={(personalReward) => set({ personalReward })}
            accessibilityLabel="Your reward: treat yourself to"
            accessibilityHint="Optional. Something you promise yourself for each day you keep it."
            placeholder="e.g. a chapter of my book"
            placeholderTextColor={Palette.muted}
            style={styles.input}
            maxLength={60}
          />
        </Section>

        <Section title="Why it matters to you" hint="Mimo will remind you">
          <TextInput
            value={draft.why}
            onChangeText={(why) => set({ why })}
            accessibilityLabel="Why it matters to you"
            accessibilityHint="Optional. Mimo will remind you."
            placeholder="e.g. I want to fall asleep without scrolling"
            placeholderTextColor={Palette.muted}
            style={[styles.input, styles.multiline]}
            multiline
            maxLength={120}
          />
        </Section>
          </>
        )}

        {tip && (
          <View style={styles.tip}>
            <MimoCharacter size={36} mood="calm" />
            <Text style={styles.tipText}>{tip}</Text>
          </View>
        )}

        {showErrors && !canSave && (
          <Text style={[styles.errorText, styles.center]}>
            {!hasName ? '⚠ Your goal needs a name (scrolled up to it).' : '⚠ Pick at least one day above.'}
          </Text>
        )}

        <Pressable
          onPress={save}
          accessibilityRole="button"
          accessibilityState={{ disabled: !canSave }}
          style={({ pressed }) => [
            styles.save,
            !canSave && styles.saveDisabled,
            isTarget('save-goal') && TARGET_GLOW,
            pressed && styles.pressed,
          ]}>
          <Text style={[styles.saveText, !canSave && styles.saveTextDisabled]}>{existing ? 'Save changes' : 'Set this goal'}</Text>
        </Pressable>

        {existing && (
          <Pressable
            onPress={() => {
              if (!confirmDelete) return setConfirmDelete(true);
              deleteGoal(existing.id);
              close();
            }}
            accessibilityRole="button"
            hitSlop={8}
            style={({ pressed }) => [styles.deleteButton, confirmDelete && styles.deleteArmed, pressed && styles.pressed]}>
            <Text style={[styles.delete, confirmDelete && styles.deleteArmedText]}>
              {confirmDelete ? 'Tap again to delete this goal for good' : 'Delete goal'}
            </Text>
          </Pressable>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

/**
 * Pick a clock time directly: hour stepper, quarter-hour chips and AM/PM (DP6: the
 * old ±30-minute stepper needed up to 24 taps to reach a time). Value is minutes after midnight.
 */
function TimePicker({ value, onChange }: { value: number; onChange: (minutes: number) => void }) {
  const hour24 = Math.floor(value / 60);
  const minute = value % 60;
  const pm = hour24 >= 12;
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  const setParts = (h12: number, m: number, isPm: boolean) => onChange(((h12 % 12) + (isPm ? 12 : 0)) * 60 + m);

  return (
    <View style={styles.timePicker}>
      <Text style={styles.timeValue} accessibilityLiveRegion="polite">
        {formatTime(value)}
      </Text>
      <View style={styles.timeRow}>
        <Text style={styles.timeLabel}>Hour</Text>
        <Pressable
          onPress={() => setParts(hour12 === 1 ? 12 : hour12 - 1, minute, pm)}
          accessibilityRole="button"
          accessibilityLabel="Hour earlier"
          hitSlop={6}
          style={({ pressed }) => [styles.timeStep, pressed && styles.pressed]}>
          <Text style={styles.timeStepText}>−</Text>
        </Pressable>
        <Text style={styles.timeHour}>{hour12}</Text>
        <Pressable
          onPress={() => setParts(hour12 === 12 ? 1 : hour12 + 1, minute, pm)}
          accessibilityRole="button"
          accessibilityLabel="Hour later"
          hitSlop={6}
          style={({ pressed }) => [styles.timeStep, pressed && styles.pressed]}>
          <Text style={styles.timeStepText}>+</Text>
        </Pressable>
        <View style={styles.ampm}>
          <ChoiceChip label="AM" selected={!pm} onPress={() => setParts(hour12, minute, false)} />
          <ChoiceChip label="PM" selected={pm} onPress={() => setParts(hour12, minute, true)} />
        </View>
      </View>
      <View style={styles.timeRow}>
        <Text style={styles.timeLabel}>Minute</Text>
        {[0, 15, 30, 45].map((m) => (
          <ChoiceChip
            key={m}
            label={`:${String(m).padStart(2, '0')}`}
            selected={minute === m}
            onPress={() => setParts(hour12, m, pm)}
          />
        ))}
      </View>
    </View>
  );
}

/** Live summary of the goal as it's being built. */
function Preview({ draft }: { draft: GoalDraft }) {
  return (
    <View style={styles.preview}>
      <View style={styles.previewTop}>
        <View style={styles.previewAvatar}>
          <MimoCharacter size={40} mood="joyful" />
        </View>
        <View style={styles.previewText}>
          <Text style={styles.previewTitle}>{draft.title.trim() || 'Your goal'}</Text>
          <Text style={styles.previewLine}>{describeGoal(draft)}</Text>
        </View>
      </View>
      <View style={styles.previewChips}>
        <View style={styles.previewChip}>
          <Text style={styles.previewChipText}>{frequencyLabel(draft.days)}</Text>
        </View>
        {draft.time != null && (
          <View style={styles.previewChip}>
            <Text style={styles.previewChipText}>{formatTime(draft.time)}</Text>
          </View>
        )}
        <View style={[styles.previewChip, styles.previewChipSparks]}>
          <Sparkle size={10} />
          <Text style={styles.previewChipText}>+{draft.reward} sparks</Text>
        </View>
        {!!draft.personalReward.trim() && (
          <View style={styles.previewChip}>
            <Text style={styles.previewChipText}>+ {draft.personalReward.trim()}</Text>
          </View>
        )}
      </View>
    </View>
  );
}

function Section({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {hint && <Text style={styles.sectionHint}>{hint}</Text>}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Palette.paper,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 10,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
  },
  coach: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  targetBox: {
    padding: 6,
    borderRadius: 16,
    ...TARGET_GLOW,
  },
  cancelButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: Palette.ink,
    backgroundColor: Palette.white,
  },
  cancel: {
    fontFamily: HandFonts.bold,
    fontSize: 16,
    color: Palette.ink,
  },
  selfReport: {
    marginTop: -10,
    fontFamily: HandFonts.regular,
    fontSize: 15,
    color: Palette.muted,
  },
  confirm: {
    gap: 10,
    padding: 12,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: Palette.ink,
    backgroundColor: Pastel.butter,
  },
  confirmText: {
    fontFamily: HandFonts.bold,
    fontSize: 17,
    color: Palette.ink,
  },
  inputError: {
    borderColor: ERROR_RED,
    borderWidth: 3,
    backgroundColor: '#FFF4F2',
  },
  errorText: {
    fontFamily: HandFonts.bold,
    fontSize: 16,
    color: ERROR_RED,
  },
  warnText: {
    fontFamily: HandFonts.bold,
    fontSize: 15,
    color: Palette.ink,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: Pastel.blush,
    overflow: 'hidden',
  },
  center: {
    textAlign: 'center',
  },
  moreToggle: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: Palette.ink,
    borderStyle: 'dashed',
    backgroundColor: Palette.white,
  },
  moreToggleText: {
    fontFamily: HandFonts.bold,
    fontSize: 19,
    color: Palette.ink,
  },
  moreHint: {
    fontFamily: HandFonts.regular,
    fontSize: 15,
    color: Palette.muted,
  },
  timePicker: {
    gap: 10,
    padding: 12,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: Palette.ink,
    backgroundColor: Palette.white,
  },
  timeLabel: {
    width: 60,
    fontFamily: HandFonts.bold,
    fontSize: 16,
    color: Palette.muted,
  },
  timeHour: {
    minWidth: 28,
    textAlign: 'center',
    fontFamily: HandFonts.bold,
    fontSize: 22,
    color: Palette.ink,
  },
  ampm: {
    flexDirection: 'row',
    gap: 6,
    marginLeft: 'auto',
  },
  deleteButton: {
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: Palette.muted,
  },
  deleteArmed: {
    borderColor: ERROR_RED,
    backgroundColor: '#FFF4F2',
  },
  deleteArmedText: {
    color: ERROR_RED,
  },
  heading: {
    fontFamily: HandFonts.bold,
    fontSize: 24,
    color: Palette.ink,
  },
  topSpacer: {
    width: 50,
  },
  content: {
    padding: 20,
    paddingBottom: 48,
    gap: 22,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
  },
  pressed: {
    opacity: 0.7,
  },

  preview: {
    gap: 12,
    padding: 16,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: Palette.ink,
    backgroundColor: Palette.white,
    boxShadow: `4px 4px 0px ${Palette.ink}`,
  },
  previewTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  previewAvatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 2,
    borderColor: Palette.ink,
    backgroundColor: Palette.shade,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewText: {
    flex: 1,
  },
  previewTitle: {
    fontFamily: HandFonts.bold,
    fontSize: 22,
    lineHeight: 24,
    color: Palette.ink,
  },
  previewLine: {
    fontFamily: HandFonts.regular,
    fontSize: 16,
    color: Palette.ink,
  },
  previewChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  previewChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Palette.ink,
    backgroundColor: Palette.paper,
  },
  previewChipSparks: {
    backgroundColor: Pastel.butter,
  },
  previewChipText: {
    fontFamily: HandFonts.bold,
    fontSize: 14,
    color: Palette.ink,
  },

  section: {
    gap: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 8,
  },
  sectionTitle: {
    fontFamily: HandFonts.bold,
    fontSize: 20,
    color: Palette.ink,
  },
  sectionHint: {
    flexShrink: 1,
    textAlign: 'right',
    fontFamily: HandFonts.regular,
    fontSize: 15,
    color: Palette.muted,
  },
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  days: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  timeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
  },
  timeStep: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: Palette.ink,
    backgroundColor: Palette.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeStepText: {
    fontFamily: HandFonts.bold,
    fontSize: 24,
    color: Palette.ink,
  },
  timeValue: {
    textAlign: 'center',
    fontFamily: HandFonts.bold,
    fontSize: 28,
    color: Palette.ink,
  },
  input: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: Palette.ink,
    backgroundColor: Palette.white,
    fontFamily: HandFonts.bold,
    fontSize: 17,
    color: Palette.ink,
  },
  multiline: {
    minHeight: 72,
    textAlignVertical: 'top',
  },

  tip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: Palette.ink,
    borderStyle: 'dashed',
  },
  tipText: {
    flex: 1,
    fontFamily: HandFonts.bold,
    fontSize: 16,
    color: Palette.ink,
  },
  save: {
    alignItems: 'center',
    paddingVertical: 16,
    borderRadius: 28,
    backgroundColor: Palette.ink,
  },
  saveDisabled: {
    backgroundColor: Palette.shade,
  },
  saveText: {
    fontFamily: HandFonts.bold,
    fontSize: 20,
    color: Palette.white,
  },
  saveTextDisabled: {
    color: Palette.muted,
  },
  discard: {
    gap: 10,
    marginHorizontal: 20,
    marginBottom: 6,
    padding: 14,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: Palette.ink,
    backgroundColor: Palette.white,
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
  },
  discardText: {
    fontFamily: HandFonts.bold,
    fontSize: 18,
    color: Palette.ink,
  },
  discardActions: {
    flexDirection: 'row',
    gap: 10,
  },
  discardKeep: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: Palette.ink,
  },
  discardKeepText: {
    fontFamily: HandFonts.bold,
    fontSize: 17,
    color: Palette.white,
  },
  discardLeave: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: Palette.ink,
  },
  discardLeaveText: {
    fontFamily: HandFonts.bold,
    fontSize: 17,
    color: Palette.ink,
  },
  delete: {
    textAlign: 'center',
    fontFamily: HandFonts.bold,
    fontSize: 17,
    color: Palette.muted,
  },
});
