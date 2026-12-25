import { StyleSheet, Text, type TextProps } from 'react-native';

import { colors } from '@/theme';

type Variant = 'display' | 'title' | 'heading' | 'body' | 'strong' | 'small' | 'label';

interface Props extends TextProps {
  variant?: Variant;
  color?: string;
  /** Fixed-width digits, for amounts that line up or change. */
  numeric?: boolean;
}

export function Txt({ variant = 'body', color, numeric, style, ...rest }: Props) {
  return (
    <Text
      maxFontSizeMultiplier={1.4}
      {...rest}
      style={[
        styles.base,
        styles[variant],
        numeric && styles.numeric,
        color ? { color } : null,
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  base: { color: colors.text },
  display: { fontSize: 36, lineHeight: 42, fontWeight: '800', letterSpacing: -0.8 },
  title: { fontSize: 24, lineHeight: 30, fontWeight: '800', letterSpacing: -0.4 },
  heading: { fontSize: 18, lineHeight: 24, fontWeight: '700' },
  body: { fontSize: 16, lineHeight: 22 },
  strong: { fontSize: 16, lineHeight: 22, fontWeight: '700' },
  small: { fontSize: 14, lineHeight: 19, color: colors.textMuted },
  label: { fontSize: 14, lineHeight: 19, fontWeight: '600', color: colors.textSoft },
  numeric: { fontVariant: ['tabular-nums'] },
});
