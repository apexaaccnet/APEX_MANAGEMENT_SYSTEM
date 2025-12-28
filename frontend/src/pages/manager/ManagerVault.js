import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FiUpload, FiDownload, FiTrash2, FiFolder, FiX } from 'react-icons/fi';
import { format } from 'date-fns';

const ManagerVault = () => {
  const [files, setFiles] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploadModal, setUploadModal] = useState(false);
  const [uploadData, setUploadData] = useState({
    file: null,
    company: '',
    category: 'general',
    description: '',
    accessLevel: 'all'
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [filesRes, companiesRes] = await Promise.all([
        axios.get('/vault'),
        axios.get('/companies')
      ]);
      setFiles(filesRes.data.data);
      setCompanies(companiesRes.data.data);
    } catch (error) {
      toast.error('Error fetching data');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    setUploadData({ ...uploadData, file: e.target.files[0] });
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!uploadData.file) {
      toast.error('Please select a file');
      return;
    }

    const formData = new FormData();
    formData.append('file', uploadData.file);
    formData.append('company', uploadData.company);
    formData.append('category', uploadData.category);
    formData.append('description', uploadData.description);
    formData.append('accessLevel', uploadData.accessLevel);

    try {
      await axios.post('/vault/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('File uploaded successfully!');
      setUploadModal(false);
      setUploadData({
        file: null,
        company: '',
        category: 'general',
        description: '',
        accessLevel: 'all'
      });
      fetchData();
    } catch (error) {
      toast.error('Error uploading file');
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

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this file?')) return;
    
    try {
      await axios.delete(`/vault/${id}`);
      toast.success('File deleted successfully!');
      fetchData();
    } catch (error) {
      toast.error('Error deleting file');
    }
  };

  if (loading) {
    return <div className="loading"><div className="spinner"></div></div>;
  }

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="page-title">Common Vault</h1>
          <p className="page-subtitle">Manage shared files and documents</p>
        </div>
        <button className="btn btn-primary" onClick={() => setUploadModal(true)}>
          <FiUpload /> Upload File
        </button>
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
                  <td>{file.originalName}</td>
                  <td>
                    <span className="badge badge-info">{file.category}</span>
                  </td>
                  <td>{file.company?.name || '-'}</td>
                  <td>{file.uploadedBy?.name || '-'}</td>
                  <td>{format(new Date(file.createdAt), 'MMM dd, yyyy')}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        className="btn btn-outline"
                        onClick={() => handleDownload(file._id, file.originalName)}
                        style={{ fontSize: '0.75rem', padding: '0.5rem' }}
                      >
                        <FiDownload />
                      </button>
                      <button
                        className="btn btn-outline"
                        onClick={() => handleDelete(file._id)}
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

      {uploadModal && (
        <div className="modal-overlay" onClick={() => setUploadModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Upload File</h2>
              <button className="modal-close" onClick={() => setUploadModal(false)}>
                <FiX />
              </button>
            </div>
            <form onSubmit={handleUpload}>
              <div className="form-group">
                <label className="form-label">File *</label>
                <input
                  type="file"
                  className="input"
                  onChange={handleFileChange}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Company</label>
                <select
                  className="form-select"
                  value={uploadData.company}
                  onChange={(e) => setUploadData({ ...uploadData, company: e.target.value })}
                >
                  <option value="">Select Company</option>
                  {companies.map(comp => (
                    <option key={comp._id} value={comp._id}>{comp.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select
                  className="form-select"
                  value={uploadData.category}
                  onChange={(e) => setUploadData({ ...uploadData, category: e.target.value })}
                >
                  <option value="general">General</option>
                  <option value="company">Company</option>
                  <option value="service">Service</option>
                  <option value="financial">Financial</option>
                  <option value="legal">Legal</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  className="form-textarea"
                  value={uploadData.description}
                  onChange={(e) => setUploadData({ ...uploadData, description: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Access Level</label>
                <select
                  className="form-select"
                  value={uploadData.accessLevel}
                  onChange={(e) => setUploadData({ ...uploadData, accessLevel: e.target.value })}
                >
                  <option value="all">All</option>
                  <option value="employee">Employee</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
                <button type="button" className="btn btn-outline" onClick={() => setUploadModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Upload
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManagerVault;

