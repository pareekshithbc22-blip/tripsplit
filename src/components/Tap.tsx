import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

import { haptics } from '@/lib/haptics';

interface Props extends Omit<PressableProps, 'style'> {
  style?: StyleProp<ViewStyle>;
  /** Pass null when the handler plays its own feedback. */
  haptic?: 'tap' | 'press' | null;
}

/** Pressable with the app's shared press feedback. */
export function Tap({ style, haptic = 'tap', onPress, disabled, ...rest }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      {...rest}
      disabled={disabled}
      onPress={(event) => {
        if (haptic) haptics[haptic]();
        onPress?.(event);
      }}
      style={({ pressed }) => [style, pressed && { opacity: 0.7 }, disabled && { opacity: 0.45 }]}
    />
  );
}
