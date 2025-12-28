import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';
import { FiClock, FiCheckSquare, FiCalendar } from 'react-icons/fi';
import { format } from 'date-fns';

const EmployeeHome = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    todayAttendance: null,
    pendingTasks: 0,
    completedTasks: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const today = format(new Date(), 'yyyy-MM-dd');
      
      // Fetch today's attendance
      const attendanceRes = await axios.get('/attendance/my', {
        params: { month: new Date().getMonth() + 1, year: new Date().getFullYear() }
      });
      const todayRecord = attendanceRes.data.data.find(
        a => format(new Date(a.date), 'yyyy-MM-dd') === today
      );

      // Fetch tasks
      const tasksRes = await axios.get('/tasks', { params: { status: 'pending' } });
      const completedRes = await axios.get('/tasks', { params: { status: 'completed' } });

      setStats({
        todayAttendance: todayRecord || null,
        pendingTasks: tasksRes.data.count || 0,
        completedTasks: completedRes.data.count || 0
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async () => {
    try {
      await axios.post('/attendance/checkin');
      fetchDashboardData();
    } catch (error) {
      console.error('Error checking in:', error);
    }
  };

  const handleCheckOut = async () => {
    try {
      await axios.put('/attendance/checkout');
      fetchDashboardData();
    } catch (error) {
      console.error('Error checking out:', error);
    }
  };

  if (loading) {
    return <div className="loading"><div className="spinner"></div></div>;
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Welcome back, {user?.name}!</h1>
        <p className="page-subtitle">Employee Dashboard</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">
            <FiClock /> Today's Attendance
          </div>
          <div className="stat-value">
            {stats.todayAttendance ? (
              <div>
                <div style={{ fontSize: '0.875rem', fontWeight: 'normal', marginBottom: '0.5rem' }}>
                  Checked In: {format(new Date(stats.todayAttendance.checkIn), 'hh:mm a')}
                </div>
                {stats.todayAttendance.checkOut ? (
                  <div style={{ fontSize: '0.875rem', fontWeight: 'normal' }}>
                    Checked Out: {format(new Date(stats.todayAttendance.checkOut), 'hh:mm a')}
                  </div>
                ) : (
                  <button className="btn btn-secondary" onClick={handleCheckOut} style={{ marginTop: '0.5rem' }}>
                    Check Out
                  </button>
                )}
              </div>
            ) : (
              <button className="btn btn-primary" onClick={handleCheckIn}>
                Check In
              </button>
            )}
          </div>
        </div>

        <div className="stat-card warning">
          <div className="stat-label">
            <FiCheckSquare /> Pending Tasks
          </div>
          <div className="stat-value">{stats.pendingTasks}</div>
        </div>

        <div className="stat-card success">
          <div className="stat-label">
            <FiCheckSquare /> Completed Tasks
          </div>
          <div className="stat-value">{stats.completedTasks}</div>
        </div>
      </div>
    </div>
  );
};

export default EmployeeHome;

