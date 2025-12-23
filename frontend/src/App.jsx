import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import './App.css';
import Home from './components/Home';
import Classifier from './components/Classifier';
import Navbar from './components/Navbar';
import About from './components/About';
import Login from './components/Login';
import Register from './components/Register';
import Profile from './components/Profile';
import Dashboard from './components/Dashboard';
import ForceLogout from './components/ForceLogout';
import NutritionDashboard from './components/NutritionDashboard';
import GoalsSettings from './components/GoalsSettings';
import NutritionReports from './components/NutritionReports';
import Achievements from './components/Achievements';
import Leaderboard from './components/Leaderboard';
import Friends from './components/Friends';
import Community from './components/Community';
import QuestionDetail from './components/QuestionDetail';
import Chat from './components/Chat';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { SocketProvider } from './context/SocketContext';

function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <NotificationProvider>
          <Router>
            <div className="App">
              <header className="App-header">
                <Navbar />
                <h1>AI Food Classifier & Nutrition Analyzer</h1>
              </header>
              <main>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/classifier" element={<Classifier />} />
                  <Route path="/about" element={<About />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/profile" element={<Profile />} />
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/nutrition" element={<NutritionDashboard />} />
                  <Route path="/nutrition/goals" element={<GoalsSettings />} />
                  <Route path="/nutrition/reports" element={<NutritionReports />} />
                  <Route path="/achievements" element={<Achievements />} />
                  <Route path="/leaderboard" element={<Leaderboard />} />
                  <Route path="/friends" element={<Friends />} />
                  <Route path="/chat" element={<Chat />} />
                  <Route path="/community" element={<Community />} />
                  <Route path="/community/:id" element={<QuestionDetail />} />
                  <Route path="/force-logout" element={<ForceLogout />} />
                </Routes>
              </main>
              <footer className="App-footer">
                <p>Powered by PyTorch & React</p>
              </footer>
            </div>
          </Router>
        </NotificationProvider>
      </SocketProvider>
    </AuthProvider>
  );
}

export default App;

