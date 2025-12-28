import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FiPlus, FiEdit, FiTrash2 } from 'react-icons/fi';
import TaskModal from '../../components/TaskModal';

const AdminTasks = () => {
  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchData();
  }, [filter]);

  const fetchData = async () => {
    try {
      const [tasksRes, employeesRes, companiesRes] = await Promise.all([
        axios.get('/tasks', filter !== 'all' ? { params: { status: filter } } : {}),
        axios.get('/users/employees'),
        axios.get('/companies')
      ]);
      setTasks(tasksRes.data.data);
      setEmployees(employeesRes.data.data);
      setCompanies(companiesRes.data.data);
    } catch (error) {
      toast.error('Error fetching data');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    
    try {
      await axios.delete(`/tasks/${id}`);
      toast.success('Task deleted successfully!');
      fetchData();
    } catch (error) {
      toast.error('Error deleting task');
    }
  };

  const handleEdit = (task) => {
    setSelectedTask(task);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedTask(null);
    fetchData();
  };

  if (loading) {
    return <div className="loading"><div className="spinner"></div></div>;
  }

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="page-title">Tasks</h1>
          <p className="page-subtitle">Assign and manage tasks</p>
        </div>
        <button className="btn btn-primary" onClick={() => setModalOpen(true)}>
          <FiPlus /> Assign Task
        </button>
      </div>

      <div className="card" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <label className="form-label" style={{ margin: 0 }}>Filter:</label>
          <select className="form-select" value={filter} onChange={(e) => setFilter(e.target.value)} style={{ width: '200px' }}>
            <option value="all">All Tasks</option>
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </div>

      <div className="card">
        {tasks.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-text">No tasks found</div>
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Assigned To</th>
                <th>Company</th>
                <th>Service</th>
                <th>Due Date</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((task) => (
                <tr key={task._id}>
                  <td>{task.title}</td>
                  <td>{task.assignedTo?.name}</td>
                  <td>{task.company?.name || '-'}</td>
                  <td>{task.service || '-'}</td>
                  <td>{new Date(task.dueDate).toLocaleDateString()}</td>
                  <td>
                    <span className={`badge badge-${task.priority === 'urgent' ? 'danger' : task.priority === 'high' ? 'warning' : 'info'}`}>
                      {task.priority}
                    </span>
                  </td>
                  <td>
                    <span className={`badge badge-${task.status === 'completed' ? 'success' : task.status === 'in-progress' ? 'info' : 'warning'}`}>
                      {task.status}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        className="btn btn-outline"
                        onClick={() => handleEdit(task)}
                        style={{ fontSize: '0.75rem', padding: '0.5rem' }}
                      >
                        <FiEdit />
                      </button>
                      <button
                        className="btn btn-outline"
                        onClick={() => handleDelete(task._id)}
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
        <TaskModal
          task={selectedTask}
          employees={employees}
          companies={companies}
          onClose={handleCloseModal}
        />
      )}
    </div>
  );
};

export default AdminTasks;

