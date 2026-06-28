import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import FormPage from './pages/FormPage';
import ListPage from './pages/ListPage';
import SyncPage from './pages/SyncPage';
import AdminPage from './pages/AdminPage';
import { useAuth } from './hooks/useAuth';

function App() {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/"
        element={isAuthenticated ? <Layout /> : <Navigate to="/login" replace />}
      >
        <Route index element={<FormPage />} />
        <Route path="form" element={<FormPage />} />
        <Route path="list" element={<ListPage />} />
        <Route path="sync" element={<SyncPage />} />
        <Route path="admin" element={<AdminPage />} />
      </Route>
    </Routes>
  );
}

export default App;
