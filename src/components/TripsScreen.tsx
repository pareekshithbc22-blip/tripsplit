import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { BudgetBar } from '@/components/BudgetBar';
import { Button } from '@/components/Button';
import { FormScreen } from '@/components/FormScreen';
import { IconButton } from '@/components/IconButton';
import { Sheet, type SheetContent } from '@/components/Sheet';
import { Tap } from '@/components/Tap';
import { Txt } from '@/components/Txt';
import { useTrips } from '@/context/TripsContext';
import { budgetHealth } from '@/lib/budget';
import { haptics } from '@/lib/haptics';
import { formatMoney } from '@/lib/money';
import { totalSpent } from '@/lib/shares';
import { colors, radius, space } from '@/theme';
import type { Trip } from '@/types';

interface Props {
  onClose: () => void;
  onNew: () => void;
  onImport: () => void;
}

export function TripsScreen({ onClose, onNew, onImport }: Props) {
  const { tab, trips, current, selectTrip, setArchived, deleteTrip } = useTrips();
  const [sheet, setSheet] = useState<SheetContent | null>(null);
  const closeSheet = useCallback(() => setSheet(null), []);
  const active = trips.filter((t) => !t.archived);
  const archived = trips.filter((t) => t.archived);

  const confirmDelete = (trip: Trip) =>
    setSheet({
      title: `Delete ${trip.name}?`,
      message: 'This removes it and its expenses from this phone. It can’t be undone.',
      actions: [
        {
          label: 'Delete trip',
          icon: 'trash',
          kind: 'danger',
          onPress: () => {
            haptics.warning();
            deleteTrip(trip.id);
          },
        },
      ],
    });

  const openMenu = (trip: Trip) =>
    setSheet({
      title: trip.name,
      actions: [
        {
          label: trip.archived ? 'Take out of archive' : 'Archive trip',
          icon: 'archive-outline',
          onPress: () => setArchived(trip.id, !trip.archived),
        },
        {
          label: 'Delete trip',
          icon: 'trash-outline',
          kind: 'danger',
          keepOpen: true,
          onPress: () => confirmDelete(trip),
        },
      ],
    });

  const renderTrip = (trip: Trip) => (
    <TripRow
      key={trip.id}
      trip={trip}
      selected={trip.id === current?.id}
      onMenu={() => openMenu(trip)}
      onOpen={() => {
        selectTrip(trip.id);
        onClose();
      }}
    />
  );

  return (
    <FormScreen
      title={tab === 'fund' ? 'One person pays: trips' : 'Everyone pays: trips'}
      onClose={onClose}
      overlay={<Sheet content={sheet} onClose={closeSheet} />}
      footer={
        <>
          <Button label="New trip" icon="add" onPress={onNew} />
          <Button
            label="Import trip code"
            icon="download-outline"
            kind="secondary"
            onPress={onImport}
          />
        </>
      }
    >
      <View style={styles.list}>
        {active.length === 0 && <Txt color={colors.textMuted}>No trips yet. Start one below.</Txt>}
        {active.map(renderTrip)}
      </View>
      {archived.length > 0 && (
        <View style={styles.list}>
          <Txt variant="label">Archived</Txt>
          {archived.map(renderTrip)}
        </View>
      )}
    </FormScreen>
  );
}

interface RowProps {
  trip: Trip;
  selected: boolean;
  onOpen: () => void;
  onMenu: () => void;
}

function TripRow({ trip, selected, onOpen, onMenu }: RowProps) {
  const spent = totalSpent(trip.expenses);
  const count = trip.members.length;
  const budget = trip.budget > 0 ? ` of ${formatMoney(trip.budget, trip.currency)}` : ' spent';
  return (
    <View style={[styles.row, selected && styles.selected]}>
      <Tap onPress={onOpen} accessibilityState={{ selected }} style={styles.open}>
        <Txt variant="strong" numberOfLines={2}>
          {trip.name}
        </Txt>
        <Txt variant="small" numeric>
          {formatMoney(spent, trip.currency)}
          {budget}, {count} {count === 1 ? 'person' : 'people'}
        </Txt>
        {trip.budget > 0 && <BudgetBar health={budgetHealth(spent, trip.budget)} />}
      </Tap>
      <IconButton icon="ellipsis-horizontal" label={`Options for ${trip.name}`} onPress={onMenu} />
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: space.md },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: space.xs,
    borderRadius: radius.lg,
    borderWidth: 2,
    borderColor: colors.card,
    backgroundColor: colors.card,
  },
  selected: { borderColor: colors.yellow },
  open: { flex: 1, padding: space.lg, paddingRight: space.sm, gap: 6 },
});
