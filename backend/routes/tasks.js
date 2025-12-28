const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Task = require('../models/Task');
const { protect, authorize } = require('../middleware/auth');

// @route   GET /api/tasks
// @desc    Get tasks (filtered by role)
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const query = {};

    // Employees see only their tasks
    if (req.user.role === 'employee') {
      query.assignedTo = req.user._id;
    }
    // Admin and Manager see all tasks

    const { status, company, priority } = req.query;
    if (status) query.status = status;
    if (company) query.company = company;
    if (priority) query.priority = priority;

    console.log('Fetching tasks - User:', req.user.email, 'Role:', req.user.role, 'User ID:', req.user._id);
    console.log('Query:', JSON.stringify(query, null, 2));

    const tasks = await Task.find(query)
      .populate('assignedTo', 'name email employeeId')
      .populate('assignedBy', 'name email')
      .populate('company', 'name gstNumber')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: tasks.length,
      data: tasks
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error fetching tasks',
      error: error.message
    });
  }
});

// @route   GET /api/tasks/:id
// @desc    Get single task
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignedTo', 'name email employeeId')
      .populate('assignedBy', 'name email')
      .populate('company', 'name gstNumber');

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    // Check access
    if (req.user.role === 'employee' && task.assignedTo._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this task'
      });
    }

    res.json({
      success: true,
      data: task
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error fetching task',
      error: error.message
    });
  }
});

// @route   POST /api/tasks
// @desc    Create new task (Admin only)
// @access  Private/Admin
router.post('/',
  protect,
  authorize('admin'),
  [
    body('title').trim().notEmpty().withMessage('Task title is required'),
    body('assignedTo').notEmpty().withMessage('Assigned to is required'),
    body('dueDate').notEmpty().withMessage('Due date is required')
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
      }

      const taskData = {
        ...req.body,
        assignedBy: req.user._id
      };

      const task = await Task.create(taskData);
      await task.populate('assignedTo', 'name email employeeId');
      await task.populate('company', 'name gstNumber');

      res.status(201).json({
        success: true,
        message: 'Task created successfully',
        data: task
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({
        success: false,
        message: 'Error creating task',
        error: error.message
      });
    }
  }
);

// @route   PUT /api/tasks/:id
// @desc    Update task
// @access  Private
router.put('/:id', protect, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    // Check access
    if (req.user.role === 'employee' && task.assignedTo.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this task'
      });
    }

    const previousStatus = task.status;
    
    // Employees can only update status and notes
    if (req.user.role === 'employee') {
      const allowedUpdates = ['status', 'notes'];
      Object.keys(req.body).forEach(key => {
        if (allowedUpdates.includes(key)) {
          task[key] = req.body[key];
        }
      });
    } else {
      // Admin can update everything
      Object.assign(task, req.body);
    }

    await task.save();

    // If task is marked as completed by employee, update work progress
    const isNowCompleted = task.status === 'completed' && previousStatus !== 'completed';
    if (isNowCompleted && task.company && task.service) {
      const WorkProgress = require('../models/WorkProgress');
      const now = new Date();
      const month = now.getMonth() + 1;
      const year = now.getFullYear();
      
      // Find or create work progress for this company, service, month, and year
      let workProgress = await WorkProgress.findOne({
        company: task.company,
        service: task.service,
        month: month,
        year: year
      });

      if (!workProgress) {
        workProgress = await WorkProgress.create({
          company: task.company,
          service: task.service,
          month: month,
          year: year,
          workStatus: 'pending', // Set to pending for admin to review
          paymentStatus: 'pending',
          assignedTo: task.assignedTo,
          createdBy: req.user._id,
          updatedBy: req.user._id
        });
      } else {
        // Update work status to pending when task is completed
        workProgress.workStatus = 'pending';
        workProgress.updatedBy = req.user._id;
        await workProgress.save();
      }
    }
    await task.populate('assignedTo', 'name email employeeId');
    await task.populate('assignedBy', 'name email');
    await task.populate('company', 'name gstNumber');

    res.json({
      success: true,
      message: 'Task updated successfully',
      data: task
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error updating task',
      error: error.message
    });
  }
});

// @route   DELETE /api/tasks/:id
// @desc    Delete task
// @access  Private/Admin
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    await task.deleteOne();

    res.json({
      success: true,
      message: 'Task deleted successfully'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error deleting task',
      error: error.message
    });
  }
});

module.exports = router;

