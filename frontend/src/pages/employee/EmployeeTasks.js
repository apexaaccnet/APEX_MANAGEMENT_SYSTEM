import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FiCheckSquare, FiClock, FiAlertCircle } from 'react-icons/fi';
import { format } from 'date-fns';

const EmployeeTasks = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchTasks();
  }, [filter]);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const params = filter !== 'all' ? { status: filter } : {};
      const response = await axios.get('/tasks', { params });
      setTasks(response.data.data || []);
    } catch (error) {
      console.error('Error fetching tasks:', error);
      toast.error(error.response?.data?.message || 'Error fetching tasks');
      setTasks([]);
    } finally {
      setLoading(false);
    }
  };

  const updateTaskStatus = async (taskId, status) => {
    try {
      await axios.put(`/tasks/${taskId}`, { status });
      toast.success('Task updated successfully!');
      fetchTasks();
    } catch (error) {
      toast.error('Error updating task');
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'urgent': return 'danger';
      case 'high': return 'warning';
      case 'medium': return 'info';
      default: return 'success';
    }
  };

  if (loading) {
    return <div className="loading"><div className="spinner"></div></div>;
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">My Tasks</h1>
        <p className="page-subtitle">View and manage your assigned tasks</p>
      </div>

      <div className="card" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <label className="form-label" style={{ margin: 0 }}>Filter:</label>
            <select className="form-select" value={filter} onChange={(e) => setFilter(e.target.value)} style={{ width: '200px' }}>
              <option value="all">All Tasks</option>
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>
          <button className="btn btn-outline" onClick={fetchTasks} style={{ fontSize: '0.875rem' }}>
            Refresh
          </button>
        </div>
      </div>

      <div className="card">
        {tasks.length === 0 ? (
          <div className="empty-state">
            <FiCheckSquare className="empty-state-icon" />
            <div className="empty-state-text">No tasks found</div>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '1rem' }}>
            {tasks.map((task) => (
              <div key={task._id} style={{ 
                padding: '1.5rem', 
                border: '1px solid var(--border)', 
                borderRadius: '0.5rem',
                background: task.status === 'completed' ? '#f9fafb' : 'white'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '0.5rem' }}>
                  <div>
                    <h4 style={{ marginBottom: '0.25rem' }}>{task.title}</h4>
                    {task.description && <p style={{ color: 'var(--gray)', fontSize: '0.875rem' }}>{task.description}</p>}
                  </div>
                  <span className={`badge badge-${getPriorityColor(task.priority)}`}>
                    {task.priority}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
                  {task.company && (
                    <span style={{ fontSize: '0.875rem', color: 'var(--gray)' }}>
                      Company: {task.company.name}
                    </span>
                  )}
                  {task.service && (
                    <span style={{ fontSize: '0.875rem', color: 'var(--gray)' }}>
                      Service: {task.service}
                    </span>
                  )}
                  <span style={{ fontSize: '0.875rem', color: 'var(--gray)' }}>
                    <FiClock /> Due: {format(new Date(task.dueDate), 'MMM dd, yyyy')}
                  </span>
                  <span className={`badge badge-${task.status === 'completed' ? 'success' : task.status === 'in-progress' ? 'info' : 'warning'}`}>
                    {task.status}
                  </span>
                </div>
                {task.status !== 'completed' && (
                  <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem' }}>
                    {task.status === 'pending' && (
                      <button 
                        className="btn btn-primary" 
                        onClick={() => updateTaskStatus(task._id, 'in-progress')}
                        style={{ fontSize: '0.75rem', padding: '0.5rem 1rem' }}
                      >
                        Start Task
                      </button>
                    )}
                    {task.status === 'in-progress' && (
                      <button 
                        className="btn btn-secondary" 
                        onClick={() => updateTaskStatus(task._id, 'completed')}
                        style={{ fontSize: '0.75rem', padding: '0.5rem 1rem' }}
                      >
                        Mark Complete
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default EmployeeTasks;

