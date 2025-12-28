import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FiX } from 'react-icons/fi';

const PaymentModal = ({ company, onClose }) => {
  const [formData, setFormData] = useState({
    monthlyAmount: 0,
    lastPaymentDate: '',
    nextPaymentDate: '',
    paymentStatus: 'pending'
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (company?.paymentDetails) {
      setFormData({
        monthlyAmount: company.paymentDetails.monthlyAmount || 0,
        lastPaymentDate: company.paymentDetails.lastPaymentDate
          ? new Date(company.paymentDetails.lastPaymentDate).toISOString().split('T')[0]
          : '',
        nextPaymentDate: company.paymentDetails.nextPaymentDate
          ? new Date(company.paymentDetails.nextPaymentDate).toISOString().split('T')[0]
          : '',
        paymentStatus: company.paymentDetails.paymentStatus || 'pending'
      });
    }
  }, [company]);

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
      await axios.put(`/companies/${company._id}`, {
        paymentDetails: formData
      });
      toast.success('Payment details updated successfully!');
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error updating payment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Update Payment - {company?.name}</h2>
          <button className="modal-close" onClick={onClose}>
            <FiX />
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Monthly Amount (₹)</label>
            <input
              type="number"
              name="monthlyAmount"
              className="input"
              value={formData.monthlyAmount}
              onChange={handleChange}
              min="0"
              step="0.01"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Last Payment Date</label>
            <input
              type="date"
              name="lastPaymentDate"
              className="input"
              value={formData.lastPaymentDate}
              onChange={handleChange}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Next Payment Date</label>
            <input
              type="date"
              name="nextPaymentDate"
              className="input"
              value={formData.nextPaymentDate}
              onChange={handleChange}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Payment Status</label>
            <select
              name="paymentStatus"
              className="form-select"
              value={formData.paymentStatus}
              onChange={handleChange}
            >
              <option value="paid">Paid</option>
              <option value="pending">Pending</option>
              <option value="overdue">Overdue</option>
            </select>
          </div>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Updating...' : 'Update'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PaymentModal;

