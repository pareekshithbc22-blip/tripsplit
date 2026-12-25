import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { Card } from '@/components/Card';
import { Section } from '@/components/Section';
import { Tap } from '@/components/Tap';
import { Txt } from '@/components/Txt';
import { formatMoney } from '@/lib/money';
import { personExpenses, summarizePeople, type PersonSummary, type Spending } from '@/lib/shares';
import { colors, radius, space } from '@/theme';
import type { Trip } from '@/types';

export function PeopleSection({ trip }: { trip: Trip }) {
  const [openId, setOpenId] = useState<string | null>(null);
  if (trip.expenses.length === 0) return null;
  return (
    <Section
      title="Each person’s cost"
      hint="Money out of each person’s pocket so far. It changes when you tick who paid back."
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
  const cost = formatMoney(person.cost, trip.currency);
  const words = describeSpending(person, trip);
  return (
    <View style={divided && styles.divided}>
      <Tap
        onPress={onToggle}
        accessibilityState={{ expanded: open }}
        accessibilityLabel={`${name}, cost so far ${cost}. ${words}`}
        style={styles.row}
      >
        <Avatar members={trip.members} memberId={person.memberId} />
        <View style={styles.text}>
          <Txt variant="strong" numberOfLines={1}>
            {name}
          </Txt>
          <Txt variant="small">{words}</Txt>
        </View>
        <Txt variant="heading" numeric>
          {cost}
        </Txt>
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={18} color={colors.textMuted} />
      </Tap>
      {open && <Breakdown trip={trip} person={person} />}
    </View>
  );
}

/** "Paid ₹1,000, got back ₹200". The parts always add up to the cost beside it. */
function describeSpending({ paid, gotBack, gave }: Spending, trip: Trip): string {
  const parts: string[] = [];
  if (paid > 0) parts.push(`paid ${formatMoney(paid, trip.currency)}`);
  if (gotBack > 0) parts.push(`got back ${formatMoney(gotBack, trip.currency)}`);
  if (gave > 0) parts.push(`gave ${formatMoney(gave, trip.currency)}`);
  const text = parts.join(', ') || 'nothing paid yet';
  return text[0].toUpperCase() + text.slice(1);
}

function Breakdown({ trip, person }: { trip: Trip; person: PersonSummary }) {
  const money = (amount: number) => formatMoney(amount, trip.currency);
  const rows = personExpenses(trip, person.memberId);
  return (
    <View style={styles.breakdown}>
      {rows.length === 0 && <Txt variant="small">Not part of any expense</Txt>}
      {rows.map((row) => (
        <Line
          key={row.expense.id}
          label={row.expense.description}
          note={
            row.notGiven > 0
              ? `${money(row.notGiven)} not paid back yet`
              : describeSpending(row, trip)
          }
          value={money(row.cost)}
        />
      ))}
      <Line label="Cost so far" value={money(person.cost)} strong />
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
});
