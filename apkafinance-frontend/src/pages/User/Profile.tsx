import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import userApi from '../../api/userApi';
import { 
  UserCircle, 
  MapPin, 
  FileCheck, 
  Upload, 
  CheckCircle2, 
  Clock, 
  XOctagon, 
  ShieldAlert,
  Loader2
} from 'lucide-react';
import toast from 'react-hot-toast';

const Profile: React.FC = () => {
  const { user, updateUserInContext } = useAuth();

  // Address Profile states
  const [address, setAddress] = useState({
    address_line_1: user?.address_line_1 || '',
    address_line_2: user?.address_line_2 || '',
    city: user?.city || '',
    state: user?.state || '',
    postal_code: user?.postal_code || '',
    country: user?.country || 'India',
  });
  const [savingAddress, setSavingAddress] = useState(false);

  // KYC Upload States
  const [docType, setDocType] = useState('Aadhaar');
  const [docNum, setDocNum] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadingKYC, setUploadingKYC] = useState(false);

  const handleAddressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAddress({ ...address, [e.target.name]: e.target.value });
  };

  const handleAddressSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingAddress(true);
    try {
      const response = await userApi.updateProfile(address);
      if (response.success) {
        toast.success(response.message || 'Address profile updated.');
        updateUserInContext(response.data); // sync React Auth state!
      }
    } catch (err) {
      toast.error('Failed to update profile settings.');
    } finally {
      setSavingAddress(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleKYCSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docNum || !selectedFile) {
      toast.error('Please enter the document number and select a file.');
      return;
    }

    setUploadingKYC(true);
    try {
      const response = await userApi.uploadKYC(docType, docNum, selectedFile);
      if (response.success) {
        toast.success(response.message || 'KYC documents uploaded successfully!');
        setSelectedFile(null);
        setDocNum('');
        updateUserInContext(response.data); // sync React Auth state!
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'KYC upload failed.');
    } finally {
      setUploadingKYC(false);
    }
  };

  // Build KYC status visual box
  const renderKYCStatusBox = () => {
    const kyc = user?.kyc_status || 'Not Uploaded';

    switch (kyc) {
      case 'Verified':
        return (
          <div className="p-5 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 flex items-start space-x-3.5 shadow-[0_0_15px_rgba(16,185,129,0.1)]">
            <CheckCircle2 className="w-6 h-6 text-emerald-400 mt-0.5" />
            <div>
              <h4 className="text-sm font-bold text-slate-100">KYC Status: VERIFIED</h4>
              <p className="text-xs text-slate-400 leading-relaxed mt-1">
                Your profile is certified compliant. You hold full retail credit abilities, including personal loan application routing.
              </p>
            </div>
          </div>
        );
      case 'Pending':
        return (
          <div className="p-5 rounded-2xl border border-amber-500/20 bg-amber-500/10 flex items-start space-x-3.5 animate-pulse">
            <Clock className="w-6 h-6 text-amber-400 mt-0.5" />
            <div>
              <h4 className="text-sm font-bold text-slate-100">KYC Status: PENDING REVIEW</h4>
              <p className="text-xs text-slate-400 leading-relaxed mt-1">
                Your document files are currently in the compliance reviewer stream. Verification usually resolves in 1-2 administrative days.
              </p>
            </div>
          </div>
        );
      case 'Rejected':
        return (
          <div className="p-5 rounded-2xl border border-red-500/20 bg-red-500/10 flex items-start space-x-3.5 shadow-[0_0_15px_rgba(239,68,68,0.1)]">
            <XOctagon className="w-6 h-6 text-red-400 mt-0.5" />
            <div>
              <h4 className="text-sm font-bold text-slate-100">KYC Status: REJECTED</h4>
              <p className="text-xs text-slate-400 leading-relaxed mt-1">
                Compliance rejected your submitted documentation. Please re-upload legible high-resolution images of your Aadhaar or PAN card.
              </p>
            </div>
          </div>
        );
      case 'Not Uploaded':
      default:
        return (
          <div className="p-5 rounded-2xl border border-border bg-background-card/40 flex items-start space-x-3.5">
            <ShieldAlert className="w-6 h-6 text-slate-400 mt-0.5" />
            <div>
              <h4 className="text-sm font-bold text-slate-100">KYC Status: NOT COMPLETED</h4>
              <p className="text-xs text-slate-400 leading-relaxed mt-1">
                Please complete the KYC file upload below. Under local central banking laws, loan disbursement capabilities are restricted until your identity is verified.
              </p>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="space-y-6 text-left font-sans">
      
      {/* Title */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-100">Profile Settings</h1>
        <p className="text-xs text-slate-400 font-mono uppercase tracking-widest mt-1">
          Review Personal Profiles, Edit Addresses, & Manage KYC Documentation
        </p>
      </div>

      {/* KYC Status Indicator Strip */}
      <div className="max-w-3xl">
        {renderKYCStatusBox()}
      </div>

      <div className="grid md:grid-cols-12 gap-8 items-stretch">
        
        {/* Left Form: Edit Address settings */}
        <div className="md:col-span-7 glass-panel p-6 md:p-8 bg-background-card/50 border-border/80">
          <div className="flex items-center space-x-2 mb-6">
            <MapPin className="w-4.5 h-4.5 text-brand" />
            <h3 className="text-sm font-bold font-mono text-slate-200 uppercase tracking-wider">Contact Address Registry</h3>
          </div>

          <form onSubmit={handleAddressSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold font-mono text-slate-400 uppercase">Address Line 1</label>
              <input
                type="text" required
                name="address_line_1"
                value={address.address_line_1}
                onChange={handleAddressChange}
                className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-brand/50 font-sans"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold font-mono text-slate-400 uppercase">Address Line 2 (Optional)</label>
              <input
                type="text"
                name="address_line_2"
                value={address.address_line_2}
                onChange={handleAddressChange}
                className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-brand/50 font-sans"
              />
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold font-mono text-slate-400 uppercase">City</label>
                <input
                  type="text" required
                  name="city"
                  value={address.city}
                  onChange={handleAddressChange}
                  className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-brand/50"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold font-mono text-slate-400 uppercase">State</label>
                <input
                  type="text" required
                  name="state"
                  value={address.state}
                  onChange={handleAddressChange}
                  className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-xs text-slate-100 focus:outline-none"
                />
              </div>

              <div className="space-y-1 col-span-2 md:col-span-1">
                <label className="text-[10px] font-bold font-mono text-slate-400 uppercase">Pincode</label>
                <input
                  type="text" required
                  name="postal_code"
                  value={address.postal_code}
                  onChange={handleAddressChange}
                  className="w-full bg-background border border-border rounded-xl px-4 py-2.5 text-xs text-slate-100 focus:outline-none"
                />
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <button
                type="submit"
                disabled={savingAddress}
                className="flex items-center px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-hover disabled:opacity-40 text-black text-xs font-bold shadow-brand transition-all font-sans"
              >
                {savingAddress ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                    Saving Profiles...
                  </>
                ) : (
                  'Update Contact Address'
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Right Form: Upload KYC file */}
        <div className="md:col-span-5 glass-panel p-6 md:p-8 bg-background-card/50 border-border/80 flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <FileCheck className="w-4.5 h-4.5 text-brand" />
              <h3 className="text-sm font-bold font-mono text-slate-200 uppercase tracking-wider">KYC Document Upload</h3>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed mb-6 font-sans">
              Connect Aadhaar (12-digit UID) or PAN card details and submit clear photo scans for automated audit listings.
            </p>

            <form onSubmit={handleKYCSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1 text-left">
                  <label className="text-[10px] font-bold font-mono text-slate-400 uppercase block">Document ID Type</label>
                  <select
                    value={docType}
                    onChange={(e) => setDocType(e.target.value)}
                    className="w-full bg-background border border-border rounded-xl px-3.5 py-2.5 text-xs text-slate-300 focus:outline-none"
                  >
                    <option value="Aadhaar">Aadhaar Card</option>
                    <option value="PAN">PAN Card</option>
                  </select>
                </div>

                <div className="space-y-1 text-left">
                  <label className="text-[10px] font-bold font-mono text-slate-400 uppercase block">ID Card Number</label>
                  <input
                    type="text" required
                    placeholder={docType === 'Aadhaar' ? '12 Digits' : '10 Digits'}
                    value={docNum}
                    onChange={(e) => setDocNum(e.target.value)}
                    className="w-full bg-background border border-border rounded-xl px-3.5 py-2 text-xs text-slate-100"
                  />
                </div>
              </div>

              {/* File box */}
              <div className="p-5 border-2 border-dashed border-border rounded-xl flex flex-col items-center justify-center bg-background/30 hover:border-brand/40 hover:bg-background/60 transition-all cursor-pointer relative">
                <input
                  type="file"
                  accept="image/*,.pdf" required
                  onChange={handleFileChange}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
                <Upload className="w-6 h-6 text-brand mb-2" />
                <span className="text-[11px] font-semibold text-slate-300">
                  {selectedFile ? selectedFile.name : 'Select ID Scan Image / PDF'}
                </span>
                <span className="text-[9px] text-slate-500 font-mono mt-0.5">JPEG, PNG or PDF &lt; 5MB</span>
              </div>

              <button
                type="submit"
                disabled={uploadingKYC || user?.kyc_status === 'Verified' || user?.kyc_status === 'Pending'}
                className="w-full bg-brand hover:bg-brand-hover disabled:opacity-40 text-black font-extrabold py-3 px-4 rounded-xl shadow-brand hover:shadow-brand-lg transition-all text-xs font-mono uppercase tracking-wider"
              >
                {uploadingKYC ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin inline" />
                    Uploading Scan...
                  </>
                ) : (
                  'Upload Documents for Review'
                )}
              </button>
            </form>
          </div>

          <div className="text-[9px] text-slate-500 font-mono leading-relaxed pt-4 border-t border-border/40 mt-6">
            All Aadhaar and PAN inputs are encrypted on-the-fly at our database layer using AES-256 GCM salts. Document scans are verified inside sandboxed container scopes for total corporate security.
          </div>
        </div>

      </div>

    </div>
  );
};

export default Profile;
