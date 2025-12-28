const mongoose = require('mongoose');

const companySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide company name'],
    trim: true
  },
  gstNumber: {
    type: String,
    unique: true,
    sparse: true,
    trim: true
  },
  contactPerson: {
    type: String,
    trim: true
  },
  email: {
    type: String,
    trim: true,
    lowercase: true
  },
  phone: {
    type: String,
    trim: true
  },
  address: {
    type: String,
    trim: true
  },
  services: [{
    serviceType: {
      type: String,
      enum: [
        'GST FILING',
        'TDS COMPLIANCE',
        'IT FILLING',
        'DATA ENTRY',
        'ESI PF COMPLIANCE',
        'GST NOTICE',
        'IT SCRUTINY',
        'MCA SERVICES',
        'INTERNAL AUDIT',
        'GST',
        'IT',
        'TALLY',
        'GSTR9',
        'ALL SERVICES'
      ],
      required: true
    },
    frequency: {
      type: String,
      enum: ['monthly', 'quarterly', 'yearly', 'as_needed', 'per_month', 'per_year', 'iii_months_once'],
      default: 'monthly'
    },
    duration: {
      type: String,
      enum: ['Per Month', 'Per Year', 'III Months Once', 'AS PER REQUIREMENT', 'temporary'],
      default: 'Per Month'
    },
    rate: {
      type: Number,
      default: 0
    },
    startDate: {
      type: Date,
      default: Date.now
    },
    isActive: {
      type: Boolean,
      default: true
    }
  }],
  paymentDetails: {
    monthlyAmount: {
      type: Number,
      default: 0
    },
    lastPaymentDate: {
      type: Date
    },
    nextPaymentDate: {
      type: Date
    },
    paymentStatus: {
      type: String,
      enum: ['paid', 'pending', 'overdue'],
      default: 'pending'
    }
  },
  notes: {
    type: String,
    trim: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

companySchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Company', companySchema);

