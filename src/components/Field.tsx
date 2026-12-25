import type { ComponentRef, ReactNode, Ref } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { Txt } from '@/components/Txt';
import { colors, radius, space } from '@/theme';

interface FieldProps {
  label: string;
  hint?: string;
  error?: string | null;
  children: ReactNode;
}

export function Field({ label, hint, error, children }: FieldProps) {
  return (
    <View style={styles.field}>
      <Txt variant="label">{label}</Txt>
      {children}
      {error ? (
        <Txt variant="small" color={colors.red} accessibilityLiveRegion="polite">
          {error}
        </Txt>
      ) : (
        hint && <Txt variant="small">{hint}</Txt>
      )}
    </View>
  );
}

export type InputRef = ComponentRef<typeof TextInput>;

export function Input({ style, ...rest }: TextInputProps & { ref?: Ref<InputRef> }) {
  return (
    <TextInput
      placeholderTextColor={colors.textMuted}
      selectionColor={colors.green}
      cursorColor={colors.green}
      keyboardAppearance="light"
      maxFontSizeMultiplier={1.4}
      {...rest}
      style={[styles.input, style]}
    />
  );
}

const styles = StyleSheet.create({
  field: { gap: space.sm },
  input: {
    minHeight: 54,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.sunken,
    color: colors.text,
    fontSize: 17,
  },
});
