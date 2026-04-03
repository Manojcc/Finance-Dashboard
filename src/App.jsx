import { useState, useEffect } from "react";
import {
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const initialData = [
  { id: 1, date: "2026-04-01", category: "Salary", amount: 50000, type: "income" },
  { id: 2, date: "2026-04-02", category: "Food", amount: 5000, type: "expense" },
  { id: 3, date: "2026-04-03", category: "Rent", amount: 10000, type: "expense" },
  { id: 4, date: "2026-04-04", category: "Transport", amount: 1500, type: "expense" },
  { id: 5, date: "2026-04-06", category: "Shopping", amount: 3000, type: "expense" },
  { id: 6, date: "2026-04-07", category: "Groceries", amount: 2500, type: "expense" },
  { id: 7, date: "2026-04-09", category: "Entertainment", amount: 1200, type: "expense" },
  { id: 8, date: "2026-04-10", category: "Bills", amount: 4000, type: "expense" },
];

export default function App() {
  // Dark mode (default ON + saved)
  const [dark, setDark] = useState(() => {
    const saved = localStorage.getItem("darkMode");
    return saved ? JSON.parse(saved) : true;
  });

  const [transactions, setTransactions] = useState(() => {
    const saved = localStorage.getItem("transactions");
    return saved ? JSON.parse(saved) : initialData;
  });

  const [role, setRole] = useState("viewer");
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all");

  useEffect(() => {
    localStorage.setItem("transactions", JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem("darkMode", JSON.stringify(dark));
  }, [dark]);

  // Calculations
  const income = transactions
    .filter((t) => t.type.toLowerCase() === "income")
    .reduce((a, b) => a + b.amount, 0);

  const expenses = transactions
    .filter((t) => t.type.toLowerCase() === "expense")
    .reduce((a, b) => a + b.amount, 0);

  const balance = income - expenses;

 const filtered = transactions.filter((t) => {
  const matchSearch = t.category
    .toLowerCase()
    .includes(search.toLowerCase());

  const matchFilter =
    filterType === "all" ||
    t.type.toLowerCase() === filterType;

  return matchSearch && matchFilter;
});

  const pieData = Object.values(
    transactions
      .filter((t) => t.type.toLowerCase() === "expense")
      .reduce((acc, curr) => {
        acc[curr.category] = acc[curr.category] || {
          name: curr.category,
          value: 0,
        };
        acc[curr.category].value += curr.amount;
        return acc;
      }, {})
  );

  const formatType = (type) =>
    type.charAt(0).toUpperCase() + type.slice(1);

  // Insights
  const totalIncome = income;
  const totalExpense = expenses;
  const savings = totalIncome - totalExpense;

  const avgTransaction =
    transactions.length > 0
      ? Math.round(
          transactions.reduce((sum, t) => sum + t.amount, 0) /
            transactions.length
        )
      : 0;

  const highestCategory =
    pieData.sort((a, b) => b.value - a.value)[0]?.name || "N/A";

  // Add
  const addTransaction = () => {
    const category = prompt("Enter category:");
    const amount = Number(prompt("Enter amount:"));
    const type = prompt("Enter type (income/expense):")?.toLowerCase();

    if (!category || !amount || !type) return;

    setTransactions([
      ...transactions,
      {
        id: Date.now(),
        date: new Date().toISOString().split("T")[0],
        amount,
        category,
        type,
      },
    ]);
  };

  // Delete
  const deleteTransaction = (id) => {
    if (!confirm("Delete this transaction?")) return;
    setTransactions(transactions.filter((t) => t.id !== id));
  };

  return (
    <div
      className={
        dark
          ? "min-h-screen bg-gray-900 text-white p-6 md:p-10 space-y-8"
          : "min-h-screen bg-gray-100 p-6 md:p-10 space-y-8"
      }
    >
      {/* HEADER */}

<div className="relative flex items-center justify-center h-20 px-6">
  
  <h1 className="text-4xl font-extrabold bg-gradient-to-r from-indigo-400 to-purple-500 bg-clip-text text-transparent">
  Finance Dashboard
</h1>

  {/* RIGHT CONTROLS */}
  <div className="absolute right-6 flex items-center gap-3">
    <select
      className="p-2 border rounded text-black"
      value={role}
      onChange={(e) => setRole(e.target.value)}
    >
      <option value="viewer">Viewer</option>
      <option value="admin">Admin</option>
    </select>

    <button
      onClick={() => setDark(!dark)}
      className="bg-black text-white px-3 py-1 rounded shadow hover:scale-105 transition"
    >
      🌙
    </button>
  </div>
</div>

      {/* CARDS */}
      <div className="grid md:grid-cols-3 gap-4">
        <Card title="Balance" value={balance} color="text-indigo-500" dark={dark} />
        <Card title="Income" value={income} color="text-green-500" dark={dark} />
        <Card title="Expenses" value={expenses} color="text-red-500" dark={dark} />
      </div>

      {/* CHARTS */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className={`p-5 rounded-xl shadow-md ${dark ? "bg-gray-800" : "bg-white"}`}>
          <h2 className="font-semibold mb-2">Trend</h2>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={transactions}>
              <Line type="monotone" dataKey="amount" stroke="#6366f1" />
              <Tooltip />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className={`p-5 rounded-xl shadow-md ${dark ? "bg-gray-800" : "bg-white"}`}>
          <h2 className="font-semibold mb-2">Spending</h2>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={pieData} dataKey="value" outerRadius={80}>
                {pieData.map((_, i) => (
                  <Cell key={i} fill={["#ef4444", "#f59e0b", "#10b981"][i % 3]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* TRANSACTIONS */}
      <div className={`p-5 rounded-xl shadow-md ${dark ? "bg-gray-800" : "bg-white"}`}>
        <div className="flex justify-between items-center mb-3">
          <h2 className="font-semibold text-lg">Transactions</h2>

          {role === "admin" && (
            <button
              onClick={addTransaction}
              className="bg-indigo-600 hover:bg-indigo-700 active:scale-95 transition text-white px-4 py-2 rounded-lg shadow-md"
            >
              + Add
            </button>
          )}
        </div>

<div className="flex gap-3 mb-3">
  <input
    placeholder="Search..."
    className="w-full p-2 bg-gray-700 rounded"
    onChange={(e) => setSearch(e.target.value)}
  />

  <select
    className="p-2 rounded text-black"
    value={filterType}
    onChange={(e) => setFilterType(e.target.value)}
  >
    <option value="all">All</option>
    <option value="income">Income</option>
    <option value="expense">Expense</option>
  </select>
</div>

        <table className="w-full text-left border-collapse">
  <thead>
    <tr className="text-gray-400 border-b border-gray-600">
      <th className="py-3 px-4">Date</th>
      <th className="py-3 px-4">Category</th>
      <th className="py-3 px-4 text-right">Amount</th>
      <th className="py-3 px-4 text-right">Type</th>
      {role === "admin" && (
        <th className="py-3 px-4 text-right">Actions</th>
      )}
    </tr>
  </thead>

  <tbody>
    {filtered.map((t) => (
      <tr
        key={t.id}
        className="border-b border-gray-700 hover:bg-gray-700/40 transition"
      >
        <td className="py-3 px-4">{t.date}</td>
        <td className="py-3 px-4">{t.category}</td>
        <td className="py-3 px-4 text-right">₹ {t.amount}</td>
        <td
          className={`py-3 px-4 text-right ${
            t.type === "income" ? "text-green-400" : "text-red-400"
          }`}
        >
          {t.type.charAt(0).toUpperCase() + t.type.slice(1)}
        </td>

        {role === "admin" && (
          <td className="py-3 px-4 text-right">
            <button
              onClick={() => deleteTransaction(t.id)}
              className="bg-red-500 px-3 py-1 rounded hover:bg-red-600"
            >
              Delete
            </button>
          </td>
        )}
      </tr>
    ))}
  </tbody>
</table>

      </div>

      {/* INSIGHTS */}
      <div className={`p-5 rounded-xl shadow-md ${dark ? "bg-gray-800" : "bg-white"}`}>
        <h2 className="font-semibold text-lg mb-3">Insights 📊</h2>

        <p>💸 Highest spending category: <b>{highestCategory}</b></p>
        <p className="mt-2">📈 Income: <b className="text-green-500">₹ {totalIncome}</b></p>
        <p className="mt-2">📉 Expenses: <b className="text-red-500">₹ {totalExpense}</b></p>

        <p className="mt-2">
          💰 Savings:{" "}
          <b className={savings >= 0 ? "text-green-400" : "text-red-400"}>
            ₹ {savings}
          </b>
        </p>

        <p className="mt-2">📊 Avg Transaction: ₹ {avgTransaction}</p>

        <p className="mt-3 text-sm text-gray-400">
          {savings >= 0
            ? "✅ You are managing your finances well!"
            : "⚠️ Expenses are higher than income!"}
        </p>
      </div>
    </div>
  );
}

// CARD
function Card({ title, value, color, dark }) {
  return (
    <div
      className={`p-5 rounded-xl shadow-md ${
        dark ? "bg-gradient-to-br from-gray-800 to-gray-900" : "bg-white"
      } hover:scale-[1.02] transition`}
    >
      <h3 className="text-sm text-gray-400">{title}</h3>
      <p className={`text-2xl font-bold mt-1 ${color}`}>₹ {value}</p>
    </div>
  );
}