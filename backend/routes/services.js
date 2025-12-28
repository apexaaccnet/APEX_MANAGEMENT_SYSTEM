const express = require('express');
const router = express.Router();
const Company = require('../models/Company');
const { protect, authorize } = require('../middleware/auth');

// @route   GET /api/services/company/:companyId
// @desc    Get services for a company
// @access  Private/Admin, Manager
router.get('/company/:companyId', protect, authorize('admin', 'manager'), async (req, res) => {
  try {
    const company = await Company.findById(req.params.companyId);

    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found'
      });
    }

    res.json({
      success: true,
      data: company.services
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error fetching services',
      error: error.message
    });
  }
});

// @route   POST /api/services/company/:companyId
// @desc    Add service to company
// @access  Private/Admin, Manager
router.post('/company/:companyId', protect, authorize('admin', 'manager'), async (req, res) => {
  try {
    const company = await Company.findById(req.params.companyId);

    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found'
      });
    }

    const { serviceType, frequency, duration, rate, startDate } = req.body;

    // Check if service already exists
    const existingService = company.services.find(
      s => s.serviceType === serviceType && s.isActive
    );

    if (existingService) {
      return res.status(400).json({
        success: false,
        message: 'This service already exists for this company'
      });
    }

    company.services.push({
      serviceType,
      frequency: frequency || 'monthly',
      duration: duration || 'Per Month',
      rate: rate || 0,
      startDate: startDate || new Date(),
      isActive: true
    });

    company.updatedBy = req.user._id;
    await company.save();

    res.status(201).json({
      success: true,
      message: 'Service added successfully',
      data: company.services[company.services.length - 1]
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error adding service',
      error: error.message
    });
  }
});

// @route   PUT /api/services/:companyId/:serviceId
// @desc    Update service
// @access  Private/Admin, Manager
router.put('/:companyId/:serviceId', protect, authorize('admin', 'manager'), async (req, res) => {
  try {
    const company = await Company.findById(req.params.companyId);

    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found'
      });
    }

    const service = company.services.id(req.params.serviceId);
    if (!service) {
      return res.status(404).json({
        success: false,
        message: 'Service not found'
      });
    }

    Object.assign(service, req.body);
    company.updatedBy = req.user._id;
    await company.save();

    res.json({
      success: true,
      message: 'Service updated successfully',
      data: service
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error updating service',
      error: error.message
    });
  }
});

// @route   DELETE /api/services/:companyId/:serviceId
// @desc    Delete service (deactivate)
// @access  Private/Admin, Manager
router.delete('/:companyId/:serviceId', protect, authorize('admin', 'manager'), async (req, res) => {
  try {
    const company = await Company.findById(req.params.companyId);

    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found'
      });
    }

    const service = company.services.id(req.params.serviceId);
    if (!service) {
      return res.status(404).json({
        success: false,
        message: 'Service not found'
      });
    }

    service.isActive = false;
    company.updatedBy = req.user._id;
    await company.save();

    res.json({
      success: true,
      message: 'Service deactivated successfully'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error deactivating service',
      error: error.message
    });
  }
});

// @route   GET /api/services/monthly
// @desc    Get all services due this month
// @access  Private/Admin
router.get('/monthly', protect, authorize('admin'), async (req, res) => {
  try {
    const companies = await Company.find({ 'services.isActive': true });
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const monthlyServices = [];

    companies.forEach(company => {
      company.services.forEach(service => {
        if (!service.isActive) return;

        let isDue = false;
        const serviceStartDate = new Date(service.startDate);
        
        if (service.frequency === 'monthly') {
          isDue = true; // Monthly services are always due
        } else if (service.frequency === 'quarterly') {
          const monthsSinceStart = (currentYear - serviceStartDate.getFullYear()) * 12 + 
                                   (currentMonth - serviceStartDate.getMonth());
          isDue = monthsSinceStart % 3 === 0;
        } else if (service.frequency === 'yearly') {
          isDue = currentMonth === serviceStartDate.getMonth();
        }

        if (isDue) {
          monthlyServices.push({
            company: {
              id: company._id,
              name: company.name,
              gstNumber: company.gstNumber
            },
            service: {
              id: service._id,
              type: service.serviceType,
              frequency: service.frequency,
              startDate: service.startDate
            }
          });
        }
      });
    });

    res.json({
      success: true,
      count: monthlyServices.length,
      data: monthlyServices
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error fetching monthly services',
      error: error.message
    });
  }
});

module.exports = router;

