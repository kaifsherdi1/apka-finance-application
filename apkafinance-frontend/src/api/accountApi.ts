import axiosInstance from './axiosInstance';

export const accountApi = {
  // User: View active checking account
  getAccountDetails: async () => {
    const response = await axiosInstance.get('/user/account');
    return response.data;
  },
};
export default accountApi;
