import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FiX } from 'react-icons/fi';

const WorkProgressModal = ({ progress, companies, employees, onClose }) => {
  const [formData, setFormData] = useState({
    company: '',
    service: '',
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
    workStatus: 'pending',
    paymentStatus: 'pending',
    amount: 0,
    paidAmount: 0,
    dueDate: '',
    assignedTo: '',
    notes: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (progress) {
      setFormData({
        company: progress.company?._id || '',
        service: progress.service || '',
        month: progress.month || new Date().getMonth() + 1,
        year: progress.year || new Date().getFullYear(),
        workStatus: progress.workStatus || 'pending',
        paymentStatus: progress.paymentStatus || 'pending',
        amount: progress.amount || 0,
        paidAmount: progress.paidAmount || 0,
        dueDate: progress.dueDate ? new Date(progress.dueDate).toISOString().split('T')[0] : '',
        assignedTo: progress.assignedTo?._id || '',
        notes: progress.notes || ''
      });
    }
  }, [progress]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (progress) {
        await axios.put(`/work-progress/${progress._id}`, formData);
        toast.success('Work progress updated successfully!');
      } else {
        await axios.post('/work-progress', formData);
        toast.success('Work progress created successfully!');
      }
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error saving work progress');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{progress ? 'Edit Work Progress' : 'Add Work Progress'}</h2>
          <button className="modal-close" onClick={onClose}>
            <FiX />
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Company *</label>
            <select
              name="company"
              className="form-select"
              value={formData.company}
              onChange={handleChange}
              required
            >
              <option value="">Select Company</option>
              {companies.map(comp => (
                <option key={comp._id} value={comp._id}>{comp.name}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Service *</label>
            <input
              type="text"
              name="service"
              className="input"
              value={formData.service}
              onChange={handleChange}
              required
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Month *</label>
              <select
                name="month"
                className="form-select"
                value={formData.month}
                onChange={handleChange}
                required
              >
                {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
                  <option key={m} value={m}>{new Date(2024, m - 1, 1).toLocaleString('default', { month: 'long' })}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Year *</label>
              <input
                type="number"
                name="year"
                className="input"
                value={formData.year}
                onChange={handleChange}
                min="2020"
                max="2100"
                required
              />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Work Status *</label>
              <select
                name="workStatus"
                className="form-select"
                value={formData.workStatus}
                onChange={handleChange}
                required
                disabled={progress && progress.workStatus === 'pending'}
              >
                <option value="pending">Pending</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="on-hold">On Hold</option>
                <option value="cancelled">Cancelled</option>
              </select>
              {progress && progress.workStatus === 'pending' && (
                <small style={{ color: 'var(--gray)', fontSize: '0.75rem', display: 'block', marginTop: '0.25rem' }}>
                  Work status is pending. Update payment status after reviewing completed work.
                </small>
              )}
            </div>
            <div className="form-group">
              <label className="form-label">Payment Status *</label>
              <select
                name="paymentStatus"
                className="form-select"
                value={formData.paymentStatus}
                onChange={handleChange}
                required
              >
                <option value="paid">Paid</option>
                <option value="pending">Pending</option>
                <option value="overdue">Overdue</option>
                <option value="partial">Partial</option>
              </select>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Amount (₹)</label>
              <input
                type="number"
                name="amount"
                className="input"
                value={formData.amount}
                onChange={handleChange}
                min="0"
                step="0.01"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Paid Amount (₹)</label>
              <input
                type="number"
                name="paidAmount"
                className="input"
                value={formData.paidAmount}
                onChange={handleChange}
                min="0"
                step="0.01"
              />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Due Date</label>
            <input
              type="date"
              name="dueDate"
              className="input"
              value={formData.dueDate}
              onChange={handleChange}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Assigned To</label>
            <select
              name="assignedTo"
              className="form-select"
              value={formData.assignedTo}
              onChange={handleChange}
            >
              <option value="">Select Employee</option>
              {employees.map(emp => (
                <option key={emp._id} value={emp._id}>{emp.name}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Notes</label>
            <textarea
              name="notes"
              className="form-textarea"
              value={formData.notes}
              onChange={handleChange}
            />
          </div>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : progress ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default WorkProgressModal;

