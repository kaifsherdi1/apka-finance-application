import React, { useEffect, useState } from 'react';
import loanApi from '../../api/loanApi';
import DataTable, { type Column } from '../../components/ui/DataTable';
import { CheckCircle2, XCircle, FileClock } from 'lucide-react';
import toast from 'react-hot-toast';

const Approvals: React.FC = () => {
  const [loans, setLoans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);

  const fetchPending = async () => {
    setLoading(true);
    try {
      const response = await loanApi.getPendingApprovals({ page: currentPage });
      if (response.success) {
        setLoans(response.data);
        setCurrentPage(response.meta.current_page);
        setLastPage(response.meta.last_page);
      }
    } catch (err) {
      toast.error('Failed to load pending approvals queue.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPending();
  }, [currentPage]);

  const handleApprove = async (id: number, amount: number) => {
    if (!window.confirm(`Disburse ₹${amount.toLocaleString()} directly to borrower's checking account?`)) return;
    try {
      const response = await loanApi.approveLoan(id);
      if (response.success) {
        toast.success(response.message || 'Loan disbursed and schedule amortized.');
        fetchPending();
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
        fetchPending();
      }
    } catch (err) {
      toast.error('Reject action failed.');
    }
  };

  const columns: Column[] = [
    { header: 'ID', accessor: 'id', sortable: true },
    { 
      header: 'Borrower Name', 
      accessor: 'borrower_name', 
      render: (row) => (
        <div className="text-left font-sans">
          <div className="font-semibold text-slate-200">{row.user?.name || 'N/A'}</div>
          <div className="text-[10px] text-slate-500 font-mono">{row.user?.email}</div>
        </div>
      )
    },
    { 
      header: 'Loan Type', 
      accessor: 'loan_type', 
      render: (row) => (
        <span className="px-2 py-0.5 rounded bg-background border border-border/80 font-mono font-bold text-[10px] uppercase text-slate-300">
          {row.loan_type}
        </span>
      )
    },
    { 
      header: 'Capital Required', 
      accessor: 'principal', 
      render: (row) => <span className="font-mono text-slate-200">₹{parseFloat(row.principal).toLocaleString('en-IN')}</span> 
    },
    { 
      header: 'Interest Rate', 
      accessor: 'interest_rate', 
      render: (row) => <span className="font-mono">{row.interest_rate}%</span> 
    },
    { 
      header: 'Duration', 
      accessor: 'tenure_months', 
      render: (row) => <span className="font-mono text-xs">{row.tenure_months} Months</span> 
    },
    { 
      header: 'Monthly Installment (EMI)', 
      accessor: 'monthly_emi', 
      render: (row) => <span className="font-mono font-bold text-slate-200">₹{parseFloat(row.monthly_emi).toLocaleString('en-IN')}</span> 
    },
    {
      header: 'Operations',
      accessor: 'id_actions',
      render: (row) => (
        <div className="flex items-center space-x-1.5">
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
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6 text-left font-sans">
      
      {/* Title */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-100">Review Queue</h1>
        <p className="text-xs text-slate-400 font-mono uppercase tracking-widest mt-1">
          Review Client Applied Loans & Authorize Capital Disbursements
        </p>
      </div>

      {/* Grid Table */}
      <DataTable
        columns={columns}
        data={loans}
        loading={loading}
        searchPlaceholder="Filter queue..."
        currentPage={currentPage}
        lastPage={lastPage}
        onPageChange={(p) => setCurrentPage(p)}
      />

    </div>
  );
};

export default Approvals;
