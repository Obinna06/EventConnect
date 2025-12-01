
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import './App.css'
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import CreateAccount from './pages/CreateAccount';
import Profile from './pages/Profile';

function App() {
  return (
    <Router>
        <Routes>
          <Route path="/" element={<Profile />} /> 
          <Route path="/*" element={<Dashboard />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup"element={<CreateAccount />}/>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/profile"element={<Profile />} />
        </Routes>
    </Router>
  );
}

export default App
