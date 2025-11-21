
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import './App.css'
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import EditEvent from './pages/EditEvent';
import ClubInfo from './pages/ClubInfo';
import MapPage from './pages/Map';
import CreateAccount from './pages/CreateAccount';
import Profile from './pages/Profile';



function App() {
  return (
    <Router>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/*" element={<Dashboard />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<CreateAccount />}/>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/map" element={<MapPage />} />
          <Route path="/edit/:id" element={<EditEvent />} />
          <Route path="/clubs/:id" element={<ClubInfo />} />
          <Route path= "/profile" element= {<Profile />} />
        </Routes>
    </Router>
  );
}

export default App
