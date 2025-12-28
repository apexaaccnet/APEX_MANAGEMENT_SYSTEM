import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  FiHome,
  FiUsers,
  FiBriefcase,
  FiCheckSquare,
  FiClock,
  FiFolder,
  FiSettings,
  FiLogOut,
  FiMenu,
  FiX,
  FiFileText,
  FiDollarSign,
  FiTrendingUp
} from 'react-icons/fi';
import './Layout.css';

const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getNavItems = () => {
    if (user?.role === 'employee') {
      return [
        { path: '/employee', icon: FiHome, label: 'Dashboard' },
        { path: '/employee/attendance', icon: FiClock, label: 'Attendance' },
        { path: '/employee/tasks', icon: FiCheckSquare, label: 'My Tasks' },
        { path: '/employee/vault', icon: FiFolder, label: 'Common Vault' }
      ];
    } else if (user?.role === 'admin') {
      return [
        { path: '/admin', icon: FiHome, label: 'Dashboard' },
        { path: '/admin/companies', icon: FiBriefcase, label: 'Companies' },
        { path: '/admin/tasks', icon: FiCheckSquare, label: 'Tasks' },
        { path: '/admin/attendance', icon: FiClock, label: 'Attendance' },
        { path: '/admin/work-progress', icon: FiTrendingUp, label: 'Work Progress' },
        { path: '/admin/vault', icon: FiFolder, label: 'Common Vault' }
      ];
    } else if (user?.role === 'manager') {
      return [
        { path: '/manager', icon: FiHome, label: 'Dashboard' },
        { path: '/manager/companies', icon: FiBriefcase, label: 'Companies' },
        { path: '/manager/payments', icon: FiDollarSign, label: 'Payments' },
        { path: '/manager/work-progress', icon: FiTrendingUp, label: 'Work Progress' },
        { path: '/manager/users', icon: FiUsers, label: 'Users' },
        { path: '/manager/vault', icon: FiFolder, label: 'Common Vault' }
      ];
    }
    return [];
  };

  const navItems = getNavItems();

  return (
    <div className="app">
      <nav className="navbar">
        <div className="navbar-content">
          <button className="menu-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
            {sidebarOpen ? <FiX /> : <FiMenu />}
          </button>
          <div className="navbar-brand">
            <h2>Apex Management</h2>
          </div>
          <div className="navbar-user">
            <span>{user?.name}</span>
            <span className="user-role">{user?.role}</span>
          </div>
        </div>
      </nav>

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <h3>Apex Accounting</h3>
          <p className="sidebar-subtitle">Management System</p>
        </div>
        <nav className="sidebar-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path || 
                           (item.path !== '/' && location.pathname.startsWith(item.path));
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="sidebar-footer">
          <button className="nav-item logout-btn" onClick={handleLogout}>
            <FiLogOut />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <main className="main-content">
        {children}
      </main>
    </div>
  );
};

export default Layout;

