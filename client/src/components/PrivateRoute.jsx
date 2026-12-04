import { Navigate, Outlet } from "react-router-dom";
export default function PrivateRoute() {
  return localStorage.getItem("ledgr_token") ? <Outlet /> : <Navigate to="/login" replace />;
}
