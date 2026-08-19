import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { Order } from '../../types';
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  Store,
  ArrowRight,
  Sparkles,
  Heart,
  ShieldAlert,
} from 'lucide-react';
import { CheckoutModal } from './CheckoutModal';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onOrderSuccess: (order: Order) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  onOrderSuccess,
}) => {
  const {
    cart,
    cartStoreId,
    stores,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    cartSummary,
  } = useStore();

  const [tipAmount, setTipAmount] = useState<number>(0);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  if (!isOpen) return null;

  const currentStore = stores.find((s) => s.id === cartStoreId);

  return (
    <>
      <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/60 backdrop-blur-xs flex justify-end">
        <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-200">
          {/* Header */}
          <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-emerald-100 text-emerald-700 rounded-xl">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 text-base">Your Cart</h3>
                {currentStore && (
                  <p className="text-xs text-slate-500 truncate max-w-[200px]">
                    Ordering from {currentStore.name}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              {cart.length > 0 && (
                <button
                  onClick={clearCart}
                  className="text-xs text-rose-600 hover:text-rose-700 font-semibold p-1 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                >
                  Clear
                </button>
              )}
              <button
                onClick={onClose}
                className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Cart Content */}
          {cart.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-slate-400">
              <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mb-3">
                <ShoppingBag className="w-8 h-8 text-slate-300" />
              </div>
              <h4 className="font-bold text-slate-700 text-base">Your cart is empty</h4>
              <p className="text-xs text-slate-400 mt-1 max-w-xs">
                Explore nearby stores or use our Smart Basket feature to find the best local grocery deals!
              </p>
              <button
                onClick={onClose}
                className="mt-6 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer"
              >
                Browse Grocery Stores
              </button>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* Store banner reminder */}
              {currentStore && (
                <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-2xl flex items-center gap-2.5 text-xs text-emerald-900">
                  <Store className="w-4 h-4 text-emerald-700 shrink-0" />
                  <div className="truncate">
                    <span className="font-bold">{currentStore.name}</span>
                    <span className="text-slate-500 ml-1">({currentStore.area})</span>
                  </div>
                </div>
              )}

              {/* Items List */}
              <div className="space-y-3">
                {cart.map(({ product, quantity }) => (
                  <div
                    key={product.id}
                    className="p-3 rounded-2xl border border-slate-200 bg-white flex items-center justify-between gap-3 shadow-2xs"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-14 h-14 rounded-xl object-cover border border-slate-100 bg-slate-50 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <h5 className="font-bold text-xs text-slate-900 truncate">
                        {product.name}
                      </h5>
                      <div className="text-[11px] text-slate-500 font-medium">
                        {product.unit} • ₹{product.sellingPrice}
                      </div>
                      <div className="font-black text-xs text-emerald-700 mt-0.5">
                        ₹{product.sellingPrice * quantity}
                      </div>
                    </div>

                    {/* Quantity controls */}
                    <div className="flex items-center gap-1 bg-slate-100 rounded-xl p-1 shrink-0 border border-slate-200">
                      <button
                        onClick={() => updateCartQuantity(product.id, quantity - 1)}
                        className="p-1 hover:bg-white rounded-lg text-slate-600 transition-colors cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="font-black px-2 text-xs text-slate-900">
                        {quantity}
                      </span>
                      <button
                        onClick={() => updateCartQuantity(product.id, quantity + 1)}
                        disabled={quantity >= product.stockQuantity}
                        className="p-1 hover:bg-white disabled:opacity-40 rounded-lg text-slate-600 transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Tip Driver Section */}
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
                    Tip your delivery partner
                  </span>
                  <span className="text-[10px] text-slate-400">100% goes to partner</span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {[0, 10, 20, 30].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setTipAmount(amt)}
                      className={`py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        tipAmount === amt
                          ? 'border-emerald-600 bg-emerald-600 text-white shadow-2xs'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {amt === 0 ? 'No Tip' : `₹${amt}`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Bill Details Breakdown */}
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 space-y-2 text-xs">
                <div className="font-bold text-slate-800 uppercase tracking-wider text-[11px] mb-1">
                  Bill Details
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Item Total</span>
                  <span className="font-semibold text-slate-900">₹{cartSummary.subtotal}</span>
                </div>
                {cartSummary.discount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-medium">
                    <span>Product MRP Discount</span>
                    <span>-₹{cartSummary.discount}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-600">
                  <span>Delivery Partner Fee ({cartSummary.distanceKm} km)</span>
                  <span className="font-semibold text-slate-900">₹{cartSummary.deliveryFee}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Platform Service & Coordination Fee</span>
                  <span className="font-semibold text-slate-900">₹{cartSummary.platformFee}</span>
                </div>
                {tipAmount > 0 && (
                  <div className="flex justify-between text-slate-600">
                    <span>Rider Tip</span>
                    <span className="font-semibold text-slate-900">₹{tipAmount}</span>
                  </div>
                )}

                <div className="pt-2 border-t border-slate-200 flex justify-between items-baseline font-black text-slate-950 text-sm">
                  <span>Grand Total</span>
                  <span className="text-base text-emerald-700">
                    ₹{cartSummary.total + tipAmount}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Footer Checkout CTA */}
          {cart.length > 0 && (
            <div className="p-4 border-t border-slate-200 bg-white">
              <button
                onClick={() => setIsCheckoutOpen(true)}
                className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm rounded-2xl shadow-lg transition-all flex items-center justify-between px-5 cursor-pointer active:scale-98"
              >
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-emerald-200 text-left font-bold">
                    To Pay: ₹{cartSummary.total + tipAmount}
                  </div>
                  <div className="text-sm font-extrabold text-white">
                    Proceed to Checkout
                  </div>
                </div>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      </div>

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        tipAmount={tipAmount}
        onOrderSuccess={(order) => {
          onOrderSuccess(order);
          onClose();
        }}
      />
    </>
  );
};
