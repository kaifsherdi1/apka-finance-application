import axiosInstance from './axiosInstance';

export const userApi = {
  // Admin: List users with search and filter params
  getUsers: async (params: any = {}) => {
    const response = await axiosInstance.get('/admin/users', { params });
    return response.data;
  },

  // Admin: Create User
  createUser: async (userData: any) => {
    const response = await axiosInstance.post('/admin/users', userData);
    return response.data;
  },

  // Admin: Get single user detailed analytics
  getUserDetails: async (id: number) => {
    const response = await axiosInstance.get(`/admin/users/${id}`);
    return response.data;
  },

  // Admin: Update user
  updateUser: async (id: number, userData: any) => {
    const response = await axiosInstance.put(`/admin/users/${id}`, userData);
    return response.data;
  },

  // Admin: Soft delete user
  deleteUser: async (id: number) => {
    const response = await axiosInstance.delete(`/admin/users/${id}`);
    return response.data;
  },

  // Real-time duplicate check
  checkDuplicate: async (field: string, value: string, excludeId?: number) => {
    const params: any = { field, value };
    if (excludeId) params.exclude_id = excludeId;
    const response = await axiosInstance.get('/admin/users/check-duplicate', { params });
    return response.data;
  },

  // Admin: Preview CSV upload
  previewCSV: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await axiosInstance.post('/admin/users/import/preview', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  // Admin: Confirm CSV import
  confirmCSVImport: async (records: any[]) => {
    const response = await axiosInstance.post('/admin/users/import/confirm', { records });
    return response.data;
  },

  // User: Update self profile
  updateProfile: async (profileData: any) => {
    const response = await axiosInstance.put('/user/profile', profileData);
    return response.data;
  },

  // User: Upload KYC documents
  uploadKYC: async (documentType: string, documentNumber: string, file: File) => {
    const formData = new FormData();
    formData.append('document_type', documentType);
    formData.append('document_number', documentNumber);
    formData.append('file', file);
    const response = await axiosInstance.post('/user/kyc/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },
};
export default userApi;
