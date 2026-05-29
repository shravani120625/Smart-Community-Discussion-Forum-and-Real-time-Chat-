import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import CreateDiscussion from './pages/CreateDiscussion';
import DiscussionDetail from './pages/DiscussionDetail';
import Chat from './pages/Chat';

// Route Guard for authenticated paths
const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-dark-bg gap-2 text-slate-400">
        <span className="w-10 h-10 border-4 border-brand-500/30 border-t-brand-500 rounded-full animate-spin"></span>
        <span>Loading authentication profile...</span>
      </div>
    );
  }

  return user ? children : <Navigate to="/login" replace />;
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="flex flex-col min-h-screen bg-[#0a0b10] text-[#f3f4f6]">
          {/* Header Navbar */}
          <Navbar />
          
          {/* Main Content Area */}
          <main className="flex-1 w-full relative z-10">
            <Routes>
              {/* Public Forum Dashboard */}
              <Route path="/" element={<Dashboard />} />
              
              {/* Auth pages */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              
              {/* Discussion detail */}
              <Route path="/discussion/:id" element={<DiscussionDetail />} />
              
              {/* Protected post creation */}
              <Route
                path="/create-discussion"
                element={
                  <PrivateRoute>
                    <CreateDiscussion />
                  </PrivateRoute>
                }
              />
              
              {/* Protected Real-Time Lounge Chat */}
              <Route
                path="/chat"
                element={
                  <PrivateRoute>
                    <Chat />
                  </PrivateRoute>
                }
              />
              
              {/* Redirect any other URLs back to Dashboard */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
