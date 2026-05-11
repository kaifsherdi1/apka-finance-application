import React, { useEffect, useState } from 'react';
import axiosInstance from '../../api/axiosInstance';
import { 
  DollarSign, 
  Receipt, 
  ArrowUpRight, 
  TrendingDown, 
  TrendingUp, 
  Calculator,
  Briefcase
} from 'lucide-react';
import toast from 'react-hot-toast';

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await axiosInstance.get('/accountant/dashboard/stats');
        if (response.data.success) {
          setStats(response.data.data);
        }
      } catch (err) {
        toast.error('Failed to load accountant ledger metrics.');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="h-96 flex flex-col items-center justify-center space-y-3">
        <div className="w-8 h-8 rounded-full border-2 border-brand border-t-transparent animate-spin" />
        <span className="text-xs text-slate-400 font-mono uppercase tracking-wider">Loading Financial Ledger...</span>
      </div>
    );
  }

  const kpis = stats?.kpis || {};
  const ledger = stats?.general_ledger || {};
  const budgets = stats?.budget_breakdown || [];

  return (
    <div className="space-y-6 text-left font-sans">
      
      {/* Title */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-100">Financial Audit</h1>
        <p className="text-xs text-slate-400 font-mono uppercase tracking-widest mt-1">
          General Ledger Accounts, EMI Collections, & Budget Allocations
        </p>
      </div>

      {/* KPI Stats Counters */}
      <div className="grid md:grid-cols-3 gap-6">
        
        {/* KPI 1 */}
        <div className="glass-panel p-6 bg-background-card/50 border-border/80 flex items-center justify-between">
          <div className="space-y-1.5">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-wider block">EMIs Due Today</span>
            <h3 className="text-3xl font-extrabold font-mono text-slate-100">
              {kpis.emi_due_today || 0} Installments
            </h3>
            <span className="text-[10px] text-slate-500 font-semibold font-mono block">Pending direct account auto-debit</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-500/10 text-slate-300">
            <Calculator className="w-6 h-6" />
          </div>
        </div>

        {/* KPI 2 */}
        <div className="glass-panel p-6 bg-background-card/50 border-border/80 flex items-center justify-between">
          <div className="space-y-1.5">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-wider block">Due This Week</span>
            <h3 className="text-3xl font-extrabold font-mono text-slate-100">
              {kpis.emi_due_this_week || 0} Installments
            </h3>
            <span className="text-[10px] text-slate-500 font-semibold font-mono block">Inbound cash forecasting target</span>
          </div>
          <div className="p-3 rounded-xl bg-blue-500/10 text-blue-400">
            <Receipt className="w-6 h-6" />
          </div>
        </div>

        {/* KPI 3 */}
        <div className="glass-panel p-6 bg-background-card/50 border-border/80 flex items-center justify-between">
          <div className="space-y-1.5">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-wider block">Overdue Default Queue</span>
            <h3 className="text-3xl font-extrabold font-mono text-red-400 drop-shadow-[0_0_10px_rgba(239,68,68,0.2)]">
              {kpis.overdue_emis_count || 0} Cases
            </h3>
            <span className="text-[10px] text-red-400 font-semibold font-mono block">Auto penalty triggers active</span>
          </div>
          <div className="p-3 rounded-xl bg-red-500/10 text-red-400">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>

      </div>

      {/* General Ledger Balance panel */}
      <div className="glass-panel p-6 md:p-8 bg-gradient-to-r from-background-card to-background border-border/80">
        <h4 className="text-sm font-bold font-mono text-slate-300 uppercase tracking-wider mb-6 flex items-center">
          <DollarSign className="w-4 h-4 text-brand mr-1.5" />
          General Ledger Cash Flows Summary
        </h4>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="p-4 rounded-xl bg-background/50 border border-border/60">
            <div className="flex items-center text-xs font-semibold text-slate-400 mb-1">
              <TrendingUp className="w-4 h-4 text-brand mr-1" />
              Total Credits (Inflow)
            </div>
            <p className="text-2xl font-extrabold font-mono text-brand">₹{(ledger.total_credits || 0).toLocaleString('en-IN')}</p>
          </div>

          <div className="p-4 rounded-xl bg-background/50 border border-border/60">
            <div className="flex items-center text-xs font-semibold text-slate-400 mb-1">
              <TrendingDown className="w-4 h-4 text-red-400 mr-1" />
              Total Debits (Disbursed)
            </div>
            <p className="text-2xl font-extrabold font-mono text-slate-100">₹{(ledger.total_debits || 0).toLocaleString('en-IN')}</p>
          </div>

          <div className="p-4 rounded-xl bg-background/50 border border-brand/20 shadow-brand">
            <div className="flex items-center text-xs font-semibold text-slate-300 mb-1">
              <ArrowUpRight className="w-4 h-4 text-brand mr-1" />
              Net Institutional Cash Flow
            </div>
            <p className="text-2xl font-extrabold font-mono text-brand">₹{(ledger.net_cash_flow || 0).toLocaleString('en-IN')}</p>
          </div>
        </div>
      </div>

      {/* Budget Allotments tree table */}
      <div className="glass-panel p-6 bg-background-card/50 border-border/60 max-w-xl">
        <div className="flex items-center space-x-2 mb-4">
          <Briefcase className="w-4.5 h-4.5 text-brand" />
          <h4 className="text-sm font-bold font-mono text-slate-200 uppercase">Quarterly Budget Allocations</h4>
        </div>

        <div className="space-y-3">
          {budgets.map((item: any, idx: number) => (
            <div key={idx} className="flex justify-between items-center p-3 rounded-lg bg-background-input border border-border/50 hover:border-brand/25 transition-colors">
              <span className="text-xs font-bold text-slate-300 font-sans">{item.name}</span>
              <span className="font-mono text-xs font-bold text-slate-200">₹{item.value.toLocaleString('en-IN')}</span>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};

export default Dashboard;
