import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Keyboard, StyleSheet, View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { Field, Input } from '@/components/Field';
import { IconButton } from '@/components/IconButton';
import { Txt } from '@/components/Txt';
import { useTrips } from '@/context/TripsContext';
import { getCategory } from '@/lib/categories';
import { describeDay, shiftDay, todayKey } from '@/lib/dates';
import { haptics } from '@/lib/haptics';
import {
  amountToInput,
  cleanAmountInput,
  currencySymbol,
  formatMoney,
  parseAmount,
} from '@/lib/money';
import { categoryOf, joinDescription, PICKS, splitDescription } from '@/lib/picks';
import { sharesChanged, splitEvenly } from '@/lib/shares';
import { colors, radius, space } from '@/theme';
import type { Expense, Trip } from '@/types';

interface Props {
  trip: Trip;
  /** Leave out to add a new expense. */
  expense?: Expense;
  onSaved?: () => void;
}

export function ExpenseForm({ trip, expense, onSaved }: Props) {
  const { saveExpense } = useTrips();
  const allIds = trip.members.map((m) => m.id);
  const isFund = trip.type === 'fund';
  const latest = trip.expenses[trip.expenses.length - 1];

  const [amount, setAmount] = useState(amountToInput(expense?.amount ?? 0));
  const [initial] = useState(() => splitDescription(expense?.description ?? ''));
  const [pick, setPick] = useState(initial.label);
  const [note, setNote] = useState(initial.note);
  const [paidBy, setPaidBy] = useState(
    expense?.paidBy ?? trip.holderId ?? latest?.paidBy ?? allIds[0],
  );
  const [splitBetween, setSplitBetween] = useState(expense?.splitBetween ?? allIds);
  const [date, setDate] = useState(expense?.date ?? todayKey());
  const [submitted, setSubmitted] = useState(false);
  /** How many expenses there were right after adding one here; hides the note once that changes. */
  const [addedCount, setAddedCount] = useState<number | null>(null);

  const amountMinor = parseAmount(amount);
  const amountOk = amountMinor !== null && amountMinor > 0;
  const nameOk = pick !== null || note.trim() !== '';
  const everyone = splitBetween.length === allIds.length;

  let splitHint = 'Choose at least one person.';
  if (splitBetween.length > 0) {
    const who = everyone ? 'Everyone' : `${splitBetween.length} of ${allIds.length} people`;
    const shares = amountOk ? splitEvenly(amountMinor, splitBetween.length) : null;
    const smallest = shares?.[shares.length - 1];
    splitHint =
      shares && smallest !== undefined
        ? `${who}, ${shares[0] !== smallest ? 'about ' : ''}${formatMoney(smallest, trip.currency)} each`
        : who;
  }

  const losesTicks =
    !isFund &&
    !!expense?.paidBack.length &&
    sharesChanged(expense, { amount: amountMinor ?? 0, paidBy, splitBetween });

  const toggleMember = (id: string) =>
    setSplitBetween((current) =>
      // Rebuilt from the member list so the order stays stable.
      allIds.filter((m) => (m === id ? !current.includes(m) : current.includes(m))),
    );

  const save = () => {
    if (!amountOk || !nameOk || splitBetween.length === 0) {
      setSubmitted(true);
      setAddedCount(null);
      haptics.warning();
      return;
    }
    const details = {
      amount: amountMinor,
      description: joinDescription(pick, note),
      category: pick ? categoryOf(pick) : (expense?.category ?? 'other'),
      paidBy,
      splitBetween,
      date,
    };
    saveExpense(trip.id, details, expense?.id);
    haptics.success();
    Keyboard.dismiss();
    if (!expense) {
      setAmount('');
      setPick(null);
      setNote('');
      setSplitBetween(allIds);
      setDate(todayKey());
      setSubmitted(false);
      setAddedCount(trip.expenses.length + 1);
    }
    onSaved?.();
  };

  return (
    <Card style={styles.form}>
      <Field
        label={`Amount (${currencySymbol(trip.currency).trim()})`}
        error={submitted && !amountOk ? 'Enter how much was spent.' : null}
      >
        <Input
          value={amount}
          onChangeText={(value) => {
            setAmount(cleanAmountInput(value));
            setAddedCount(null);
          }}
          placeholder="0"
          accessibilityLabel="Amount"
          keyboardType="decimal-pad"
          maxLength={14}
          style={styles.amount}
        />
      </Field>

      <Field
        label="What was it for?"
        error={submitted && !nameOk ? 'Tap one, or type what it was.' : null}
      >
        <View style={styles.wrap}>
          {PICKS.map((p) => (
            <Chip
              key={p.label}
              label={p.label}
              selected={pick === p.label}
              onPress={() => setPick(pick === p.label ? null : p.label)}
              leading={
                <Ionicons
                  name={p.icon}
                  size={18}
                  color={pick === p.label ? colors.ink : getCategory(p.category).color}
                />
              }
            />
          ))}
        </View>
        <Input
          value={note}
          onChangeText={setNote}
          placeholder={pick ? 'Where? Hotel Nahar (optional)' : 'Or type it: Boat ride'}
          accessibilityLabel="Description"
          maxLength={60}
          returnKeyType="done"
        />
      </Field>

      {!isFund && (
        <>
          <Field label="Who paid?">
            <View style={styles.wrap}>
              {trip.members.map((m) => (
                <Chip
                  key={m.id}
                  label={m.name}
                  selected={paidBy === m.id}
                  onPress={() => setPaidBy(m.id)}
                  leading={<Avatar members={trip.members} memberId={m.id} size={28} />}
                />
              ))}
            </View>
          </Field>

          <Field
            label="Who shares it?"
            hint={splitHint}
            error={submitted && splitBetween.length === 0 ? splitHint : null}
          >
            <View style={styles.wrap}>
              <Chip
                role="checkbox"
                label="Everyone"
                selected={everyone}
                onPress={() => setSplitBetween(everyone ? [] : allIds)}
                leading={<Ionicons name="people" size={18} color={colors.textSoft} />}
              />
              {trip.members.map((m) => {
                const included = splitBetween.includes(m.id);
                return (
                  <Chip
                    key={m.id}
                    role="checkbox"
                    label={m.name}
                    selected={included}
                    onPress={() => toggleMember(m.id)}
                    leading={
                      <Ionicons
                        name={included ? 'checkmark-circle' : 'ellipse-outline'}
                        size={20}
                        color={included ? colors.ink : colors.textMuted}
                      />
                    }
                  />
                );
              })}
            </View>
          </Field>
        </>
      )}

      <Field label="When?">
        <View style={styles.dateRow}>
          <IconButton
            icon="chevron-back"
            label="Previous day"
            onPress={() => setDate(shiftDay(date, -1))}
          />
          <Txt variant="strong" accessibilityLiveRegion="polite">
            {describeDay(date)}
          </Txt>
          <IconButton
            icon="chevron-forward"
            label="Next day"
            disabled={date >= todayKey()}
            onPress={() => setDate(shiftDay(date, 1))}
          />
        </View>
      </Field>

      {losesTicks && (
        <Txt variant="small" color={colors.orange}>
          Each person’s share changes, so the “paid back” ticks for this expense start again.
        </Txt>
      )}
      <Button
        label={expense ? 'Save changes' : 'Add expense'}
        icon={expense ? 'checkmark' : 'add'}
        haptic={null}
        onPress={save}
      />
      {latest && addedCount === trip.expenses.length && (
        <Txt variant="label" color={colors.green} accessibilityLiveRegion="polite">
          Added {latest.description}, {formatMoney(latest.amount, trip.currency)}. Everything below
          is updated.
        </Txt>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  form: { gap: space.lg },
  amount: { minHeight: 68, fontSize: 34, fontWeight: '800', fontVariant: ['tabular-nums'] },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.sunken,
  },
});
