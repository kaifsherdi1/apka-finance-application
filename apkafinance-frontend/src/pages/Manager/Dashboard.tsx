import React, { useEffect, useState } from 'react';
import axiosInstance from '../../api/axiosInstance';
import { 
  FileClock, 
  Target, 
  TrendingUp, 
  Award, 
  AlertCircle,
  FolderOpen,
  ArrowRight
} from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await axiosInstance.get('/manager/dashboard/stats');
        if (response.data.success) {
          setStats(response.data.data);
        }
      } catch (err) {
        toast.error('Failed to load manager department metrics.');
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
        <span className="text-xs text-slate-400 font-mono uppercase tracking-wider">Loading Department Statistics...</span>
      </div>
    );
  }

  const percentage = stats?.target_percentage || 0;
  const actualDisbursed = stats?.current_month_disbursed || 0;
  const targetDisbursement = stats?.target_disbursement || 2500000;

  return (
    <div className="space-y-6 text-left font-sans">
      
      {/* Title Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-100">Operations Control</h1>
        <p className="text-xs text-slate-400 font-mono uppercase tracking-widest mt-1">
          Regional Portfolio Approvals & Team Targets
        </p>
      </div>

      {/* KPI Top Row */}
      <div className="grid md:grid-cols-3 gap-6">
        
        {/* KPI 1: Queue size */}
        <div className="glass-panel p-6 bg-background-card/50 border-border/80 flex items-center justify-between">
          <div className="space-y-2">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-wider block">Approval Backlog</span>
            <h3 className="text-3xl font-extrabold font-mono text-brand drop-shadow-[0_0_10px_rgba(200,240,0,0.2)]">
              {stats?.pending_approvals_count || 0} Applications
            </h3>
            <Link to="/manager/approvals" className="text-xs text-slate-400 hover:text-slate-200 inline-flex items-center">
              Enter review console <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Link>
          </div>
          <div className="p-3 rounded-xl bg-brand/10 text-brand">
            <FileClock className="w-6 h-6" />
          </div>
        </div>

        {/* KPI 2: High value flag */}
        <div className="glass-panel p-6 bg-background-card/50 border-border/80 flex items-center justify-between">
          <div className="space-y-2">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-wider block">High Value Applications</span>
            <h3 className="text-3xl font-extrabold font-mono text-slate-100">
              {stats?.alerts?.high_value_loans_count || 0} Flagged
            </h3>
            <span className="text-[10px] text-red-400 font-semibold uppercase font-mono block">Requires Double Signoff (&gt;10L)</span>
          </div>
          <div className="p-3 rounded-xl bg-red-500/10 text-red-400">
            <AlertCircle className="w-6 h-6" />
          </div>
        </div>

        {/* KPI 3: KYC pending verification */}
        <div className="glass-panel p-6 bg-background-card/50 border-border/80 flex items-center justify-between">
          <div className="space-y-2">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-wider block">Pending Registrations</span>
            <h3 className="text-3xl font-extrabold font-mono text-slate-100">
              {stats?.alerts?.kyc_pending_count || 0} Reviewing
            </h3>
            <span className="text-[10px] text-slate-500 font-semibold uppercase font-mono block">Profile audits in progress</span>
          </div>
          <div className="p-3 rounded-xl bg-blue-500/10 text-blue-400">
            <Target className="w-6 h-6" />
          </div>
        </div>

      </div>

      {/* Goal Target tracker progress block */}
      <div className="glass-panel p-6 md:p-8 bg-gradient-to-r from-background-card to-background border-brand/20 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-44 h-44 bg-brand/5 rounded-full filter blur-3xl" />
        
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 relative z-10">
          
          <div className="space-y-2 max-w-lg">
            <div className="flex items-center space-x-2">
              <Award className="w-5 h-5 text-brand drop-shadow-[0_0_5px_rgba(200,240,0,0.5)]" />
              <h4 className="text-sm font-bold font-mono text-slate-200 uppercase">Monthly Disbursement Target</h4>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed font-sans">
              Keep checking queue files. Disbursing a loan releases currency directly into the borrower's accounts ledger, helping reach the monthly regional asset goal.
            </p>
          </div>

          <div className="text-right space-y-1 md:w-80">
            <div className="flex justify-between items-end text-xs font-mono font-bold">
              <span className="text-slate-400">TARGET: ₹{(targetDisbursement).toLocaleString('en-IN')}</span>
              <span className="text-brand">{percentage}% COMPLETE</span>
            </div>
            {/* Glowing progress rail */}
            <div className="h-2.5 w-full bg-background-input border border-border/80 rounded-full overflow-hidden">
              <div 
                className="h-full bg-brand rounded-full transition-all duration-1000 shadow-brand"
                style={{ width: `${percentage}%` }}
              />
            </div>
            <div className="text-[11px] font-mono text-slate-400 pt-1 flex justify-between">
              <span>Actual: ₹{(actualDisbursed).toLocaleString('en-IN')}</span>
              <span>Goal: ₹{(targetDisbursement).toLocaleString('en-IN')}</span>
            </div>
          </div>

        </div>
      </div>

      {/* Category breakdown portfolio list */}
      <div className="glass-panel p-6 bg-background-card/50 border-border/60 max-w-xl">
        <div className="flex items-center space-x-2 mb-4">
          <FolderOpen className="w-4.5 h-4.5 text-brand" />
          <h4 className="text-sm font-bold font-mono text-slate-200 uppercase">Sector Portfolio Breakdown</h4>
        </div>

        <div className="space-y-4">
          {stats?.team_portfolio && stats.team_portfolio.map((item: any, idx: number) => {
            const amount = parseFloat(item.total_amount) || 0;
            return (
              <div key={idx} className="flex justify-between items-center p-3 rounded-lg bg-background-input border border-border/60">
                <div className="text-left">
                  <div className="text-xs font-bold text-slate-200 uppercase font-mono">{item.loan_type} Loans</div>
                  <div className="text-[10px] text-slate-500 font-semibold">{item.loan_count} Active loan profiles</div>
                </div>
                <div className="text-right font-mono text-sm font-bold text-brand">
                  ₹{amount.toLocaleString('en-IN')}
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};

export default Dashboard;
