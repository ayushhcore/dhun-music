import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context';
import { Layout, Spinner } from './components';
import { AuthPage, Home, Albums, AlbumDetail, Upload, Profile } from './pages';

export default function App() {
  const { user, loading } = useAuth();
  if (loading) return <Spinner full />;
  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/register" element={<AuthPage mode="register" />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/albums" element={<Albums />} />
        <Route path="/albums/:id" element={<AlbumDetail />} />
        <Route path="/upload" element={<Upload />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
