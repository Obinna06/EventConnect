
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import './App.css'
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import EditEvent from './pages/EditEvent';
import ClubInfo from './pages/ClubInfo';


function App() {
  return (
    <Router>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/*" element={<Dashboard />} />
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/edit/:id" element={<EditEvent />} />
          <Route path="/clubs/:id" element={<ClubInfo />} />
        </Routes>
    </Router>
  );
}

export default App
