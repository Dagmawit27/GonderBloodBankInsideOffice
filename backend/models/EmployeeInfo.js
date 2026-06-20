const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema({
  firstName:  { type: String, required: true },
  middleName: { type: String, required: true },
  lastName:   { type: String, required: true },
  email:      { type: String, required: true, unique: true },
}, { timestamps: true });

module.exports = mongoose.model('EmployeeInfo', employeeSchema);
