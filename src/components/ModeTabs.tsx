import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, View } from 'react-native';

import type { IconName } from '@/components/Button';
import { Tap } from '@/components/Tap';
import { Txt } from '@/components/Txt';
import { colors, radius, space } from '@/theme';
import type { TripType } from '@/types';

const TABS: { type: TripType; label: string; icon: IconName }[] = [
  { type: 'fund', label: 'One person pays', icon: 'person' },
  { type: 'shared', label: 'Everyone pays', icon: 'people' },
];

interface Props {
  selected: TripType;
  onSelect: (type: TripType) => void;
}

export function ModeTabs({ selected, onSelect }: Props) {
  return (
    <View style={styles.tabs} accessibilityRole="tablist">
      {TABS.map(({ type, label, icon }) => {
        const active = type === selected;
        const color = active ? colors.onInk : colors.textSoft;
        return (
          <Tap
            key={type}
            onPress={() => onSelect(type)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            accessibilityLabel={label}
            style={[styles.tab, active && styles.active]}
          >
            <Ionicons name={icon} size={18} color={active ? colors.yellow : colors.textSoft} />
            <Txt variant="label" color={color} style={styles.label}>
              {label}
            </Txt>
          </Tap>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  tabs: {
    flexDirection: 'row',
    gap: space.xs,
    padding: space.xs,
    marginHorizontal: space.lg,
    marginBottom: space.sm,
    borderRadius: radius.lg,
    backgroundColor: colors.card,
  },
  tab: {
    flex: 1,
    minHeight: 52,
    paddingHorizontal: space.xs,
    borderRadius: radius.md + 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  active: { backgroundColor: colors.ink },
  label: { flexShrink: 1, textAlign: 'center' },
});
