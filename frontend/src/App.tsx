import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Landing from './pages/Landing';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';

import Dashboard from './pages/Dashboard';
import LostForm from './pages/LostForm';
import FoundForm from './pages/FoundForm';
import MatchView from './pages/MatchView';
import { SupabaseProvider } from './hooks/useSupabase';
import CampusFeed from './pages/CampusFeed';
import ItemDetail from './pages/ItemDetail';
import Leaderboard from './pages/Leaderboard';

function App() {
  return (
    <SupabaseProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/report/lost" element={<LostForm />} />
          <Route path="/report/found" element={<FoundForm />} />
          <Route path="/match/:matchId" element={<MatchView />} />
          <Route path="/items/:kind/:itemId" element={<ItemDetail />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route path="/feed" element={<CampusFeed />} />
          {/* catch‑all redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </SupabaseProvider>
  );
}

export default App;
