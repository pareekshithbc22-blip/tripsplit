import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { Card } from '@/components/Card';
import { Section } from '@/components/Section';
import { Tap } from '@/components/Tap';
import { Txt } from '@/components/Txt';
import { formatMoney } from '@/lib/money';
import { personShares, summarizePeople, type PersonSummary } from '@/lib/shares';
import { colors, radius, space } from '@/theme';
import type { Trip } from '@/types';

export function PeopleSection({ trip }: { trip: Trip }) {
  const [openId, setOpenId] = useState<string | null>(null);
  if (trip.expenses.length === 0) return null;
  return (
    <Section
      title="Each person’s cost"
      hint="What the trip cost each person. Tap a name to see every item."
    >
      <Card style={styles.card}>
        {summarizePeople(trip).map((person, i) => (
          <PersonRow
            key={person.memberId}
            trip={trip}
            person={person}
            divided={i > 0}
            open={openId === person.memberId}
            onToggle={() => setOpenId(openId === person.memberId ? null : person.memberId)}
          />
        ))}
      </Card>
    </Section>
  );
}

interface RowProps {
  trip: Trip;
  person: PersonSummary;
  divided: boolean;
  open: boolean;
  onToggle: () => void;
}

function PersonRow({ trip, person, divided, open, onToggle }: RowProps) {
  const name = trip.members.find((m) => m.id === person.memberId)?.name ?? 'Someone';
  const cost = formatMoney(person.share, trip.currency);
  const paid = person.paid > 0 ? `Paid ${formatMoney(person.paid, trip.currency)}` : 'Paid nothing';
  return (
    <View style={divided && styles.divided}>
      <Tap
        onPress={onToggle}
        accessibilityState={{ expanded: open }}
        accessibilityLabel={`${name}, trip cost ${cost}. ${paid}`}
        style={styles.row}
      >
        <Avatar members={trip.members} memberId={person.memberId} />
        <View style={styles.text}>
          <Txt variant="strong" numberOfLines={1}>
            {name}
          </Txt>
          <Txt variant="small">{paid}</Txt>
        </View>
        <Txt variant="heading" numeric>
          {cost}
        </Txt>
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={18} color={colors.textMuted} />
      </Tap>
      {open && <Breakdown trip={trip} person={person} name={name} />}
    </View>
  );
}

function Breakdown({ trip, person, name }: { trip: Trip; person: PersonSummary; name: string }) {
  const money = (amount: number) => formatMoney(amount, trip.currency);
  const rows = personShares(trip, person.memberId);
  const shared = rows.filter((r) => r.share > 0);
  const paid = rows.filter((r) => r.paid > 0);
  return (
    <View style={styles.breakdown}>
      <Txt variant="label">{name}’s share</Txt>
      {shared.length === 0 && <Txt variant="small">Not part of any expense</Txt>}
      {shared.map(({ expense, share }) => (
        <Line
          key={expense.id}
          label={expense.description}
          note={
            expense.splitBetween.length === 1
              ? 'only for them'
              : `${money(expense.amount)} ÷ ${expense.splitBetween.length}`
          }
          value={money(share)}
        />
      ))}
      <Line label="Total cost" value={money(person.share)} strong />

      <Txt variant="label" style={styles.paidLabel}>
        {name} paid for
      </Txt>
      {paid.length === 0 && <Txt variant="small">Nothing</Txt>}
      {paid.map((r) => (
        <Line key={r.expense.id} label={r.expense.description} value={money(r.paid)} />
      ))}
      <Line label="Total paid" value={money(person.paid)} strong />
    </View>
  );
}

interface LineProps {
  label: string;
  note?: string;
  value: string;
  strong?: boolean;
}

function Line({ label, note, value, strong }: LineProps) {
  return (
    <View style={[styles.line, strong && styles.total]}>
      <View style={styles.text}>
        <Txt variant={strong ? 'strong' : 'small'} color={colors.text}>
          {label}
        </Txt>
        {note && <Txt variant="small">{note}</Txt>}
      </View>
      <Txt variant={strong ? 'strong' : 'small'} color={colors.text} numeric>
        {value}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { paddingVertical: space.xs, paddingHorizontal: space.md },
  row: {
    minHeight: 68,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingVertical: space.md,
  },
  divided: { borderTopWidth: 1, borderTopColor: colors.border },
  text: { flex: 1 },
  breakdown: {
    gap: space.sm,
    padding: space.md,
    marginBottom: space.md,
    borderRadius: radius.md,
    backgroundColor: colors.sunken,
  },
  line: { flexDirection: 'row', gap: space.md },
  total: { paddingTop: space.sm, borderTopWidth: 1, borderTopColor: colors.border },
  paidLabel: { paddingTop: space.md },
});
