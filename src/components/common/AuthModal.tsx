import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { UserRole } from '../../types';
import { Phone, Lock, X, CheckCircle, Sparkles, Store, ShoppingBag, Bike, Shield } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const { loginWithOtp, setCurrentRole } = useStore();
  const [phone, setPhone] = useState('9845012345');
  const [otp, setOtp] = useState('123456');
  const [selectedRole, setSelectedRole] = useState<UserRole>('CUSTOMER');
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.length < 10) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setOtpSent(true);
    }, 400);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      loginWithOtp(phone, selectedRole);
      onClose();
    }, 400);
  };

  const handleQuickLogin = (role: UserRole, mockPhone: string) => {
    loginWithOtp(mockPhone, role);
    setCurrentRole(role);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-emerald-600 to-teal-700 text-white">
          <div>
            <h3 className="font-bold text-lg">Sign in to LocalKart</h3>
            <p className="text-xs text-emerald-100">
              Direct access for Customers, Retailers, Riders & Admins
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Quick 1-Click Demo Profiles */}
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              1-Click Demo Logins
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleQuickLogin('CUSTOMER', '9845012345')}
                className="p-2.5 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-left transition-all cursor-pointer"
              >
                <div className="flex items-center gap-1.5 text-emerald-800 font-semibold text-xs mb-0.5">
                  <ShoppingBag className="w-3.5 h-3.5 text-emerald-600" />
                  Customer
                </div>
                <div className="text-[11px] text-emerald-600">Rahul Kumar</div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('RETAILER', '9876543210')}
                className="p-2.5 rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100 text-left transition-all cursor-pointer"
              >
                <div className="flex items-center gap-1.5 text-amber-800 font-semibold text-xs mb-0.5">
                  <Store className="w-3.5 h-3.5 text-amber-600" />
                  Retailer
                </div>
                <div className="text-[11px] text-amber-600">Sharma Kirana</div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('DELIVERY_PARTNER', '9900112233')}
                className="p-2.5 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-left transition-all cursor-pointer"
              >
                <div className="flex items-center gap-1.5 text-indigo-800 font-semibold text-xs mb-0.5">
                  <Bike className="w-3.5 h-3.5 text-indigo-600" />
                  Delivery Partner
                </div>
                <div className="text-[11px] text-indigo-600">Amit Singh</div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('ADMIN', '9999900000')}
                className="p-2.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-left transition-all cursor-pointer"
              >
                <div className="flex items-center gap-1.5 text-rose-800 font-semibold text-xs mb-0.5">
                  <Shield className="w-3.5 h-3.5 text-rose-600" />
                  Super Admin
                </div>
                <div className="text-[11px] text-rose-600">Platform Ops</div>
              </button>
            </div>
          </div>

          <div className="relative flex py-1 items-center">
            <div className="flex-grow border-t border-slate-200"></div>
            <span className="flex-shrink mx-3 text-xs text-slate-400 font-medium">
              or standard OTP login
            </span>
            <div className="flex-grow border-t border-slate-200"></div>
          </div>

          {!otpSent ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Select Role
                </label>
                <select
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value as UserRole)}
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                >
                  <option value="CUSTOMER">Customer</option>
                  <option value="RETAILER">Grocery Retailer</option>
                  <option value="DELIVERY_PARTNER">Delivery Partner</option>
                  <option value="ADMIN">Platform Admin</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Mobile Number
                </label>
                <div className="flex items-center border border-slate-300 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-emerald-500">
                  <span className="px-3 py-2 bg-slate-100 text-slate-600 text-xs font-medium border-r border-slate-200">
                    +91
                  </span>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    placeholder="Enter 10-digit mobile number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                    className="w-full text-xs px-3 py-2 focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || phone.length < 10}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold rounded-xl text-sm transition-all shadow-md cursor-pointer flex items-center justify-center gap-2"
              >
                <Phone className="w-4 h-4" />
                <span>{loading ? 'Sending OTP...' : 'Send Verification OTP'}</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center justify-between">
                <div>
                  OTP sent to <span className="font-semibold">+91 {phone}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setOtpSent(false)}
                  className="text-emerald-700 underline font-medium cursor-pointer"
                >
                  Change
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Enter 6-Digit OTP (Mock: 123456)
                </label>
                <div className="flex items-center border border-slate-300 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-emerald-500">
                  <span className="px-3 py-2 bg-slate-100 text-slate-600 text-xs border-r border-slate-200">
                    <Lock className="w-3.5 h-3.5" />
                  </span>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    placeholder="123456"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    className="w-full text-xs px-3 py-2 font-mono tracking-widest text-center focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-sm transition-all shadow-md cursor-pointer flex items-center justify-center gap-2"
              >
                <CheckCircle className="w-4 h-4" />
                <span>{loading ? 'Verifying...' : 'Verify & Continue'}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
