const mongoose = require('mongoose');

/**
 * Hospital — registered partner hospital details.
 * Admin manages this list. Hospitals use this record when submitting blood requests.
 */
const hospitalSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Hospital name is required'],
    trim: true,
    unique: true,
  },

  type: {
    type: String,
    enum: ['public', 'private', 'ngo', 'military', 'other'],
    default: 'public',
  },

  region: { type: String, trim: true, default: '' },
  city:   { type: String, trim: true, default: '' },
  address:{ type: String, trim: true, default: '' },

  phone:        { type: String, trim: true, default: '' },
  email:        { type: String, trim: true, default: '' },
  contactPerson:{ type: String, trim: true, default: '' },

  licenseNumber:{ type: String, trim: true, default: '' },

  // Whether the hospital is an active partner
  status: {
    type: String,
    enum: ['active', 'inactive', 'suspended'],
    default: 'active',
  },

  notes: { type: String, trim: true, default: '' },

  // Running totals — updated when requests are fulfilled
  totalRequestsMade:     { type: Number, default: 0 },
  totalUnitsFulfilled:   { type: Number, default: 0 },

}, { timestamps: true });

hospitalSchema.index({ status: 1 });

module.exports = mongoose.model('Hospital', hospitalSchema);
