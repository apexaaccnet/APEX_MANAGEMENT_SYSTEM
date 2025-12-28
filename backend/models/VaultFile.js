const mongoose = require('mongoose');

const vaultFileSchema = new mongoose.Schema({
  fileName: {
    type: String,
    required: true
  },
  originalName: {
    type: String,
    required: true
  },
  filePath: {
    type: String,
    required: true
  },
  fileSize: {
    type: Number,
    required: true
  },
  mimeType: {
    type: String,
    required: true
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company'
  },
  category: {
    type: String,
    enum: ['general', 'company', 'service', 'financial', 'legal', 'other'],
    default: 'general'
  },
  description: {
    type: String,
    trim: true
  },
  accessLevel: {
    type: String,
    enum: ['all', 'manager', 'admin', 'employee'],
    default: 'all'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('VaultFile', vaultFileSchema);

