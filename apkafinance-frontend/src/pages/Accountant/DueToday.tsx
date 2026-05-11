import React, { useEffect, useState } from 'react';
import loanApi from '../../api/loanApi';
import DataTable, { type Column } from '../../components/ui/DataTable';
import { BellRing, CalendarClock, ShieldAlert } from 'lucide-react';
import toast from 'react-hot-toast';

const DueToday: React.FC = () => {
  const [schedules, setSchedules] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);

  const fetchDue = async () => {
    setLoading(true);
    try {
      const response = await loanApi.getDueTodayEMIs({ page: currentPage });
      if (response.success) {
        setSchedules(response.data);
        setCurrentPage(response.meta.current_page);
        setLastPage(response.meta.last_page);
      }
    } catch (err) {
      toast.error('Failed to load EMIs due today.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDue();
  }, [currentPage]);

  const handleRemind = async (id: number, borrowerName: string) => {
    try {
      const response = await loanApi.sendEMIReminder(id);
      if (response.success) {
        toast.success(response.message || `EMI reminder sent to ${borrowerName}.`);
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
      render: (row) => <span className="font-mono text-xs font-semibold">#{row.installment_number}</span> 
    },
    { 
      header: 'EMI Amount Due', 
      accessor: 'emi_amount', 
      render: (row) => <span className="font-mono font-bold text-slate-200">₹{parseFloat(row.emi_amount).toLocaleString('en-IN')}</span> 
    },
    { 
      header: 'Due Date', 
      accessor: 'due_date', 
      render: (row) => <span className="font-mono text-xs text-slate-400">{row.due_date}</span> 
    },
    {
      header: 'Actions',
      accessor: 'id_actions',
      render: (row) => (
        <button
          onClick={() => handleRemind(row.id, row.loan?.user?.name || 'Borrower')}
          className="flex items-center px-3 py-1.5 rounded-lg border border-brand/20 bg-brand/5 hover:bg-brand/15 text-brand text-xs font-bold transition-all"
        >
          <BellRing className="w-3.5 h-3.5 mr-1.5" />
          Send Reminder
        </button>
      )
    }
  ];

  return (
    <div className="space-y-6 text-left font-sans">
      
      {/* Title */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-100">Due Today</h1>
        <p className="text-xs text-slate-400 font-mono uppercase tracking-widest mt-1">
          Monitor Today's Amortization Installments & Dispatch Reminders
        </p>
      </div>

      {/* Info warning */}
      <div className="p-4 rounded-xl border border-border/80 bg-background-card/40 flex items-start space-x-3 max-w-2xl">
        <ShieldAlert className="w-5 h-5 text-brand mt-0.5" />
        <div>
          <h4 className="text-xs font-bold text-slate-200">Cron Trigger Mechanism</h4>
          <p className="text-[11px] text-slate-400 leading-relaxed mt-0.5">
            Our automated scheduling command automatically runs at 12:00 AM daily to deduct balances from client accounts. Handlers below allow manual trigger reminders when clients have insufficient checking assets.
          </p>
        </div>
      </div>

      {/* Main Grid */}
      <DataTable
        columns={columns}
        data={schedules}
        loading={loading}
        searchPlaceholder="Search installments..."
        currentPage={currentPage}
        lastPage={lastPage}
        onPageChange={(p) => setCurrentPage(p)}
      />

    </div>
  );
};

export default DueToday;
