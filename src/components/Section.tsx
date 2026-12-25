import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Txt } from '@/components/Txt';
import { colors, space } from '@/theme';

interface Props {
  title: string;
  hint?: string;
  children: ReactNode;
}

export function Section({ title, hint, children }: Props) {
  return (
    <View style={styles.section}>
      <View>
        <Txt variant="title" accessibilityRole="header">
          {title}
        </Txt>
        {hint && <Txt color={colors.textMuted}>{hint}</Txt>}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({ section: { gap: space.md } });
