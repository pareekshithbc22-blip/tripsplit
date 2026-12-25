import { useCallback, useState } from 'react';

import { Button } from '@/components/Button';
import { ExpenseForm } from '@/components/ExpenseForm';
import { FormScreen } from '@/components/FormScreen';
import { Sheet, type SheetContent } from '@/components/Sheet';
import { useTrips } from '@/context/TripsContext';
import { haptics } from '@/lib/haptics';
import { formatMoney } from '@/lib/money';
import type { Trip } from '@/types';

interface Props {
  trip: Trip;
  expenseId: string;
  onClose: () => void;
}

export function EditExpenseScreen({ trip, expenseId, onClose }: Props) {
  const { deleteExpense } = useTrips();
  const [sheet, setSheet] = useState<SheetContent | null>(null);
  const closeSheet = useCallback(() => setSheet(null), []);
  const expense = trip.expenses.find((e) => e.id === expenseId);
  if (!expense) return null;

  const confirmDelete = () =>
    setSheet({
      title: `Delete ${expense.description}?`,
      message: `${formatMoney(expense.amount, trip.currency)} comes off the trip total.`,
      actions: [
        {
          label: 'Delete expense',
          icon: 'trash',
          kind: 'danger',
          onPress: () => {
            haptics.warning();
            onClose();
            deleteExpense(trip.id, expense.id);
          },
        },
      ],
    });

  return (
    <FormScreen
      title="Edit expense"
      onClose={onClose}
      overlay={<Sheet content={sheet} onClose={closeSheet} />}
    >
      <ExpenseForm trip={trip} expense={expense} onSaved={onClose} />
      <Button label="Delete expense" icon="trash-outline" kind="danger" onPress={confirmDelete} />
    </FormScreen>
  );
}
