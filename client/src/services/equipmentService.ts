import type { ApiResponse, Equipment, EquipmentInput, EquipmentStatus } from '../types/equipment';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

const getHeaders = (): HeadersInit => {
  const token = localStorage.getItem('eyerov_token');
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

async function handleResponse<T>(res: Response): Promise<ApiResponse<T>> {
  const json = await res.json().catch(() => ({
    success: false,
    message: 'Unexpected server response',
  }));
  if (!res.ok) {
    throw new Error(json.message || `Request failed with status ${res.status}`);
  }
  return json as ApiResponse<T>;
}

export const equipmentService = {
  async getAll(): Promise<Equipment[]> {
    const res = await fetch(`${API_BASE}/equipment`, {
      headers: getHeaders(),
    });
    const json = await handleResponse<Equipment[]>(res);
    return json.data;
  },

  async getById(id: string): Promise<Equipment> {
    const res = await fetch(`${API_BASE}/equipment/${id}`, {
      headers: getHeaders(),
    });
    const json = await handleResponse<Equipment>(res);
    return json.data;
  },

  async create(payload: EquipmentInput): Promise<Equipment> {
    const res = await fetch(`${API_BASE}/equipment`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(payload),
    });
    const json = await handleResponse<Equipment>(res);
    return json.data;
  },

  async update(id: string, payload: Partial<EquipmentInput>): Promise<Equipment> {
    const res = await fetch(`${API_BASE}/equipment/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(payload),
    });
    const json = await handleResponse<Equipment>(res);
    return json.data;
  },

  async updateStatus(id: string, status: EquipmentStatus): Promise<Equipment> {
    const res = await fetch(`${API_BASE}/equipment/${id}/status`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify({ status }),
    });
    const json = await handleResponse<Equipment>(res);
    return json.data;
  },

  async remove(id: string): Promise<{ id: string }> {
    const res = await fetch(`${API_BASE}/equipment/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    const json = await handleResponse<{ id: string }>(res);
    return json.data;
  },
};
