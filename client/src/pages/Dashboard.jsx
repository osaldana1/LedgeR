import { useEffect, useState } from "react";
import { ArrowUpRight, Wallet, TrendingDown, PiggyBank, Plus } from "lucide-react";
import api from "../api";

const money = (n) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n || 0);
const today = () => new Date().toISOString().slice(0, 10);

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [categoryBudgets, setCategoryBudgets] = useState([]);
  const [categoryForm, setCategoryForm] = useState({ categoryName: "Food", monthlyCap: "" });
  const [form, setForm] = useState({ title: "", amount: "", category: "Food", date: today(), notes: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  async function load() {
    setLoading(true);
    try {
      const [s, t, b] = await Promise.all([api.get("/budget/summary"), api.get("/transactions", { params: { month: new Date().toISOString().slice(0, 7) } }), api.get("/budget/categories")]);
      setSummary(s.data); setTransactions(t.data.transactions.slice(0, 5)); setCategoryBudgets(b.data.budgets);
    } catch (err) { setError(err.response?.data?.message || "Could not load dashboard."); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  async function addExpense(e) {
    e.preventDefault(); setSaving(true); setError("");
    try {
      await api.post("/transactions", { ...form, amount: Number(form.amount) });
      setForm({ title: "", amount: "", category: "Food", date: today(), notes: "" });
      await load();
    } catch (err) { setError(err.response?.data?.message || "Could not save expense."); }
    finally { setSaving(false); }
  }
  async function saveCategoryBudget(e) {
    e.preventDefault();
    try {
      await api.post("/budget/categories", { ...categoryForm, monthlyCap: Number(categoryForm.monthlyCap) });
      setCategoryForm({ ...categoryForm, monthlyCap: "" });
      await load();
    } catch (err) { setError(err.response?.data?.message || "Could not save category budget."); }
  }
  async function deleteCategoryBudget(id) {
    try { await api.delete(`/budget/categories/${id}`); await load(); }
    catch (err) { setError(err.response?.data?.message || "Could not delete category budget."); }
  }
  async function saveBudget(e) {
    e.preventDefault();
    try { await api.put("/budget/monthly-limit", { monthlyBudgetLimit: Number(e.target.budget.value) }); await load(); }
    catch (err) { setError(err.response?.data?.message || "Could not update budget."); }
  }
  return <div className="page">
    <header className="page-header"><div><p className="eyebrow">OVERVIEW</p><h1>Dashboard</h1><p className="muted">Here's how your money is looking this month.</p></div><span className="date-chip">{new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" })}</span></header>
    {error && <div className="alert error">{error}</div>}
    {loading ? <div className="loading">Loading your dashboard...</div> : <>
      <section className="stats-grid">
        <article className="stat-card"><div className="stat-top"><span>Monthly budget</span><Wallet size={19}/></div><strong>{money(summary?.budget)}</strong><small>Set your monthly spending limit</small></article>
        <article className="stat-card"><div className="stat-top"><span>Total spent</span><TrendingDown size={19}/></div><strong>{money(summary?.spent)}</strong><small>{summary?.transactionCount || 0} transactions this month</small></article>
        <article className="stat-card"><div className="stat-top"><span>Remaining</span><PiggyBank size={19}/></div><strong className={summary?.remaining < 0 ? "negative" : "positive"}>{money(summary?.remaining)}</strong><small>Budget minus monthly spending</small></article>
      </section>
      <section className="content-grid">
        <article className="panel">
          <div className="panel-heading"><div><h2>Log an expense</h2><p className="muted">Add a new transaction to your ledger.</p></div><span className="soft-icon"><Plus/></span></div>
          <form className="stack-form" onSubmit={addExpense}>
            <label>Expense title<input value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="e.g. Grocery shopping" required maxLength="120"/></label>
            <div className="form-row"><label>Amount ($)<input type="number" min="0.01" step="0.01" value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})} placeholder="0.00" required/></label><label>Date<input type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})} required/></label></div>
            <label>Category<select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{["Food","Transportation","Housing","Utilities","Shopping","Entertainment","Health","Education","Other"].map(c=><option key={c}>{c}</option>)}</select></label>
            <label>Notes (optional)<textarea rows="2" value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})} maxLength="500" placeholder="Add details..."/></label>
            <button className="primary-button" disabled={saving}>{saving ? "Saving..." : "Add expense" } <ArrowUpRight size={17}/></button>
          </form>
        </article>
        <article className="panel">
          <div className="panel-heading"><div><h2>Recent transactions</h2><p className="muted">Your latest activity this month.</p></div></div>
          {transactions.length ? <div className="recent-list">{transactions.map(t=><div className="recent-item" key={t._id}><div className="transaction-symbol">{t.category?.[0] || "E"}</div><div className="transaction-info"><strong>{t.title}</strong><small>{t.category} · {new Date(t.date).toLocaleDateString()}</small></div><strong className="amount">−{money(t.amount)}</strong></div>)}</div> : <div className="empty-state">No expenses this month yet. Add your first expense to get started.</div>}
          <form className="budget-inline" onSubmit={saveBudget}><label>Monthly budget limit ($)<input name="budget" type="number" min="0" step="0.01" defaultValue={summary?.budget || 0}/></label><button className="secondary-button">Save limit</button></form>
        </article>
      </section>
      <section className="panel category-budget-panel">
        <div className="panel-heading"><div><h2>Category budgets</h2><p className="muted">Set a monthly spending cap for individual categories.</p></div></div>
        <form className="category-budget-form" onSubmit={saveCategoryBudget}>
          <label>Category<select value={categoryForm.categoryName} onChange={e=>setCategoryForm({...categoryForm,categoryName:e.target.value})}>{["Food","Transportation","Housing","Utilities","Shopping","Entertainment","Health","Education","Other"].map(c=><option key={c}>{c}</option>)}</select></label>
          <label>Monthly cap ($)<input type="number" min="0.01" step="0.01" value={categoryForm.monthlyCap} onChange={e=>setCategoryForm({...categoryForm,monthlyCap:e.target.value})} placeholder="0.00" required/></label>
          <button className="secondary-button">Save category limit</button>
        </form>
        {categoryBudgets.length ? <div className="category-budget-list">{categoryBudgets.map(b=><div className="category-budget-item" key={b._id}><span className="category-pill">{b.categoryName}</span><strong>{money(b.monthlyCap)} / month</strong><button type="button" className="icon-button danger-hover" title={`Delete ${b.categoryName} budget`} onClick={()=>deleteCategoryBudget(b._id)}><span aria-hidden="true">×</span></button></div>)}</div> : <p className="empty-state">No category limits set yet.</p>}
      </section>
    </>}
  </div>;
}
