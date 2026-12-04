import { useEffect, useState } from "react";
import { Search, Trash2, Pencil, X, Check } from "lucide-react";
import api from "../api";

const money = (n) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n || 0);
const currentMonth = new Date().toISOString().slice(0, 7);

export default function Transactions() {
  const [items, setItems] = useState([]);
  const [filters, setFilters] = useState({ month: currentMonth, category: "", keyword: "" });
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  async function load() {
    setLoading(true); setError("");
    try { const { data } = await api.get("/transactions", { params: filters }); setItems(data.transactions); }
    catch (err) { setError(err.response?.data?.message || "Could not load transactions."); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, [filters.month, filters.category]);
  async function remove(id) {
    if (!window.confirm("Delete this transaction?")) return;
    try { await api.delete(`/transactions/${id}`); await load(); }
    catch (err) { setError(err.response?.data?.message || "Delete failed."); }
  }
  async function save(e) {
    e.preventDefault();
    try {
      await api.put(`/transactions/${editing._id}`, { ...editing, amount: Number(editing.amount) });
      setEditing(null); await load();
    } catch (err) { setError(err.response?.data?.message || "Update failed."); }
  }
  return <div className="page">
    <header className="page-header"><div><p className="eyebrow">YOUR ACTIVITY</p><h1>Transactions</h1><p className="muted">Review and manage your expenses.</p></div></header>
    {error && <div className="alert error">{error}</div>}
    <section className="panel">
      <div className="filter-bar">
        <div className="search-field"><Search size={17} aria-hidden="true"/><input aria-label="Search transaction title or notes" placeholder="Search title or notes..." value={filters.keyword} onChange={e=>setFilters({...filters,keyword:e.target.value})} onKeyDown={e=>e.key==="Enter"&&load()}/></div>
        <input aria-label="Filter by month" type="month" value={filters.month} onChange={e=>setFilters({...filters,month:e.target.value})}/>
        <select aria-label="Filter by category" value={filters.category} onChange={e=>setFilters({...filters,category:e.target.value})}><option value="">All categories</option>{["Food","Transportation","Housing","Utilities","Shopping","Entertainment","Health","Education","Other"].map(c=><option key={c}>{c}</option>)}</select>
        <button type="button" className="secondary-button" onClick={load}>Search</button>
      </div>
      {loading ? <div className="loading">Loading transactions...</div> : <div className="table-wrap"><table><caption className="sr-only">Your transactions</caption><thead><tr><th scope="col">DESCRIPTION</th><th scope="col">CATEGORY</th><th scope="col">DATE</th><th scope="col">AMOUNT</th><th scope="col">ACTIONS</th></tr></thead><tbody>
        {items.map(t=><tr key={t._id}>
          {editing?._id===t._id ? <td colSpan="5"><form className="edit-row" onSubmit={save}><input aria-label="Title" value={editing.title} onChange={e=>setEditing({...editing,title:e.target.value})} required/><input aria-label="Amount" type="number" min="0.01" step="0.01" value={editing.amount} onChange={e=>setEditing({...editing,amount:e.target.value})} required/><select aria-label="Category" value={editing.category} onChange={e=>setEditing({...editing,category:e.target.value})}>{["Food","Transportation","Housing","Utilities","Shopping","Entertainment","Health","Education","Other"].map(c=><option key={c}>{c}</option>)}</select><input aria-label="Date" type="date" value={new Date(editing.date).toISOString().slice(0,10)} onChange={e=>setEditing({...editing,date:e.target.value})}/><button className="icon-button" title="Save"><Check size={17}/></button><button type="button" className="icon-button" title="Cancel" onClick={()=>setEditing(null)}><X size={17}/></button></form></td> :
          <><td><strong>{t.title}</strong>{t.notes&&<small className="table-note">{t.notes}</small>}</td><td><span className="category-pill">{t.category}</span></td><td>{new Date(t.date).toLocaleDateString()}</td><td className="amount">−{money(t.amount)}</td><td><div className="actions"><button type="button" className="icon-button" aria-label={`Edit ${t.title}`} title="Edit" onClick={()=>setEditing(t)}><Pencil size={16}/></button><button type="button" className="icon-button danger-hover" aria-label={`Delete ${t.title}`} title="Delete" onClick={()=>remove(t._id)}><Trash2 size={16}/></button></div></td></>}
        </tr>)}
        {!items.length&&<tr><td colSpan="5" className="empty-table">No transactions match these filters.</td></tr>}
      </tbody></table></div>}
    </section>
  </div>;
}
