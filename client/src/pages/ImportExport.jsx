import { useState } from "react";
import { Download, Upload, FileJson, FileSpreadsheet } from "lucide-react";
import api from "../api";

function parseCSV(text) {
  const rows = [];
  let row = [], cell = "", quoted = false;
  const source = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < source.length; i += 1) {
    const ch = source[i];
    if (quoted && ch === '"' && source[i + 1] === '"') { cell += '"'; i += 1; }
    else if (ch === '"') quoted = !quoted;
    else if (ch === "," && !quoted) { row.push(cell); cell = ""; }
    else if ((ch === "\n" || ch === "\r") && !quoted) {
      if (ch === "\r" && source[i + 1] === "\n") i += 1;
      row.push(cell); if (row.some((v) => v.trim())) rows.push(row); row = []; cell = "";
    } else cell += ch;
  }
  row.push(cell); if (row.some((v) => v.trim())) rows.push(row);
  if (quoted) throw new Error("The CSV file has an unfinished quoted field.");
  if (rows.length < 2) throw new Error("The CSV file does not contain any transaction rows.");
  const headers = rows[0].map((v) => v.trim().toLowerCase());
  return rows.slice(1).map((values) => Object.fromEntries(headers.map((key, i) => [key, values[i] ?? ""])));
}

export default function ImportExport() {
  const [filters, setFilters] = useState({ from: "", to: "", category: "" });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState([]);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function exportData(format) {
    setBusy(true); setError(""); setStatus("");
    try {
      const params = { format, category: filters.category };
      if (filters.from) params.from = new Date(filters.from).toISOString();
      if (filters.to) params.to = new Date(filters.to).toISOString();
      const response = await api.get("/transactions/export", { params, responseType: "blob" });
      const blob = new Blob([response.data], { type: format === "csv" ? "text/csv;charset=utf-8" : "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url; link.download = `ledgr-export.${format}`; document.body.appendChild(link); link.click(); link.remove(); URL.revokeObjectURL(url);
      setStatus(`${format.toUpperCase()} export downloaded.`);
    } catch (err) { setError("Export failed. Please check the date range and try again."); }
    finally { setBusy(false); }
  }

  async function chooseFile(event) {
    const selected = event.target.files?.[0];
    setFile(selected || null); setPreview([]); setError(""); setStatus("");
    if (!selected) return;
    try {
      const content = await selected.text();
      const parsed = selected.name.toLowerCase().endsWith(".csv") ? parseCSV(content) : JSON.parse(content);
      const records = Array.isArray(parsed) ? parsed : parsed.transactions;
      if (!Array.isArray(records)) throw new Error("JSON must contain a transactions array.");
      if (records.length > 500) throw new Error("Select a file with no more than 500 records.");
      setPreview(records);
      setStatus(`${records.length} record(s) ready to review. Original dates and times will be preserved.`);
    } catch (err) { setError(err.message || "Could not read this file."); }
  }

  async function importData() {
    setBusy(true); setError(""); setStatus("");
    try {
      const { data } = await api.post("/transactions/import", { transactions: preview });
      setStatus(data.message); setPreview([]); setFile(null);
      const picker = document.getElementById("import-file"); if (picker) picker.value = "";
    } catch (err) {
      const details = err.response?.data?.errors?.map((item) => `Row ${item.row}: ${item.message}`).join(" ");
      setError(details || err.response?.data?.message || "Import failed. No records were imported.");
    } finally { setBusy(false); }
  }

  return <div className="page">
    <header className="page-header"><div><p className="eyebrow">DATA MANAGEMENT</p><h1>Import &amp; Export</h1><p className="muted">Back up your transactions or restore them from a previous LEDGR export.</p></div></header>
    {error && <div className="alert error" role="alert">{error}</div>}
    {status && <div className="alert success" role="status" aria-live="polite">{status}</div>}
    <section className="panel data-panel" aria-labelledby="export-heading">
      <div className="panel-heading"><div><h2 id="export-heading">Export transactions</h2><p className="muted">Download your own records as a spreadsheet or a full JSON backup.</p></div><Download aria-hidden="true"/></div>
      <div className="data-filter-grid">
        <label>From date and time<input type="datetime-local" value={filters.from} onChange={(e) => setFilters({ ...filters, from: e.target.value })}/></label>
        <label>To date and time<input type="datetime-local" value={filters.to} onChange={(e) => setFilters({ ...filters, to: e.target.value })}/></label>
        <label>Category<select value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })}><option value="">All categories</option>{["Food","Transportation","Housing","Utilities","Shopping","Entertainment","Health","Education","Other"].map((v) => <option key={v}>{v}</option>)}</select></label>
      </div>
      <p className="help-text">Leave a field blank to include all dates or categories. Date/time filters use your browser's local time; exported timestamps retain the exact stored time.</p>
      <div className="button-row"><button className="primary-button" onClick={() => exportData("csv")} disabled={busy}><FileSpreadsheet size={17} aria-hidden="true"/> Export CSV</button><button className="secondary-button" onClick={() => exportData("json")} disabled={busy}><FileJson size={17} aria-hidden="true"/> Export JSON backup</button></div>
    </section>
    <section className="panel data-panel" aria-labelledby="import-heading">
      <div className="panel-heading"><div><h2 id="import-heading">Import transactions</h2><p className="muted">Restore a LEDGR JSON backup or import a CSV with the expected columns.</p></div><Upload aria-hidden="true"/></div>
      <label className="file-label" htmlFor="import-file">Choose a CSV or JSON file</label>
      <input id="import-file" type="file" accept=".csv,.json,text/csv,application/json" onChange={chooseFile}/>
      <p className="help-text">Required columns: title, amount, category, date. Optional: notes. Dates should be ISO timestamps or valid date strings. Maximum 500 records per import.</p>
      {file && preview.length > 0 && <div className="preview-box"><h3>Import preview</h3><p>{file.name} · {preview.length} record(s)</p><div className="table-wrap"><table><thead><tr><th scope="col">Title</th><th scope="col">Amount</th><th scope="col">Category</th><th scope="col">Date</th></tr></thead><tbody>{preview.slice(0,5).map((r,i)=><tr key={i}><td>{r.title}</td><td>{r.amount}</td><td>{r.category}</td><td>{r.date}</td></tr>)}</tbody></table></div>{preview.length > 5 && <p className="help-text">Showing the first 5 records.</p>}</div>}
      <div className="button-row"><button className="primary-button" onClick={importData} disabled={busy || !preview.length}><Upload size={17} aria-hidden="true"/> {busy ? "Working..." : `Import ${preview.length || ""} transactions`}</button></div>
    </section>
  </div>;
}
