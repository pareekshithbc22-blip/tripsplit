import Ionicons from '@expo/vector-icons/Ionicons';
import { useRef, useState } from 'react';
import { Keyboard, StyleSheet, View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { Field, Input, type InputRef } from '@/components/Field';
import { Tap } from '@/components/Tap';
import { Txt } from '@/components/Txt';
import { useTrips } from '@/context/TripsContext';
import { haptics } from '@/lib/haptics';
import { createId } from '@/lib/id';
import {
  amountToInput,
  cleanAmountInput,
  CURRENCIES,
  formatMoney,
  MAX_AMOUNT,
  parseAmount,
} from '@/lib/money';
import { colors, radius, space, TAP } from '@/theme';
import type { CurrencyCode, Member, Trip, TripType } from '@/types';

interface Props {
  type: TripType;
  /** Leave out to create a new trip. */
  trip?: Trip;
  onDone?: () => void;
}

export function TripForm({ type, trip, onDone }: Props) {
  const { createTrip, updateTrip } = useTrips();
  const isFund = type === 'fund';
  const [name, setName] = useState(trip?.name ?? '');
  const [budget, setBudget] = useState(() =>
    // Money collected is always entered per person.
    amountToInput(trip ? (isFund ? trip.budget / trip.members.length : trip.budget) : 0),
  );
  const [perPerson, setPerPerson] = useState(isFund || !trip);
  const [holderId, setHolderId] = useState(trip?.holderId ?? null);
  const [currency, setCurrency] = useState<CurrencyCode>(trip?.currency ?? 'INR');
  const [members, setMembers] = useState<Member[]>(trip?.members ?? []);
  const [draft, setDraft] = useState('');
  const [memberError, setMemberError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const memberInput = useRef<InputRef>(null);

  const budgetMinor = budget.trim() === '' ? 0 : parseAmount(budget);
  const groupBudget = (count: number) => (budgetMinor ?? 0) * (perPerson ? count : 1);
  const budgetHint =
    perPerson && budgetMinor && members.length > 0
      ? `${members.length} people × ${formatMoney(budgetMinor, currency)} = ${formatMoney(groupBudget(members.length), currency)} for the group.`
      : isFund
        ? 'The amount each person gave.'
        : 'Leave empty to track without a budget.';
  const nameError = submitted && !name.trim() ? 'Give the trip a name.' : null;
  const budgetError =
    submitted && isFund && !budgetMinor
      ? 'Enter how much each person gave.'
      : submitted && budgetMinor === null
        ? 'Enter a number, or leave it empty.'
        : null;
  const holderError = submitted && isFund && !holderId ? 'Choose who holds the money.' : null;

  /** Adds names from the field; "Rahul, Priya" adds both. Returns null when one can't be added. */
  const addMembers = (text: string): Member[] | null => {
    const next = [...members];
    for (const part of text.split(/[,\n]/)) {
      const memberName = part.trim().slice(0, 40);
      if (!memberName) continue;
      if (next.some((m) => m.name.toLowerCase() === memberName.toLowerCase())) {
        setMemberError(`${memberName} is already in the group. Add a last initial.`);
        return null;
      }
      next.push({ id: createId(), name: memberName });
    }
    setMembers(next);
    setDraft('');
    setMemberError(null);
    return next;
  };

  const removeMember = (member: Member) => {
    const isUsed =
      !isFund &&
      trip?.expenses.some((e) => e.paidBy === member.id || e.splitBetween.includes(member.id));
    if (isUsed) {
      haptics.warning();
      setMemberError(`${member.name} is part of an expense. Change that first.`);
      return;
    }
    setMembers((all) => all.filter((m) => m.id !== member.id));
    if (holderId === member.id) setHolderId(null);
    setMemberError(null);
  };

  const save = () => {
    setSubmitted(true);
    // A name typed but not yet added still counts.
    const everyone = addMembers(draft);
    if (!everyone) return;
    if (everyone.length < 2) setMemberError('Add at least two people to split with.');
    const fundIncomplete = isFund && (!budgetMinor || !holderId);
    if (!name.trim() || budgetMinor === null || everyone.length < 2 || fundIncomplete) {
      haptics.warning();
      return;
    }
    const total = groupBudget(everyone.length);
    if (total > MAX_AMOUNT) {
      setMemberError('That budget is too large.');
      return;
    }
    const details = {
      type,
      holderId,
      name: name.trim(),
      currency,
      budget: total,
      members: everyone,
    };
    haptics.success();
    Keyboard.dismiss();
    if (trip) updateTrip(trip.id, details);
    else createTrip(details);
    onDone?.();
  };

  return (
    <Card style={styles.form}>
      <Field label="Trip name" error={nameError}>
        <Input
          value={name}
          onChangeText={setName}
          placeholder="Ooty weekend"
          accessibilityLabel="Trip name"
          maxLength={60}
          returnKeyType="done"
        />
      </Field>

      <Field
        label={isFund ? 'How much did each person give?' : 'Budget'}
        hint={budgetHint}
        error={budgetError}
      >
        {!isFund && (
          <View style={styles.wrap}>
            <Chip label="Per person" selected={perPerson} onPress={() => setPerPerson(true)} />
            <Chip label="Whole group" selected={!perPerson} onPress={() => setPerPerson(false)} />
          </View>
        )}
        <Input
          value={budget}
          onChangeText={(value) => setBudget(cleanAmountInput(value))}
          placeholder={isFund ? '2000' : perPerson ? '1500' : '7500'}
          accessibilityLabel={isFund ? 'Amount per person' : 'Budget'}
          keyboardType="decimal-pad"
          maxLength={14}
        />
        <View style={styles.wrap}>
          {CURRENCIES.map(({ code, symbol }) => (
            <Chip
              key={code}
              label={symbol.trim() === code ? code : `${symbol} ${code}`}
              selected={currency === code}
              onPress={() => setCurrency(code)}
            />
          ))}
        </View>
      </Field>

      <Field
        label="Who’s going?"
        hint="Include yourself. Separate several names with commas."
        error={memberError}
      >
        <View style={styles.addRow}>
          <Input
            ref={memberInput}
            value={draft}
            onChangeText={setDraft}
            onSubmitEditing={() => addMembers(draft)}
            placeholder="Rahul"
            accessibilityLabel="Member name"
            submitBehavior="submit"
            returnKeyType="next"
            autoCapitalize="words"
            autoCorrect={false}
            style={styles.addInput}
          />
          <Button
            label="Add"
            kind="secondary"
            disabled={!draft.trim()}
            onPress={() => {
              addMembers(draft);
              memberInput.current?.focus();
            }}
          />
        </View>
        {members.length > 0 && (
          <View style={styles.wrap}>
            {members.map((member) => (
              <Tap
                key={member.id}
                onPress={() => removeMember(member)}
                accessibilityLabel={`Remove ${member.name}`}
                style={styles.member}
              >
                <Avatar members={members} memberId={member.id} size={32} />
                <Txt variant="label" numberOfLines={1} style={styles.memberName}>
                  {member.name}
                </Txt>
                <Ionicons name="close" size={18} color={colors.textMuted} />
              </Tap>
            ))}
          </View>
        )}
      </Field>

      {isFund && (
        <Field
          label="Who holds the money and pays?"
          hint={members.length === 0 ? 'Add the group first, then choose one person.' : undefined}
          error={holderError}
        >
          {members.length > 0 && (
            <View style={styles.wrap}>
              {members.map((m) => (
                <Chip
                  key={m.id}
                  label={m.name}
                  selected={holderId === m.id}
                  onPress={() => setHolderId(m.id)}
                  leading={<Avatar members={members} memberId={m.id} size={28} />}
                />
              ))}
            </View>
          )}
        </Field>
      )}

      <Button
        label={trip ? 'Save changes' : 'Create trip'}
        icon="checkmark"
        haptic={null}
        onPress={save}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  form: { gap: space.xl },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  addRow: { flexDirection: 'row', gap: space.sm },
  addInput: { flex: 1, minWidth: 0 },
  member: {
    minHeight: TAP,
    maxWidth: '100%',
    paddingLeft: space.sm,
    paddingRight: space.md,
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  memberName: { flexShrink: 1 },
});
