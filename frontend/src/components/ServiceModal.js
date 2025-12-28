import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FiX } from 'react-icons/fi';

const ServiceModal = ({ service, companyId, onClose }) => {
  const [formData, setFormData] = useState({
    serviceType: '',
    frequency: 'monthly',
    duration: 'Per Month',
    rate: 0,
    startDate: new Date().toISOString().split('T')[0],
    isActive: true
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (service) {
      setFormData({
        serviceType: service.serviceType || '',
        frequency: service.frequency || 'monthly',
        duration: service.duration || 'Per Month',
        rate: service.rate || 0,
        startDate: service.startDate ? new Date(service.startDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
        isActive: service.isActive !== undefined ? service.isActive : true
      });
    }
  }, [service]);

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
      if (service) {
        await axios.put(`/services/${companyId}/${service._id}`, formData);
        toast.success('Service updated successfully!');
      } else {
        await axios.post(`/services/company/${companyId}`, formData);
        toast.success('Service added successfully!');
      }
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error saving service');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{service ? 'Edit Service' : 'Add Service'}</h2>
          <button className="modal-close" onClick={onClose}>
            <FiX />
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Service Type *</label>
            <select
              name="serviceType"
              className="form-select"
              value={formData.serviceType}
              onChange={handleChange}
              required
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
              <option value="GST">GST</option>
              <option value="IT">IT</option>
              <option value="TALLY">TALLY</option>
              <option value="GSTR9">GSTR9</option>
              <option value="ALL SERVICES">ALL SERVICES</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Duration *</label>
            <select
              name="duration"
              className="form-select"
              value={formData.duration}
              onChange={handleChange}
              required
            >
              <option value="Per Month">Per Month</option>
              <option value="Per Year">Per Year</option>
              <option value="III Months Once">III Months Once</option>
              <option value="AS PER REQUIREMENT">AS PER REQUIREMENT</option>
              <option value="temporary">Temporary</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Rate (₹) *</label>
            <input
              type="number"
              name="rate"
              className="input"
              value={formData.rate}
              onChange={handleChange}
              min="0"
              step="0.01"
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Frequency *</label>
            <select
              name="frequency"
              className="form-select"
              value={formData.frequency}
              onChange={handleChange}
              required
            >
              <option value="monthly">Monthly</option>
              <option value="quarterly">Quarterly</option>
              <option value="yearly">Yearly</option>
              <option value="as_needed">As Needed</option>
              <option value="per_month">Per Month</option>
              <option value="per_year">Per Year</option>
              <option value="iii_months_once">III Months Once</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Start Date *</label>
            <input
              type="date"
              name="startDate"
              className="input"
              value={formData.startDate}
              onChange={handleChange}
              required
            />
          </div>
          {service && (
            <div className="form-group">
              <label className="form-label">Status</label>
              <select
                name="isActive"
                className="form-select"
                value={formData.isActive}
                onChange={(e) => setFormData({ ...formData, isActive: e.target.value === 'true' })}
              >
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>
            </div>
          )}
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : service ? 'Update' : 'Add'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ServiceModal;

