import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { Card } from '@/components/Card';
import { Section } from '@/components/Section';
import { Tap } from '@/components/Tap';
import { Txt } from '@/components/Txt';
import { useTrips } from '@/context/TripsContext';
import { describeDay } from '@/lib/dates';
import { haptics } from '@/lib/haptics';
import { formatMoney } from '@/lib/money';
import { byTime, payBacks } from '@/lib/shares';
import { colors, radius, space, TAP } from '@/theme';
import type { Expense, Trip } from '@/types';

/** For each expense: who has given the payer their share, and who hasn't. */
export function PayBackSection({ trip }: { trip: Trip }) {
  // Something paid only for the payer has nobody to pay it back.
  const expenses = trip.expenses.filter((e) => payBacks(e).length > 0).sort((a, b) => byTime(b, a));
  const [openId, setOpenId] = useState<string | null>(null);
  if (expenses.length === 0) return null;

  return (
    <Section
      title="Who paid back?"
      hint="Tap an expense, then tick each person who gave the money back."
    >
      <Card style={styles.card}>
        {expenses.map((expense, i) => (
          <PayBackRow
            key={expense.id}
            trip={trip}
            expense={expense}
            divided={i > 0}
            open={openId === expense.id}
            onToggle={() => setOpenId(openId === expense.id ? null : expense.id)}
          />
        ))}
      </Card>
    </Section>
  );
}

interface RowProps {
  trip: Trip;
  expense: Expense;
  divided: boolean;
  open: boolean;
  onToggle: () => void;
}

function PayBackRow({ trip, expense, divided, open, onToggle }: RowProps) {
  const { togglePaidBack } = useTrips();
  const nameOf = (id: string) => trip.members.find((m) => m.id === id)?.name ?? 'Someone';
  const people = payBacks(expense);
  const done = people.filter((p) => p.paidBack).length;
  const allDone = done === people.length;
  const status = allDone ? 'All paid back' : `${done} of ${people.length} paid back`;
  const payer = nameOf(expense.paidBy);

  return (
    <View style={divided && styles.divided}>
      <Tap
        onPress={onToggle}
        accessibilityState={{ expanded: open }}
        accessibilityLabel={`${expense.description}, ${payer} paid. ${status}`}
        style={styles.row}
      >
        <View style={styles.text}>
          <Txt variant="strong" numberOfLines={2}>
            {expense.description}
          </Txt>
          <Txt variant="small">
            {payer} paid {formatMoney(expense.amount, trip.currency)}, {describeDay(expense.date)}
          </Txt>
          <Txt variant="label" color={allDone ? colors.green : colors.textSoft}>
            {status}
          </Txt>
        </View>
        {allDone && <Ionicons name="checkmark-circle" size={24} color={colors.green} />}
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={18} color={colors.textMuted} />
      </Tap>
      {open && (
        <View style={styles.people}>
          {people.map(({ memberId, share, paidBack }) => (
            <Tap
              key={memberId}
              haptic={null}
              onPress={() => {
                if (paidBack) haptics.tap();
                else haptics.success();
                togglePaidBack(trip.id, expense.id, memberId);
              }}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: paidBack }}
              accessibilityLabel={`${nameOf(memberId)} paid back ${formatMoney(share, trip.currency)}`}
              style={[styles.person, paidBack && styles.personDone]}
            >
              <Avatar members={trip.members} memberId={memberId} size={32} />
              <Txt variant="label" color={colors.text} style={styles.text}>
                {nameOf(memberId)}
              </Txt>
              <Txt variant="label" color={colors.text} numeric>
                {formatMoney(share, trip.currency)}
              </Txt>
              <View style={[styles.box, paidBack && styles.boxDone]}>
                {paidBack && <Ionicons name="checkmark" size={20} color={colors.onInk} />}
              </View>
            </Tap>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { paddingVertical: space.xs, paddingHorizontal: space.md },
  row: {
    minHeight: 68,
    paddingVertical: space.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  divided: { borderTopWidth: 1, borderTopColor: colors.border },
  text: { flex: 1 },
  people: { gap: space.xs, paddingBottom: space.md },
  person: {
    minHeight: TAP + 4,
    paddingHorizontal: space.md,
    paddingVertical: space.xs,
    borderRadius: radius.sm,
    backgroundColor: colors.sunken,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  personDone: { backgroundColor: colors.greenTint },
  box: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.textMuted,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxDone: { borderColor: colors.green, backgroundColor: colors.green },
});
