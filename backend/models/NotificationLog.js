const mongoose = require('mongoose');

const notificationLogSchema = new mongoose.Schema({
  donorId:          { type: mongoose.Schema.Types.ObjectId, ref: 'Donor', required: true },
  phone:            { type: String, required: true },
  notificationType: { type: String, required: true, enum: ['appointment_reminder', 'birthday', 'donation_reminder', 'test'] },
  message:          { type: String, required: true },
  status:           { type: String, enum: ['success', 'failed'], required: true },
  sentAt:           { type: Date, default: Date.now },
  errorMessage:     { type: String, default: null },
}, { timestamps: true });

notificationLogSchema.index({ donorId: 1, notificationType: 1, sentAt: -1 });

module.exports = mongoose.model('NotificationLog', notificationLogSchema);
