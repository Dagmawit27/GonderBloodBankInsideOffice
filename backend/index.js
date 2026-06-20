require('dotenv').config();

const express  = require('express');
const cors     = require('cors');
const mongoose = require('mongoose');

const app  = express();
const PORT = process.env.PORT || 4000;

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ── Database ──────────────────────────────────────────────────────────────────
mongoose
  .connect('mongodb://127.0.0.1:27017/blood-bank' || process.env.MONGO_URL)
  .then(() => console.log('[DB] Connected to MongoDB'))
  .catch(err => console.error('[DB] Connection error:', err.message));

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/auth',      require('./routes/auth'));
app.use('/api/hospitals', require('./routes/hospitals'));
app.use('/api/requests',  require('./routes/requests'));

// ── Health check ──────────────────────────────────────────────────────────────
app.get('/', (req, res) => res.json({ status: 'InsideSystem backend running', port: PORT }));

// ── Seed sample data (run once) ───────────────────────────────────────────────
async function seedSampleData() {
  const Hospital    = require('./models/Hospital');
  const BloodRequest= require('./models/BloodRequest');

  const count = await Hospital.countDocuments();
  if (count > 0) return; // already seeded

  console.log('[Seed] Inserting sample hospitals and requests...');

  const hospitals = await Hospital.insertMany([
    { name: 'Gondar University Hospital',   type: 'public',   region: 'Amhara', city: 'Gondar',        phone: '+251 581 111 234', email: 'guh@health.gov.et',   contactPerson: 'Dr. Tesfaye Alemu',   licenseNumber: 'MH-001' },
    { name: 'Felege Hiwot Referral Hospital',type: 'public',  region: 'Amhara', city: 'Bahir Dar',     phone: '+251 582 222 456', email: 'felege@health.gov.et', contactPerson: 'Dr. Marta Bekele',    licenseNumber: 'MH-002' },
    { name: 'Tibebe Ghion Hospital',         type: 'public',  region: 'Amhara', city: 'Bahir Dar',     phone: '+251 582 333 789', email: 'tibebe@health.gov.et', contactPerson: 'Dr. Samuel Tadesse',  licenseNumber: 'MH-003' },
    { name: 'Debre Tabor General Hospital',  type: 'public',  region: 'Amhara', city: 'Debre Tabor',   phone: '+251 583 444 012', email: 'dtgh@health.gov.et',   contactPerson: 'Dr. Hanna Girma',     licenseNumber: 'MH-004' },
    { name: 'Nile International Hospital',   type: 'private', region: 'Amhara', city: 'Gondar',        phone: '+251 581 555 345', email: 'nile@hospital.com',    contactPerson: 'Dr. Dawit Hailu',     licenseNumber: 'MH-005' },
  ]);

  await BloodRequest.insertMany([
    { hospitalId: hospitals[0]._id, hospitalName: hospitals[0].name, contactPerson: 'Dr. Tesfaye', phone: hospitals[0].phone, items: [{ bloodType: 'O-', units: 4 }, { bloodType: 'A+', units: 2 }], purpose: 'Emergency surgery', urgency: 'emergency', status: 'pending',     requestDate: new Date('2026-06-10') },
    { hospitalId: hospitals[1]._id, hospitalName: hospitals[1].name, contactPerson: 'Dr. Marta',   phone: hospitals[1].phone, items: [{ bloodType: 'B+', units: 3 }],                                  purpose: 'Trauma unit',      urgency: 'urgent',    status: 'pending',     requestDate: new Date('2026-06-11') },
    { hospitalId: hospitals[2]._id, hospitalName: hospitals[2].name, contactPerson: 'Dr. Samuel',  phone: hospitals[2].phone, items: [{ bloodType: 'AB-', units: 2 }],                                 purpose: 'Scheduled op',     urgency: 'routine',   status: 'sent_to_lab', requestDate: new Date('2026-06-09'), responseMessage: 'Approved' },
    { hospitalId: hospitals[3]._id, hospitalName: hospitals[3].name, contactPerson: 'Dr. Hanna',   phone: hospitals[3].phone, items: [{ bloodType: 'O+', units: 5 }],                                  purpose: 'Maternity ward',   urgency: 'urgent',    status: 'completed',   requestDate: new Date('2026-06-08'), responseMessage: 'Fulfilled' },
    { hospitalId: hospitals[4]._id, hospitalName: hospitals[4].name, contactPerson: 'Dr. Dawit',   phone: hospitals[4].phone, items: [{ bloodType: 'A-', units: 1 }],                                  purpose: 'Outpatient',       urgency: 'routine',   status: 'rejected',    requestDate: new Date('2026-06-07'), responseMessage: 'Insufficient stock' },
    { hospitalId: hospitals[0]._id, hospitalName: hospitals[0].name, contactPerson: 'Dr. Tesfaye', phone: hospitals[0].phone, items: [{ bloodType: 'B-', units: 2 }, { bloodType: 'O-', units: 3 }],  purpose: 'ICU support',      urgency: 'emergency', status: 'pending',     requestDate: new Date('2026-06-12') },
  ]);

  console.log('[Seed] Sample data inserted.');
} 

//mongoose.connection.once('open', seedSampleData);

// ── Start ─────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`[Server] InsideSystem backend running at http://localhost:${PORT}`);
});
