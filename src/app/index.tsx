import Ionicons from '@expo/vector-icons/Ionicons';
import { useCallback, useState } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BudgetStone } from '@/components/BudgetStone';
import { Button } from '@/components/Button';
import { EditExpenseScreen } from '@/components/EditExpenseScreen';
import { ExpenseForm } from '@/components/ExpenseForm';
import { FormScreen } from '@/components/FormScreen';
import { HistorySection } from '@/components/HistorySection';
import { ImportScreen } from '@/components/ImportScreen';
import { ModeTabs } from '@/components/ModeTabs';
import { PayBackSection } from '@/components/PayBackSection';
import { PeopleSection } from '@/components/PeopleSection';
import { Section } from '@/components/Section';
import { ShareSection } from '@/components/ShareSection';
import { Tap } from '@/components/Tap';
import { TripForm } from '@/components/TripForm';
import { TripsScreen } from '@/components/TripsScreen';
import { Txt } from '@/components/Txt';
import { useTrips } from '@/context/TripsContext';
import { holderName } from '@/lib/explain';
import { colors, radius, space, TAP } from '@/theme';

/** Panels that slide over the dashboard; the dashboard itself is the only page. */
type Panel =
  | { kind: 'trips' }
  | { kind: 'new' }
  | { kind: 'edit' }
  | { kind: 'import' }
  | { kind: 'expense'; id: string };

export default function Dashboard() {
  const insets = useSafeAreaInsets();
  const { current: trip, tab, selectTab } = useTrips();
  const isFund = tab === 'fund';
  const [panel, setPanel] = useState<Panel | null>(null);
  const close = useCallback(() => setPanel(null), []);

  return (
    <View style={styles.screen}>
      <KeyboardAvoidingView
        behavior="padding"
        style={styles.screen}
        importantForAccessibility={panel ? 'no-hide-descendants' : 'auto'}
        accessibilityElementsHidden={panel !== null}
      >
        <View style={[styles.bar, { paddingTop: insets.top + space.xs }]}>
          <Txt variant="heading" accessibilityRole="header">
            TripSplit
          </Txt>
          <View style={styles.barActions}>
            {trip && (
              <Tap
                onPress={() => setPanel({ kind: 'edit' })}
                accessibilityLabel="Edit trip"
                style={styles.barButton}
              >
                <Ionicons name="create-outline" size={20} color={colors.text} />
                <Txt variant="label">Edit</Txt>
              </Tap>
            )}
            <Tap
              onPress={() => setPanel({ kind: 'trips' })}
              accessibilityLabel="Trips"
              style={styles.barButton}
            >
              <Ionicons name="albums-outline" size={20} color={colors.text} />
              <Txt variant="label">Trips</Txt>
            </Tap>
          </View>
        </View>

        <ModeTabs selected={tab} onSelect={selectTab} />

        <ScrollView
          key={trip?.id ?? tab}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + space.xxl }]}
        >
          {trip ? (
            <>
              <BudgetStone trip={trip} />
              {trip.isSample && (
                <View style={styles.sample}>
                  <Txt color={colors.textSoft}>
                    This is a sample trip so you can see how it works. Your own trip starts empty.
                  </Txt>
                  <Button
                    label="Start my own trip"
                    icon="add"
                    onPress={() => setPanel({ kind: 'new' })}
                  />
                </View>
              )}
              <Section title={isFund ? `What did ${holderName(trip)} pay for?` : 'Add an expense'}>
                {/* A new key gives a clean form when the group changes. */}
                <ExpenseForm key={trip.members.map((m) => m.id).join()} trip={trip} />
              </Section>
              {!isFund && <PayBackSection trip={trip} />}
              {!isFund && <PeopleSection trip={trip} />}
              <HistorySection trip={trip} onOpen={(id) => setPanel({ kind: 'expense', id })} />
              <ShareSection trip={trip} />
            </>
          ) : (
            <Section
              title="Start a trip"
              hint={
                isFund
                  ? 'Everyone gives money to one person first. That person pays for everything and notes it here.'
                  : 'Nobody collects money first. Whoever pays for something adds it here, and it is split.'
              }
            >
              <TripForm key={tab} type={tab} />
              <Button
                label="Import a friend’s trip code"
                icon="download-outline"
                kind="secondary"
                onPress={() => setPanel({ kind: 'import' })}
              />
            </Section>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      {panel?.kind === 'trips' && (
        <TripsScreen
          onClose={close}
          onNew={() => setPanel({ kind: 'new' })}
          onImport={() => setPanel({ kind: 'import' })}
        />
      )}
      {panel?.kind === 'new' && (
        <FormScreen title="New trip" onClose={close}>
          <TripForm type={tab} onDone={close} />
        </FormScreen>
      )}
      {panel?.kind === 'edit' && trip && (
        <FormScreen title="Edit trip" onClose={close}>
          <TripForm type={tab} trip={trip} onDone={close} />
        </FormScreen>
      )}
      {panel?.kind === 'import' && <ImportScreen onClose={close} />}
      {panel?.kind === 'expense' && trip && (
        <EditExpenseScreen trip={trip} expenseId={panel.id} onClose={close} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: space.lg,
    paddingRight: space.sm,
    paddingBottom: space.xs,
  },
  barActions: { flexDirection: 'row' },
  barButton: {
    minHeight: TAP,
    paddingHorizontal: space.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  content: { paddingHorizontal: space.lg, paddingTop: space.sm, gap: space.xxl },
  sample: {
    gap: space.md,
    padding: space.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.yellowTint,
  },
});
