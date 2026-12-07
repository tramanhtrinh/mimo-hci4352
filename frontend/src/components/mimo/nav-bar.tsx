import type { BottomTabBarProps } from 'expo-router/js-tabs';
import type { ComponentType } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  GoalsIcon,
  HomeIcon,
  type NavIconProps,
  PawIcon,
  ProgressIcon,
  RewardsIcon,
} from '@/components/mimo/nav-icons';
import { Toast } from '@/components/mimo/toast';
import { TutorialCoach } from '@/components/mimo/tutorial-coach';
import { HandFonts, Palette } from '@/constants/theme';
import { TARGET_GLOW, useTutorial } from '@/state/tutorial';

/** Tab route name → icon and label. Order follows the route order in the tabs layout. */
const TABS: Record<string, { label: string; Icon: ComponentType<NavIconProps> }> = {
  home: { label: 'Home', Icon: HomeIcon },
  pet: { label: 'Pet', Icon: PawIcon },
  goals: { label: 'Goals', Icon: GoalsIcon },
  progress: { label: 'Progress', Icon: ProgressIcon },
  rewards: { label: 'Rewards', Icon: RewardsIcon },
};

/**
 * Bottom navigation bar: every tab shows its icon and a text label (DP6: peers
 * could not tell what the icon-only tabs meant). The active tab is filled with ink.
 */
export function NavBar({ state, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const { isTarget } = useTutorial();
  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 14) }]}>
      {/* Floating above the bar: the tour's quest card, and confirmations (the Pet tab shows
          those in Mimo's own speech bubble instead). */}
      <View style={styles.floating} pointerEvents="box-none">
        {state.routes[state.index]?.name !== 'pet' && <Toast />}
        <TutorialCoach />
      </View>
      {state.routes.map((route, index) => {
        const tab = TABS[route.name];
        if (!tab) return null;

        const focused = index === state.index;
        const { Icon, label } = tab;

        const onPress = () => {
          const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) navigateToTab(route.key);
        };

        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            role="tab"
            aria-selected={focused}
            accessibilityLabel={label}
            hitSlop={8}
            style={({ pressed }) => [
              styles.item,
              focused && styles.itemActive,
              isTarget(`tab:${route.name}`) && TARGET_GLOW,
              pressed && styles.pressed,
            ]}>
            <Icon color={focused ? Palette.white : Palette.ink} size={22} />
            <Text style={[styles.label, focused && styles.labelActive]} numberOfLines={1}>
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  floating: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: '100%',
    marginBottom: 10,
    gap: 8,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingTop: 14,
    paddingHorizontal: 8,
    backgroundColor: Palette.paper,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 2,
    borderColor: Palette.ink,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    minHeight: 52,
    marginHorizontal: 2,
    paddingVertical: 4,
    borderRadius: 16,
  },
  itemActive: {
    backgroundColor: Palette.ink,
  },
  pressed: {
    opacity: 0.6,
  },
  label: {
    fontFamily: HandFonts.bold,
    fontSize: 14,
    color: Palette.ink,
  },
  labelActive: {
    color: Palette.white,
  },
});
