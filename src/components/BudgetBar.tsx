import { StyleSheet, View } from 'react-native';

import type { BudgetHealth } from '@/lib/budget';
import { budgetColors, colors, radius } from '@/theme';

export function BudgetBar({ health, height = 8 }: { health: BudgetHealth; height?: number }) {
  const percent = Math.round(health.ratio * 100);
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel="Budget used"
      accessibilityValue={{ min: 0, max: 100, now: Math.min(percent, 100), text: `${percent}%` }}
      style={[styles.track, { height }]}
    >
      <View
        style={[
          styles.fill,
          {
            width: `${Math.min(health.ratio, 1) * 100}%`,
            backgroundColor: budgetColors[health.level],
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { borderRadius: radius.full, backgroundColor: colors.background, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radius.full },
});
