import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet } from 'react-native';

import type { IconName } from '@/components/Button';
import { Tap } from '@/components/Tap';
import { colors, radius, TAP } from '@/theme';

interface Props {
  icon: IconName;
  label: string;
  onPress: () => void;
  disabled?: boolean;
}

export function IconButton({ icon, label, onPress, disabled }: Props) {
  return (
    <Tap onPress={onPress} disabled={disabled} accessibilityLabel={label} style={styles.button}>
      <Ionicons name={icon} size={22} color={colors.text} />
    </Tap>
  );
}

const styles = StyleSheet.create({
  button: {
    width: TAP,
    height: TAP,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
