import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FiDownload, FiFolder, FiFile } from 'react-icons/fi';
import { format } from 'date-fns';

const EmployeeVault = () => {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('all');

  useEffect(() => {
    fetchFiles();
  }, [category]);

  const fetchFiles = async () => {
    try {
      const params = category !== 'all' ? { category } : {};
      const response = await axios.get('/vault', { params });
      setFiles(response.data.data);
    } catch (error) {
      toast.error('Error fetching files');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (fileId, fileName) => {
    try {
      const response = await axios.get(`/vault/${fileId}/download`, {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('File downloaded successfully!');
    } catch (error) {
      toast.error('Error downloading file');
    }
  };

  if (loading) {
    return <div className="loading"><div className="spinner"></div></div>;
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Common Vault</h1>
        <p className="page-subtitle">Access shared files and documents</p>
      </div>

      <div className="card" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <label className="form-label" style={{ margin: 0 }}>Category:</label>
          <select className="form-select" value={category} onChange={(e) => setCategory(e.target.value)} style={{ width: '200px' }}>
            <option value="all">All Categories</option>
            <option value="general">General</option>
            <option value="company">Company</option>
            <option value="service">Service</option>
            <option value="financial">Financial</option>
            <option value="legal">Legal</option>
            <option value="other">Other</option>
          </select>
        </div>
      </div>

      <div className="card">
        {files.length === 0 ? (
          <div className="empty-state">
            <FiFolder className="empty-state-icon" />
            <div className="empty-state-text">No files found</div>
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>File Name</th>
                <th>Category</th>
                <th>Company</th>
                <th>Uploaded By</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {files.map((file) => (
                <tr key={file._id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <FiFile />
                      {file.originalName}
                    </div>
                  </td>
                  <td>
                    <span className="badge badge-info">{file.category}</span>
                  </td>
                  <td>{file.company?.name || '-'}</td>
                  <td>{file.uploadedBy?.name || '-'}</td>
                  <td>{format(new Date(file.createdAt), 'MMM dd, yyyy')}</td>
                  <td>
                    <button
                      className="btn btn-outline"
                      onClick={() => handleDownload(file._id, file.originalName)}
                      style={{ fontSize: '0.75rem', padding: '0.5rem 1rem' }}
                    >
                      <FiDownload /> Download
                    </button>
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

export default EmployeeVault;

