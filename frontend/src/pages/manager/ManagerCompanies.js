import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FiPlus, FiEdit, FiTrash2, FiArrowLeft, FiDollarSign } from 'react-icons/fi';
import CompanyModal from '../../components/CompanyModal';
import ServiceModal from '../../components/ServiceModal';
import WorkProgressModal from '../../components/WorkProgressModal';
import PaymentModal from '../../components/PaymentModal';

const ManagerCompanies = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [companies, setCompanies] = useState([]);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [services, setServices] = useState([]);
  const [workProgress, setWorkProgress] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [companyModalOpen, setCompanyModalOpen] = useState(false);
  const [serviceModalOpen, setServiceModalOpen] = useState(false);
  const [workProgressModalOpen, setWorkProgressModalOpen] = useState(false);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [selectedWorkProgress, setSelectedWorkProgress] = useState(null);

  useEffect(() => {
    fetchCompanies();
    if (id) {
      fetchCompanyDetails();
    } else {
      setSelectedCompany(null);
      setServices([]);
      setWorkProgress([]);
    }
  }, [id]);

  const fetchCompanies = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/companies');
      setCompanies(response.data.data);
    } catch (error) {
      console.error('Error fetching companies:', error);
      toast.error(error.response?.data?.message || 'Error fetching companies');
    } finally {
      setLoading(false);
    }
  };

  const fetchCompanyDetails = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const [companyRes, servicesRes, progressRes, employeesRes] = await Promise.all([
        axios.get(`/companies/${id}`),
        axios.get(`/services/company/${id}`),
        axios.get('/work-progress', { params: { company: id } }),
        axios.get('/users/employees')
      ]);
      setSelectedCompany(companyRes.data.data);
      setServices(servicesRes.data.data);
      setWorkProgress(progressRes.data.data);
      setEmployees(employeesRes.data.data);
    } catch (error) {
      console.error('Error fetching company details:', error);
      toast.error('Error fetching company details');
    } finally {
      setLoading(false);
    }
  };

  const handleCompanyClick = (companyId) => {
    navigate(`/manager/companies/${companyId}`);
  };

  const handleBack = () => {
    navigate('/manager/companies');
    setSelectedCompany(null);
  };

  const handleDelete = async (companyId) => {
    if (!window.confirm('Are you sure you want to delete this company?')) return;
    
    try {
      await axios.delete(`/companies/${companyId}`);
      toast.success('Company deleted successfully!');
      fetchCompanies();
    } catch (error) {
      toast.error('Error deleting company');
    }
  };

  const handleServiceDelete = async (serviceId) => {
    if (!window.confirm('Are you sure you want to deactivate this service?')) return;
    
    try {
      await axios.delete(`/services/${id}/${serviceId}`);
      toast.success('Service deactivated successfully!');
      fetchCompanyDetails();
    } catch (error) {
      toast.error('Error deactivating service');
    }
  };

  const handleCloseModals = () => {
    setCompanyModalOpen(false);
    setServiceModalOpen(false);
    setWorkProgressModalOpen(false);
    setPaymentModalOpen(false);
    setSelectedService(null);
    setSelectedWorkProgress(null);
    fetchCompanies();
    if (id) {
      fetchCompanyDetails();
    }
  };

  if (loading && !selectedCompany) {
    return <div className="loading"><div className="spinner"></div></div>;
  }

  // Show company details view
  if (id) {
    if (!selectedCompany) {
      return <div className="loading"><div className="spinner"></div></div>;
    }
    return (
      <div>
        <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <button className="btn btn-outline" onClick={handleBack} style={{ marginBottom: '1rem' }}>
              <FiArrowLeft /> Back to Companies
            </button>
            <h1 className="page-title">{selectedCompany.name}</h1>
            <p className="page-subtitle">Company services and payment details</p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button className="btn btn-primary" onClick={() => setServiceModalOpen(true)}>
              <FiPlus /> Add Service
            </button>
            <button className="btn btn-secondary" onClick={() => setWorkProgressModalOpen(true)}>
              <FiPlus /> Add Work Progress
            </button>
            <button className="btn btn-secondary" onClick={() => setPaymentModalOpen(true)}>
              <FiDollarSign /> Update Payment
            </button>
          </div>
        </div>

        {/* Company Info Card */}
        <div className="card" style={{ marginBottom: '2rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>Company Information</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
            <div>
              <strong>GST Number:</strong> {selectedCompany.gstNumber || '-'}
            </div>
            <div>
              <strong>Contact Person:</strong> {selectedCompany.contactPerson || '-'}
            </div>
            <div>
              <strong>Email:</strong> {selectedCompany.email || '-'}
            </div>
            <div>
              <strong>Phone:</strong> {selectedCompany.phone || '-'}
            </div>
            <div>
              <strong>Payment Status:</strong>{' '}
              <span className={`badge badge-${selectedCompany.paymentDetails?.paymentStatus === 'paid' ? 'success' : selectedCompany.paymentDetails?.paymentStatus === 'overdue' ? 'danger' : 'warning'}`}>
                {selectedCompany.paymentDetails?.paymentStatus || 'pending'}
              </span>
            </div>
            <div>
              <strong>Monthly Amount:</strong> ₹{selectedCompany.paymentDetails?.monthlyAmount?.toLocaleString() || 0}
            </div>
          </div>
        </div>

        {/* Services Section */}
        <div className="card" style={{ marginBottom: '2rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>Services</h3>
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
                  <th>Rate (₹)</th>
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
                          onClick={() => {
                            setSelectedService(service);
                            setServiceModalOpen(true);
                          }}
                          style={{ fontSize: '0.75rem', padding: '0.5rem' }}
                        >
                          <FiEdit />
                        </button>
                        {service.isActive && (
                          <button
                            className="btn btn-outline"
                            onClick={() => handleServiceDelete(service._id)}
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

        {/* Work Progress Section */}
        <div className="card">
          <h3 style={{ marginBottom: '1rem' }}>Work Progress</h3>
          {workProgress.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-text">No work progress records found</div>
            </div>
          ) : (
            <table className="table">
              <thead>
                <tr>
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
                      <button
                        className="btn btn-outline"
                        onClick={() => {
                          setSelectedWorkProgress(progress);
                          setWorkProgressModalOpen(true);
                        }}
                        style={{ fontSize: '0.75rem', padding: '0.5rem' }}
                      >
                        <FiEdit />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {serviceModalOpen && (
          <ServiceModal
            service={selectedService}
            companyId={id}
            onClose={handleCloseModals}
          />
        )}

        {workProgressModalOpen && (
          <WorkProgressModal
            progress={selectedWorkProgress}
            companies={[selectedCompany]}
            employees={employees}
            onClose={handleCloseModals}
          />
        )}

        {paymentModalOpen && (
          <PaymentModal
            company={selectedCompany}
            onClose={handleCloseModals}
          />
        )}
      </div>
    );
  }

  // Show companies list view
  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="page-title">Companies</h1>
          <p className="page-subtitle">Manage company information and services</p>
        </div>
        <button className="btn btn-primary" onClick={() => setCompanyModalOpen(true)}>
          <FiPlus /> Add Company
        </button>
      </div>

      <div className="card">
        {companies.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-text">No companies found</div>
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Company Name</th>
                <th>GST Number</th>
                <th>Contact Person</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Services</th>
                <th>Total Rate</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {companies.map((company) => (
                <tr key={company._id} style={{ cursor: 'pointer' }} onClick={() => handleCompanyClick(company._id)}>
                  <td><strong>{company.name}</strong></td>
                  <td>{company.gstNumber || '-'}</td>
                  <td>{company.contactPerson || '-'}</td>
                  <td>{company.email || '-'}</td>
                  <td>{company.phone || '-'}</td>
                  <td>
                    {company.services?.filter(s => s.isActive).map(s => s.serviceType).join(', ') || '-'}
                  </td>
                  <td>
                    ₹{company.services?.filter(s => s.isActive).reduce((sum, s) => sum + (s.rate || 0), 0).toLocaleString() || 0}
                  </td>
                  <td onClick={(e) => e.stopPropagation()}>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        className="btn btn-outline"
                        onClick={() => {
                          setSelectedCompany(company);
                          setCompanyModalOpen(true);
                        }}
                        style={{ fontSize: '0.75rem', padding: '0.5rem' }}
                      >
                        <FiEdit />
                      </button>
                      <button
                        className="btn btn-outline"
                        onClick={() => handleDelete(company._id)}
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

      {companyModalOpen && (
        <CompanyModal
          company={selectedCompany}
          onClose={handleCloseModals}
        />
      )}
    </div>
  );
};

export default ManagerCompanies;
