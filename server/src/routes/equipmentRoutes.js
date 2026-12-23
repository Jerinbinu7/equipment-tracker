const express = require('express');
const router = express.Router();
const {
  getAllEquipment,
  getEquipmentById,
  createEquipment,
  updateEquipment,
  updateEquipmentStatus,
  deleteEquipment,
} = require('../controllers/equipmentController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.route('/')
  .get(getAllEquipment)
  .post(createEquipment);

router.route('/:id')
  .get(getEquipmentById)
  .put(updateEquipment)
  .delete(deleteEquipment);

router.patch('/:id/status', updateEquipmentStatus);

module.exports = router;
