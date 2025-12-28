import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FiEdit, FiDollarSign } from 'react-icons/fi';
import PaymentModal from '../../components/PaymentModal';

const ManagerPayments = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState(null);

  useEffect(() => {
    fetchCompanies();
  }, []);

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

  const handleEdit = (company) => {
    setSelectedCompany(company);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedCompany(null);
    fetchCompanies();
  };

  if (loading) {
    return <div className="loading"><div className="spinner"></div></div>;
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Payments</h1>
        <p className="page-subtitle">Manage company payments and billing</p>
      </div>

      <div className="card">
        {companies.length === 0 ? (
          <div className="empty-state">
            <FiDollarSign className="empty-state-icon" />
            <div className="empty-state-text">No companies found</div>
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Company Name</th>
                <th>Monthly Amount</th>
                <th>Last Payment</th>
                <th>Next Payment</th>
                <th>Payment Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {companies.map((company) => (
                <tr key={company._id}>
                  <td>{company.name}</td>
                  <td>₹{company.paymentDetails?.monthlyAmount?.toLocaleString() || 0}</td>
                  <td>
                    {company.paymentDetails?.lastPaymentDate
                      ? new Date(company.paymentDetails.lastPaymentDate).toLocaleDateString()
                      : '-'}
                  </td>
                  <td>
                    {company.paymentDetails?.nextPaymentDate
                      ? new Date(company.paymentDetails.nextPaymentDate).toLocaleDateString()
                      : '-'}
                  </td>
                  <td>
                    <span className={`badge badge-${company.paymentDetails?.paymentStatus === 'paid' ? 'success' : company.paymentDetails?.paymentStatus === 'overdue' ? 'danger' : 'warning'}`}>
                      {company.paymentDetails?.paymentStatus || 'pending'}
                    </span>
                  </td>
                  <td>
                    <button
                      className="btn btn-outline"
                      onClick={() => handleEdit(company)}
                      style={{ fontSize: '0.75rem', padding: '0.5rem' }}
                    >
                      <FiEdit /> Update Payment
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modalOpen && (
        <PaymentModal
          company={selectedCompany}
          onClose={handleCloseModal}
        />
      )}
    </div>
  );
};

export default ManagerPayments;

