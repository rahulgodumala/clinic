import React, { useState } from 'react';
import {
  X,
  User,
  ShieldCheck,
  Lock,
  Phone,
  Mail,
  KeyRound,
  ArrowRight,
  Sparkles,
  CheckCircle,
  AlertCircle,
  UserPlus,
  LogIn,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types/clinic';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultRole?: UserRole;
  onSuccess?: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  defaultRole = 'customer',
  onSuccess,
}) => {
  const { signInWithGoogle, signInCustomer, signInAdmin, signUpCustomer } = useAuth();

  const [activeRoleTab, setActiveRoleTab] = useState<UserRole>(defaultRole);
  const [isSignUp, setIsSignUp] = useState(false);

  // Customer Form State
  const [custIdentifier, setCustIdentifier] = useState('9845012345');
  const [custPassword, setCustPassword] = useState('password123');

  // Customer Sign-Up State
  const [signUpName, setSignUpName] = useState('');
  const [signUpPhone, setSignUpPhone] = useState('');
  const [signUpEmail, setSignUpEmail] = useState('');
  const [signUpAge, setSignUpAge] = useState('');
  const [signUpGender, setSignUpGender] = useState<'Male' | 'Female' | 'Other'>('Male');

  // Admin Form State
  const [adminEmail, setAdminEmail] = useState('admin@shivaranjani.com');
  const [adminPassword, setAdminPassword] = useState('admin123');

  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleGoogleSignIn = async () => {
    setIsSubmitting(true);
    setErrorMsg('');
    try {
      await signInWithGoogle(activeRoleTab);
      onSuccess?.();
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Google sign-in was interrupted. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCustomerLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!custIdentifier.trim()) {
      setErrorMsg('Please enter your mobile phone number or email.');
      return;
    }
    setIsSubmitting(true);
    setErrorMsg('');
    try {
      await signInCustomer(custIdentifier, custPassword);
      onSuccess?.();
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to sign in. Please verify credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCustomerSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signUpName.trim() || !signUpPhone.trim() || !signUpAge) {
      setErrorMsg('Please fill in patient name, phone, and age.');
      return;
    }
    setIsSubmitting(true);
    setErrorMsg('');
    try {
      await signUpCustomer({
        name: signUpName,
        phone: signUpPhone,
        email: signUpEmail || `${signUpPhone}@patient.srclinic.com`,
        age: parseInt(signUpAge, 10),
        gender: signUpGender,
      });
      onSuccess?.();
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Registration failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminEmail.trim()) {
      setErrorMsg('Please enter administrator email or ID.');
      return;
    }
    setIsSubmitting(true);
    setErrorMsg('');
    try {
      await signInAdmin(adminEmail, adminPassword);
      onSuccess?.();
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Invalid administrator credentials or PIN.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 md:p-8 shadow-2xl relative max-h-[92vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Form Selector (Customer vs Administrator) */}
        <div className="mb-6">
          <div className="flex bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
            <button
              type="button"
              onClick={() => {
                setActiveRoleTab('customer');
                setErrorMsg('');
              }}
              className={`flex-1 py-2 text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer ${
                activeRoleTab === 'customer'
                  ? 'bg-white text-teal-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <User className="w-3.5 h-3.5 text-teal-600" /> Customer & Patient Login
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveRoleTab('admin');
                setErrorMsg('');
              }}
              className={`flex-1 py-2 text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer ${
                activeRoleTab === 'admin'
                  ? 'bg-teal-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-teal-300" /> Admin Clearance Login
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <p className="leading-snug">{errorMsg}</p>
          </div>
        )}

        {/* ================= 1. CUSTOMER LOGIN & SIGN-UP FORM ================= */}
        {activeRoleTab === 'customer' && (
          <div className="space-y-5">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-teal-800 bg-teal-50 px-2 py-0.5 rounded-md border border-teal-200">
                Patient Account Access
              </span>
              <h3 className="text-xl font-black text-slate-900 mt-1">
                {isSignUp ? 'Register Patient Account' : 'Welcome to Shiva Ranjani Clinic'}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Sign in to view your patient history, past test appointments, hearing aid warranty cards, and order tracking.
              </p>
            </div>

            {/* Google Sign-In with Firebase Auth */}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isSubmitting}
              className="w-full py-2.5 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center justify-center gap-2.5 shadow-2xs transition cursor-pointer disabled:opacity-50"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.66v3.05h3.9c2.27-2.09 3.645-5.18 3.645-9.15z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.9-3.05c-1.08.72-2.45 1.16-4.03 1.16-3.1 0-5.74-2.1-6.68-4.93H1.21v3.15C3.25 21.36 7.33 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.32 14.27c-.24-.73-.38-1.5-.38-2.27s.14-1.54.38-2.27V6.58H1.21C.44 8.11 0 9.99 0 12s.44 3.89 1.21 5.42l4.11-3.15z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.77c1.76 0 3.34.61 4.58 1.79l3.43-3.43C17.95 1.18 15.24 0 12 0 7.33 0 3.25 2.64 1.21 6.58l4.11 3.15c.94-2.83 3.58-4.96 6.68-4.96z"
                />
              </svg>
              <span>Continue with Google</span>
            </button>

            <div className="flex items-center gap-3">
              <span className="flex-1 h-px bg-slate-200" />
              <span className="text-[11px] text-slate-400 font-semibold uppercase">Or Patient Login</span>
              <span className="flex-1 h-px bg-slate-200" />
            </div>

            {isSignUp ? (
              /* Sign Up Form */
              <form onSubmit={handleCustomerSignUp} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Patient Full Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={signUpName}
                    onChange={(e) => setSignUpName(e.target.value)}
                    placeholder="e.g. Anand Kumar"
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Mobile Number *
                    </label>
                    <input
                      required
                      type="tel"
                      maxLength={10}
                      value={signUpPhone}
                      onChange={(e) => setSignUpPhone(e.target.value.replace(/\D/g, ''))}
                      placeholder="10-digit number"
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Age (Years) *
                    </label>
                    <input
                      required
                      type="number"
                      min={1}
                      max={110}
                      value={signUpAge}
                      onChange={(e) => setSignUpAge(e.target.value)}
                      placeholder="e.g. 52"
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Email Address (Optional)
                  </label>
                  <input
                    type="email"
                    value={signUpEmail}
                    onChange={(e) => setSignUpEmail(e.target.value)}
                    placeholder="patient@example.com"
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-xs cursor-pointer transition disabled:opacity-50"
                >
                  Create Patient Account
                </button>

                <p className="text-center text-xs text-slate-500 pt-1">
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => setIsSignUp(false)}
                    className="text-teal-700 font-bold hover:underline cursor-pointer"
                  >
                    Sign In
                  </button>
                </p>
              </form>
            ) : (
              /* Regular Login Form */
              <form onSubmit={handleCustomerLogin} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Registered Mobile Number or Email *
                  </label>
                  <div className="relative">
                    <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                    <input
                      required
                      type="text"
                      value={custIdentifier}
                      onChange={(e) => setCustIdentifier(e.target.value)}
                      placeholder="e.g. 9845012345"
                      className="w-full pl-8 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Account Password
                  </label>
                  <div className="relative">
                    <KeyRound className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="password"
                      value={custPassword}
                      onChange={(e) => setCustPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-8 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-xs cursor-pointer transition disabled:opacity-50"
                >
                  Sign In to Patient Portal
                </button>

                {/* Quick 1-click test patient profiles */}
                <div className="pt-2 border-t border-slate-100">
                  <span className="text-[11px] text-slate-400 block font-medium mb-1.5">
                    Demo Patient Quick Access (with full audiogram & order history):
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setCustIdentifier('9845012345');
                        setCustPassword('password123');
                        signInCustomer('9845012345', 'password123').then(() => {
                          onSuccess?.();
                          onClose();
                        });
                      }}
                      className="flex-1 p-2 rounded-xl border border-teal-200 bg-teal-50/70 hover:bg-teal-100 text-left cursor-pointer transition"
                    >
                      <div className="font-bold text-teal-900 text-xs">Venkatesh Rao</div>
                      <span className="text-[10px] text-teal-700 block">Has PTA, IA & Signia Aid History</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setCustIdentifier('9876543210');
                        setCustPassword('password123');
                        signInCustomer('9876543210', 'password123').then(() => {
                          onSuccess?.();
                          onClose();
                        });
                      }}
                      className="flex-1 p-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-left cursor-pointer transition"
                    >
                      <div className="font-bold text-slate-800 text-xs">Sunita Sharma</div>
                      <span className="text-[10px] text-slate-500 block">BERA diagnostic patient</span>
                    </button>
                  </div>
                </div>

                <p className="text-center text-xs text-slate-500 pt-1">
                  New patient?{' '}
                  <button
                    type="button"
                    onClick={() => setIsSignUp(true)}
                    className="text-teal-700 font-bold hover:underline cursor-pointer"
                  >
                    Register New Account
                  </button>
                </p>
              </form>
            )}
          </div>
        )}

        {/* ================= 2. ADMINISTRATOR LOGIN FORM ================= */}
        {activeRoleTab === 'admin' && (
          <div className="space-y-5">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-rose-700 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-200">
                Authorized Personnel Only
              </span>
              <h3 className="text-xl font-black text-slate-900 mt-1">
                Clinic Administrator Clearance
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Staff login with high-level access to verify appointments, approve requests, and review monthly clinic income.
              </p>
            </div>

            {/* Google Sign-in for staff */}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isSubmitting}
              className="w-full py-2.5 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs flex items-center justify-center gap-2.5 shadow-2xs transition cursor-pointer disabled:opacity-50"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.66v3.05h3.9c2.27-2.09 3.645-5.18 3.645-9.15z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.9-3.05c-1.08.72-2.45 1.16-4.03 1.16-3.1 0-5.74-2.1-6.68-4.93H1.21v3.15C3.25 21.36 7.33 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.32 14.27c-.24-.73-.38-1.5-.38-2.27s.14-1.54.38-2.27V6.58H1.21C.44 8.11 0 9.99 0 12s.44 3.89 1.21 5.42l4.11-3.15z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.77c1.76 0 3.34.61 4.58 1.79l3.43-3.43C17.95 1.18 15.24 0 12 0 7.33 0 3.25 2.64 1.21 6.58l4.11 3.15c.94-2.83 3.58-4.96 6.68-4.96z"
                />
              </svg>
              <span>Sign in with Google Workspace</span>
            </button>

            <div className="flex items-center gap-3">
              <span className="flex-1 h-px bg-slate-200" />
              <span className="text-[11px] text-slate-400 font-semibold uppercase">Or Staff Credentials</span>
              <span className="flex-1 h-px bg-slate-200" />
            </div>

            <form onSubmit={handleAdminLogin} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Administrator Email / Staff ID *
                </label>
                <div className="relative">
                  <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                  <input
                    required
                    type="text"
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    placeholder="admin@shivaranjani.com"
                    className="w-full pl-8 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Master Password / Clearance PIN (Default: 1234 or admin123) *
                </label>
                <div className="relative">
                  <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                  <input
                    required
                    type="password"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-8 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-xs cursor-pointer transition disabled:opacity-50"
              >
                Authorize & Open Admin Dashboard
              </button>

              {/* 1-click Quick demo access */}
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] text-slate-400">Demo staff PIN: 1234</span>
                <button
                  type="button"
                  onClick={() => {
                    setAdminEmail('admin@shivaranjani.com');
                    setAdminPassword('admin123');
                    signInAdmin('admin@shivaranjani.com', 'admin123').then(() => {
                      onSuccess?.();
                      onClose();
                    });
                  }}
                  className="text-xs text-teal-800 hover:text-teal-950 font-bold flex items-center gap-1 cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5" /> 1-Click Chief Audiologist Clearance
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
