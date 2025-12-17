import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import './App.css'
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import EventDetails from "./pages/EventDetails";
import EditEvent from './pages/EditEvent';
import ClubInfo from './pages/ClubInfo';
import CreateAccount from './pages/CreateAccount';
import Profile from './pages/Profile';
import OauthCallback from './pages/OauthCallback.jsx';
import MapPage from './pages/Map';
import AddEvent from './pages/AddEvent';
import ForgotPassword from './pages/ForgotPassword.jsx';
import ResetPassword from "./pages/ResetPassword";



function App() {
  return (
    <Router>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/*" element={<Dashboard />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<CreateAccount />}/>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/event/:id" element={<EventDetails />} />
          <Route path="/map" element={<MapPage />} />
          <Route path="/edit/:id" element={<EditEvent />} />
          <Route path="/clubs/:id" element={<ClubInfo />} />
          <Route path= "/profile" element= {<Profile />} />
          <Route path="/oauth-callback" element={<OauthCallback />} />
          <Route path="/add" element={<AddEvent />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
        </Routes>
    </Router>
  );
}

export default App
