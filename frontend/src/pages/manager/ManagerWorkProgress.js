import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FiPlus, FiEdit, FiTrash2 } from 'react-icons/fi';
import WorkProgressModal from '../../components/WorkProgressModal';

const ManagerWorkProgress = () => {
  const [workProgress, setWorkProgress] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedProgress, setSelectedProgress] = useState(null);
  const [filters, setFilters] = useState({
    company: '',
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
    workStatus: '',
    paymentStatus: ''
  });

  useEffect(() => {
    fetchData();
  }, [filters]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const params = {};
      if (filters.company) params.company = filters.company;
      if (filters.month) params.month = filters.month;
      if (filters.year) params.year = filters.year;
      if (filters.workStatus) params.workStatus = filters.workStatus;
      if (filters.paymentStatus) params.paymentStatus = filters.paymentStatus;

      const [progressRes, companiesRes, employeesRes] = await Promise.all([
        axios.get('/work-progress', { params }),
        axios.get('/companies'),
        axios.get('/users/employees')
      ]);

      setWorkProgress(progressRes.data.data);
      setCompanies(companiesRes.data.data);
      setEmployees(employeesRes.data.data);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error(error.response?.data?.message || 'Error fetching data');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this work progress record?')) return;
    
    try {
      await axios.delete(`/work-progress/${id}`);
      toast.success('Work progress deleted successfully!');
      fetchData();
    } catch (error) {
      toast.error('Error deleting work progress');
    }
  };

  const handleEdit = (progress) => {
    setSelectedProgress(progress);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedProgress(null);
    fetchData();
  };

  if (loading) {
    return <div className="loading"><div className="spinner"></div></div>;
  }

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="page-title">Work Progress</h1>
          <p className="page-subtitle">Track monthly work status and payments</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModalOpen(true)}>
          <FiPlus /> Add Work Progress
        </button>
      </div>

      <div className="card" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
          <div>
            <label className="form-label">Company</label>
            <select
              className="form-select"
              value={filters.company}
              onChange={(e) => setFilters({ ...filters, company: e.target.value })}
            >
              <option value="">All Companies</option>
              {companies.map(comp => (
                <option key={comp._id} value={comp._id}>{comp.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="form-label">Month</label>
            <select
              className="form-select"
              value={filters.month}
              onChange={(e) => setFilters({ ...filters, month: e.target.value })}
            >
              {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
                <option key={m} value={m}>{new Date(2024, m - 1, 1).toLocaleString('default', { month: 'long' })}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="form-label">Year</label>
            <select
              className="form-select"
              value={filters.year}
              onChange={(e) => setFilters({ ...filters, year: e.target.value })}
            >
              {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i).map(y => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="form-label">Work Status</label>
            <select
              className="form-select"
              value={filters.workStatus}
              onChange={(e) => setFilters({ ...filters, workStatus: e.target.value })}
            >
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="on-hold">On Hold</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
          <div>
            <label className="form-label">Payment Status</label>
            <select
              className="form-select"
              value={filters.paymentStatus}
              onChange={(e) => setFilters({ ...filters, paymentStatus: e.target.value })}
            >
              <option value="">All Status</option>
              <option value="paid">Paid</option>
              <option value="pending">Pending</option>
              <option value="overdue">Overdue</option>
              <option value="partial">Partial</option>
            </select>
          </div>
        </div>
      </div>

      <div className="card">
        {workProgress.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-text">No work progress records found</div>
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Company</th>
                <th>Service</th>
                <th>Month/Year</th>
                <th>Work Status</th>
                <th>Payment Status</th>
                <th>Amount</th>
                <th>Paid</th>
                <th>Assigned To</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {workProgress.map((progress) => (
                <tr key={progress._id}>
                  <td>{progress.company?.name}</td>
                  <td>{progress.service}</td>
                  <td>{new Date(progress.year, progress.month - 1, 1).toLocaleString('default', { month: 'short', year: 'numeric' })}</td>
                  <td>
                    <span className={`badge badge-${progress.workStatus === 'completed' ? 'success' : progress.workStatus === 'in-progress' ? 'info' : progress.workStatus === 'on-hold' ? 'warning' : 'danger'}`}>
                      {progress.workStatus}
                    </span>
                  </td>
                  <td>
                    <span className={`badge badge-${progress.paymentStatus === 'paid' ? 'success' : progress.paymentStatus === 'overdue' ? 'danger' : progress.paymentStatus === 'partial' ? 'warning' : 'info'}`}>
                      {progress.paymentStatus}
                    </span>
                  </td>
                  <td>₹{progress.amount?.toLocaleString() || 0}</td>
                  <td>₹{progress.paidAmount?.toLocaleString() || 0}</td>
                  <td>{progress.assignedTo?.name || '-'}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        className="btn btn-outline"
                        onClick={() => handleEdit(progress)}
                        style={{ fontSize: '0.75rem', padding: '0.5rem' }}
                      >
                        <FiEdit />
                      </button>
                      <button
                        className="btn btn-outline"
                        onClick={() => handleDelete(progress._id)}
                        style={{ fontSize: '0.75rem', padding: '0.5rem' }}
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modalOpen && (
        <WorkProgressModal
          progress={selectedProgress}
          companies={companies}
          employees={employees}
          onClose={handleCloseModal}
        />
      )}
    </div>
  );
};

export default ManagerWorkProgress;
