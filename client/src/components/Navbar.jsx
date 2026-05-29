import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { MessageSquare, LogOut, LogIn, UserPlus, Code2 } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="glass-panel sticky top-0 z-50 px-6 py-4 shadow-xl border-b border-white/5 transition-all duration-300">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Logo and Brand */}
        <Link to="/" className="flex items-center space-x-2 group">
          <div className="bg-brand-500 text-white p-2 rounded-xl group-hover:bg-brand-600 transition-all duration-300 shadow-lg shadow-brand-500/20">
            <Code2 size={24} />
          </div>
          <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-200 to-brand-400 bg-clip-text text-transparent">
            DevCircle
          </span>
        </Link>

        {/* Navigation Links */}
        <div className="flex items-center space-x-8">
          <Link
            to="/"
            className={`font-semibold text-sm transition-all duration-200 ${
              isActive('/') 
                ? 'text-brand-400 font-bold' 
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Dashboard
          </Link>
          {user && (
            <Link
              to="/chat"
              className={`font-semibold text-sm flex items-center gap-1.5 transition-all duration-200 ${
                isActive('/chat')
                  ? 'text-brand-400 font-bold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <MessageSquare size={16} />
              Real-Time Chat
            </Link>
          )}
        </div>

        {/* User Options */}
        <div className="flex items-center space-x-4">
          {user ? (
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 bg-slate-900/60 pl-3 pr-4 py-1.5 rounded-full border border-white/5">
                <img
                  src={user.avatar}
                  alt={user.username}
                  className="w-7 h-7 rounded-full bg-slate-800"
                />
                <span className="text-sm font-medium text-slate-200">{user.username}</span>
                {user.role !== 'MEMBER' && (
                  <span className="text-[10px] bg-brand-500/20 text-brand-300 px-2 py-0.5 rounded-full border border-brand-500/30 uppercase tracking-wider font-extrabold">
                    {user.role}
                  </span>
                )}
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1 text-slate-400 hover:text-red-400 transition-colors duration-200 text-sm font-semibold cursor-pointer"
              >
                <LogOut size={16} />
                Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-3">
              <Link
                to="/login"
                className="flex items-center gap-1 text-slate-300 hover:text-white transition-all text-sm font-semibold px-4 py-2 rounded-lg"
              >
                <LogIn size={16} />
                Login
              </Link>
              <Link
                to="/register"
                className="flex items-center gap-1 bg-brand-500 hover:bg-brand-600 text-white text-sm font-bold px-4 py-2 rounded-lg shadow-md shadow-brand-500/10 hover:shadow-brand-500/25 transition-all duration-200"
              >
                <UserPlus size={16} />
                Register
              </Link>
            </div>
          )}
        </div>

      </div>
    </nav>
  );
};

export default Navbar;
