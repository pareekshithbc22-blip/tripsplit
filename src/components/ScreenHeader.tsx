import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IconButton } from '@/components/IconButton';
import { Txt } from '@/components/Txt';
import { space, TAP } from '@/theme';

interface Props {
  title: string;
  icon: 'chevron-back' | 'close';
  onBack: () => void;
  right?: ReactNode;
}

export function ScreenHeader({ title, icon, onBack, right }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: insets.top + space.xs }]}>
      <IconButton icon={icon} label={icon === 'close' ? 'Close' : 'Back'} onPress={onBack} />
      <Txt variant="heading" numberOfLines={1} accessibilityRole="header" style={styles.title}>
        {title}
      </Txt>
      {right ?? <View style={styles.spacer} />}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: space.sm,
    paddingBottom: space.xs,
  },
  title: { flex: 1, textAlign: 'center' },
  spacer: { width: TAP },
});
