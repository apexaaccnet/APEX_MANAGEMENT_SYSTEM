const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Company = require('../models/Company');
const { protect, authorize } = require('../middleware/auth');

// @route   GET /api/companies
// @desc    Get all companies
// @access  Private/Admin, Manager
router.get('/', protect, authorize('admin', 'manager'), async (req, res) => {
  try {
    const companies = await Company.find()
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: companies.length,
      data: companies
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error fetching companies',
      error: error.message
    });
  }
});

// @route   GET /api/companies/:id
// @desc    Get single company
// @access  Private/Admin, Manager
router.get('/:id', protect, authorize('admin', 'manager'), async (req, res) => {
  try {
    const company = await Company.findById(req.params.id)
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email');

    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found'
      });
    }

    res.json({
      success: true,
      data: company
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error fetching company',
      error: error.message
    });
  }
});

// @route   POST /api/companies
// @desc    Create new company
// @access  Private/Admin, Manager
router.post('/',
  protect,
  authorize('admin', 'manager'),
  [
    body('name').trim().notEmpty().withMessage('Company name is required'),
    body('gstNumber').optional().trim(),
    body('services').optional().isArray()
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const companyData = {
        ...req.body,
        createdBy: req.user._id,
        updatedBy: req.user._id
      };

      const company = await Company.create(companyData);

      res.status(201).json({
        success: true,
        message: 'Company created successfully',
        data: company
      });
    } catch (error) {
      console.error(error);
      if (error.code === 11000) {
        return res.status(400).json({
          success: false,
          message: 'Company with this GST number already exists'
        });
      }
      res.status(500).json({
        success: false,
        message: 'Error creating company',
        error: error.message
      });
    }
  }
);

// @route   PUT /api/companies/:id
// @desc    Update company
// @access  Private/Admin, Manager
router.put('/:id',
  protect,
  authorize('admin', 'manager'),
  async (req, res) => {
    try {
      const company = await Company.findById(req.params.id);

      if (!company) {
        return res.status(404).json({
          success: false,
          message: 'Company not found'
        });
      }

      // Update company
      Object.assign(company, req.body);
      company.updatedBy = req.user._id;
      await company.save();

      res.json({
        success: true,
        message: 'Company updated successfully',
        data: company
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({
        success: false,
        message: 'Error updating company',
        error: error.message
      });
    }
  }
);

// @route   DELETE /api/companies/:id
// @desc    Delete company
// @access  Private/Manager
router.delete('/:id', protect, authorize('manager'), async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);

    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Company not found'
      });
    }

    await company.deleteOne();

    res.json({
      success: true,
      message: 'Company deleted successfully'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error deleting company',
      error: error.message
    });
  }
});

module.exports = router;

