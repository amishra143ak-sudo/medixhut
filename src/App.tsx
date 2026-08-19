import React, { useState } from 'react';
import { useStore } from './context/StoreContext';
import { RoleSwitcherBar } from './components/common/RoleSwitcherBar';
import { Header } from './components/common/Header';

// Customer Components
import { CustomerHome } from './components/customer/CustomerHome';
import { StoreView } from './components/customer/StoreView';
import { OrderHistoryPage } from './components/customer/OrderHistoryPage';
import { ProductSearchModal } from './components/customer/ProductSearchModal';
import { SmartBasketModal } from './components/customer/SmartBasketModal';
import { CartDrawer } from './components/customer/CartDrawer';
import { OrderTrackerModal } from './components/customer/OrderTrackerModal';

// Portals
import { RetailerPortal } from './components/retailer/RetailerPortal';
import { DeliveryPartnerPortal } from './components/delivery/DeliveryPartnerPortal';
import { AdminPortal } from './components/admin/AdminPortal';

import { Order } from './types';
import { ShoppingBag, Clock, Store, Bike, Sparkles, MapPin } from 'lucide-react';

export const App: React.FC = () => {
  const { currentRole, cartSummary } = useStore();

  // Navigation State
  const [activeCustomerPage, setActiveCustomerPage] = useState<'HOME' | 'STORE' | 'ORDERS'>('HOME');
  const [selectedStoreId, setSelectedStoreId] = useState<string | null>(null);

  // Modals State
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isSmartBasketOpen, setIsSmartBasketOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [trackingOrderId, setTrackingOrderId] = useState<string | null>(null);

  const handleOpenStore = (storeId: string) => {
    setSelectedStoreId(storeId);
    setActiveCustomerPage('STORE');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToHome = () => {
    setSelectedStoreId(null);
    setActiveCustomerPage('HOME');
  };

  const handleOrderSuccess = (order: Order) => {
    setTrackingOrderId(order.id);
  };

  const handleTrackOrder = (orderId: string) => {
    setTrackingOrderId(orderId);
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans text-slate-900 antialiased selection:bg-emerald-500 selection:text-white">
      {/* Top Fixed Role Switcher Bar for rapid multi-role testing */}
      <RoleSwitcherBar />

      {/* Main Header */}
      <Header
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenSmartBasket={() => setIsSmartBasketOpen(true)}
        onNavigateHome={handleBackToHome}
        onNavigateOrders={() => setActiveCustomerPage('ORDERS')}
      />

      {/* Body View Container Based on Active Role */}
      <div className="flex-1">
        {currentRole === 'CUSTOMER' && (
          <>
            {activeCustomerPage === 'HOME' && (
              <CustomerHome
                onSelectStore={handleOpenStore}
                onOpenSearch={() => setIsSearchOpen(true)}
                onOpenSmartBasket={() => setIsSmartBasketOpen(true)}
                onOpenCart={() => setIsCartOpen(true)}
                onTrackOrder={handleTrackOrder}
              />
            )}

            {activeCustomerPage === 'STORE' && selectedStoreId && (
              <StoreView
                storeId={selectedStoreId}
                onBack={handleBackToHome}
                onOpenCart={() => setIsCartOpen(true)}
              />
            )}

            {activeCustomerPage === 'ORDERS' && (
              <OrderHistoryPage
                onTrackOrder={handleTrackOrder}
                onOpenCart={() => setIsCartOpen(true)}
              />
            )}

            {/* Mobile Bottom Navigation for Customer */}
            <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 py-2 px-6 flex items-center justify-around shadow-lg">
              <button
                onClick={handleBackToHome}
                className={`flex flex-col items-center gap-1 cursor-pointer ${
                  activeCustomerPage === 'HOME' ? 'text-emerald-600 font-bold' : 'text-slate-500'
                }`}
              >
                <Store className="w-5 h-5" />
                <span className="text-[10px]">Stores</span>
              </button>

              <button
                onClick={() => setIsSmartBasketOpen(true)}
                className="flex flex-col items-center gap-1 text-amber-600 font-bold cursor-pointer"
              >
                <Sparkles className="w-5 h-5 animate-pulse" />
                <span className="text-[10px]">Smart Basket</span>
              </button>

              <button
                onClick={() => setIsCartOpen(true)}
                className="relative flex flex-col items-center gap-1 text-slate-500 cursor-pointer"
              >
                <ShoppingBag className="w-5 h-5" />
                <span className="text-[10px]">Cart</span>
                {cartSummary.itemCount > 0 && (
                  <span className="absolute -top-1 right-1 w-4 h-4 bg-emerald-600 text-white rounded-full text-[9px] font-bold flex items-center justify-center">
                    {cartSummary.itemCount}
                  </span>
                )}
              </button>

              <button
                onClick={() => setActiveCustomerPage('ORDERS')}
                className={`flex flex-col items-center gap-1 cursor-pointer ${
                  activeCustomerPage === 'ORDERS' ? 'text-emerald-600 font-bold' : 'text-slate-500'
                }`}
              >
                <Clock className="w-5 h-5" />
                <span className="text-[10px]">My Orders</span>
              </button>
            </nav>
          </>
        )}

        {currentRole === 'RETAILER' && <RetailerPortal />}

        {currentRole === 'DELIVERY_PARTNER' && <DeliveryPartnerPortal />}

        {currentRole === 'ADMIN' && <AdminPortal />}
      </div>

      {/* Customer Modals */}
      <ProductSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectStore={(sId) => handleOpenStore(sId)}
      />

      <SmartBasketModal
        isOpen={isSmartBasketOpen}
        onClose={() => setIsSmartBasketOpen(false)}
        onSelectStore={(sId) => handleOpenStore(sId)}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onOrderSuccess={handleOrderSuccess}
      />

      <OrderTrackerModal
        orderId={trackingOrderId}
        isOpen={!!trackingOrderId}
        onClose={() => setTrackingOrderId(null)}
      />
    </div>
  );
};

export default App;
