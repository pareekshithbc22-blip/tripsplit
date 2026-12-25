import * as Haptics from 'expo-haptics';

// Haptics are a nicety: phones without them, or with them switched off, just stay still.
const ignore = () => undefined;

export const haptics = {
  tap: () => void Haptics.selectionAsync().catch(ignore),
  press: () => void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(ignore),
  success: () =>
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(ignore),
  warning: () =>
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(ignore),
};
