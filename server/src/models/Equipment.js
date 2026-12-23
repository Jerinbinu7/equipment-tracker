const mongoose = require('mongoose');
const { EQUIPMENT_TYPES, EQUIPMENT_STATUSES } = require('../utils/constants');

const equipmentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Equipment name is required'],
      trim: true,
      maxlength: [120, 'Equipment name cannot exceed 120 characters'],
    },
    type: {
      type: String,
      required: [true, 'Equipment type is required'],
      enum: {
        values: EQUIPMENT_TYPES,
        message: '{VALUE} is not a valid equipment type',
      },
    },
    status: {
      type: String,
      required: [true, 'Equipment status is required'],
      enum: {
        values: EQUIPMENT_STATUSES,
        message: '{VALUE} is not a valid equipment status',
      },
      default: 'Available',
    },
  },
  {
    timestamps: true,
    collection: 'equipment',
  }
);

// Include id alias in JSON output while keeping _id
equipmentSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    return ret;
  },
});

module.exports = mongoose.model('Equipment', equipmentSchema);
