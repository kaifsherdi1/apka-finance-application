import React, { useEffect, useState } from 'react';
import loanApi from '../../api/loanApi';
import DataTable, { type Column } from '../../components/ui/DataTable';
import { FileDown, Eye, XCircle, RefreshCw, FileClock } from 'lucide-react';
import toast from 'react-hot-toast';

const Loans: React.FC = () => {
  const [loans, setLoans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Selected Loan Installment Modal
  const [selectedLoan, setSelectedLoan] = useState<any | null>(null);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [scheduleData, setScheduleData] = useState<any[]>([]);
  const [loadingSchedule, setLoadingSchedule] = useState(false);

  const fetchUserLoans = async () => {
    setLoading(true);
    try {
      const response = await loanApi.getUserLoans();
      if (response.success) {
        setLoans(response.data);
      }
    } catch (err) {
      toast.error('Failed to load your loans portfolio.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserLoans();
  }, []);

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

  const handleDownloadPDF = (loanId: number) => {
    const url = loanApi.getLoanStatementPDFUrl(loanId);
    window.open(url, '_blank');
  };

  const columns: Column[] = [
    { header: 'Loan ID', accessor: 'id', sortable: true, render: (row) => <span className="font-mono text-xs text-slate-500">LN-{strPad(row.id)}</span> },
    { 
      header: 'Loan Type', 
      accessor: 'loan_type', 
      render: (row) => (
        <span className="px-2 py-0.5 rounded bg-background border border-border/80 font-mono font-bold text-[10px] uppercase text-slate-300">
          {row.loan_type}
        </span>
      )
    },
    { header: 'Principal Amount', accessor: 'principal', render: (row) => <span className="font-mono text-slate-200">₹{parseFloat(row.principal).toLocaleString('en-IN')}</span> },
    { header: 'Interest Rate', accessor: 'interest_rate', render: (row) => <span className="font-mono">{row.interest_rate}%</span> },
    { header: 'Tenure', accessor: 'tenure_months', render: (row) => <span className="font-mono text-xs">{row.tenure_months} Months</span> },
    { header: 'Monthly EMI', accessor: 'monthly_emi', render: (row) => <span className="font-mono font-bold text-slate-200">₹{parseFloat(row.monthly_emi).toLocaleString('en-IN')}</span> },
    { header: 'Outstanding', accessor: 'outstanding_balance', render: (row) => <span className="font-mono font-bold text-red-400">₹{parseFloat(row.outstanding_balance).toLocaleString('en-IN')}</span> },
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
          {row.status !== 'Pending' && row.status !== 'Rejected' && (
            <>
              <button
                onClick={() => handleViewSchedule(row)}
                className="p-1.5 rounded-lg border border-border bg-background-input text-slate-400 hover:text-brand hover:border-brand/30 transition-all"
                title="View Installment Schedule"
              >
                <Eye className="w-4 h-4" />
              </button>
              
              <button
                onClick={() => handleDownloadPDF(row.id)}
                className="p-1.5 rounded-lg border border-border bg-background-input text-slate-400 hover:text-brand hover:border-brand/30 transition-all"
                title="Download PDF Statement"
              >
                <FileDown className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6 text-left font-sans">
      
      {/* Title Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-100">My Loans</h1>
        <p className="text-xs text-slate-400 font-mono uppercase tracking-widest mt-1">
          Review Applied Loans, Amortization Installments, & Export PDF Statements
        </p>
      </div>

      {/* Main Grid */}
      <DataTable
        columns={columns}
        data={loans}
        loading={loading}
        searchPlaceholder="Filter loans..."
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

            <h3 className="text-lg font-bold text-slate-100 font-sans mb-1">Amortization Installment List</h3>
            <p className="text-xs text-slate-400 font-mono uppercase mb-6">
              Loan Reference: #LN-{strPad(selectedLoan.id)}
            </p>

            {loadingSchedule ? (
              <div className="py-12 text-center">
                <RefreshCw className="w-7 h-7 text-brand animate-spin mx-auto mb-2" />
                <span className="text-xs text-slate-500 font-mono uppercase tracking-wider">Loading Repayments ledger...</span>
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
