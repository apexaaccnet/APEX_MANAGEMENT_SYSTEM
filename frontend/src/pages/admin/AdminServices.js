import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FiFileText, FiAlertCircle } from 'react-icons/fi';
import { format } from 'date-fns';

const AdminServices = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMonthlyServices();
  }, []);

  const fetchMonthlyServices = async () => {
    try {
      const response = await axios.get('/services/monthly');
      setServices(response.data.data);
    } catch (error) {
      toast.error('Error fetching services');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading"><div className="spinner"></div></div>;
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Monthly Services</h1>
        <p className="page-subtitle">Services due this month</p>
      </div>

      <div className="card">
        {services.length === 0 ? (
          <div className="empty-state">
            <FiFileText className="empty-state-icon" />
            <div className="empty-state-text">No services due this month</div>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '1rem' }}>
            {services.map((item, index) => (
              <div key={index} style={{ 
                padding: '1.5rem', 
                border: '1px solid var(--border)', 
                borderRadius: '0.5rem',
                background: 'white'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                  <div>
                    <h4 style={{ marginBottom: '0.5rem' }}>{item.company.name}</h4>
                    <p style={{ color: 'var(--gray)', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
                      GST: {item.company.gstNumber || 'N/A'}
                    </p>
                    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                      <span className="badge badge-info">{item.service.type}</span>
                      <span className="badge badge-warning">{item.service.frequency}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminServices;

