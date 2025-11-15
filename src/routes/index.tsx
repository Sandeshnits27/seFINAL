import React, { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import App from "../App";
import LoginPage from "../pages/Login";
import SignupPage from "../pages/Signup";
import Dashboard from "../pages/Dashboard";
import AdminDashboard from "../pages/AdminDashboard";
import AdminLogin from "../pages/AdminLogin";
import TeamManagement from "../pages/TeamManagement";
import { Round1Assessment } from "../components/Round1Assessment";
import { AdminQuestionsPanel } from "../components/AdminQuestionsPanel";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex items-center justify-center h-screen">Loading...</div>;
  return user ? <>{children}</> : <Navigate to="/login" replace />;
}

function AdminProtectedRoute({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

  useEffect(() => {
    let mounted = true;
    async function check() {
      try {
        const res = await fetch(`${API_BASE}/api/admin/is-admin`, { credentials: "include" });
        if (!mounted) return;
        if (!res.ok) {
          setIsAdmin(false);
        } else {
          const json = await res.json();
          setIsAdmin(!!json.isAdmin);
        }
      } catch (e) {
        if (mounted) setIsAdmin(false);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    check();
    return () => { mounted = false; };
  }, []);

  if (loading) return <div className="flex items-center justify-center h-screen">Checking admin...</div>;
  return isAdmin ? <>{children}</> : <Navigate to="/admin" replace />;
}

export function Router() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/team"
          element={
            <ProtectedRoute>
              <TeamManagement />
            </ProtectedRoute>
          }
        />
        <Route
          path="/round1"
          element={
            <ProtectedRoute>
              <Round1Assessment />
            </ProtectedRoute>
          }
        />
        <Route
          path="/round2"
          element={
            <ProtectedRoute>
              <Round1Assessment />
            </ProtectedRoute>
          }
        />
        <Route path="/admin" element={<AdminLogin />} />
        <Route
          path="/admin/dashboard"
          element={
            <AdminProtectedRoute>
              <AdminDashboard />
            </AdminProtectedRoute>
          }
        />
        <Route
          path="/admin/questions"
          element={
            <AdminProtectedRoute>
              <AdminQuestionsPanel />
            </AdminProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}