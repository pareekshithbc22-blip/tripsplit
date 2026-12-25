import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, View } from 'react-native';

import { Card } from '@/components/Card';
import { Section } from '@/components/Section';
import { Tap } from '@/components/Tap';
import { Txt } from '@/components/Txt';
import { getCategory } from '@/lib/categories';
import { describeDay, formatTime } from '@/lib/dates';
import { holderName } from '@/lib/explain';
import { formatMoney } from '@/lib/money';
import { PICKS, splitDescription } from '@/lib/picks';
import { balancesAfter } from '@/lib/shares';
import { groupByDay } from '@/lib/summary';
import { colors, radius, space } from '@/theme';
import type { Expense, Trip } from '@/types';

interface Props {
  trip: Trip;
  onOpen: (expenseId: string) => void;
}

export function HistorySection({ trip, onOpen }: Props) {
  if (trip.expenses.length === 0) return null;
  const isFund = trip.type === 'fund';
  const balances = isFund ? balancesAfter(trip) : null;
  const money = (amount: number) => formatMoney(amount, trip.currency);

  const describe = (expense: Expense): string => {
    if (balances) {
      const left = balances.get(expense.id) ?? 0;
      return left < 0 ? `${money(-left)} over after this` : `${money(left)} left after this`;
    }
    const payer = trip.members.find((m) => m.id === expense.paidBy)?.name ?? 'Someone';
    const count = expense.splitBetween.length;
    if (count === trip.members.length) return `${payer} paid, split by everyone`;
    return count === 1 ? `${payer} paid, for one person` : `${payer} paid, split ${count} ways`;
  };

  return (
    <Section
      title={isFund ? `Where ${holderName(trip)} paid` : 'All expenses'}
      hint="Tap one to change or delete it."
    >
      {groupByDay(trip.expenses).map((day) => (
        <View key={day.date} style={styles.day}>
          <View style={styles.dayRow}>
            <Txt variant="label">{describeDay(day.date)}</Txt>
            <Txt variant="small" numeric>
              {money(day.total)}
            </Txt>
          </View>
          <Card style={styles.card}>
            {day.data.map((expense, i) => (
              <ExpenseRow
                key={expense.id}
                expense={expense}
                amount={money(expense.amount)}
                detail={describe(expense)}
                divided={i > 0}
                onPress={() => onOpen(expense.id)}
              />
            ))}
          </Card>
        </View>
      ))}
    </Section>
  );
}

interface RowProps {
  expense: Expense;
  amount: string;
  detail: string;
  divided: boolean;
  onPress: () => void;
}

function ExpenseRow({ expense, amount, detail, divided, onPress }: RowProps) {
  const category = getCategory(expense.category);
  const { label } = splitDescription(expense.description);
  const icon = PICKS.find((p) => p.label === label)?.icon ?? category.icon;
  const time = formatTime(expense.createdAt, expense.date);

  return (
    <Tap onPress={onPress} style={[styles.row, divided && styles.divided]}>
      <View style={[styles.icon, { backgroundColor: `${category.color}1A` }]}>
        <Ionicons name={icon} size={20} color={category.color} />
      </View>
      <View style={styles.text}>
        <Txt variant="strong" numberOfLines={2}>
          {expense.description}
        </Txt>
        <Txt variant="small">{detail}</Txt>
      </View>
      <View style={styles.right}>
        <Txt variant="strong" numeric>
          {amount}
        </Txt>
        {time && <Txt variant="small">{time}</Txt>}
      </View>
    </Tap>
  );
}

const styles = StyleSheet.create({
  day: { gap: space.sm },
  dayRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: space.xs,
  },
  card: { paddingVertical: 0, paddingHorizontal: space.md },
  row: {
    minHeight: 68,
    paddingVertical: space.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  divided: { borderTopWidth: 1, borderTopColor: colors.border },
  icon: {
    width: 42,
    height: 42,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1 },
  right: { alignItems: 'flex-end' },
});
