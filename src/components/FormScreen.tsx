import { useEffect, type ReactNode } from 'react';
import { BackHandler, KeyboardAvoidingView, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ScreenHeader } from '@/components/ScreenHeader';
import { colors, space } from '@/theme';

interface Props {
  title: string;
  onClose: () => void;
  children: ReactNode;
  /** Stays pinned above the keyboard, within thumb reach. */
  footer?: ReactNode;
  overlay?: ReactNode;
}

/** Covers the dashboard until closed. Android's back button closes it too. */
export function FormScreen({ title, onClose, children, footer, overlay }: Props) {
  const insets = useSafeAreaInsets();

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => subscription.remove();
  }, [onClose]);

  return (
    <View style={styles.cover} accessibilityViewIsModal>
      <KeyboardAvoidingView behavior="padding" style={styles.fill}>
        <ScreenHeader title={title} icon="close" onBack={onClose} />
        <ScrollView
          style={styles.fill}
          contentContainerStyle={[
            styles.content,
            { paddingBottom: (footer ? 0 : insets.bottom) + space.xxl },
          ]}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
        {footer && (
          <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, space.md) }]}>
            {footer}
          </View>
        )}
      </KeyboardAvoidingView>
      {overlay}
    </View>
  );
}

const styles = StyleSheet.create({
  cover: { ...StyleSheet.absoluteFill, zIndex: 5, backgroundColor: colors.background },
  fill: { flex: 1 },
  content: { padding: space.lg, gap: space.xl },
  footer: {
    paddingTop: space.md,
    paddingHorizontal: space.lg,
    gap: space.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
