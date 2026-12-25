import { StyleSheet, View } from 'react-native';

import { BudgetBar } from '@/components/BudgetBar';
import { Txt } from '@/components/Txt';
import { budgetHealth } from '@/lib/budget';
import { explainTrip, holderName } from '@/lib/explain';
import { formatMoney } from '@/lib/money';
import { totalSpent } from '@/lib/shares';
import { budgetColors, colors, radius, space } from '@/theme';
import type { Trip } from '@/types';

/** The money, drawn as a roadside milestone: how far it still goes. */
export function BudgetStone({ trip }: { trip: Trip }) {
  const spent = totalSpent(trip.expenses);
  const health = budgetHealth(spent, trip.budget);
  const color = budgetColors[health.level];
  const isFund = trip.type === 'fund';
  const hasBudget = trip.budget > 0;
  const isOver = health.remaining < 0;
  const money = (amount: number) => formatMoney(amount, trip.currency);

  let label = 'spent so far';
  if (hasBudget && isFund)
    label = isOver ? 'over what was collected' : `left with ${holderName(trip)}`;
  else if (hasBudget) label = isOver ? 'over budget' : 'left to spend';

  return (
    <View style={styles.stone}>
      <View style={styles.cap}>
        <Txt variant="title" numberOfLines={3} style={styles.center}>
          {trip.name}
        </Txt>
        <Txt variant="label" numberOfLines={2} style={styles.center}>
          {trip.members.map((m) => m.name).join(', ')}
        </Txt>
      </View>
      <View style={styles.face}>
        <View>
          <Txt
            variant="display"
            numeric
            color={color}
            numberOfLines={1}
            adjustsFontSizeToFit
            style={styles.center}
          >
            {money(hasBudget ? Math.abs(health.remaining) : spent)}
          </Txt>
          <Txt variant="strong" style={styles.center}>
            {label}
          </Txt>
        </View>
        {hasBudget && <BudgetBar health={health} height={14} />}
        {hasBudget && (
          <View style={styles.figures}>
            <Figure label={isFund ? 'Collected' : 'Budget'} value={money(trip.budget)} />
            <Figure
              label={`Spent (${Math.round(health.ratio * 100)}%)`}
              value={money(spent)}
              right
            />
          </View>
        )}
        <Txt color={colors.textSoft} style={styles.center}>
          {explainTrip(trip)}
        </Txt>
      </View>
    </View>
  );
}

function Figure({ label, value, right }: { label: string; value: string; right?: boolean }) {
  return (
    <View style={right && styles.right}>
      <Txt variant="small">{label}</Txt>
      <Txt variant="strong" numeric>
        {value}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  stone: {
    borderTopLeftRadius: 130,
    borderTopRightRadius: 130,
    borderBottomLeftRadius: radius.sm,
    borderBottomRightRadius: radius.sm,
    overflow: 'hidden',
    backgroundColor: colors.card,
  },
  cap: {
    minHeight: 132,
    paddingTop: 36,
    paddingBottom: space.lg,
    paddingHorizontal: 44,
    gap: space.xs,
    justifyContent: 'flex-end',
    backgroundColor: colors.yellow,
  },
  face: { padding: space.lg, paddingBottom: space.xl, gap: space.md },
  center: { textAlign: 'center' },
  figures: { flexDirection: 'row', justifyContent: 'space-between', gap: space.md },
  right: { alignItems: 'flex-end' },
});
