const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const VaultFile = require('../models/VaultFile');
const { protect } = require('../middleware/auth');

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB limit
  },
  fileFilter: (req, file, cb) => {
    // Accept all file types
    cb(null, true);
  }
});

// @route   POST /api/vault/upload
// @desc    Upload file to vault
// @access  Private
router.post('/upload', protect, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const { company, category, description, accessLevel } = req.body;

    const vaultFile = await VaultFile.create({
      fileName: req.file.filename,
      originalName: req.file.originalname,
      filePath: req.file.path,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      uploadedBy: req.user._id,
      company: company || null,
      category: category || 'general',
      description: description || '',
      accessLevel: accessLevel || 'all'
    });

    await vaultFile.populate('uploadedBy', 'name email');
    await vaultFile.populate('company', 'name');

    res.status(201).json({
      success: true,
      message: 'File uploaded successfully',
      data: vaultFile
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error uploading file',
      error: error.message
    });
  }
});

// @route   GET /api/vault
// @desc    Get all vault files (filtered by access)
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const query = {};

    // Filter by access level
    if (req.user.role === 'employee') {
      query.$or = [
        { accessLevel: 'all' },
        { accessLevel: 'employee' }
      ];
    } else if (req.user.role === 'admin') {
      query.$or = [
        { accessLevel: 'all' },
        { accessLevel: 'admin' },
        { accessLevel: 'employee' }
      ];
    }
    // Manager can see all files

    const { company, category } = req.query;
    if (company) query.company = company;
    if (category) query.category = category;

    const files = await VaultFile.find(query)
      .populate('uploadedBy', 'name email')
      .populate('company', 'name gstNumber')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: files.length,
      data: files
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error fetching files',
      error: error.message
    });
  }
});

// @route   GET /api/vault/:id
// @desc    Get single file info
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const file = await VaultFile.findById(req.params.id)
      .populate('uploadedBy', 'name email')
      .populate('company', 'name gstNumber');

    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'File not found'
      });
    }

    // Check access
    const hasAccess = 
      file.accessLevel === 'all' ||
      (req.user.role === 'employee' && file.accessLevel === 'employee') ||
      (req.user.role === 'admin' && ['admin', 'employee'].includes(file.accessLevel)) ||
      req.user.role === 'manager';

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this file'
      });
    }

    res.json({
      success: true,
      data: file
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error fetching file',
      error: error.message
    });
  }
});

// @route   GET /api/vault/:id/download
// @desc    Download file
// @access  Private
router.get('/:id/download', protect, async (req, res) => {
  try {
    const file = await VaultFile.findById(req.params.id);

    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'File not found'
      });
    }

    // Check access
    const hasAccess = 
      file.accessLevel === 'all' ||
      (req.user.role === 'employee' && file.accessLevel === 'employee') ||
      (req.user.role === 'admin' && ['admin', 'employee'].includes(file.accessLevel)) ||
      req.user.role === 'manager';

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to download this file'
      });
    }

    if (!fs.existsSync(file.filePath)) {
      return res.status(404).json({
        success: false,
        message: 'File not found on server'
      });
    }

    res.download(file.filePath, file.originalName);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error downloading file',
      error: error.message
    });
  }
});

// @route   DELETE /api/vault/:id
// @desc    Delete file
// @access  Private/Manager, Admin
router.delete('/:id', protect, async (req, res) => {
  try {
    const file = await VaultFile.findById(req.params.id);

    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'File not found'
      });
    }

    // Only manager, admin, or file uploader can delete
    const canDelete = 
      req.user.role === 'manager' ||
      req.user.role === 'admin' ||
      file.uploadedBy.toString() === req.user._id.toString();

    if (!canDelete) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this file'
      });
    }

    // Delete file from filesystem
    if (fs.existsSync(file.filePath)) {
      fs.unlinkSync(file.filePath);
    }

    await file.deleteOne();

    res.json({
      success: true,
      message: 'File deleted successfully'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Error deleting file',
      error: error.message
    });
  }
});

module.exports = router;

