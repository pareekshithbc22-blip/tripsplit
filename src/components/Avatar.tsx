import { StyleSheet, View } from 'react-native';

import { Txt } from '@/components/Txt';
import { avatarColor, colors, radius } from '@/theme';
import type { Member } from '@/types';

interface Props {
  members: Member[];
  memberId: string;
  size?: number;
}

/** First letter on a colour that stays the same for a person across the trip. */
export function Avatar({ members, memberId, size = 40 }: Props) {
  const index = members.findIndex((m) => m.id === memberId);
  const initial = Array.from(members[index]?.name ?? '?')[0].toUpperCase();
  const color = avatarColor(index);
  return (
    <View
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      style={styles.base}
    >
      <View style={[styles.circle, { width: size, height: size, backgroundColor: `${color}1F` }]}>
        <Txt
          allowFontScaling={false}
          color={color}
          style={{ fontSize: size * 0.42, lineHeight: size * 0.56, fontWeight: '700' }}
        >
          {initial}
        </Txt>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Opaque underneath, so the tint stays readable on a yellow chip.
  base: { borderRadius: radius.full, backgroundColor: colors.card },
  circle: { borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
});
