const mongoose = require('mongoose');

const empUserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role:     { type: String, required: true },
  empId:    { type: mongoose.Schema.Types.ObjectId, ref: 'EmployeeInfo', required: true },
}, { timestamps: true });

module.exports = mongoose.model('Empuser', empUserSchema);
