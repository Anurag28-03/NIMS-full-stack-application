import React, { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ToastProvider } from "./components/toastContext";
import AuthPage from "./pages/authPage";
import Dashboard from "./pages/dashboard";
import ProtectedRoute from "./routes/protectedRoutes";
import { startSSE } from './services/sse';
import NotFound from './pages/NotFound';

const App = () => {
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) startSSE();
  }, []);
  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
        <Route path="/" element={<Navigate to="/auth" replace />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        {/* 404 route - catch all unknown paths */}
        <Route path="*" element={<NotFound />} />
      </Routes>
      </BrowserRouter>
    </ToastProvider>
  );
};

export default App;