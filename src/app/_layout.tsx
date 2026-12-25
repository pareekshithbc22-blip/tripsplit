import { Slot } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Txt } from '@/components/Txt';
import { TripsProvider, useTrips } from '@/context/TripsContext';
import { colors, MAX_WIDTH, space } from '@/theme';

function Content() {
  const { status, saveFailed, retryLoad, startFresh } = useTrips();

  if (status === 'loading') {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.ink} />
      </View>
    );
  }
  if (status === 'failed') {
    return (
      <View style={styles.center}>
        <Txt variant="title" style={styles.centerText}>
          Your trips couldn’t be opened
        </Txt>
        <Txt color={colors.textSoft} style={styles.centerText}>
          The saved data on this phone didn’t load. Try again first. Starting fresh shows an empty
          dashboard.
        </Txt>
        <Button label="Try again" icon="refresh" onPress={retryLoad} style={styles.wide} />
        <Button label="Start fresh" kind="secondary" onPress={startFresh} style={styles.wide} />
      </View>
    );
  }
  return (
    <>
      <Slot />
      {saveFailed && (
        <View style={styles.warning} accessibilityLiveRegion="assertive">
          <Txt variant="label" color={colors.onInk} style={styles.centerText}>
            The last change wasn’t saved. Free up some storage on this phone.
          </Txt>
        </View>
      )}
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider style={styles.page}>
      <TripsProvider>
        <StatusBar style="dark" />
        <View style={styles.phone}>
          <Content />
        </View>
      </TripsProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  page: { backgroundColor: colors.border },
  phone: {
    flex: 1,
    width: '100%',
    maxWidth: MAX_WIDTH,
    alignSelf: 'center',
    overflow: 'hidden',
    backgroundColor: colors.background,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.xxl,
    gap: space.md,
  },
  centerText: { textAlign: 'center' },
  wide: { alignSelf: 'stretch' },
  warning: { padding: space.lg, paddingBottom: space.xxl, backgroundColor: colors.red },
});
