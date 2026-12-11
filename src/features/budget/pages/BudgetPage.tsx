import { useState } from "react";
import { SectionHeading } from "../../../components/ui/SectionHeading";
import type { Expense } from "../../../types/budget";
import { mockBudget, mockExpenses } from "../../../data/mockBudget";

export function BudgetPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [expenses, setExpenses] = useState<Expense[]>(mockExpenses);
  const addExpense = (newExpense: Expense) => {
    setExpenses([...expenses, newExpense]);
  };

  const deleteExpense = (id: string) => {
    setExpenses(expenses.filter((expense) => expense.id !== id));
  };
  const togglePaymentStatus = (id: string) => {
    setExpenses(
      expenses.map((expense) =>
        expense.id === id ? { ...expense, isPaid: !expense.isPaid } : expense,
      ),
    );
  };
  const editExpense = (expense: Expense) => {
    setTitle(expense.title);
    setAmount(String(expense.amount));
    setCategory(expense.category);
    setDate(expense.date);
    setEditingId(expense.id);
  };

  const cancelEdit = () => {
    setTitle("");
    setAmount("");
    setCategory("");
    setDate("");
    setEditingId(null);
  };

  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [date, setDate] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!title || !amount || !category || !date || Number(amount) <= 0) {
      return;
    }

    const newExpense: Expense = {
      id: editingId ?? `expense-${Date.now()}`,
      budgetId: mockBudget.id,
      title: title,
      amount: Number(amount),
      category: category,
      date: date,
      isPaid: editingId
        ? (expenses.find((expense) => expense.id === editingId)?.isPaid ??
          false)
        : false,
    };

    if (editingId) {
      setExpenses(
        expenses.map((expense) =>
          expense.id === editingId ? newExpense : expense,
        ),
      );
    } else {
      addExpense(newExpense);
    }

    setTitle("");
    setAmount("");
    setCategory("");
    setDate("");
    setEditingId(null);
  };

  const totalExpenses = expenses.reduce(
    (total, expense) => total + expense.amount,
    0,
  );

  const remainingBudget = mockBudget.totalBudget - totalExpenses;

  const budgetPercentage = (totalExpenses / mockBudget.totalBudget) * 100;
  const categories = [...new Set(expenses.map((expense) => expense.category))];
  const categoryTotals = categories.map((category) => ({
    name: category,
    total: expenses
      .filter((expense) => expense.category === category)
      .reduce((sum, expense) => sum + expense.amount, 0),
  }));
  const filteredExpenses = expenses.filter(
    (expense) =>
      expense.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      expense.category.toLowerCase().includes(searchTerm.toLowerCase()),
  );
  return (
    <section>
      <SectionHeading
        title="Budget Planner"
        description="Manage your event budget and track your expenses."
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <p className="text-sm text-gray-500">Total Budget</p>
          <h3 className="mt-2 text-2xl font-bold text-gray-900">
            {mockBudget.totalBudget.toLocaleString()} EGP
          </h3>
        </div>

        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <p className="text-sm text-gray-500">Total Expenses</p>
          <h3 className="mt-2 text-2xl font-bold text-gray-900">
            {totalExpenses.toLocaleString()} EGP
          </h3>
        </div>

        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <p className="text-sm text-gray-500">Remaining Budget</p>
          <h3 className="mt-2 text-2xl font-bold text-green-600">
            {remainingBudget.toLocaleString()} EGP
          </h3>
        </div>
      </div>
      <div className="mt-6 rounded-xl border bg-white p-6 shadow-sm">
        <div className="mb-3 flex justify-between">
          <h3 className="font-semibold text-gray-900">Budget Usage</h3>

          <span className="text-sm font-medium text-gray-600">
            {budgetPercentage.toFixed(1)}%
          </span>
        </div>

        <div className="h-3 w-full overflow-hidden rounded-full bg-gray-200">
          <div
            className="h-full rounded-full bg-green-500 transition-all"
            style={{ width: `${Math.min(budgetPercentage, 100)}%` }}
          />
        </div>
      </div>
      <div className="mt-6 rounded-xl border bg-white p-6 shadow-sm">
        <h2 className="mb-5 text-xl font-semibold text-gray-900">
          Expenses by Category
        </h2>

        <div className="space-y-4">
          {categoryTotals.map((item) => (
            <div
              key={item.name}
              className="flex items-center justify-between border-b pb-3 last:border-b-0"
            >
              <p className="font-medium text-gray-700">{item.name}</p>

              <p className="font-semibold text-gray-900">
                {item.total.toLocaleString()} EGP
              </p>
            </div>
          ))}
        </div>
      </div>
      <div className="mb-8 rounded-xl border bg-white p-6 shadow-sm">
        <h2 className="mb-5 text-xl font-semibold">
          {editingId ? "Edit Expense" : "Add New Expense"}
        </h2>

        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2"
        >
          <div>
            <label className="mb-2 block text-sm font-medium">
              Expense Name
            </label>
            <input
              type="text"
              placeholder="Enter expense name"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-lg border p-3"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">Amount</label>
            <input
              type="number"
              placeholder="Enter amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full rounded-lg border p-3"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">Category</label>
            <input
              type="text"
              placeholder="Enter category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg border p-3"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-lg border p-3"
            />
          </div>
          <div className="flex gap-3 sm:col-span-2">
            <button
              type="submit"
              className="flex-1 rounded-lg bg-slate-900 px-4 py-3 text-white hover:bg-slate-700"
            >
              {editingId ? "Update Expense" : "Add Expense"}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={cancelEdit}
                className="rounded-lg bg-gray-200 px-4 py-3 text-gray-700 hover:bg-gray-300"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>
      <div className="mt-10">
        <h2 className="mb-5 text-xl font-semibold text-gray-900">Expenses</h2>
        <input
          type="text"
          placeholder="Search expenses..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="mb-4 w-full rounded-lg border p-3"
        />
        <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
          {filteredExpenses.length === 0 ? (
            <p className="p-5 text-center text-gray-500">No expenses found.</p>
          ) : (
            filteredExpenses.map((expense) => (
              <div
                key={expense.id}
                className="flex items-center justify-between border-b p-5 last:border-b-0"
              >
                <div>
                  <h3 className="font-semibold text-gray-900">
                    {expense.title}
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    {expense.category}
                  </p>
                  <p className="mt-1 text-xs text-gray-400">{expense.date}</p>
                </div>

                <div className="text-right">
                  <p className="font-semibold text-gray-900">
                    {expense.amount.toLocaleString()} EGP
                  </p>

                  <span
                    className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-medium ${
                      expense.isPaid
                        ? "bg-green-100 text-green-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {expense.isPaid ? "Paid" : "Unpaid"}
                  </span>

                  <button
                    type="button"
                    onClick={() => togglePaymentStatus(expense.id)}
                    className="mt-2 rounded-lg bg-gray-100 px-3 py-2 text-xs text-gray-700 hover:bg-gray-200"
                  >
                    Change Status
                  </button>

                  <button
                    type="button"
                    onClick={() => editExpense(expense)}
                    className="rounded-lg bg-blue-100 px-3 py-2 text-sm text-blue-600 hover:bg-blue-200"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => deleteExpense(expense.id)}
                    className="mt-2 block text-sm text-red-600 hover:text-red-800"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
