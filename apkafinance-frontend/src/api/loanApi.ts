import axiosInstance from './axiosInstance';

export const loanApi = {
  // Admin: View all system loans
  getLoans: async (params: any = {}) => {
    const response = await axiosInstance.get('/admin/loans', { params });
    return response.data;
  },

  // Admin/Manager: Approve loan disbursement
  approveLoan: async (id: number) => {
    const response = await axiosInstance.post(`/admin/loans/${id}/approve`);
    return response.data;
  },

  // Admin/Manager: Reject loan
  rejectLoan: async (id: number) => {
    const response = await axiosInstance.post(`/admin/loans/${id}/reject`);
    return response.data;
  },

  // User: View own applied loans
  getUserLoans: async () => {
    const response = await axiosInstance.get('/user/loans');
    return response.data;
  },

  // User: Submit new loan application
  applyLoan: async (loanData: any) => {
    const response = await axiosInstance.post('/user/loans/apply', loanData);
    return response.data;
  },

  // User: Single loan details
  getLoanDetails: async (id: number) => {
    const response = await axiosInstance.get(`/user/loans/${id}`);
    return response.data;
  },

  // User: Amortization schedule
  getLoanSchedule: async (id: number) => {
    const response = await axiosInstance.get(`/user/loans/${id}/schedule`);
    return response.data;
  },

  // Manager: View pending approvals
  getPendingApprovals: async (params: any = {}) => {
    const response = await axiosInstance.get('/manager/loans/pending-approvals', { params });
    return response.data;
  },

  // Accountant: Get due today EMIs
  getDueTodayEMIs: async (params: any = {}) => {
    const response = await axiosInstance.get('/accountant/emi/due-today', { params });
    return response.data;
  },

  // Accountant: Get overdue EMIs
  getOverdueEMIs: async (params: any = {}) => {
    const response = await axiosInstance.get('/accountant/emi/overdue', { params });
    return response.data;
  },

  // Accountant: Send reminder trigger
  sendEMIReminder: async (id: number) => {
    const response = await axiosInstance.post(`/accountant/emi/${id}/remind`);
    return response.data;
  },

  // Statement PDF download url path
  getLoanStatementPDFUrl: (id: number) => {
    const token = localStorage.getItem('AuthToken');
    const baseUrl = axiosInstance.defaults.baseURL;
    return `${baseUrl}/user/loans/${id}/export/pdf?token=${token}`;
  },
};
export default loanApi;
