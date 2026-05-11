import axiosInstance from './axiosInstance';

export interface LoginResponse {
  success: boolean;
  message: string;
  data: {
    user: any;
    token: string;
    role: string;
    abilities: string[];
  };
}

export const authApi = {
  login: async (credentials: any): Promise<LoginResponse> => {
    const response = await axiosInstance.post('/login', credentials);
    return response.data;
  },

  register: async (userData: any): Promise<LoginResponse> => {
    const response = await axiosInstance.post('/register', userData);
    return response.data;
  },

  logout: async (): Promise<{ success: boolean; message: string }> => {
    const response = await axiosInstance.post('/logout');
    return response.data;
  },

  me: async (): Promise<{ success: boolean; message: string; data: { user: any; abilities: string[] } }> => {
    const response = await axiosInstance.get('/me');
    return response.data;
  },
};
export default authApi;
