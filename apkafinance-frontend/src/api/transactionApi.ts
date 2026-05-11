import axiosInstance from './axiosInstance';

export const transactionApi = {
  // Admin: View global system ledger transactions
  getTransactions: async (params: any = {}) => {
    const response = await axiosInstance.get('/admin/transactions', { params });
    return response.data;
  },

  // User: View own bank account transactions
  getUserTransactions: async (params: any = {}) => {
    const response = await axiosInstance.get('/user/transactions', { params });
    return response.data;
  },
};
export default transactionApi;
