import React from 'react';
import { useStore } from '../../context/StoreContext';
import { UserRole } from '../../types';
import {
  ShoppingBag,
  Store as StoreIcon,
  Bike,
  ShieldCheck,
  RotateCcw,
  Sparkles,
  Zap,
} from 'lucide-react';

export const RoleSwitcherBar: React.FC = () => {
  const {
    currentRole,
    setCurrentRole,
    currentUser,
    stores,
    activeStore,
    setActiveStoreId,
    deliveryPartners,
    activeDeliveryPartner,
    setActivePartnerId,
    orders,
    simulateNextOrderStep,
    resetDemoData,
  } = useStore();

  const roles: { role: UserRole; label: string; icon: React.ReactNode; color: string }[] = [
    {
      role: 'CUSTOMER',
      label: 'Customer App',
      icon: <ShoppingBag className="w-4 h-4" />,
      color: 'bg-emerald-600 text-white',
    },
    {
      role: 'RETAILER',
      label: 'Retailer Portal',
      icon: <StoreIcon className="w-4 h-4" />,
      color: 'bg-amber-600 text-white',
    },
    {
      role: 'DELIVERY_PARTNER',
      label: 'Delivery Fleet',
      icon: <Bike className="w-4 h-4" />,
      color: 'bg-indigo-600 text-white',
    },
    {
      role: 'ADMIN',
      label: 'Super Admin',
      icon: <ShieldCheck className="w-4 h-4" />,
      color: 'bg-rose-600 text-white',
    },
  ];

  // Find active/latest non-delivered order for quick demo simulation
  const activeOrder = orders.find(
    (o) => o.orderStatus !== 'DELIVERED' && o.orderStatus !== 'CANCELLED'
  );

  return (
    <div className="bg-slate-900 text-slate-100 border-b border-slate-800 text-xs px-3 py-2 sticky top-0 z-50 shadow-md">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
        {/* Left: Role Buttons */}
        <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
          <span className="font-semibold text-slate-400 uppercase tracking-wider text-[10px] mr-1 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-amber-400" />
            Role Preview:
          </span>
          {roles.map((r) => {
            const isActive = currentRole === r.role;
            return (
              <button
                key={r.role}
                onClick={() => setCurrentRole(r.role)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full font-medium transition-all cursor-pointer ${
                  isActive
                    ? `${r.color} shadow-sm ring-1 ring-white/30 scale-105`
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
                }`}
              >
                {r.icon}
                <span>{r.label}</span>
              </button>
            );
          })}
        </div>

        {/* Middle/Right: Context info & Demo Helpers */}
        <div className="flex items-center gap-2 ml-auto">
          {/* Sub-selector for Retailer */}
          {currentRole === 'RETAILER' && (
            <div className="flex items-center gap-1 bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
              <span className="text-slate-400 text-[11px]">Store:</span>
              <select
                value={activeStore.id}
                onChange={(e) => setActiveStoreId(e.target.value)}
                className="bg-transparent text-amber-400 text-xs font-semibold focus:outline-none cursor-pointer"
              >
                {stores.map((s) => (
                  <option key={s.id} value={s.id} className="bg-slate-800 text-slate-200">
                    {s.name.substring(0, 20)}...
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Sub-selector for Delivery Partner */}
          {currentRole === 'DELIVERY_PARTNER' && (
            <div className="flex items-center gap-1 bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
              <span className="text-slate-400 text-[11px]">Rider:</span>
              <select
                value={activeDeliveryPartner.id}
                onChange={(e) => setActivePartnerId(e.target.value)}
                className="bg-transparent text-indigo-400 text-xs font-semibold focus:outline-none cursor-pointer"
              >
                {deliveryPartners.map((p) => (
                  <option key={p.id} value={p.id} className="bg-slate-800 text-slate-200">
                    {p.name} ({p.vehicleType})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Quick Simulate Order Step */}
          {activeOrder && (
            <button
              onClick={() => simulateNextOrderStep(activeOrder.id)}
              className="flex items-center gap-1 bg-amber-500/20 text-amber-300 hover:bg-amber-500/30 border border-amber-500/40 px-2 py-1 rounded font-medium transition-colors cursor-pointer"
              title={`Simulate next lifecycle step for order ${activeOrder.orderNumber} (currently ${activeOrder.orderStatus})`}
            >
              <Zap className="w-3 h-3 text-amber-400 animate-pulse" />
              <span>Simulate Next Step ({activeOrder.orderStatus})</span>
            </button>
          )}

          {/* Reset Demo */}
          <button
            onClick={() => {
              if (window.confirm('Reset all demo data back to clean initial state?')) {
                resetDemoData();
              }
            }}
            className="flex items-center gap-1 text-slate-400 hover:text-slate-200 hover:bg-slate-800 px-2 py-1 rounded transition-colors cursor-pointer"
            title="Reset demo data"
          >
            <RotateCcw className="w-3 h-3" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>
    </div>
  );
};
