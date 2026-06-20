const mongoose = require('mongoose');

const donorSchema = new mongoose.Schema({
  firstName:  { type: String, required: true },
  secondName: { type: String, required: true },
  lastName:   { type: String, required: true },
  dob:        { type: Date, required: true },
  contact:    { type: String, required: true, unique: true },
  email:      { type: String, required: true, unique: true },
  bloodGroup: { type: String },
  address:    { type: String },

  // Notification tracking
  lastDonationDate:           { type: Date,    default: null },
  nextAppointmentDate:        { type: Date,    default: null },
  appointmentReminderSent:    { type: Boolean, default: false },
  birthdayWishSentYear:       { type: Number,  default: null },
  lastDonationReminderSentAt: { type: Date,    default: null },
}, { timestamps: true });

module.exports = mongoose.model('Donor', donorSchema);
