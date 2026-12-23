const EQUIPMENT_TYPES = [
  'ROV',
  'Camera',
  'Sensor',
  'Battery',
  'Thruster',
  'Control Unit',
  'Electronics',
  'Other',
];

const EQUIPMENT_STATUSES = [
  'Available',
  'In Use',
  'Maintenance',
  'Inactive',
];

const SOCKET_EVENTS = {
  CREATED: 'equipment:created',
  UPDATED: 'equipment:updated',
  STATUS_CHANGED: 'equipment:statusChanged',
  DELETED: 'equipment:deleted',
};

module.exports = {
  EQUIPMENT_TYPES,
  EQUIPMENT_STATUSES,
  SOCKET_EVENTS,
};
