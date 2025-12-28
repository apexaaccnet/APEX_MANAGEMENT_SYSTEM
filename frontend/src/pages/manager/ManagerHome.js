import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FiBriefcase, FiUsers, FiDollarSign, FiFileText } from 'react-icons/fi';

const ManagerHome = () => {
  const [stats, setStats] = useState({
    companies: 0,
    users: 0,
    totalRevenue: 0,
    activeServices: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [companiesRes, usersRes, companies] = await Promise.all([
        axios.get('/companies'),
        axios.get('/users'),
        axios.get('/companies')
      ]);

      const totalRevenue = companies.data.data.reduce((sum, comp) => {
        return sum + (comp.paymentDetails?.monthlyAmount || 0);
      }, 0);

      const activeServices = companies.data.data.reduce((sum, comp) => {
        return sum + (comp.services?.filter(s => s.isActive).length || 0);
      }, 0);

      setStats({
        companies: companiesRes.data.count || 0,
        users: usersRes.data.count || 0,
        totalRevenue,
        activeServices
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading"><div className="spinner"></div></div>;
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Manager Dashboard</h1>
        <p className="page-subtitle">Overview of company operations</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">
            <FiBriefcase /> Total Companies
          </div>
          <div className="stat-value">{stats.companies}</div>
        </div>

        <div className="stat-card success">
          <div className="stat-label">
            <FiUsers /> Total Users
          </div>
          <div className="stat-value">{stats.users}</div>
        </div>

        <div className="stat-card warning">
          <div className="stat-label">
            <FiDollarSign /> Monthly Revenue
          </div>
          <div className="stat-value">₹{stats.totalRevenue.toLocaleString()}</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">
            <FiFileText /> Active Services
          </div>
          <div className="stat-value">{stats.activeServices}</div>
        </div>
      </div>
    </div>
  );
};

export default ManagerHome;

