import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FiBriefcase, FiFileText, FiCheckSquare, FiUsers } from 'react-icons/fi';

const AdminHome = () => {
  const [stats, setStats] = useState({
    companies: 0,
    monthlyServices: 0,
    pendingTasks: 0,
    employees: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [companiesRes, servicesRes, tasksRes, employeesRes] = await Promise.all([
        axios.get('/companies'),
        axios.get('/services/monthly'),
        axios.get('/tasks', { params: { status: 'pending' } }),
        axios.get('/users/employees')
      ]);

      setStats({
        companies: companiesRes.data.count || 0,
        monthlyServices: servicesRes.data.count || 0,
        pendingTasks: tasksRes.data.count || 0,
        employees: employeesRes.data.count || 0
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
        <h1 className="page-title">Admin Dashboard</h1>
        <p className="page-subtitle">Manage companies, services, and tasks</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">
            <FiBriefcase /> Total Companies
          </div>
          <div className="stat-value">{stats.companies}</div>
        </div>

        <div className="stat-card warning">
          <div className="stat-label">
            <FiFileText /> Monthly Services Due
          </div>
          <div className="stat-value">{stats.monthlyServices}</div>
        </div>

        <div className="stat-card danger">
          <div className="stat-label">
            <FiCheckSquare /> Pending Tasks
          </div>
          <div className="stat-value">{stats.pendingTasks}</div>
        </div>

        <div className="stat-card success">
          <div className="stat-label">
            <FiUsers /> Active Employees
          </div>
          <div className="stat-value">{stats.employees}</div>
        </div>
      </div>
    </div>
  );
};

export default AdminHome;

