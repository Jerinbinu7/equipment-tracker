export type EquipmentType =
  | 'ROV'
  | 'Camera'
  | 'Sensor'
  | 'Battery'
  | 'Thruster'
  | 'Control Unit'
  | 'Electronics'
  | 'Other';

export type EquipmentStatus = 'Available' | 'In Use' | 'Maintenance' | 'Inactive';

export const EQUIPMENT_TYPES: EquipmentType[] = [
  'ROV',
  'Camera',
  'Sensor',
  'Battery',
  'Thruster',
  'Control Unit',
  'Electronics',
  'Other',
];

export const EQUIPMENT_STATUSES: EquipmentStatus[] = [
  'Available',
  'In Use',
  'Maintenance',
  'Inactive',
];

export interface Equipment {
  id: string;
  _id?: string;
  name: string;
  type: EquipmentType;
  status: EquipmentStatus;
  createdAt: string;
  updatedAt: string;
}

export interface EquipmentInput {
  name: string;
  type: EquipmentType;
  status: EquipmentStatus;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  count?: number;
  data: T;
  token?: string;
}

export type ConnectionState = 'connected' | 'reconnecting' | 'disconnected';
