const Hospital    = require('../models/Hospital');
const BloodRequest= require('../models/BloodRequest');

// ── GET /api/hospitals ────────────────────────────────────────────────────────
async function getHospitals(req, res) {
  try {
    const { status, search } = req.query;
    const filter = {};
    if (status && status !== 'all') filter.status = status;
    if (search) filter.name = { $regex: search, $options: 'i' };

    const hospitals = await Hospital.find(filter).sort({ createdAt: -1 }).lean();
    return res.json({ success: true, data: hospitals });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}

// ── GET /api/hospitals/:id ────────────────────────────────────────────────────
async function getHospitalById(req, res) {
  try {
    const hospital = await Hospital.findById(req.params.id).lean();
    if (!hospital) return res.status(404).json({ success: false, message: 'Hospital not found.' });
    return res.json({ success: true, data: hospital });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}

// ── POST /api/hospitals ───────────────────────────────────────────────────────
async function createHospital(req, res) {
  try {
    const { name, type, region, city, address, phone, email, contactPerson, licenseNumber, notes } = req.body;
    if (!name) return res.status(400).json({ success: false, message: 'Hospital name is required.' });

    const hospital = await Hospital.create({ name, type, region, city, address, phone, email, contactPerson, licenseNumber, notes });
    return res.status(201).json({ success: true, data: hospital });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ success: false, message: 'A hospital with this name already exists.' });
    return res.status(500).json({ success: false, message: err.message });
  }
}

// ── PUT /api/hospitals/:id ────────────────────────────────────────────────────
async function updateHospital(req, res) {
  try {
    const allowed = ['name', 'type', 'region', 'city', 'address', 'phone', 'email', 'contactPerson', 'licenseNumber', 'status', 'notes'];
    const updates = {};
    allowed.forEach(k => { if (req.body[k] !== undefined) updates[k] = req.body[k]; });

    const hospital = await Hospital.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true }).lean();
    if (!hospital) return res.status(404).json({ success: false, message: 'Hospital not found.' });
    return res.json({ success: true, data: hospital });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}

// ── DELETE /api/hospitals/:id ─────────────────────────────────────────────────
async function deleteHospital(req, res) {
  try {
    const hospital = await Hospital.findByIdAndDelete(req.params.id);
    if (!hospital) return res.status(404).json({ success: false, message: 'Hospital not found.' });
    return res.json({ success: true, message: 'Hospital removed.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}

// ── GET /api/hospitals/:id/requests ──────────────────────────────────────────
async function getHospitalRequests(req, res) {
  try {
    const requests = await BloodRequest.find({ hospitalId: req.params.id }).sort({ requestDate: -1 }).lean();
    return res.json({ success: true, data: requests });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}

module.exports = { getHospitals, getHospitalById, createHospital, updateHospital, deleteHospital, getHospitalRequests };
