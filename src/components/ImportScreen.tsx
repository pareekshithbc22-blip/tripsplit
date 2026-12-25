import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Field, Input } from '@/components/Field';
import { FormScreen } from '@/components/FormScreen';
import { Txt } from '@/components/Txt';
import { useTrips } from '@/context/TripsContext';
import { haptics } from '@/lib/haptics';
import { formatMoney } from '@/lib/money';
import { totalSpent } from '@/lib/shares';
import { decodeTrip } from '@/lib/tripCode';
import { colors, space } from '@/theme';

const countExpenses = (count: number) => `${count} ${count === 1 ? 'expense' : 'expenses'}`;

export function ImportScreen({ onClose }: { onClose: () => void }) {
  const { findTrip, importTrip } = useTrips();
  const [code, setCode] = useState('');
  const [pasteError, setPasteError] = useState<string | null>(null);

  const result = code.trim() ? decodeTrip(code) : null;
  const trip = result?.ok ? result.trip : null;
  const existing = trip && findTrip(trip.id);

  const paste = async () => {
    const text = await Clipboard.getStringAsync().catch(() => '');
    if (text.trim()) setCode(text);
    setPasteError(text.trim() ? null : 'Nothing to paste. Copy the code from your chat first.');
  };

  const finish = (keepBoth: boolean) => {
    if (!trip) return;
    importTrip(trip, keepBoth);
    haptics.success();
    onClose();
  };

  return (
    <FormScreen
      title="Import trip code"
      onClose={onClose}
      footer={
        !trip ? (
          <Button label="Paste code" icon="clipboard-outline" onPress={paste} />
        ) : existing ? (
          <>
            <Button
              label="Replace my copy"
              icon="sync"
              haptic={null}
              onPress={() => finish(false)}
            />
            <Button label="Keep both" kind="secondary" haptic={null} onPress={() => finish(true)} />
          </>
        ) : (
          <Button
            label="Add this trip"
            icon="checkmark"
            haptic={null}
            onPress={() => finish(false)}
          />
        )
      }
    >
      <Field
        label="Trip code"
        hint="Paste the code, or the whole message it came in."
        error={result && !result.ok ? result.error : pasteError}
      >
        <Input
          value={code}
          onChangeText={(text) => {
            setCode(text);
            setPasteError(null);
          }}
          placeholder="TS1…"
          accessibilityLabel="Trip code"
          multiline
          autoCapitalize="none"
          autoCorrect={false}
          spellCheck={false}
          style={styles.input}
        />
      </Field>

      {trip && (
        <Card style={styles.preview}>
          <Txt variant="heading">{trip.name}</Txt>
          <Txt variant="label">{trip.type === 'fund' ? 'One person pays' : 'Everyone pays'}</Txt>
          <Txt color={colors.textSoft}>{trip.members.map((m) => m.name).join(', ')}</Txt>
          <Txt variant="strong" numeric>
            {formatMoney(totalSpent(trip.expenses), trip.currency)} across{' '}
            {countExpenses(trip.expenses.length)}
          </Txt>
          {existing && (
            <Txt color={colors.orange}>
              You already have this trip, with {countExpenses(existing.expenses.length)}. Replacing
              it drops anything you added that isn’t in this code.
            </Txt>
          )}
        </Card>
      )}
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  input: {
    minHeight: 120,
    maxHeight: 180,
    textAlignVertical: 'top',
    fontSize: 15,
    backgroundColor: colors.card,
  },
  preview: { gap: space.sm },
});
