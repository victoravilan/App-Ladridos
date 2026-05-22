import { Routes, Route, Navigate } from 'react-router-dom';
import Auth from './pages/Auth';
import Home from './pages/Home';
import Profile from './pages/Profile';
import Caninoteca from './pages/Caninoteca';
import BreedDetail from './pages/BreedDetail';
import Pipicanes from './pages/Pipicanes';
import Tiendas from './pages/Tiendas';
import Patas from './pages/Patas';
import Post from './pages/Post';
import BottomNav from './BottomNav';
import { useAuth } from './context/AuthContext';
import './App.css';

function ProtectedRoute({ children }) {
  const { currentUser, loading } = useAuth();
  if (loading) return <div className="p-10 text-center">Cargando...</div>;
  if (!currentUser) return <Navigate to="/" />;
  return children;
}

export default function App() {
  return (
    <div className="app">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/auth" element={<Auth />} />
        <Route path="/perfil" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/perfil/:userId" element={<Profile />} />
        <Route path="/usuario/:userId" element={<Profile />} />
        <Route path="/caninoteca" element={<Caninoteca />} />
        <Route path="/raza/:id" element={<BreedDetail />} />
        <Route path="/pipicanes" element={<Pipicanes />} />
        <Route path="/tiendas" element={<Tiendas />} />
        <Route path="/patas" element={<Patas />} />
        <Route path="/patas/:postId" element={<Post />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
      <BottomNav />
    </div>
  );
}
