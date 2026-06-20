const BloodRequest = require('../models/BloodRequest');
const Hospital     = require('../models/Hospital');

// ── GET /api/requests ─────────────────────────────────────────────────────────
async function getRequests(req, res) {
  try {
    const filter = {};
    if (req.query.status) {
      const statuses = req.query.status.split(',').map(s => s.trim());
      filter.status = { $in: statuses };
    }
    if (req.query.urgency) filter.urgency = req.query.urgency;
    if (req.query.hospitalId) filter.hospitalId = req.query.hospitalId;

    const requests = await BloodRequest.find(filter)
      .populate('hospitalId', 'name city phone')
      .sort({ requestDate: -1 })
      .lean();

    return res.json({ success: true, data: requests });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}

// ── GET /api/requests/stats ───────────────────────────────────────────────────
async function getStats(req, res) {
  try {
    const [total, pending, approved, rejected, completed, emergency] = await Promise.all([
      BloodRequest.countDocuments(),
      BloodRequest.countDocuments({ status: 'pending' }),
      BloodRequest.countDocuments({ status: { $in: ['approved', 'sent_to_lab'] } }),
      BloodRequest.countDocuments({ status: 'rejected' }),
      BloodRequest.countDocuments({ status: 'completed' }),
      BloodRequest.countDocuments({ urgency: 'emergency', status: 'pending' }),
    ]);
    return res.json({ success: true, data: { total, pending, approved, rejected, completed, emergency } });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}

// ── GET /api/requests/:id ─────────────────────────────────────────────────────
async function getRequestById(req, res) {
  try {
    const request = await BloodRequest.findById(req.params.id)
      .populate('hospitalId', 'name city phone email contactPerson')
      .lean();
    if (!request) return res.status(404).json({ success: false, message: 'Request not found.' });
    return res.json({ success: true, data: request });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}

// ── POST /api/requests ────────────────────────────────────────────────────────
async function createRequest(req, res) {
  try {
    const { hospitalId, hospitalName, contactPerson, phone, items, purpose, urgency, notes } = req.body;

    if (!hospitalName) return res.status(400).json({ success: false, message: 'hospitalName is required.' });
    if (!items || !Array.isArray(items) || items.length === 0)
      return res.status(400).json({ success: false, message: 'At least one blood item is required.' });

    const request = await BloodRequest.create({
      hospitalId: hospitalId || null,
      hospitalName, contactPerson, phone, items,
      purpose: purpose || '', urgency: urgency || 'routine', notes: notes || '',
    });

    // Increment the hospital's request counter
    if (hospitalId) {
      await Hospital.findByIdAndUpdate(hospitalId, { $inc: { totalRequestsMade: 1 } });
    }

    return res.status(201).json({ success: true, data: request });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}

// ── POST /api/requests/:id/approve ───────────────────────────────────────────
async function approveRequest(req, res) {
  try {
    const request = await BloodRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ success: false, message: 'Request not found.' });
    if (request.status !== 'pending')
      return res.status(400).json({ success: false, message: `Cannot approve a "${request.status}" request.` });

    request.status          = 'sent_to_lab';
    request.responseMessage = req.body.responseMessage || 'Approved and forwarded to the lab.';
    request.processedAt     = new Date();
    await request.save();

    return res.json({ success: true, data: request });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}

// ── POST /api/requests/:id/reject ────────────────────────────────────────────
async function rejectRequest(req, res) {
  try {
    const request = await BloodRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ success: false, message: 'Request not found.' });
    if (request.status !== 'pending')
      return res.status(400).json({ success: false, message: `Cannot reject a "${request.status}" request.` });

    request.status          = 'rejected';
    request.responseMessage = req.body.responseMessage || 'Request rejected.';
    request.processedAt     = new Date();
    await request.save();

    return res.json({ success: true, data: request });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}

// ── POST /api/requests/:id/complete ──────────────────────────────────────────
async function completeRequest(req, res) {
  try {
    const request = await BloodRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ success: false, message: 'Request not found.' });

    request.status      = 'completed';
    request.processedAt = new Date();
    if (req.body.responseMessage) request.responseMessage = req.body.responseMessage;

    // Track fulfilled units on hospital record
    const totalFulfilled = request.items.reduce((sum, i) => sum + (i.fulfilled || i.units), 0);
    if (request.hospitalId) {
      await Hospital.findByIdAndUpdate(request.hospitalId, { $inc: { totalUnitsFulfilled: totalFulfilled } });
    }

    await request.save();
    return res.json({ success: true, data: request });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}

// ── DELETE /api/requests/:id ──────────────────────────────────────────────────
async function deleteRequest(req, res) {
  try {
    const request = await BloodRequest.findByIdAndDelete(req.params.id);
    if (!request) return res.status(404).json({ success: false, message: 'Request not found.' });
    return res.json({ success: true, message: 'Request removed.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}

module.exports = { getRequests, getStats, getRequestById, createRequest, approveRequest, rejectRequest, completeRequest, deleteRequest };
