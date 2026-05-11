import React, { useEffect, useState } from 'react';
import loanApi from '../../api/loanApi';
import DataTable, { type Column } from '../../components/ui/DataTable';
import { CheckCircle2, XCircle, FileClock, Eye, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

const Loans: React.FC = () => {
  const [loans, setLoans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Pagination & Filters
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  // Selected Loan Installment Modal
  const [selectedLoan, setSelectedLoan] = useState<any | null>(null);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [scheduleData, setScheduleData] = useState<any[]>([]);
  const [loadingSchedule, setLoadingSchedule] = useState(false);

  const fetchLoans = async () => {
    setLoading(true);
    try {
      const params = {
        page: currentPage,
        status: statusFilter,
        loan_type: typeFilter,
        search,
      };
      const response = await loanApi.getLoans(params);
      if (response.success) {
        setLoans(response.data);
        setCurrentPage(response.meta.current_page);
        setLastPage(response.meta.last_page);
      }
    } catch (err) {
      toast.error('Failed to load loans portfolio.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLoans();
  }, [currentPage, search, statusFilter, typeFilter]);

  const handleApprove = async (id: number, amount: number) => {
    if (!window.confirm(`Disburse ₹${amount.toLocaleString()} directly to the user checking account?`)) return;
    try {
      const response = await loanApi.approveLoan(id);
      if (response.success) {
        toast.success(response.message || 'Loan disbursed and schedule amortized.');
        fetchLoans();
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Approve disbursement failed.');
    }
  };

  const handleReject = async (id: number) => {
    if (!window.confirm("Reject this loan application?")) return;
    try {
      const response = await loanApi.rejectLoan(id);
      if (response.success) {
        toast.success(response.message || 'Loan application rejected.');
        fetchLoans();
      }
    } catch (err) {
      toast.error('Reject action failed.');
    }
  };

  const handleViewSchedule = async (loan: any) => {
    setSelectedLoan(loan);
    setShowScheduleModal(true);
    setLoadingSchedule(true);
    try {
      const response = await loanApi.getLoanSchedule(loan.id);
      if (response.success) {
        setScheduleData(response.data);
      }
    } catch (err) {
      toast.error('Failed to load amortization installments.');
    } finally {
      setLoadingSchedule(false);
    }
  };

  const handleExportPDF = () => {
    const token = localStorage.getItem('AuthToken');
    window.open(`http://localhost:8000/api/v1/admin/loans/export/pdf?token=${token}`);
  };

  const handleExportExcel = () => {
    const token = localStorage.getItem('AuthToken');
    window.open(`http://localhost:8000/api/v1/admin/loans/export/excel?token=${token}`);
  };

  const columns: Column[] = [
    { header: 'ID', accessor: 'id', sortable: true },
    { 
      header: 'Borrower', 
      accessor: 'borrower_name', 
      render: (row) => (
        <div className="text-left">
          <div className="font-semibold text-slate-200">{row.user?.name || 'Guest User'}</div>
          <div className="text-[10px] text-slate-500 font-mono">{row.user?.email}</div>
        </div>
      )
    },
    { 
      header: 'Loan Segment', 
      accessor: 'loan_type', 
      render: (row) => (
        <span className="px-2 py-0.5 rounded bg-background border border-border/85 font-mono font-bold text-[10px] uppercase text-slate-300">
          {row.loan_type}
        </span>
      )
    },
    { 
      header: 'Principal', 
      accessor: 'principal', 
      render: (row) => <span className="font-mono text-slate-200">₹{parseFloat(row.principal).toLocaleString('en-IN')}</span> 
    },
    { 
      header: 'Interest Rate', 
      accessor: 'interest_rate', 
      render: (row) => <span className="font-mono">{row.interest_rate}%</span> 
    },
    { 
      header: 'Tenure', 
      accessor: 'tenure_months', 
      render: (row) => <span className="font-mono text-xs">{row.tenure_months} Months</span> 
    },
    { 
      header: 'Status', 
      accessor: 'status', 
      render: (row) => {
        const isActive = row.status === 'Active';
        const isPending = row.status === 'Pending';
        const isClosed = row.status === 'Closed';
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
            isActive ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' :
            isPending ? 'bg-amber-500/10 border-amber-500/20 text-amber-400 animate-pulse' :
            isClosed ? 'bg-blue-500/10 border-blue-500/20 text-blue-400' :
            'bg-red-500/10 border-red-500/20 text-red-400'
          }`}>
            {row.status}
          </span>
        );
      }
    },
    {
      header: 'Actions',
      accessor: 'id_actions',
      render: (row) => (
        <div className="flex items-center space-x-1.5">
          {/* Schedule view */}
          {row.status !== 'Pending' && (
            <button
              onClick={() => handleViewSchedule(row)}
              className="p-1.5 rounded-lg border border-border bg-background-input text-slate-400 hover:text-brand hover:border-brand/30 transition-all"
              title="View Installment Schedule"
            >
              <Eye className="w-4 h-4" />
            </button>
          )}

          {/* Pending Controls */}
          {row.status === 'Pending' && (
            <>
              <button
                onClick={() => handleApprove(row.id, row.principal)}
                className="p-1.5 rounded-lg border border-emerald-500/20 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 transition-all"
                title="Approve & Disburse"
              >
                <CheckCircle2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleReject(row.id)}
                className="p-1.5 rounded-lg border border-red-500/20 bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all"
                title="Reject Application"
              >
                <XCircle className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6 text-left font-sans">
      
      {/* Header Title */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-100">Loans Portfolio</h1>
        <p className="text-xs text-slate-400 font-mono uppercase tracking-widest mt-1">
          Review Loan Applications, Auto-Amortize Schedules, & Disburse Capitals
        </p>
      </div>

      {/* Grid Filters */}
      <div className="grid md:grid-cols-4 gap-4 glass-panel p-4 bg-background-card/50 border-border/80">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-xs text-slate-300 focus:outline-none"
        >
          <option value="">All Statuses</option>
          <option value="Pending">Pending Review</option>
          <option value="Active">Active Disbursements</option>
          <option value="Closed">Fully Closed</option>
          <option value="Rejected">Rejected Application</option>
        </select>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-xs text-slate-300 focus:outline-none"
        >
          <option value="">All Segments</option>
          <option value="Personal">Personal Loan</option>
          <option value="Business">Business Loan</option>
          <option value="Home">Home Loan</option>
          <option value="Car">Car Loan</option>
          <option value="Education">Education Loan</option>
        </select>
      </div>

      {/* Data Table */}
      <DataTable
        columns={columns}
        data={loans}
        loading={loading}
        searchPlaceholder="Search borrower by name or email..."
        onSearchChange={(val) => setSearch(val)}
        currentPage={currentPage}
        lastPage={lastPage}
        onPageChange={(p) => setCurrentPage(p)}
        onExportPDF={handleExportPDF}
        onExportExcel={handleExportExcel}
      />

      {/* VIEW LOAN SCHEDULE MODAL */}
      {showScheduleModal && selectedLoan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 overflow-y-auto">
          <div className="relative max-w-4xl w-full glass-panel bg-background-card p-6 md:p-8 border-border text-left">
            <button 
              onClick={() => setShowScheduleModal(false)} 
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-100 p-1.5 rounded-lg border border-transparent hover:border-border"
            >
              <XCircle className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-slate-100 font-sans mb-1">Amortization Installments</h3>
            <p className="text-xs text-slate-400 font-mono uppercase mb-6">
              Loan Ref: #LN-{strPad(selectedLoan.id)} | Borrower: {selectedLoan.user?.name}
            </p>

            {loadingSchedule ? (
              <div className="py-12 text-center">
                <RefreshCw className="w-7 h-7 text-brand animate-spin mx-auto mb-2" />
                <span className="text-xs text-slate-500 font-mono uppercase tracking-wider">Syncing Amortization Ledger...</span>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-border">
                <table className="w-full text-xs text-left text-slate-300">
                  <thead className="bg-background-input/60 text-[10px] font-mono text-slate-400 uppercase border-b border-border/80">
                    <tr>
                      <th className="px-5 py-3">Inst #</th>
                      <th className="px-5 py-3">Due Date</th>
                      <th className="px-5 py-3">Installment EMI</th>
                      <th className="px-5 py-3">Principal Component</th>
                      <th className="px-5 py-3">Interest Component</th>
                      <th className="px-5 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {scheduleData.map((inst) => (
                      <tr key={inst.id} className="border-b border-border/40 hover:bg-background-hover/20">
                        <td className="px-5 py-3 font-semibold font-mono">{inst.installment_number}</td>
                        <td className="px-5 py-3 font-mono text-slate-400">{inst.due_date}</td>
                        <td className="px-5 py-3 font-bold text-slate-200">₹{parseFloat(inst.emi_amount).toLocaleString('en-IN')}</td>
                        <td className="px-5 py-3 font-mono">₹{parseFloat(inst.principal_component).toLocaleString('en-IN')}</td>
                        <td className="px-5 py-3 font-mono">₹{parseFloat(inst.interest_component).toLocaleString('en-IN')}</td>
                        <td className="px-5 py-3">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold border ${
                            inst.status === 'Paid' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' :
                            inst.status === 'Overdue' ? 'bg-red-500/10 border-red-500/20 text-red-400 animate-pulse' :
                            'bg-amber-500/10 border-amber-500/20 text-amber-400'
                          }`}>
                            {inst.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
};

// Helper padding
function strPad(id: number): string {
  return String(id).padStart(4, '0');
}

export default Loans;
