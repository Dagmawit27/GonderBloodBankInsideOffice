const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/hospitalController');

router.get('/',                  ctrl.getHospitals);
router.get('/:id',               ctrl.getHospitalById);
router.post('/',                 ctrl.createHospital);
router.put('/:id',               ctrl.updateHospital);
router.delete('/:id',            ctrl.deleteHospital);
router.get('/:id/requests',      ctrl.getHospitalRequests);

module.exports = router;
