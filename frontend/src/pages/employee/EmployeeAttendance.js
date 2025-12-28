import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FiClock, FiCheckCircle } from 'react-icons/fi';
import { format } from 'date-fns';

const EmployeeAttendance = () => {
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());

  useEffect(() => {
    fetchAttendance();
  }, [month, year]);

  const fetchAttendance = async () => {
    try {
      const response = await axios.get('/attendance/my', { params: { month, year } });
      setAttendance(response.data.data);
    } catch (error) {
      toast.error('Error fetching attendance');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async () => {
    try {
      await axios.post('/attendance/checkin');
      toast.success('Checked in successfully!');
      fetchAttendance();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error checking in');
    }
  };

  const handleCheckOut = async () => {
    try {
      const response = await axios.put('/attendance/checkout');
      if (response.data.warning) {
        toast.warning(response.data.warning);
      } else {
        toast.success('Checked out successfully!');
      }
      fetchAttendance();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error checking out');
    }
  };

  const today = format(new Date(), 'yyyy-MM-dd');
  const todayRecord = attendance.find(
    a => format(new Date(a.date), 'yyyy-MM-dd') === today
  );

  if (loading) {
    return <div className="loading"><div className="spinner"></div></div>;
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Attendance</h1>
        <p className="page-subtitle">Track your daily attendance</p>
      </div>

      <div className="card" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <div>
            <label className="form-label">Month</label>
            <select className="form-select" value={month} onChange={(e) => setMonth(e.target.value)} style={{ width: '150px' }}>
              {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
                <option key={m} value={m}>{format(new Date(2024, m - 1, 1), 'MMMM')}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="form-label">Year</label>
            <select className="form-select" value={year} onChange={(e) => setYear(e.target.value)} style={{ width: '150px' }}>
              {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i).map(y => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>
        </div>

        {!todayRecord && (
          <button className="btn btn-primary" onClick={handleCheckIn}>
            <FiClock /> Check In
          </button>
        )}
        {todayRecord && !todayRecord.checkOut && (
          <button className="btn btn-secondary" onClick={handleCheckOut}>
            <FiCheckCircle /> Check Out
          </button>
        )}
        {todayRecord && todayRecord.checkOut && (
          <div style={{ padding: '1rem', background: '#d1fae5', borderRadius: '0.5rem', color: '#065f46' }}>
            <strong>Today:</strong> Checked in at {format(new Date(todayRecord.checkIn), 'hh:mm a')} • 
            Checked out at {format(new Date(todayRecord.checkOut), 'hh:mm a')}
          </div>
        )}
      </div>

      <div className="card">
        <h3 style={{ marginBottom: '1rem' }}>Attendance History</h3>
        {attendance.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-text">No attendance records found</div>
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Check In</th>
                <th>Check Out</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {attendance.map((record) => (
                <tr key={record._id}>
                  <td>{format(new Date(record.date), 'MMM dd, yyyy')}</td>
                  <td>{record.checkIn ? format(new Date(record.checkIn), 'hh:mm a') : '-'}</td>
                  <td>{record.checkOut ? format(new Date(record.checkOut), 'hh:mm a') : '-'}</td>
                  <td>
                    <span className={`badge badge-${record.status === 'present' ? 'success' : 'warning'}`}>
                      {record.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default EmployeeAttendance;

