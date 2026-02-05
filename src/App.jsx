import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Caninoteca from './pages/Caninoteca';
import BreedDetail from './pages/BreedDetail';
import Auth from './pages/Auth';
import Profile from './pages/Profile';
import Header from './components/Header';
import './App.css';

function App() {
  return (
    <div className="app">
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/perfil" element={<Profile />} />
          <Route path="/caninoteca" element={<Caninoteca />} />
          <Route path="/raza/:id" element={<BreedDetail />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
