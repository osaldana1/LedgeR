import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Wallet } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Auth({ mode }) {
  const isRegister = mode === "register";
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  async function submit(e) {
    e.preventDefault(); setError(""); setLoading(true);
    try {
      await (isRegister ? register(form) : login({ email: form.email, password: form.password }));
      navigate("/dashboard");
    } catch (err) { setError(err.response?.data?.message || "Unable to connect. Check that the API is running."); }
    finally { setLoading(false); }
  }
  return <div className="auth-page"><div className="auth-card">
    <div className="auth-brand"><span className="brand-mark"><Wallet/></span><span>LEDGR</span></div>
    <h1>{isRegister ? "Create your account" : "Welcome back"}</h1>
    <p className="muted">{isRegister ? "Start keeping track of your spending." : "Sign in to continue to your dashboard."}</p>
    <form onSubmit={submit} className="stack-form">
      {isRegister && <label>Full name<input name="name" value={form.name} onChange={change} required maxLength="80" autoComplete="name"/></label>}
      <label>Email<input name="email" type="email" value={form.email} onChange={change} required autoComplete="email"/></label>
      <label>Password<input name="password" type="password" value={form.password} onChange={change} required minLength="8" autoComplete={isRegister ? "new-password" : "current-password"}/></label>
      {error && <div className="alert error">{error}</div>}
      <button className="primary-button" disabled={loading}>{loading ? "Please wait..." : isRegister ? "Create account" : "Sign in"}</button>
    </form>
    <p className="auth-switch">{isRegister ? "Already have an account?" : "New to LEDGR?"} <Link to={isRegister ? "/login" : "/register"}>{isRegister ? "Sign in" : "Create an account"}</Link></p>
  </div></div>;
}
