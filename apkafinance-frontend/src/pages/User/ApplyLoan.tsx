import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import loanApi from '../../api/loanApi';
import { 
  DollarSign, 
  Percent, 
  Calendar, 
  Calculator, 
  CheckCircle, 
  Loader2, 
  ShieldAlert,
  Sparkles
} from 'lucide-react';
import toast from 'react-hot-toast';

const ApplyLoan: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [loanType, setLoanType] = useState('Personal');
  const [principal, setPrincipal] = useState(100000); // 1 Lakh default
  const [interestRate, setInterestRate] = useState(10.5); // 10.5% default
  const [tenure, setTenure] = useState(12); // 12 Months default
  
  // Amortization Previews
  const [emi, setEmi] = useState(0);
  const [totalInterest, setTotalInterest] = useState(0);
  const [totalPayable, setTotalPayable] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  // Recalculate EMI whenever principal, rate, or tenure slider moves
  useEffect(() => {
    const P = principal;
    const r = interestRate / (12 * 100); // monthly interest rate
    const n = tenure; // number of installments

    let monthlyEmi = 0;
    if (r === 0) {
      monthlyEmi = P / n;
    } else {
      monthlyEmi = (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    }

    const calculatedEmi = Math.round(monthlyEmi * 100) / 100;
    const calculatedPayable = Math.round(calculatedEmi * n * 100) / 100;
    const calculatedInterest = Math.round((calculatedPayable - P) * 100) / 100;

    setEmi(calculatedEmi);
    setTotalPayable(calculatedPayable);
    setTotalInterest(calculatedInterest);
  }, [principal, interestRate, tenure]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (user?.kyc_status !== 'Verified') {
      toast.error(`Your KYC status is "${user?.kyc_status}". You cannot apply for loans until your KYC profile is Approved/Verified.`);
      return;
    }

    setSubmitting(true);
    try {
      const response = await loanApi.applyLoan({
        loan_type: loanType,
        principal,
        interest_rate: interestRate,
        tenure_months: tenure,
      });

      if (response.success) {
        toast.success(response.message || 'Loan application submitted successfully!');
        navigate('/user/loans');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Loan application submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const isKycVerified = user?.kyc_status === 'Verified';

  return (
    <div className="space-y-6 text-left font-sans">
      
      {/* Title */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-100">Apply for a Loan</h1>
        <p className="text-xs text-slate-400 font-mono uppercase tracking-widest mt-1">
          Interactive sliding-scale debt calculators and auto-repayment schedules
        </p>
      </div>

      {/* KYC Warning banner if not verified */}
      {!isKycVerified && (
        <div className="p-5 rounded-2xl border border-red-500/20 bg-red-500/10 flex items-start space-x-4 max-w-3xl">
          <ShieldAlert className="w-6 h-6 text-red-400 mt-0.5 animate-pulse" />
          <div className="space-y-1">
            <h4 className="text-sm font-bold text-slate-200">KYC Verification Gate Locked</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Your profile KYC status is currently <strong className="text-red-400 uppercase font-mono">{user?.kyc_status}</strong>. To comply with central banking regulations, you are restricted from applying for credit assets until you upload Aadhaar and PAN images inside the <strong className="text-brand">Profile Settings</strong> page.
            </p>
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-12 gap-8 items-stretch">
        
        {/* Sliders Form Column */}
        <form onSubmit={handleSubmit} className="lg:col-span-7 glass-panel p-6 md:p-8 bg-background-card/50 border-border/80 space-y-6">
          <h3 className="text-sm font-bold font-mono text-slate-300 uppercase tracking-widest mb-4">Calculator Parameters</h3>
          
          {/* Loan Segment select */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold font-mono text-slate-400 uppercase tracking-wider">Loan Segment</label>
            <select
              value={loanType}
              onChange={(e) => setLoanType(e.target.value)}
              className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-xs text-slate-300 focus:outline-none focus:border-brand/50"
            >
              <option value="Personal">Personal Loan (Default)</option>
              <option value="Business">SME Business Loan</option>
              <option value="Home">Home Mortgages</option>
              <option value="Car">Car/Vehicle Loan</option>
              <option value="Education">Education Tuition Loan</option>
            </select>
          </div>

          {/* Slider 1: Principal Amount */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold font-mono text-slate-400 uppercase tracking-wider">Requested Capital</label>
              <span className="font-mono text-sm font-bold text-brand">₹{principal.toLocaleString('en-IN')}</span>
            </div>
            <input
              type="range"
              min="10000"
              max="1000000"
              step="5000"
              value={principal}
              onChange={(e) => setPrincipal(parseInt(e.target.value))}
              className="w-full accent-brand h-1.5 bg-background-input border border-border/40 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-500 font-mono">
              <span>Min: ₹10k</span>
              <span>Max: ₹10 Lakhs</span>
            </div>
          </div>

          {/* Slider 2: Interest Rate */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold font-mono text-slate-400 uppercase tracking-wider">Interest Rate (p.a.)</label>
              <span className="font-mono text-sm font-bold text-brand">{interestRate}%</span>
            </div>
            <input
              type="range"
              min="5"
              max="18"
              step="0.1"
              value={interestRate}
              onChange={(e) => setInterestRate(parseFloat(e.target.value))}
              className="w-full accent-brand h-1.5 bg-background-input border border-border/40 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-500 font-mono">
              <span>Min: 5% p.a.</span>
              <span>Max: 18% p.a.</span>
            </div>
          </div>

          {/* Slider 3: Tenure Months */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold font-mono text-slate-400 uppercase tracking-wider">Amortization Tenure</label>
              <span className="font-mono text-sm font-bold text-brand">{tenure} Months</span>
            </div>
            <input
              type="range"
              min="3"
              max="60"
              step="1"
              value={tenure}
              onChange={(e) => setTenure(parseInt(e.target.value))}
              className="w-full accent-brand h-1.5 bg-background-input border border-border/40 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-500 font-mono">
              <span>Min: 3m (Quarterly)</span>
              <span>Max: 60m (5 Years)</span>
            </div>
          </div>

          {/* Apply Submit Button */}
          <button
            type="submit"
            disabled={submitting || !isKycVerified}
            className="w-full bg-brand hover:bg-brand-hover disabled:opacity-40 text-black font-extrabold py-3.5 px-4 rounded-xl shadow-brand hover:shadow-brand-lg transition-all flex items-center justify-center font-sans text-xs uppercase tracking-wider"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Submitting Application...
              </>
            ) : (
              <>
                Submit Loan Application
                <CheckCircle className="w-4 h-4 ml-1.5" />
              </>
            )}
          </button>
        </form>

        {/* Live Math Results Column */}
        <div className="lg:col-span-5 flex flex-col justify-between glass-panel p-6 md:p-8 bg-gradient-to-r from-background-card to-background border-brand/20 relative overflow-hidden text-left">
          <div className="absolute top-0 right-0 w-32 h-32 bg-brand/5 rounded-full filter blur-2xl" />
          
          <div className="space-y-4 relative z-10">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-5 h-5 text-brand drop-shadow-[0_0_5px_rgba(200,240,0,0.5)]" />
              <h4 className="text-sm font-bold font-mono text-slate-200 uppercase">Live Math Schedule Preview</h4>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Slide indicators on the left. The calculator will immediately compile monthly schedules, dividing EMI components across principal balances and interest yields.
            </p>
          </div>

          <div className="space-y-5 pt-8 relative z-10">
            {/* Monthly EMI */}
            <div className="p-4 rounded-2xl bg-background/50 border border-border/60">
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Estimated Monthly EMI</span>
              <p className="text-3xl font-extrabold font-mono text-brand drop-shadow-[0_0_10px_rgba(200,240,0,0.2)] mt-1">
                ₹{emi.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </p>
            </div>

            {/* Side-by-side components */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3.5 rounded-xl bg-background/30 border border-border/50 text-left">
                <span className="text-[9px] font-mono text-slate-500 uppercase block">Total Interest Yield</span>
                <span className="font-mono text-sm font-bold text-slate-200 block mt-0.5">₹{totalInterest.toLocaleString('en-IN')}</span>
              </div>
              <div className="p-3.5 rounded-xl bg-background/30 border border-border/50 text-left">
                <span className="text-[9px] font-mono text-slate-500 uppercase block">Total Repayment Amount</span>
                <span className="font-mono text-sm font-bold text-slate-200 block mt-0.5">₹{totalPayable.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-border/50 mt-6 text-[10px] text-slate-500 font-sans leading-relaxed relative z-10">
            Math formulas match standard annuity amortization protocols. Round adjustments of ±0.01 INR are automatically applied upon regional manager signoff to close outstanding balances gracefully at final tenures.
          </div>
        </div>

      </div>

    </div>
  );
};

export default ApplyLoan;
