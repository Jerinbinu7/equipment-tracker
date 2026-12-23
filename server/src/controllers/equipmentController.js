const mongoose = require('mongoose');
const Equipment = require('../models/Equipment');
const { EQUIPMENT_TYPES, EQUIPMENT_STATUSES, SOCKET_EVENTS } = require('../utils/constants');
const { emitEvent } = require('../sockets');

const buildPayload = (doc) => ({
  id: doc._id.toString(),
  _id: doc._id.toString(),
  name: doc.name,
  type: doc.type,
  status: doc.status,
  createdAt: doc.createdAt,
  updatedAt: doc.updatedAt,
});

// GET /api/equipment
const getAllEquipment = async (req, res, next) => {
  try {
    const { search, type, status } = req.query;
    const filter = {};

    if (search && search.trim()) {
      filter.name = { $regex: search.trim(), $options: 'i' };
    }
    if (type && type !== 'All') {
      filter.type = type;
    }
    if (status && status !== 'All') {
      filter.status = status;
    }

    const equipment = await Equipment.find(filter).sort({ updatedAt: -1 });

    res.status(200).json({
      success: true,
      count: equipment.length,
      data: equipment,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/equipment/:id
const getEquipmentById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid equipment ID format',
      });
    }

    const equipment = await Equipment.findById(id);
    if (!equipment) {
      return res.status(404).json({
        success: false,
        message: 'Equipment not found',
      });
    }

    res.status(200).json({
      success: true,
      data: equipment,
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/equipment
const createEquipment = async (req, res, next) => {
  try {
    const { name, type, status } = req.body;

    if (!name || typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Equipment name is required and cannot be empty',
      });
    }
    if (!type || !EQUIPMENT_TYPES.includes(type)) {
      return res.status(400).json({
        success: false,
        message: `Equipment type must be one of: ${EQUIPMENT_TYPES.join(', ')}`,
      });
    }
    if (!status || !EQUIPMENT_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Equipment status must be one of: ${EQUIPMENT_STATUSES.join(', ')}`,
      });
    }

    const equipment = await Equipment.create({
      name: name.trim(),
      type,
      status,
    });

    const payload = buildPayload(equipment);
    emitEvent(SOCKET_EVENTS.CREATED, payload);

    res.status(201).json({
      success: true,
      message: 'Equipment created successfully',
      data: payload,
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/equipment/:id
const updateEquipment = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid equipment ID format',
      });
    }

    const { name, type, status } = req.body;
    const updates = {};

    if (name !== undefined) {
      if (typeof name !== 'string' || !name.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Equipment name cannot be empty',
        });
      }
      updates.name = name.trim();
    }

    if (type !== undefined) {
      if (!EQUIPMENT_TYPES.includes(type)) {
        return res.status(400).json({
          success: false,
          message: `Equipment type must be one of: ${EQUIPMENT_TYPES.join(', ')}`,
        });
      }
      updates.type = type;
    }

    if (status !== undefined) {
      if (!EQUIPMENT_STATUSES.includes(status)) {
        return res.status(400).json({
          success: false,
          message: `Equipment status must be one of: ${EQUIPMENT_STATUSES.join(', ')}`,
        });
      }
      updates.status = status;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid fields provided for update',
      });
    }

    const equipment = await Equipment.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!equipment) {
      return res.status(404).json({
        success: false,
        message: 'Equipment not found',
      });
    }

    const payload = buildPayload(equipment);
    emitEvent(SOCKET_EVENTS.UPDATED, payload);

    res.status(200).json({
      success: true,
      message: 'Equipment updated successfully',
      data: payload,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/equipment/:id/status
const updateEquipmentStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid equipment ID format',
      });
    }

    const { status } = req.body;
    if (!status || !EQUIPMENT_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Equipment status must be one of: ${EQUIPMENT_STATUSES.join(', ')}`,
      });
    }

    const equipment = await Equipment.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    );

    if (!equipment) {
      return res.status(404).json({
        success: false,
        message: 'Equipment not found',
      });
    }

    const payload = buildPayload(equipment);
    emitEvent(SOCKET_EVENTS.STATUS_CHANGED, payload);

    res.status(200).json({
      success: true,
      message: 'Equipment status updated successfully',
      data: payload,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/equipment/:id
const deleteEquipment = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid equipment ID format',
      });
    }

    const equipment = await Equipment.findByIdAndDelete(id);
    if (!equipment) {
      return res.status(404).json({
        success: false,
        message: 'Equipment not found',
      });
    }

    const payload = {
      id: equipment._id.toString(),
      _id: equipment._id.toString(),
      name: equipment.name,
    };
    emitEvent(SOCKET_EVENTS.DELETED, payload);

    res.status(200).json({
      success: true,
      message: 'Equipment deleted successfully',
      data: payload,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllEquipment,
  getEquipmentById,
  createEquipment,
  updateEquipment,
  updateEquipmentStatus,
  deleteEquipment,
};
