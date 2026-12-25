import { useEffect } from 'react';
import { BackHandler, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, type ButtonKind, type IconName } from '@/components/Button';
import { Txt } from '@/components/Txt';
import { colors, radius, space } from '@/theme';

export interface SheetContent {
  title: string;
  message?: string;
  actions: {
    label: string;
    icon?: IconName;
    kind?: ButtonKind;
    /** Leave the sheet open, for actions that swap in a confirmation. */
    keepOpen?: boolean;
    onPress: () => void;
  }[];
}

interface Props {
  content: SheetContent | null;
  onClose: () => void;
}

/** Bottom sheet for menus and confirmations, so every choice is within thumb reach. */
export function Sheet({ content, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const open = content !== null;

  useEffect(() => {
    if (!open) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => subscription.remove();
  }, [open, onClose]);

  if (!content) return null;
  return (
    <View style={styles.overlay} accessibilityViewIsModal>
      <Pressable style={styles.scrim} onPress={onClose} accessibilityLabel="Close menu" />
      <View style={[styles.sheet, { paddingBottom: insets.bottom + space.lg }]}>
        <View style={styles.text}>
          <Txt variant="heading">{content.title}</Txt>
          {content.message && <Txt color={colors.textSoft}>{content.message}</Txt>}
        </View>
        {content.actions.map((action) => (
          <Button
            key={action.label}
            label={action.label}
            icon={action.icon}
            kind={action.kind ?? 'secondary'}
            onPress={() => {
              if (!action.keepOpen) onClose();
              action.onPress();
            }}
          />
        ))}
        <Button label="Cancel" kind="secondary" onPress={onClose} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFill, zIndex: 10, justifyContent: 'flex-end' },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: colors.scrim },
  sheet: {
    padding: space.lg,
    gap: space.sm,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    borderTopWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  text: { gap: space.xs, paddingBottom: space.sm },
});
