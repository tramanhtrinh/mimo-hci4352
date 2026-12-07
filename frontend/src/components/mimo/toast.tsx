import { StyleSheet, Text, View } from 'react-native';

import { HandFonts, Palette } from '@/constants/theme';
import { usePet } from '@/state/pet';

/**
 * Floating confirmation just above the tab bar (DP6: visibility of system status).
 * Messages such as "New goal set" or "Not enough sparks" used to sit at the very bottom
 * of long screens, out of sight. Now they appear in the same spot on every tab and fade
 * after a few seconds (the timing lives in PetProvider).
 */
export function Toast() {
  const { message } = usePet();
  if (!message) return null;

  return (
    <View style={styles.wrap} pointerEvents="none">
      <View style={styles.toast} accessibilityLiveRegion="polite" role="status">
        <Text style={styles.text}>{message}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
  },
  toast: {
    maxWidth: 440,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: Palette.ink,
    backgroundColor: Palette.ink,
    boxShadow: '3px 3px 0px #696865',
  },
  text: {
    fontFamily: HandFonts.bold,
    fontSize: 16,
    lineHeight: 20,
    textAlign: 'center',
    color: Palette.white,
  },
});
