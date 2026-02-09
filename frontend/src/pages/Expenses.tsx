import { useState } from 'react';
import { Layout } from '@/components/layout/Layout';
import { RecordsList } from '@/components/records/RecordsList';
import { AddExpenseDialog } from '@/components/records/AddExpenseDialog';
import { useFleetData } from '@/hooks/useFleetData';
import { Receipt } from 'lucide-react';
import { ExpenseRecord } from '@/types/fleet';

export default function ExpensesPage() {
  const { vehicles, expenseRecords, addExpenseRecord, updateExpenseRecord, deleteExpenseRecord, isLoading } = useFleetData();
  const [editingRecord, setEditingRecord] = useState<ExpenseRecord | null>(null);

  const sortedRecords = [...expenseRecords].sort((a, b) => b.date.getTime() - a.date.getTime());
  const totalCost = expenseRecords.reduce((sum, r) => sum + r.cost, 0);

  const tollCount = expenseRecords.filter(r => r.category === 'toll').length;
  const otherCount = expenseRecords.filter(r => r.category !== 'toll').length;

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-[50vh]">
          <div className="animate-pulse text-muted-foreground">Carregando...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Despesas</h1>
            <p className="text-muted-foreground">{expenseRecords.length} despesas registradas</p>
          </div>
          <AddExpenseDialog vehicles={vehicles} onAdd={addExpenseRecord} />
        </div>

        {/* Edit Dialog */}
        {editingRecord && (
          <AddExpenseDialog 
            vehicles={vehicles}
            initialData={editingRecord}
            onUpdate={updateExpenseRecord}
            open={true}
            onOpenChange={(open) => !open && setEditingRecord(null)}
            trigger={<span className="hidden" />}
          />
        )}

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className="stat-card bg-red-50 border-red-200">
            <p className="text-sm text-muted-foreground mb-1">Total Gasto</p>
            <p className="text-2xl font-bold text-red-600">{formatCurrency(totalCost)}</p>
          </div>
          <div className="stat-card">
            <p className="text-sm text-muted-foreground mb-1">Pedágios</p>
            <p className="text-2xl font-bold text-amber-600">{tollCount}</p>
          </div>
          <div className="stat-card">
            <p className="text-sm text-muted-foreground mb-1">Outras</p>
            <p className="text-2xl font-bold text-slate-600">{otherCount}</p>
          </div>
        </div>

        {/* Records */}
        {expenseRecords.length === 0 ? (
          <div className="text-center py-16">
            <div className="mx-auto w-16 h-16 rounded-full bg-expense/10 flex items-center justify-center mb-4">
              <Receipt className="h-8 w-8 text-expense" />
            </div>
            <h3 className="text-lg font-medium text-foreground mb-2">Nenhuma despesa registrada</h3>
            <p className="text-muted-foreground mb-4">Comece registrando a primeira despesa.</p>
            <AddExpenseDialog vehicles={vehicles} onAdd={addExpenseRecord} />
          </div>
        ) : (
          <RecordsList
            type="expense"
            records={sortedRecords}
            vehicles={vehicles}
            onDelete={deleteExpenseRecord}
            onEdit={setEditingRecord}
          />
        )}
      </div>
    </Layout>
  );
}
