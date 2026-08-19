import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import {
  MapPin,
  Search,
  ShoppingCart,
  Bell,
  User as UserIcon,
  ChevronDown,
  Sparkles,
  ShoppingBag,
} from 'lucide-react';
import { AddressModal } from './AddressModal';
import { NotificationDrawer } from './NotificationDrawer';
import { AuthModal } from './AuthModal';

interface HeaderProps {
  onOpenSearch?: () => void;
  onOpenCart?: () => void;
  onOpenSmartBasket?: () => void;
  onNavigateHome?: () => void;
  onNavigateOrders?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenSearch,
  onOpenCart,
  onOpenSmartBasket,
  onNavigateHome,
  onNavigateOrders,
}) => {
  const {
    currentRole,
    currentUser,
    selectedAddress,
    cartSummary,
    unreadNotificationsCount,
  } = useStore();

  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  return (
    <>
      <header className="bg-white/95 backdrop-blur-md border-b border-slate-200 sticky top-[37px] z-40 shadow-xs transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3">
          {/* Left: Brand & Location */}
          <div className="flex items-center gap-3 sm:gap-5">
            <button
              onClick={onNavigateHome}
              className="flex items-center gap-2.5 text-left group cursor-pointer focus:outline-none"
            >
              <div className="h-10 w-10 bg-emerald-500 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/20 text-white font-black text-xl group-hover:scale-105 transition-transform">
                L
              </div>
              <div className="hidden xs:block">
                <div className="flex items-center gap-1.5">
                  <span className="font-black text-xl text-slate-900 tracking-tight leading-tight">
                    LocalKart<span className="text-emerald-500">.</span>
                  </span>
                  <span className="text-[9px] font-black bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full uppercase tracking-wider">
                    Direct
                  </span>
                </div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider -mt-0.5">
                  Your Local Stores, Delivered
                </p>
              </div>
            </button>

            {/* Customer Location Selector */}
            {currentRole === 'CUSTOMER' && (
              <button
                onClick={() => setIsAddressModalOpen(true)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-slate-50 hover:bg-slate-100/90 border border-slate-200 text-left transition-all cursor-pointer max-w-[200px] sm:max-w-[280px] shadow-2xs"
              >
                <div className="p-1 rounded-xl bg-emerald-100 text-emerald-700 shrink-0">
                  <MapPin className="w-3.5 h-3.5" />
                </div>
                <div className="truncate">
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-black text-slate-900 truncate">
                      {selectedAddress ? `${selectedAddress.label}: ${selectedAddress.area}` : 'Select Location'}
                    </span>
                    <ChevronDown className="w-3 h-3 text-slate-400 shrink-0" />
                  </div>
                  <span className="text-[10px] text-slate-500 font-medium truncate block">
                    {selectedAddress ? `${selectedAddress.street}, ${selectedAddress.city}` : 'Tap to set address'}
                  </span>
                </div>
              </button>
            )}
          </div>

          {/* Center/Right: Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {currentRole === 'CUSTOMER' && (
              <>
                {/* Search Bar / Button */}
                <button
                  onClick={onOpenSearch}
                  className="hidden md:flex items-center gap-2.5 px-4 py-2 bg-slate-100/80 hover:bg-slate-100 rounded-2xl text-slate-500 text-xs w-64 lg:w-80 transition-colors cursor-pointer border border-slate-200/70"
                >
                  <Search className="w-4 h-4 text-emerald-600" />
                  <span className="font-medium text-slate-600">Search "Fortune Oil", "Atta", "Milk"...</span>
                </button>

                {/* Mobile Search Icon */}
                <button
                  onClick={onOpenSearch}
                  className="md:hidden p-2 text-slate-700 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                  title="Search products & stores"
                >
                  <Search className="w-5 h-5" />
                </button>

                {/* Smart Basket Shortcut */}
                <button
                  onClick={onOpenSmartBasket}
                  className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-slate-950 rounded-xl font-black text-xs shadow-xs transition-all cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-slate-900" />
                  <span>Smart Basket</span>
                </button>
              </>
            )}

            {/* Notification Bell */}
            <button
              onClick={() => setIsNotifOpen(true)}
              className="relative p-2 text-slate-700 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
              title="Notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadNotificationsCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-rose-500 text-white text-[10px] font-black rounded-full flex items-center justify-center ring-2 ring-white animate-pulse">
                  {unreadNotificationsCount}
                </span>
              )}
            </button>

            {/* Cart Button (Customer) */}
            {currentRole === 'CUSTOMER' && (
              <button
                onClick={onOpenCart}
                className="flex items-center gap-2 px-3.5 py-2 bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 text-white rounded-xl font-bold text-xs transition-all shadow-md shadow-emerald-500/25 cursor-pointer"
              >
                <div className="relative">
                  <ShoppingCart className="w-4 h-4" />
                  {cartSummary.itemCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-amber-400 text-slate-950 font-black text-[9px] px-1 py-0.2 rounded-full min-w-[15px] text-center">
                      {cartSummary.itemCount}
                    </span>
                  )}
                </div>
                <span className="hidden sm:inline font-black">
                  {cartSummary.itemCount > 0 ? `₹${cartSummary.total}` : 'Cart'}
                </span>
              </button>
            )}

            {/* User Profile / Auth trigger */}
            <button
              onClick={() => setIsAuthOpen(true)}
              className="flex items-center gap-2 p-1.5 sm:px-3 sm:py-1.5 rounded-2xl border border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <div className="w-7 h-7 rounded-xl bg-slate-900 text-white flex items-center justify-center font-black text-xs">
                {currentUser.name ? currentUser.name.charAt(0) : 'U'}
              </div>
              <div className="hidden lg:block text-left">
                <div className="text-xs font-bold text-slate-900 leading-tight">
                  {currentUser.name}
                </div>
                <div className="text-[10px] text-slate-500 font-bold capitalize">
                  {currentRole.toLowerCase().replace('_', ' ')}
                </div>
              </div>
            </button>
          </div>
        </div>
      </header>

      {/* Modals */}
      <AddressModal
        isOpen={isAddressModalOpen}
        onClose={() => setIsAddressModalOpen(false)}
      />
      <NotificationDrawer
        isOpen={isNotifOpen}
        onClose={() => setIsNotifOpen(false)}
      />
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
      />
    </>
  );
};
