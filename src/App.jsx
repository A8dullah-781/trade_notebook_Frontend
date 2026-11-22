import { BrowserRouter, Routes, Route } from "react-router-dom";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { AuthProvider } from "../src/context/AuthContext.jsx";
import ProtectedRoute from "../src/routes/ProtectedRoute.jsx";
import Auth from "../src/pages/Auth.jsx";
import Forgot from "../src/pages/Forgot.jsx";
import Reset from "../src/pages/Reset.jsx";
import Verify from "../src/pages/Verify.jsx";
import Layout from "./components/Layout";
import Placeholder from "./pages/Placeholder";
import LogTrade from "./pages/LogTrade.jsx";
import Trades from "./pages/Trades.jsx";
import Account from "./pages/Account.jsx";
import EditTrade from "./pages/EditTrade.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Calendar from "./pages/Calendar.jsx";
import General from "./pages/General.jsx";



export default function App() {
  return (
    <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
  <Route path="/login" element={<Auth mode="login" />} />
  <Route path="/signup" element={<Auth mode="signup" />} />
  <Route path="/forgot" element={<Forgot />} />
  <Route path="/reset" element={<Reset />} />
  <Route path="/verify" element={<Verify />} />
  <Route element={<ProtectedRoute />}>
  
    <Route element={<Layout />}>
      <Route path="/" element={<Dashboard />} />
      <Route path="/trades" element={<Trades />} />
  <Route path="/trades/new" element={<LogTrade />} />
      <Route path="/calendar" element={<Calendar />} />
      <Route path="/general" element={<General />} />
      <Route path="/account" element={<Account />} />
      <Route path="/trades/:id/edit" element={<EditTrade />} />
    </Route>
  </Route>
</Routes>
        </AuthProvider>
      </BrowserRouter>
    </GoogleOAuthProvider>
  );
}