import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';

import { Tap } from '@/components/Tap';
import { Txt } from '@/components/Txt';
import { colors, radius, space, TAP } from '@/theme';

interface Props {
  label: string;
  selected: boolean;
  onPress: () => void;
  leading?: ReactNode;
  role?: 'radio' | 'checkbox';
}

export function Chip({ label, selected, onPress, leading, role = 'radio' }: Props) {
  return (
    <Tap
      onPress={onPress}
      accessibilityRole={role}
      accessibilityState={{ checked: selected }}
      accessibilityLabel={label}
      style={[styles.chip, selected && styles.selected]}
    >
      {leading}
      <Txt variant="label" color={selected ? colors.text : colors.textSoft} numberOfLines={1}>
        {label}
      </Txt>
    </Tap>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: TAP,
    maxWidth: 220,
    paddingHorizontal: space.md,
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.card,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  selected: { borderColor: colors.ink, backgroundColor: colors.yellow },
});
