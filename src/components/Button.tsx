import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { Tap } from '@/components/Tap';
import { Txt } from '@/components/Txt';
import { colors, radius, space } from '@/theme';

export type IconName = ComponentProps<typeof Ionicons>['name'];
export type ButtonKind = 'primary' | 'secondary' | 'danger';

interface Props {
  label: string;
  onPress: () => void;
  icon?: IconName;
  kind?: ButtonKind;
  disabled?: boolean;
  haptic?: 'tap' | 'press' | null;
  style?: StyleProp<ViewStyle>;
}

const FOREGROUND: Record<ButtonKind, string> = {
  primary: colors.onInk,
  secondary: colors.text,
  danger: colors.red,
};

export function Button({
  label,
  onPress,
  icon,
  kind = 'primary',
  disabled,
  haptic = 'press',
  style,
}: Props) {
  const color = FOREGROUND[kind];
  return (
    <Tap
      onPress={onPress}
      disabled={disabled}
      haptic={haptic}
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      style={[styles.button, styles[kind], style]}
    >
      {icon && <Ionicons name={icon} size={20} color={color} />}
      <Txt variant="strong" color={color} numberOfLines={1} style={styles.label}>
        {label}
      </Txt>
    </Tap>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 54,
    paddingHorizontal: space.lg,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
  },
  label: { flexShrink: 1 },
  primary: { backgroundColor: colors.ink },
  secondary: { backgroundColor: colors.card, borderWidth: 1.5, borderColor: colors.border },
  danger: { backgroundColor: colors.redTint },
});
