const express = require('express');
const router = express.Router();
const Attendance = require('../models/Attendance');
const { protect, authorize } = require('../middleware/auth');
const moment = require('moment');

// @route   POST /api/attendance/checkin
// @desc    Employee check-in
// @access  Private/Employee
router.post('/checkin', protect, authorize('employee'), async (req, res) => {
  try {
    const today = moment().startOf('day').toDate();
    
    // Check if already checked in today
    const existingAttendance = await Attendance.findOne({
      employee: req.user._id,
      date: {
        $gte: today,
        $lt: moment(today).endOf('day').toDate()
      }
    });

    if (existingAttendance) {
      return res.status(400).json({
        success: false,
        message: 'You have already checked in today'
      });
    }

    const attendance = await Attendance.create({
      employee: req.user._id,
      date: new Date(),
      checkIn: new Date(),
      status: 'present'
    });

    res.status(201).json({
      success: true,
      message: 'Checked in successfully',
      data: attendance
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error checking in',
      error: error.message
    });
  }
});

// @route   PUT /api/attendance/checkout
// @desc    Employee check-out
// @access  Private/Employee
router.put('/checkout', protect, authorize('employee'), async (req, res) => {
  try {
    const today = moment().startOf('day').toDate();
    
    const attendance = await Attendance.findOne({
      employee: req.user._id,
      date: {
        $gte: today,
        $lt: moment(today).endOf('day').toDate()
      }
    });

    if (!attendance) {
      return res.status(404).json({
        success: false,
        message: 'No check-in found for today'
      });
    }

    if (attendance.checkOut) {
      return res.status(400).json({
        success: false,
        message: 'You have already checked out today'
      });
    }

    const checkOutTime = new Date();
    const checkInTime = new Date(attendance.checkIn);
    const hoursWorked = moment(checkOutTime).diff(moment(checkInTime), 'hours', true);
    
    let warning = null;
    if (hoursWorked < 1) {
      const minutesWorked = Math.round(hoursWorked * 60);
      warning = `Warning: You have worked for less than 1 hour (${minutesWorked} minutes). Minimum work duration should be 1 hour.`;
    }

    attendance.checkOut = checkOutTime;
    await attendance.save();

    res.json({
      success: true,
      message: 'Checked out successfully',
      warning: warning,
      data: attendance
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error checking out',
      error: error.message
    });
  }
});

// @route   GET /api/attendance/my
// @desc    Get my attendance records
// @access  Private/Employee
router.get('/my', protect, authorize('employee'), async (req, res) => {
  try {
    const { month, year } = req.query;
    const query = { employee: req.user._id };

    if (month && year) {
      const startDate = moment(`${year}-${month}-01`).startOf('month').toDate();
      const endDate = moment(startDate).endOf('month').toDate();
      query.date = { $gte: startDate, $lte: endDate };
    }

    const attendance = await Attendance.find(query)
      .sort({ date: -1 })
      .limit(100);

    res.json({
      success: true,
      count: attendance.length,
      data: attendance
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error fetching attendance',
      error: error.message
    });
  }
});

// @route   GET /api/attendance/all
// @desc    Get all attendance records (Admin/Manager)
// @access  Private/Admin, Manager
router.get('/all', protect, authorize('admin', 'manager'), async (req, res) => {
  try {
    const { employeeId, month, year } = req.query;
    const query = {};

    if (employeeId) {
      query.employee = employeeId;
    }

    if (month && year) {
      const startDate = moment(`${year}-${month}-01`).startOf('month').toDate();
      const endDate = moment(startDate).endOf('month').toDate();
      query.date = { $gte: startDate, $lte: endDate };
    }

    const attendance = await Attendance.find(query)
      .populate('employee', 'name email employeeId')
      .sort({ date: -1 })
      .limit(500);

    res.json({
      success: true,
      count: attendance.length,
      data: attendance
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error fetching attendance',
      error: error.message
    });
  }
});

module.exports = router;

