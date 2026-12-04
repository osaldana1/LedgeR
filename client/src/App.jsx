import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import PrivateRoute from "./components/PrivateRoute";
import Layout from "./components/Layout";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import Transactions from "./pages/Transactions";
import ImportExport from "./pages/ImportExport";

export default function App() {
  return <AuthProvider><BrowserRouter><Routes>
    <Route path="/login" element={<Auth mode="login"/>}/>
    <Route path="/register" element={<Auth mode="register"/>}/>
    <Route path="/" element={<Navigate to="/dashboard" replace/>}/><Route element={<PrivateRoute/>}><Route element={<Layout/>}>
      <Route path="/dashboard" element={<Dashboard/>}/>
      <Route path="/transactions" element={<Transactions/>}/>
      <Route path="/import-export" element={<ImportExport/>}/>
    </Route></Route>
    <Route path="*" element={<Navigate to="/dashboard" replace/>}/>
  </Routes></BrowserRouter></AuthProvider>;
}
