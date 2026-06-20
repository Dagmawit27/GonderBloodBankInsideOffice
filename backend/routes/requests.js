const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/bloodRequestController');

router.get('/stats',              ctrl.getStats);
router.get('/',                   ctrl.getRequests);
router.get('/:id',                ctrl.getRequestById);
router.post('/',                  ctrl.createRequest);
router.post('/:id/approve',       ctrl.approveRequest);
router.post('/:id/reject',        ctrl.rejectRequest);
router.post('/:id/complete',      ctrl.completeRequest);
router.delete('/:id',             ctrl.deleteRequest);

module.exports = router;
