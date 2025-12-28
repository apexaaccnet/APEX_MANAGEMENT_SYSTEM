const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const WorkProgress = require('../models/WorkProgress');
const { protect, authorize } = require('../middleware/auth');

// @route   GET /api/work-progress
// @desc    Get work progress records
// @access  Private/Admin, Manager
router.get('/', protect, authorize('admin', 'manager'), async (req, res) => {
  try {
    const { company, month, year, service, workStatus, paymentStatus } = req.query;
    const query = {};

    if (company) query.company = company;
    if (month) query.month = parseInt(month);
    if (year) query.year = parseInt(year);
    if (service) query.service = service;
    if (workStatus) query.workStatus = workStatus;
    if (paymentStatus) query.paymentStatus = paymentStatus;

    const workProgress = await WorkProgress.find(query)
      .populate('company', 'name gstNumber')
      .populate('assignedTo', 'name email employeeId')
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email')
      .sort({ year: -1, month: -1, createdAt: -1 });

    res.json({
      success: true,
      count: workProgress.length,
      data: workProgress
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error fetching work progress',
      error: error.message
    });
  }
});

// @route   GET /api/work-progress/:id
// @desc    Get single work progress record
// @access  Private/Admin, Manager
router.get('/:id', protect, authorize('admin', 'manager'), async (req, res) => {
  try {
    const workProgress = await WorkProgress.findById(req.params.id)
      .populate('company', 'name gstNumber')
      .populate('assignedTo', 'name email employeeId')
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email');

    if (!workProgress) {
      return res.status(404).json({
        success: false,
        message: 'Work progress record not found'
      });
    }

    res.json({
      success: true,
      data: workProgress
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error fetching work progress',
      error: error.message
    });
  }
});

// @route   POST /api/work-progress
// @desc    Create work progress record
// @access  Private/Admin, Manager
router.post('/',
  protect,
  authorize('admin', 'manager'),
  [
    body('company').notEmpty().withMessage('Company is required'),
    body('service').notEmpty().withMessage('Service is required'),
    body('month').isInt({ min: 1, max: 12 }).withMessage('Month must be between 1 and 12'),
    body('year').isInt().withMessage('Year is required')
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const workProgressData = {
        ...req.body,
        createdBy: req.user._id,
        updatedBy: req.user._id
      };

      const workProgress = await WorkProgress.create(workProgressData);
      await workProgress.populate('company', 'name gstNumber');
      await workProgress.populate('assignedTo', 'name email employeeId');

      res.status(201).json({
        success: true,
        message: 'Work progress record created successfully',
        data: workProgress
      });
    } catch (error) {
      console.error(error);
      if (error.code === 11000) {
        return res.status(400).json({
          success: false,
          message: 'Work progress record already exists for this company, service, month, and year'
        });
      }
      res.status(500).json({
        success: false,
        message: 'Error creating work progress',
        error: error.message
      });
    }
  }
);

// @route   PUT /api/work-progress/:id
// @desc    Update work progress record
// @access  Private/Admin, Manager
router.put('/:id',
  protect,
  authorize('admin', 'manager'),
  async (req, res) => {
    try {
      const workProgress = await WorkProgress.findById(req.params.id);

      if (!workProgress) {
        return res.status(404).json({
          success: false,
          message: 'Work progress record not found'
        });
      }

      Object.assign(workProgress, req.body);
      workProgress.updatedBy = req.user._id;
      await workProgress.save();
      await workProgress.populate('company', 'name gstNumber');
      await workProgress.populate('assignedTo', 'name email employeeId');
      await workProgress.populate('updatedBy', 'name email');

      res.json({
        success: true,
        message: 'Work progress updated successfully',
        data: workProgress
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({
        success: false,
        message: 'Error updating work progress',
        error: error.message
      });
    }
  }
);

// @route   DELETE /api/work-progress/:id
// @desc    Delete work progress record
// @access  Private/Manager
router.delete('/:id', protect, authorize('manager'), async (req, res) => {
  try {
    const workProgress = await WorkProgress.findById(req.params.id);

    if (!workProgress) {
      return res.status(404).json({
        success: false,
        message: 'Work progress record not found'
      });
    }

    await workProgress.deleteOne();

    res.json({
      success: true,
      message: 'Work progress record deleted successfully'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error deleting work progress',
      error: error.message
    });
  }
});

module.exports = router;

