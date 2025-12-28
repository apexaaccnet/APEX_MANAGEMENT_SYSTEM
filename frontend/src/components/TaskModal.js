import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FiX } from 'react-icons/fi';

const TaskModal = ({ task, employees, companies, onClose }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    assignedTo: '',
    company: '',
    service: '',
    dueDate: '',
    priority: 'medium',
    status: 'pending'
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (task) {
      setFormData({
        title: task.title || '',
        description: task.description || '',
        assignedTo: task.assignedTo?._id || '',
        company: task.company?._id || '',
        service: task.service || '',
        dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '',
        priority: task.priority || 'medium',
        status: task.status || 'pending'
      });
    }
  }, [task]);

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
      if (task) {
        await axios.put(`/tasks/${task._id}`, formData);
        toast.success('Task updated successfully!');
      } else {
        await axios.post('/tasks', formData);
        toast.success('Task assigned successfully!');
      }
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error saving task');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{task ? 'Edit Task' : 'Assign Task'}</h2>
          <button className="modal-close" onClick={onClose}>
            <FiX />
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Title *</label>
            <input
              type="text"
              name="title"
              className="input"
              value={formData.title}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              name="description"
              className="form-textarea"
              value={formData.description}
              onChange={handleChange}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Assign To *</label>
            <select
              name="assignedTo"
              className="form-select"
              value={formData.assignedTo}
              onChange={handleChange}
              required
            >
              <option value="">Select Employee</option>
              {employees.map(emp => (
                <option key={emp._id} value={emp._id}>{emp.name} ({emp.employeeId})</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Company</label>
            <select
              name="company"
              className="form-select"
              value={formData.company}
              onChange={handleChange}
            >
              <option value="">Select Company</option>
              {companies.map(comp => (
                <option key={comp._id} value={comp._id}>{comp.name}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Service</label>
            <select
              name="service"
              className="form-select"
              value={formData.service}
              onChange={handleChange}
            >
              <option value="">Select Service</option>
              <option value="GST FILING">GST FILING</option>
              <option value="TDS COMPLIANCE">TDS COMPLIANCE</option>
              <option value="IT FILLING">IT FILLING</option>
              <option value="DATA ENTRY">DATA ENTRY</option>
              <option value="ESI PF COMPLIANCE">ESI PF COMPLIANCE</option>
              <option value="GST NOTICE">GST NOTICE</option>
              <option value="IT SCRUTINY">IT SCRUTINY</option>
              <option value="MCA SERVICES">MCA SERVICES</option>
              <option value="INTERNAL AUDIT">INTERNAL AUDIT</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Due Date *</label>
            <input
              type="date"
              name="dueDate"
              className="input"
              value={formData.dueDate}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Priority</label>
            <select
              name="priority"
              className="form-select"
              value={formData.priority}
              onChange={handleChange}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>
          {task && (
            <div className="form-group">
              <label className="form-label">Status</label>
              <select
                name="status"
                className="form-select"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="pending">Pending</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          )}
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : task ? 'Update' : 'Assign'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskModal;

