const mongoose = require('mongoose');

/**
 * BloodRequest — a blood request submitted by a partner hospital.
 * Lifecycle: pending → sent_to_lab | rejected → completed
 */
const bloodRequestSchema = new mongoose.Schema({
  // Link to registered hospital (optional — supports legacy free-text name too)
  hospitalId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Hospital',
    default: null,
  },

  hospitalName: {
    type: String,
    required: [true, 'Hospital name is required'],
    trim: true,
  },

  contactPerson: { type: String, trim: true, default: '' },
  phone:         { type: String, trim: true, default: '' },

  // One request can ask for multiple blood types
  items: [
    {
      bloodType: {
        type: String,
        required: true,
        enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
      },
      units:     { type: Number, required: true, min: 1 },
      fulfilled: { type: Number, default: 0 },       // units actually sent
    },
  ],

  purpose:  { type: String, trim: true, default: '' },
  urgency:  { type: String, enum: ['routine', 'urgent', 'emergency'], default: 'routine' },
  notes:    { type: String, trim: true, default: '' },

  requestDate: { type: Date, default: Date.now },

  status: {
    type: String,
    enum: ['pending', 'approved', 'sent_to_lab', 'rejected', 'completed'],
    default: 'pending',
  },

  responseMessage: { type: String, default: '' },

  processedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Empuser', default: null },
  processedAt: { type: Date, default: null },

}, { timestamps: true });

bloodRequestSchema.index({ status: 1, requestDate: -1 });
bloodRequestSchema.index({ hospitalId: 1 });

module.exports = mongoose.model('BloodRequest', bloodRequestSchema);
