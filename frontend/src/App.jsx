import { BrowserRouter, Routes, Route } from 'react-router-dom';
import BottomNav from './components/BottomNav';
import Home from './pages/Home';
import Profile from './pages/Profile';
import ExamBooking from './pages/examination/ExamBooking';
import VaxBooking from './pages/vaccination/VaxBooking';
import ExamTracking from './pages/tracking/ExamTracking';
import VaxTracking from './pages/tracking/VaxTracking';
import History from './pages/History';
import Notifications from './pages/Notifications';
import TrackingHome from './pages/tracking/TrackingHome';
import HISDashboard from './pages/HISDashboard';
import './index.css';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/book-exam" element={<ExamBooking />} />
        <Route path="/book-vax" element={<VaxBooking />} />
        <Route path="/tracking" element={<TrackingHome />} />
        <Route path="/tracking/exam/:visitId" element={<ExamTracking />} />
        <Route path="/tracking/vax/:visitId" element={<VaxTracking />} />
        <Route path="/history" element={<History />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/staff" element={<HISDashboard />} />
      </Routes>
      <BottomNav />
    </BrowserRouter>
  );
}

export default App;
