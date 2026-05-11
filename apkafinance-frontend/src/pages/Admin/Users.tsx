import React, { useEffect, useState } from 'react';
import axiosInstance from '../../api/axiosInstance';
import userApi from '../../api/userApi';
import DataTable, { type Column } from '../../components/ui/DataTable';
import { 
  UserPlus, 
  Upload, 
  Trash2, 
  Edit3, 
  FileSpreadsheet, 
  CheckCircle2, 
  AlertTriangle,
  X,
  Loader2,
  FileDown
} from 'lucide-react';
import toast from 'react-hot-toast';

const Users: React.FC = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filtering & Pagination States
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [kycFilter, setKycFilter] = useState('');
  
  // Modals States
  const [showAddModal, setShowAddModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  
  // CSV Preview States
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [csvPreview, setCsvPreview] = useState<any[]>([]);
  const [importing, setImporting] = useState(false);

  // New User Form State
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    phone: '',
    password: 'User@123',
    date_of_birth: '',
    gender: 'Male',
    salary: '',
    occupation: 'Salaried',
    aadhaar_number: '',
    pan_number: '',
    bank_name: 'ApkaFinance Bank',
    bank_account_number: '',
    ifsc_code: 'APKA0001234',
    account_type: 'Savings',
  });

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = {
        page: currentPage,
        search,
        role: roleFilter,
        kyc_status: kycFilter,
      };
      const response = await userApi.getUsers(params);
      if (response.success) {
        setUsers(response.data);
        setCurrentPage(response.meta.current_page);
        setLastPage(response.meta.last_page);
      }
    } catch (err) {
      toast.error('Failed to load user directory.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [currentPage, search, roleFilter, kycFilter]);

  const handleCreateUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await userApi.createUser({
        ...newUser,
        salary: parseFloat(newUser.salary) || 0,
      });

      if (response.success) {
        toast.success(response.message || 'User created successfully.');
        setShowAddModal(false);
        fetchUsers();
        // Reset form
        setNewUser({
          name: '',
          email: '',
          phone: '',
          password: 'User@123',
          date_of_birth: '',
          gender: 'Male',
          salary: '',
          occupation: 'Salaried',
          aadhaar_number: '',
          pan_number: '',
          bank_name: 'ApkaFinance Bank',
          bank_account_number: '',
          ifsc_code: 'APKA0001234',
          account_type: 'Savings',
        });
      }
    } catch (err: any) {
      const errors = err.response?.data?.errors;
      if (errors) {
        Object.keys(errors).forEach(k => toast.error(`${k}: ${errors[k][0]}`));
      } else {
        toast.error(err.response?.data?.message || 'Failed to create user.');
      }
    }
  };

  const handleDeleteUser = async (id: number) => {
    if (!window.confirm("Are you sure you want to soft-delete this user account?")) return;
    try {
      const response = await userApi.deleteUser(id);
      if (response.success) {
        toast.success(response.message || 'User deactivated.');
        fetchUsers();
      }
    } catch (err) {
      toast.error('Failed to delete user.');
    }
  };

  // CSV bulk import triggers
  const handleCSVUploadChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCsvFile(file);
    setLoading(true);
    try {
      const response = await userApi.previewCSV(file);
      if (response.success) {
        setCsvPreview(response.data);
        toast.success('CSV parsed successfully. Ready for validation review.');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to parse CSV file.');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmCSVImport = async () => {
    if (csvPreview.length === 0) return;
    setImporting(true);
    try {
      const response = await userApi.confirmCSVImport(csvPreview);
      if (response.success) {
        toast.success(response.message || 'Users imported successfully.');
        setShowImportModal(false);
        setCsvFile(null);
        setCsvPreview([]);
        fetchUsers();
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to import users.');
    } finally {
      setImporting(false);
    }
  };

  // Excel / PDF direct exports download
  const handleExportPDF = () => {
    const token = localStorage.getItem('AuthToken');
    window.open(`http://localhost:8000/api/v1/admin/users/export/pdf?token=${token}`);
  };

  const handleExportExcel = () => {
    const token = localStorage.getItem('AuthToken');
    window.open(`http://localhost:8000/api/v1/admin/users/export/excel?token=${token}`);
  };

  // Define Columns for DataTable
  const columns: Column[] = [
    { header: 'ID', accessor: 'id', sortable: true },
    { 
      header: 'Name', 
      accessor: 'name', 
      sortable: true,
      render: (row) => (
        <div className="flex items-center space-x-3 text-left">
          <div className="w-8 h-8 rounded-full bg-brand/10 border border-brand/20 flex items-center justify-center text-brand font-mono font-bold text-sm">
            {row.name.charAt(0)}
          </div>
          <div>
            <div className="font-semibold text-slate-200">{row.name}</div>
            <div className="text-[10px] text-slate-500 font-mono capitalize">{row.role} account</div>
          </div>
        </div>
      )
    },
    { header: 'Email Address', accessor: 'email' },
    { header: 'Mobile Number', accessor: 'phone' },
    { 
      header: 'KYC Status', 
      accessor: 'kyc_status', 
      render: (row) => {
        const isVerified = row.kyc_status === 'Verified';
        const isPending = row.kyc_status === 'Pending';
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
            isVerified ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' :
            isPending ? 'bg-amber-500/10 border-amber-500/20 text-amber-400 animate-pulse' :
            'bg-red-500/10 border-red-500/20 text-red-400'
          }`}>
            {row.kyc_status}
          </span>
        );
      }
    },
    { 
      header: 'Credit Score', 
      accessor: 'credit_score', 
      render: (row) => (
        <span className={`font-bold font-mono ${
          row.credit_score >= 740 ? 'text-brand' :
          row.credit_score >= 670 ? 'text-emerald-400' :
          row.credit_score >= 580 ? 'text-amber-400' :
          'text-red-400'
        }`}>
          {row.credit_score}
        </span>
      )
    },
    { 
      header: 'Monthly Income', 
      accessor: 'salary', 
      render: (row) => (
        <span className="font-mono">₹{parseFloat(row.salary).toLocaleString('en-IN')}</span>
      )
    },
    {
      header: 'Actions',
      accessor: 'id_actions',
      render: (row) => (
        <div className="flex items-center space-x-2">
          <button
            onClick={() => handleDeleteUser(row.id)}
            className="p-1.5 rounded-lg border border-border bg-background-input hover:border-red-500/40 hover:bg-red-500/10 text-slate-400 hover:text-red-400 transition-all"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6 text-left">
      
      {/* Title + Action Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold font-sans text-slate-100">Users Registry</h1>
          <p className="text-xs text-slate-400 font-mono uppercase tracking-widest mt-1">
            CRUD Directory & CSV Bulk Onboarding
          </p>
        </div>

        <div className="flex items-center space-x-2.5">
          {/* CSV Import */}
          <button
            onClick={() => setShowImportModal(true)}
            className="flex items-center px-4 py-2.5 text-xs font-bold bg-background-card hover:bg-background-hover text-slate-300 border border-border rounded-xl transition-all font-sans"
          >
            <Upload className="w-4 h-4 mr-2" />
            CSV Bulk Import
          </button>

          {/* Add User */}
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center px-4 py-2.5 text-xs font-bold bg-brand hover:bg-brand-hover text-black rounded-xl shadow-brand transition-all font-sans"
          >
            <UserPlus className="w-4 h-4 mr-2" />
            Add Single User
          </button>
        </div>
      </div>

      {/* Grid Filters */}
      <div className="grid md:grid-cols-4 gap-4 glass-panel p-4 bg-background-card/50 border-border/80">
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-xs text-slate-300 focus:outline-none focus:border-brand/50 font-sans"
        >
          <option value="">All Roles</option>
          <option value="admin">Admin</option>
          <option value="manager">Manager</option>
          <option value="accountant">Accountant</option>
          <option value="user">Standard User</option>
        </select>

        <select
          value={kycFilter}
          onChange={(e) => setKycFilter(e.target.value)}
          className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-xs text-slate-300 focus:outline-none focus:border-brand/50 font-sans"
        >
          <option value="">All KYC Statuses</option>
          <option value="Pending">Pending KYC</option>
          <option value="Verified">Verified KYC</option>
          <option value="Rejected">Rejected KYC</option>
        </select>
      </div>

      {/* Main Grid Table */}
      <DataTable
        columns={columns}
        data={users}
        loading={loading}
        searchPlaceholder="Filter users by name or email..."
        onSearchChange={(val) => setSearch(val)}
        currentPage={currentPage}
        lastPage={lastPage}
        onPageChange={(p) => setCurrentPage(p)}
        onExportPDF={handleExportPDF}
        onExportExcel={handleExportExcel}
      />

      {/* ADD SINGLE USER MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 overflow-y-auto">
          <div className="relative max-w-xl w-full glass-panel bg-background-card p-6 md:p-8 border-border">
            <button onClick={() => setShowAddModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-100 p-1.5 rounded-lg">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-lg font-bold text-slate-100 font-sans mb-6">Create New Retail Account</h3>
            
            <form onSubmit={handleCreateUserSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold font-mono text-slate-400 uppercase">Full Name</label>
                  <input
                    type="text" required
                    value={newUser.name}
                    onChange={(e) => setNewUser({...newUser, name: e.target.value})}
                    className="w-full bg-background-input border border-border rounded-xl px-3.5 py-2 text-xs text-slate-100"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold font-mono text-slate-400 uppercase">Email Address</label>
                  <input
                    type="email" required
                    value={newUser.email}
                    onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                    className="w-full bg-background-input border border-border rounded-xl px-3.5 py-2 text-xs text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold font-mono text-slate-400 uppercase">Mobile Phone</label>
                  <input
                    type="text" required
                    value={newUser.phone}
                    onChange={(e) => setNewUser({...newUser, phone: e.target.value})}
                    className="w-full bg-background-input border border-border rounded-xl px-3.5 py-2 text-xs text-slate-100"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold font-mono text-slate-400 uppercase">Monthly Income</label>
                  <input
                    type="number" required
                    value={newUser.salary}
                    onChange={(e) => setNewUser({...newUser, salary: e.target.value})}
                    className="w-full bg-background-input border border-border rounded-xl px-3.5 py-2 text-xs text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold font-mono text-slate-400 uppercase">Aadhaar (12 Digits)</label>
                  <input
                    type="text" required
                    value={newUser.aadhaar_number}
                    onChange={(e) => setNewUser({...newUser, aadhaar_number: e.target.value})}
                    className="w-full bg-background-input border border-border rounded-xl px-3.5 py-2 text-xs text-slate-100"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold font-mono text-slate-400 uppercase">PAN Card Number</label>
                  <input
                    type="text" required
                    value={newUser.pan_number}
                    onChange={(e) => setNewUser({...newUser, pan_number: e.target.value})}
                    className="w-full bg-background-input border border-border rounded-xl px-3.5 py-2 text-xs text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold font-mono text-slate-400 uppercase">Bank Account Number</label>
                  <input
                    type="text" required
                    value={newUser.bank_account_number}
                    onChange={(e) => setNewUser({...newUser, bank_account_number: e.target.value})}
                    className="w-full bg-background-input border border-border rounded-xl px-3.5 py-2 text-xs text-slate-100"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold font-mono text-slate-400 uppercase">Partner Bank Name</label>
                  <input
                    type="text" required
                    value={newUser.bank_name}
                    onChange={(e) => setNewUser({...newUser, bank_name: e.target.value})}
                    className="w-full bg-background-input border border-border rounded-xl px-3.5 py-2 text-xs text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold font-mono text-slate-400 uppercase">Birthdate</label>
                  <input
                    type="date" required
                    value={newUser.date_of_birth}
                    onChange={(e) => setNewUser({...newUser, date_of_birth: e.target.value})}
                    className="w-full bg-background-input border border-border rounded-xl px-3.5 py-2 text-xs text-slate-100"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold font-mono text-slate-400 uppercase">Occupation</label>
                  <select
                    value={newUser.occupation}
                    onChange={(e) => setNewUser({...newUser, occupation: e.target.value})}
                    className="w-full bg-background-input border border-border rounded-xl px-3.5 py-2 text-xs text-slate-100"
                  >
                    <option value="Salaried">Salaried</option>
                    <option value="Self-Employed">Self-Employed</option>
                    <option value="Government Job">Government Job</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-5 py-2.5 rounded-xl border border-border text-xs font-bold text-slate-300 hover:text-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-brand text-black text-xs font-extrabold shadow-brand"
                >
                  Submit Creation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CSV IMPORT PREVIEW MODAL */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 overflow-y-auto">
          <div className="relative max-w-4xl w-full glass-panel bg-background-card p-6 md:p-8 border-border">
            <button onClick={() => setShowImportModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-100 p-1.5 rounded-lg">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-lg font-bold text-slate-100 font-sans mb-3">CSV Bulk Onboarding Stream</h3>
            <p className="text-xs text-slate-400 mb-6 font-sans">
              Drag or upload a financial CSV. Our engine will check Aadhaar/PAN parameters against unique locks prior to account authorization.
            </p>

            {/* File Input box */}
            <div className="p-8 border-2 border-dashed border-border rounded-2xl flex flex-col items-center justify-center bg-background/40 hover:bg-background/80 hover:border-brand/40 transition-all cursor-pointer relative">
              <input
                type="file"
                accept=".csv"
                onChange={handleCSVUploadChange}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
              <FileSpreadsheet className="w-10 h-10 text-brand mb-3" />
              <span className="text-xs font-semibold text-slate-300">{csvFile ? csvFile.name : 'Select or drop a CSV file (.csv)'}</span>
              <span className="text-[10px] text-slate-500 font-mono mt-1">Recommended size &lt; 2MB</span>
            </div>

            {/* Preview Stream Table */}
            {csvPreview.length > 0 && (
              <div className="mt-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold font-mono text-brand uppercase tracking-wider">Previewing Loaded Rows ({csvPreview.length})</h4>
                  <div className="flex items-center space-x-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-brand animate-pulse" />
                    <span className="text-[10px] font-mono text-slate-400 uppercase">Pre-Validation Success</span>
                  </div>
                </div>

                <div className="max-h-60 overflow-y-auto rounded-xl border border-border">
                  <table className="w-full text-xs text-left text-slate-300">
                    <thead className="bg-background-input/60 text-[10px] font-mono uppercase text-slate-400 border-b border-border/80">
                      <tr>
                        <th className="px-4 py-2.5">Name</th>
                        <th className="px-4 py-2.5">Email</th>
                        <th className="px-4 py-2.5">Salary</th>
                        <th className="px-4 py-2.5">Aadhaar</th>
                        <th className="px-4 py-2.5">Validation</th>
                      </tr>
                    </thead>
                    <tbody>
                      {csvPreview.map((item, idx) => (
                        <tr key={idx} className="border-b border-border/30 bg-background/20">
                          <td className="px-4 py-2">{item.name}</td>
                          <td className="px-4 py-2 font-mono text-slate-400">{item.email}</td>
                          <td className="px-4 py-2 font-mono">₹{item.salary}</td>
                          <td className="px-4 py-2 font-mono text-slate-500">{item.aadhaar_number}</td>
                          <td className="px-4 py-2">
                            <span className="inline-flex items-center text-[10px] font-semibold text-brand">
                              <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                              Valid row
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="pt-4 flex justify-end space-x-3 border-t border-border/40">
                  <button
                    onClick={() => {
                      setCsvFile(null);
                      setCsvPreview([]);
                    }}
                    className="px-5 py-2.5 rounded-xl border border-border text-xs font-bold text-slate-300 hover:text-red-400"
                  >
                    Clear Preview
                  </button>
                  <button
                    onClick={handleConfirmCSVImport}
                    disabled={importing}
                    className="px-6 py-2.5 rounded-xl bg-brand hover:bg-brand-hover disabled:opacity-40 text-black text-xs font-extrabold shadow-brand flex items-center"
                  >
                    {importing ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Seeding Accounts...
                      </>
                    ) : (
                      <>
                        Confirm Bulk Import
                        <CheckCircle2 className="w-4 h-4 ml-2" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
};

export default Users;
