import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import RequestDetail from './pages/RequestDetail';
import { useMe } from './hooks/useAuth';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { data: user, isLoading } = useMe();
  if (isLoading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/requests/:id"
          element={
            <ProtectedRoute>
              <RequestDetail />
            </ProtectedRoute>
          }
        />
        <Route
          path="/privacy"
          element={
            <div className="max-w-3xl mx-auto px-4 py-12 prose">
              <h1>Privacy Policy</h1>
              <p><em>Version 1.0</em></p>
              <p>Spamslay collects your name, email, and address solely to submit data removal requests to third-party data brokers on your behalf. We do not sell your data.</p>
            </div>
          }
        />
        <Route
          path="/terms"
          element={
            <div className="max-w-3xl mx-auto px-4 py-12 prose">
              <h1>Terms of Service</h1>
              <p><em>Version 1.0</em></p>
              <p>By using Spamslay, you authorize us to submit opt-out and data deletion requests to data brokers on your behalf. You are responsible for providing accurate identity information.</p>
            </div>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
