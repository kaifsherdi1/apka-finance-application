import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { userApi } from '../../api/userApi';
import { 
  Shield, 
  User, 
  Briefcase, 
  Building2, 
  ArrowRight, 
  ArrowLeft, 
  Loader2, 
  Check, 
  AlertTriangle,
  Eye,
  EyeOff
} from 'lucide-react';
import toast from 'react-hot-toast';

const Register: React.FC = () => {
  const { register, loading } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    password_confirmation: '',
    date_of_birth: '',
    gender: 'Male',
    // Finance / KYC
    salary: '',
    occupation: 'Salaried',
    company_name: '',
    aadhaar_number: '',
    pan_number: '',
    // Bank info
    bank_name: 'ApkaFinance Bank',
    bank_account_number: '',
    ifsc_code: 'APKA0001234',
    account_type: 'Savings',
    // Address
    address_line_1: '',
    address_line_2: '',
    city: '',
    state: '',
    country: 'India',
    postal_code: '',
  });

  // Async blur duplicate checks error storage
  const [duplicateErrors, setDuplicateErrors] = useState<{ [key: string]: string }>({});
  const [checkingField, setCheckingField] = useState<{ [key: string]: boolean }>({});

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    
    // Clear duplicate error when typing starts
    if (duplicateErrors[name]) {
      setDuplicateErrors({ ...duplicateErrors, [name]: '' });
    }
  };

  // Perform backend duplicate check on input blur
  const performBlurCheck = async (field: string, value: string) => {
    if (!value) return;

    // Minimal client-side sanity checks before hitting backend
    if (field === 'email' && !value.includes('@')) return;
    if (field === 'phone' && value.length < 10) return;
    if (field === 'aadhaar_number' && value.length !== 12) return;
    if (field === 'pan_number' && value.length !== 10) return;

    setCheckingField(prev => ({ ...prev, [field]: true }));
    try {
      const response = await userApi.checkDuplicate(field, value);
      if (response.success && response.duplicate) {
        setDuplicateErrors(prev => ({ 
          ...prev, 
          [field]: `${field.replace('_', ' ').toUpperCase()} already linked to an active account.` 
        }));
      }
    } catch (err) {
      console.warn("Async blur check failed:", err);
    } finally {
      setCheckingField(prev => ({ ...prev, [field]: false }));
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const fieldsToCheck = ['email', 'phone', 'aadhaar_number', 'pan_number', 'bank_account_number'];
    
    if (fieldsToCheck.includes(name)) {
      performBlurCheck(name, value);
    }
  };

  const nextStep = () => {
    // Basic step validations
    if (step === 1) {
      if (!formData.name || !formData.email || !formData.phone || !formData.password || !formData.date_of_birth) {
        toast.error("Please fill all required profile fields.");
        return;
      }
      if (formData.password !== formData.password_confirmation) {
        toast.error("Passwords do not match.");
        return;
      }
      if (duplicateErrors.email || duplicateErrors.phone) {
        toast.error("Please resolve duplicate field errors.");
        return;
      }
    }

    if (step === 2) {
      if (!formData.salary || !formData.aadhaar_number || !formData.pan_number || !formData.address_line_1 || !formData.city || !formData.state || !formData.postal_code) {
        toast.error("Please complete address and KYC details.");
        return;
      }
      if (duplicateErrors.aadhaar_number || duplicateErrors.pan_number) {
        toast.error("Please resolve duplicate identifier errors.");
        return;
      }
    }

    setStep(prev => prev + 1);
  };

  const prevStep = () => {
    setStep(prev => prev - 1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (duplicateErrors.bank_account_number) {
      toast.error("Please resolve duplicate account number.");
      return;
    }

    // Submit payload
    const success = await register({
      ...formData,
      salary: parseFloat(formData.salary),
    });

    if (success) {
      navigate('/user/dashboard');
    }
  };

  // Steps breadcrumbs
  const renderStepIndicators = () => {
    const stepsList = [
      { num: 1, label: 'Profile', icon: User },
      { num: 2, label: 'KYC & Income', icon: Briefcase },
      { num: 3, label: 'Bank Acc', icon: Building2 },
    ];
    return (
      <div className="flex items-center justify-center space-x-4 md:space-x-8 mb-8 font-mono">
        {stepsList.map((s, idx) => {
          const StepIcon = s.icon;
          const isActive = step === s.num;
          const isCompleted = step > s.num;

          return (
            <React.Fragment key={s.num}>
              <div className="flex items-center space-x-2">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center border text-xs font-bold transition-all ${
                  isActive 
                    ? 'bg-brand text-black border-brand shadow-brand' 
                    : isCompleted 
                      ? 'bg-brand/10 border-brand text-brand' 
                      : 'border-border/80 text-slate-500 bg-background-input/30'
                }`}>
                  {isCompleted ? <Check className="w-4 h-4" /> : s.num}
                </div>
                <span className={`text-xs font-semibold hidden md:inline ${isActive ? 'text-slate-100' : 'text-slate-500'}`}>
                  {s.label}
                </span>
              </div>
              {idx < stepsList.length - 1 && (
                <div className={`h-0.5 w-8 md:w-16 ${step > s.num ? 'bg-brand/50' : 'bg-border/60'}`} />
              )}
            </React.Fragment>
          );
        })}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 md:p-6 relative overflow-hidden font-sans">
      
      {/* Background glow effects */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand/5 rounded-full filter blur-[120px] animate-pulse-slow" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/5 rounded-full filter blur-[120px] animate-pulse-slow" />

      <div className="max-w-2xl w-full glass-panel p-6 md:p-10 bg-background-card/90 shadow-brand-lg border-border/60 relative z-10 text-left">
        
        {/* Header branding */}
        <div className="flex items-center space-x-3 mb-6 justify-center">
          <div className="w-8 h-8 rounded-lg bg-brand flex items-center justify-center shadow-brand">
            <Shield className="w-5 h-5 text-black" />
          </div>
          <span className="text-xl font-extrabold tracking-wider font-mono">
            Apka<span className="text-brand">Finance</span>
          </span>
        </div>

        <div className="text-center space-y-1 mb-8">
          <h2 className="text-xl font-bold text-slate-100">Retail Client Registration</h2>
          <p className="text-xs text-slate-400">Complete the 3-step secure application to activate your portfolio</p>
        </div>

        {/* Wizard indicators */}
        {renderStepIndicators()}

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* STEP 1: Personal profile */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold font-mono text-slate-400 uppercase">Full Name *</label>
                  <input
                    type="text"
                    required
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full bg-background-input border border-border rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:border-brand/50 focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold font-mono text-slate-400 uppercase">Birthdate *</label>
                  <input
                    type="date"
                    required
                    name="date_of_birth"
                    value={formData.date_of_birth}
                    onChange={handleInputChange}
                    className="w-full bg-background-input border border-border rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:border-brand/50 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold font-mono text-slate-400 uppercase">Email Address *</label>
                <input
                  type="email"
                  required
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  onBlur={handleBlur}
                  className={`w-full bg-background-input border rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none ${
                    duplicateErrors.email ? 'border-red-500 focus:border-red-500' : 'border-border focus:border-brand/50'
                  }`}
                />
                {checkingField.email && <span className="text-[10px] text-slate-500 font-mono">Checking availability...</span>}
                {duplicateErrors.email && (
                  <div className="text-[10px] text-red-400 font-mono flex items-center mt-1">
                    <AlertTriangle className="w-3.5 h-3.5 mr-1" />
                    {duplicateErrors.email}
                  </div>
                )}
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold font-mono text-slate-400 uppercase">Mobile Number *</label>
                  <input
                    type="text"
                    required
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    onBlur={handleBlur}
                    placeholder="e.g. 9812345678"
                    className={`w-full bg-background-input border rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none ${
                      duplicateErrors.phone ? 'border-red-500 focus:border-red-500' : 'border-border focus:border-brand/50'
                    }`}
                  />
                  {checkingField.phone && <span className="text-[10px] text-slate-500 font-mono">Checking uniqueness...</span>}
                  {duplicateErrors.phone && (
                    <div className="text-[10px] text-red-400 font-mono flex items-center mt-1">
                      <AlertTriangle className="w-3.5 h-3.5 mr-1" />
                      {duplicateErrors.phone}
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold font-mono text-slate-400 uppercase">Gender</label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleInputChange}
                    className="w-full bg-background-input border border-border rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:border-brand/50 focus:outline-none"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold font-mono text-slate-400 uppercase">Password *</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      className="w-full bg-background-input border border-border rounded-xl pl-4 pr-11 py-2.5 text-sm text-slate-100 focus:border-brand/50 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-100 p-0.5 rounded focus:outline-none"
                      title={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold font-mono text-slate-400 uppercase">Confirm Password *</label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      required
                      name="password_confirmation"
                      value={formData.password_confirmation}
                      onChange={handleInputChange}
                      className="w-full bg-background-input border border-border rounded-xl pl-4 pr-11 py-2.5 text-sm text-slate-100 focus:border-brand/50 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-100 p-0.5 rounded focus:outline-none"
                      title={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Income / KYC Identifiers */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold font-mono text-slate-400 uppercase">Aadhaar Number (12 Digits) *</label>
                  <input
                    type="text"
                    required
                    name="aadhaar_number"
                    value={formData.aadhaar_number}
                    onChange={handleInputChange}
                    onBlur={handleBlur}
                    placeholder="e.g. 123456789012"
                    className={`w-full bg-background-input border rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none ${
                      duplicateErrors.aadhaar_number ? 'border-red-500 focus:border-red-500' : 'border-border focus:border-brand/50'
                    }`}
                  />
                  {duplicateErrors.aadhaar_number && (
                    <div className="text-[10px] text-red-400 font-mono flex items-center mt-1">
                      <AlertTriangle className="w-3.5 h-3.5 mr-1" />
                      {duplicateErrors.aadhaar_number}
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold font-mono text-slate-400 uppercase">PAN Card Number *</label>
                  <input
                    type="text"
                    required
                    name="pan_number"
                    value={formData.pan_number}
                    onChange={handleInputChange}
                    onBlur={handleBlur}
                    placeholder="e.g. ABCDE1234F"
                    className={`w-full bg-background-input border rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none ${
                      duplicateErrors.pan_number ? 'border-red-500 focus:border-red-500' : 'border-border focus:border-brand/50'
                    }`}
                  />
                  {duplicateErrors.pan_number && (
                    <div className="text-[10px] text-red-400 font-mono flex items-center mt-1">
                      <AlertTriangle className="w-3.5 h-3.5 mr-1" />
                      {duplicateErrors.pan_number}
                    </div>
                  )}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold font-mono text-slate-400 uppercase">Monthly Salary (INR) *</label>
                  <input
                    type="number"
                    required
                    name="salary"
                    value={formData.salary}
                    onChange={handleInputChange}
                    className="w-full bg-background-input border border-border rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:border-brand/50 focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold font-mono text-slate-400 uppercase">Occupation</label>
                  <select
                    name="occupation"
                    value={formData.occupation}
                    onChange={handleInputChange}
                    className="w-full bg-background-input border border-border rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:border-brand/50 focus:outline-none"
                  >
                    <option value="Salaried">Salaried</option>
                    <option value="Self-Employed">Self-Employed</option>
                    <option value="Government Job">Government Job</option>
                    <option value="Professional">Professional</option>
                    <option value="Student">Student</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold font-mono text-slate-400 uppercase">Address Line 1 *</label>
                <input
                  type="text"
                  required
                  name="address_line_1"
                  value={formData.address_line_1}
                  onChange={handleInputChange}
                  className="w-full bg-background-input border border-border rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:border-brand/50 focus:outline-none"
                />
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold font-mono text-slate-400 uppercase">City *</label>
                  <input
                    type="text"
                    required
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    className="w-full bg-background-input border border-border rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:border-brand/50 focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold font-mono text-slate-400 uppercase">State *</label>
                  <input
                    type="text"
                    required
                    name="state"
                    value={formData.state}
                    onChange={handleInputChange}
                    className="w-full bg-background-input border border-border rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:border-brand/50 focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold font-mono text-slate-400 uppercase">Pincode *</label>
                  <input
                    type="text"
                    required
                    name="postal_code"
                    value={formData.postal_code}
                    onChange={handleInputChange}
                    className="w-full bg-background-input border border-border rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:border-brand/50 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Bank Account Connection info */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl border border-brand/20 bg-brand/5 flex items-start space-x-3 mb-2">
                <Shield className="w-5 h-5 text-brand mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-slate-200">Checking Account Generation</h4>
                  <p className="text-[11px] text-slate-400 leading-relaxed mt-0.5">
                    We will establish an active core bank checking account under your name with an initial promotional balance of ₹5,000.00 immediately upon completion.
                  </p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold font-mono text-slate-400 uppercase">Partner Bank Name</label>
                  <input
                    type="text"
                    required
                    name="bank_name"
                    value={formData.bank_name}
                    onChange={handleInputChange}
                    className="w-full bg-background-input border border-border rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:border-brand/50 focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold font-mono text-slate-400 uppercase">Account Type</label>
                  <select
                    name="account_type"
                    value={formData.account_type}
                    onChange={handleInputChange}
                    className="w-full bg-background-input border border-border rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:border-brand/50 focus:outline-none"
                  >
                    <option value="Savings">Savings</option>
                    <option value="Current">Current</option>
                  </select>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold font-mono text-slate-400 uppercase">Bank Account Number *</label>
                  <input
                    type="text"
                    required
                    name="bank_account_number"
                    value={formData.bank_account_number}
                    onChange={handleInputChange}
                    onBlur={handleBlur}
                    placeholder="e.g. 309900001234"
                    className={`w-full bg-background-input border rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:outline-none ${
                      duplicateErrors.bank_account_number ? 'border-red-500 focus:border-red-500' : 'border-border focus:border-brand/50'
                    }`}
                  />
                  {duplicateErrors.bank_account_number && (
                    <div className="text-[10px] text-red-400 font-mono flex items-center mt-1">
                      <AlertTriangle className="w-3.5 h-3.5 mr-1" />
                      {duplicateErrors.bank_account_number}
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold font-mono text-slate-400 uppercase">IFSC Code *</label>
                  <input
                    type="text"
                    required
                    name="ifsc_code"
                    value={formData.ifsc_code}
                    onChange={handleInputChange}
                    className="w-full bg-background-input border border-border rounded-xl px-4 py-2.5 text-sm text-slate-100 focus:border-brand/50 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Controls actions */}
          <div className="flex justify-between pt-4 border-t border-border/50">
            {step > 1 ? (
              <button
                type="button"
                onClick={prevStep}
                className="flex items-center px-5 py-3 rounded-xl border border-border text-xs font-bold text-slate-300 hover:text-slate-100 hover:bg-background-hover transition-all"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Previous Step
              </button>
            ) : (
              <div /> // spacer
            )}

            {step < 3 ? (
              <button
                type="button"
                onClick={nextStep}
                className="flex items-center px-6 py-3 rounded-xl bg-brand hover:bg-brand-hover text-black text-xs font-bold shadow-brand transition-all"
              >
                Continue Application
                <ArrowRight className="w-4 h-4 ml-2" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={loading}
                className="flex items-center px-6 py-3 rounded-xl bg-brand hover:bg-brand-hover disabled:opacity-40 text-black text-xs font-bold shadow-brand transition-all"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Enrolling...
                  </>
                ) : (
                  <>
                    Complete & Enroll Account
                    <Check className="w-4 h-4 ml-2" />
                  </>
                )}
              </button>
            )}
          </div>
        </form>

        <div className="text-center mt-6">
          <span className="text-xs text-slate-500">
            Already registered?{' '}
            <Link to="/login" className="text-brand font-bold hover:underline">
              Sign In Instead
            </Link>
          </span>
        </div>

      </div>
    </div>
  );
};

export default Register;
