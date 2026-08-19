import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Boxes,
  IndianRupee,
  Store,
  ChevronRight,
} from 'lucide-react';
import { RetailerDashboard } from './RetailerDashboard';
import { RetailerOrders } from './RetailerOrders';
import { RetailerProducts } from './RetailerProducts';
import { RetailerInventory } from './RetailerInventory';
import { RetailerEarnings } from './RetailerEarnings';
import { RetailerStoreProfile } from './RetailerStoreProfile';

type RetailerTab = 'DASHBOARD' | 'ORDERS' | 'PRODUCTS' | 'INVENTORY' | 'EARNINGS' | 'STORE';

export const RetailerPortal: React.FC = () => {
  const { activeStore, orders, products } = useStore();
  const [activeTab, setActiveTab] = useState<RetailerTab>('DASHBOARD');

  const pendingOrdersCount = orders.filter(
    (o) => o.storeId === activeStore.id && (o.orderStatus === 'NEW' || o.orderStatus === 'PACKING')
  ).length;

  const lowStockCount = products.filter(
    (p) => p.storeId === activeStore.id && (p.stockStatus === 'LOW_STOCK' || p.stockStatus === 'OUT_OF_STOCK')
  ).length;

  const navItems: { id: RetailerTab; label: string; icon: React.ReactNode; badge?: number; badgeColor?: string }[] = [
    { id: 'DASHBOARD', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    {
      id: 'ORDERS',
      label: 'Live Orders',
      icon: <ShoppingBag className="w-4 h-4" />,
      badge: pendingOrdersCount,
      badgeColor: 'bg-emerald-500 text-white',
    },
    { id: 'PRODUCTS', label: 'Products & Prices', icon: <Package className="w-4 h-4" /> },
    {
      id: 'INVENTORY',
      label: 'Inventory & Stock',
      icon: <Boxes className="w-4 h-4" />,
      badge: lowStockCount,
      badgeColor: 'bg-amber-500 text-white',
    },
    { id: 'EARNINGS', label: 'Earnings Ledger', icon: <IndianRupee className="w-4 h-4" /> },
    { id: 'STORE', label: 'Store Settings', icon: <Store className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-28 text-[#1E293B]">
      {/* Top Mobile/Tablet Horizontal Tabs */}
      <div className="bg-white border-b border-slate-200 sticky top-[93px] z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex gap-2 overflow-x-auto py-2.5 no-scrollbar">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`category-pill flex items-center gap-2 cursor-pointer ${
                    isActive ? 'active' : ''
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono font-black ${item.badgeColor || 'bg-slate-200 text-slate-800'}`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Tab Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {activeTab === 'DASHBOARD' && (
          <RetailerDashboard onNavigateTab={(tab) => setActiveTab(tab)} />
        )}
        {activeTab === 'ORDERS' && <RetailerOrders />}
        {activeTab === 'PRODUCTS' && <RetailerProducts />}
        {activeTab === 'INVENTORY' && <RetailerInventory />}
        {activeTab === 'EARNINGS' && <RetailerEarnings />}
        {activeTab === 'STORE' && <RetailerStoreProfile />}
      </main>
    </div>
  );
};
