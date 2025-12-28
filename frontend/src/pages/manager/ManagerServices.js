import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FiPlus, FiEdit, FiTrash2 } from 'react-icons/fi';
import ServiceModal from '../../components/ServiceModal';

const ManagerServices = () => {
  const [companies, setCompanies] = useState([]);
  const [selectedCompany, setSelectedCompany] = useState('');
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState(null);

  useEffect(() => {
    fetchCompanies();
  }, []);

  useEffect(() => {
    if (selectedCompany) {
      fetchServices();
    } else {
      setServices([]);
    }
  }, [selectedCompany]);

  const fetchCompanies = async () => {
    try {
      const response = await axios.get('/companies');
      setCompanies(response.data.data);
    } catch (error) {
      toast.error('Error fetching companies');
    } finally {
      setLoading(false);
    }
  };

  const fetchServices = async () => {
    try {
      const response = await axios.get(`/services/company/${selectedCompany}`);
      setServices(response.data.data);
    } catch (error) {
      toast.error('Error fetching services');
    }
  };

  const handleDelete = async (serviceId) => {
    if (!window.confirm('Are you sure you want to deactivate this service?')) return;
    
    try {
      await axios.delete(`/services/${selectedCompany}/${serviceId}`);
      toast.success('Service deactivated successfully!');
      fetchServices();
    } catch (error) {
      toast.error('Error deactivating service');
    }
  };

  const handleEdit = (service) => {
    setSelectedService({ ...service, companyId: selectedCompany });
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedService(null);
    fetchServices();
  };

  if (loading) {
    return <div className="loading"><div className="spinner"></div></div>;
  }

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="page-title">Services</h1>
          <p className="page-subtitle">Manage company services</p>
        </div>
        {selectedCompany && (
          <button className="btn btn-primary" onClick={() => setModalOpen(true)}>
            <FiPlus /> Add Service
          </button>
        )}
      </div>

      <div className="card" style={{ marginBottom: '2rem' }}>
        <div className="form-group">
          <label className="form-label">Select Company</label>
          <select
            className="form-select"
            value={selectedCompany}
            onChange={(e) => setSelectedCompany(e.target.value)}
          >
            <option value="">Select a company</option>
            {companies.map(comp => (
              <option key={comp._id} value={comp._id}>{comp.name}</option>
            ))}
          </select>
        </div>
      </div>

      {selectedCompany && (
        <div className="card">
          {services.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-text">No services found for this company</div>
            </div>
          ) : (
            <table className="table">
              <thead>
                <tr>
                <th>Service Type</th>
                <th>Duration</th>
                <th>Rate</th>
                <th>Frequency</th>
                <th>Start Date</th>
                <th>Status</th>
                <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {services.map((service) => (
                  <tr key={service._id}>
                    <td>{service.serviceType}</td>
                    <td>{service.duration || '-'}</td>
                    <td>₹{service.rate?.toLocaleString() || 0}</td>
                    <td>
                      <span className="badge badge-info">{service.frequency}</span>
                    </td>
                    <td>{new Date(service.startDate).toLocaleDateString()}</td>
                    <td>
                      <span className={`badge badge-${service.isActive ? 'success' : 'danger'}`}>
                        {service.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button
                          className="btn btn-outline"
                          onClick={() => handleEdit(service)}
                          style={{ fontSize: '0.75rem', padding: '0.5rem' }}
                        >
                          <FiEdit />
                        </button>
                        {service.isActive && (
                          <button
                            className="btn btn-outline"
                            onClick={() => handleDelete(service._id)}
                            style={{ fontSize: '0.75rem', padding: '0.5rem' }}
                          >
                            <FiTrash2 />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {modalOpen && (
        <ServiceModal
          service={selectedService}
          companyId={selectedCompany}
          onClose={handleCloseModal}
        />
      )}
    </div>
  );
};

export default ManagerServices;

