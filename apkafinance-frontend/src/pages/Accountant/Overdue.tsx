import React, { useEffect, useState } from 'react';
import loanApi from '../../api/loanApi';
import DataTable, { type Column } from '../../components/ui/DataTable';
import { AlertCircle, BellRing } from 'lucide-react';
import toast from 'react-hot-toast';

const Overdue: React.FC = () => {
  const [schedules, setSchedules] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);

  const fetchOverdue = async () => {
    setLoading(true);
    try {
      const response = await loanApi.getOverdueEMIs({ page: currentPage });
      if (response.success) {
        setSchedules(response.data);
        setCurrentPage(response.meta.current_page);
        setLastPage(response.meta.last_page);
      }
    } catch (err) {
      toast.error('Failed to load overdue EMIs queue.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverdue();
  }, [currentPage]);

  const handleRemind = async (id: number, borrowerName: string) => {
    try {
      const response = await loanApi.sendEMIReminder(id);
      if (response.success) {
        toast.success(response.message || `Overdue notice dispatched to ${borrowerName}.`);
      }
    } catch (err) {
      toast.error('Failed to trigger manual reminder notification.');
    }
  };

  const columns: Column[] = [
    { header: 'Installment ID', accessor: 'id', sortable: true },
    { 
      header: 'Borrower', 
      accessor: 'borrower_name', 
      render: (row) => (
        <div className="text-left font-sans">
          <div className="font-semibold text-slate-200">{row.loan?.user?.name || 'N/A'}</div>
          <div className="text-[10px] text-slate-500 font-mono">Phone: {row.loan?.user?.phone}</div>
        </div>
      )
    },
    { 
      header: 'Loan Segment', 
      accessor: 'loan_type', 
      render: (row) => (
        <span className="px-2 py-0.5 rounded bg-background border border-border/80 font-mono text-[10px] uppercase text-slate-300">
          {row.loan?.loan_type}
        </span>
      )
    },
    { 
      header: 'Installment No.', 
      accessor: 'installment_number', 
      render: (row) => <span className="font-mono text-xs font-semibold text-red-400">#{row.installment_number}</span> 
    },
    { 
      header: 'Base EMI amount', 
      accessor: 'emi_amount', 
      render: (row) => <span className="font-mono text-slate-300">₹{parseFloat(row.emi_amount).toLocaleString('en-IN')}</span> 
    },
    { 
      header: 'Accrued Penalty', 
      accessor: 'penalty', 
      render: (row) => <span className="font-mono text-xs font-bold text-red-400">₹{parseFloat(row.penalty).toLocaleString('en-IN')}</span> 
    },
    { 
      header: 'Total Overdue', 
      accessor: 'total_due', 
      render: (row) => {
        const total = parseFloat(row.emi_amount) + parseFloat(row.penalty);
        return <span className="font-mono font-bold text-red-500">₹{total.toLocaleString('en-IN')}</span>;
      }
    },
    { 
      header: 'Missed Date', 
      accessor: 'due_date', 
      render: (row) => <span className="font-mono text-xs text-slate-400">{row.due_date}</span> 
    },
    {
      header: 'Actions',
      accessor: 'id_actions',
      render: (row) => (
        <button
          onClick={() => handleRemind(row.id, row.loan?.user?.name || 'Borrower')}
          className="flex items-center px-3 py-1.5 rounded-lg border border-red-500/20 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-bold transition-all"
        >
          <AlertCircle className="w-3.5 h-3.5 mr-1.5 animate-pulse" />
          Send Warning
        </button>
      )
    }
  ];

  return (
    <div className="space-y-6 text-left font-sans">
      
      {/* Title */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-100">Overdue Portfolio</h1>
        <p className="text-xs text-slate-400 font-mono uppercase tracking-widest mt-1">
          Monitor Accounts In Default, Track Late Penalties, & Issue Notices
        </p>
      </div>

      {/* Main Grid */}
      <DataTable
        columns={columns}
        data={schedules}
        loading={loading}
        searchPlaceholder="Search overdue accounts..."
        currentPage={currentPage}
        lastPage={lastPage}
        onPageChange={(p) => setCurrentPage(p)}
      />

    </div>
  );
};

export default Overdue;
