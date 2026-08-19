import React, { useState, useMemo } from 'react';
import { useStore } from '../../context/StoreContext';
import { calculateSmartBaskets } from '../../services/rankingService';
import {
  Sparkles,
  X,
  CheckCircle2,
  AlertCircle,
  Clock,
  MapPin,
  ShoppingCart,
  Plus,
  Trash2,
  Award,
} from 'lucide-react';

interface SmartBasketModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectStore?: (storeId: string) => void;
}

const DEFAULT_STAPLES = [
  'Aashirvaad Shudh Chakki Atta',
  'Fortune Sunlite Refined Sunflower Oil',
  'Tata Sampann Unpolished Toor Dal',
  'Amul Taaza Toned Fresh Milk',
  'Britannia 100% Whole Wheat Bread',
  'Tata Salt Vacuum Evaporated Iodized',
];

export const SmartBasketModal: React.FC<SmartBasketModalProps> = ({
  isOpen,
  onClose,
  onSelectStore,
}) => {
  const {
    products,
    stores,
    selectedAddress,
    clearCart,
    addToCart,
  } = useStore();

  const [basketItems, setBasketItems] = useState<string[]>(DEFAULT_STAPLES);
  const [customItemInput, setCustomItemInput] = useState('');
  const [basketLoadedStoreId, setBasketLoadedStoreId] = useState<string | null>(null);

  const smartBasketComparisons = useMemo(() => {
    return calculateSmartBaskets(
      basketItems,
      products,
      stores,
      { latitude: selectedAddress.latitude, longitude: selectedAddress.longitude }
    );
  }, [basketItems, products, stores, selectedAddress]);

  if (!isOpen) return null;

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customItemInput.trim()) return;
    if (!basketItems.includes(customItemInput.trim())) {
      setBasketItems([...basketItems, customItemInput.trim()]);
    }
    setCustomItemInput('');
  };

  const handleRemoveItem = (itemToRemove: string) => {
    setBasketItems(basketItems.filter((i) => i !== itemToRemove));
  };

  const handleLoadEntireBasket = (match: typeof smartBasketComparisons[0]) => {
    clearCart();
    match.matchedProducts.forEach(({ product }) => {
      addToCart(product, 1);
    });
    setBasketLoadedStoreId(match.store.id);
    setTimeout(() => {
      setBasketLoadedStoreId(null);
      if (onSelectStore) {
        onSelectStore(match.store.id);
      }
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
      <div className="bg-white rounded-3xl max-w-4xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="p-5 border-b border-slate-200 bg-gradient-to-r from-amber-500 via-amber-600 to-emerald-600 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white shadow-inner">
              <Sparkles className="w-6 h-6 text-amber-200" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-lg sm:text-xl">Smart Local Basket</h3>
                <span className="text-[10px] uppercase font-black bg-amber-400 text-slate-950 px-2 py-0.5 rounded-full">
                  AI Optimizer
                </span>
              </div>
              <p className="text-xs text-amber-100 mt-0.5">
                Compare which local retailer can fulfill your entire grocery list fastest & cheapest.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-white/80 hover:text-white hover:bg-white/20 rounded-xl transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* Grocery Items List Editor */}
          <div className="bg-amber-50/50 border border-amber-200/70 rounded-2xl p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Your Grocery Checklist ({basketItems.length} items)
              </label>
              <button
                type="button"
                onClick={() => setBasketItems(DEFAULT_STAPLES)}
                className="text-xs font-semibold text-amber-700 hover:text-amber-800 underline cursor-pointer"
              >
                Reset to Standard Indian Staples
              </button>
            </div>

            {/* Chips */}
            <div className="flex flex-wrap gap-2 mb-3">
              {basketItems.map((item) => (
                <span
                  key={item}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-amber-200 text-slate-800 text-xs font-medium shadow-2xs"
                >
                  <span>{item}</span>
                  <button
                    onClick={() => handleRemoveItem(item)}
                    className="text-slate-400 hover:text-rose-500 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>

            {/* Add Custom Item */}
            <form onSubmit={handleAddItem} className="flex gap-2">
              <input
                type="text"
                placeholder="Add another item (e.g. Eggs, Coffee, Soap, Dahi)..."
                value={customItemInput}
                onChange={(e) => setCustomItemInput(e.target.value)}
                className="flex-1 text-xs px-3.5 py-2 rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Item</span>
              </button>
            </form>
          </div>

          {/* Store Comparison Cards */}
          <div>
            <h4 className="font-bold text-slate-900 text-sm mb-3 flex items-center gap-2">
              <span>Local Retailer Comparison Rankings</span>
              <span className="text-xs font-normal text-slate-500">
                (Sorted by Complete Fulfillment & Value)
              </span>
            </h4>

            <div className="space-y-4">
              {smartBasketComparisons.map((match, idx) => {
                const isBest = idx === 0 && match.isCompleteMatch;

                return (
                  <div
                    key={match.store.id}
                    className={`rounded-2xl border-2 p-4 sm:p-5 transition-all relative overflow-hidden ${
                      isBest
                        ? 'border-emerald-500 bg-gradient-to-br from-emerald-50/50 via-white to-amber-50/30 shadow-md ring-2 ring-emerald-400/30'
                        : 'border-slate-200 bg-white hover:border-slate-300 shadow-xs'
                    }`}
                  >
                    {/* Best Match Ribbon */}
                    {isBest && (
                      <div className="absolute top-0 right-0 bg-gradient-to-l from-emerald-600 to-teal-600 text-white text-[11px] font-black uppercase tracking-wider px-3.5 py-1 rounded-bl-xl flex items-center gap-1 shadow-sm">
                        <Award className="w-3.5 h-3.5 text-amber-300" />
                        <span>Recommended: Best Complete Basket</span>
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-1">
                      {/* Store Meta */}
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h5 className="font-bold text-slate-900 text-base">
                            {match.store.name}
                          </h5>
                          <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md">
                            ★ {match.store.rating}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 font-medium">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-slate-400" />
                            {match.distanceKm} km away ({match.store.area})
                          </span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            ~{match.estimatedDeliveryMinutes} min delivery
                          </span>
                        </div>
                      </div>

                      {/* Financials & Action */}
                      <div className="flex items-center justify-between sm:justify-end gap-4 border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100">
                        <div className="text-left sm:text-right">
                          <div className="text-xs text-slate-500 font-medium">Basket Total</div>
                          <div className="flex items-baseline gap-1.5">
                            <span className="text-xl font-extrabold text-slate-900">
                              ₹{match.totalPrice}
                            </span>
                            {match.mrpTotal > match.totalPrice && (
                              <span className="text-xs text-slate-400 line-through">
                                ₹{match.mrpTotal}
                              </span>
                            )}
                          </div>
                        </div>

                        <button
                          onClick={() => handleLoadEntireBasket(match)}
                          className={`px-4 py-2.5 rounded-xl font-bold text-xs shadow-md transition-all flex items-center gap-1.5 cursor-pointer ${
                            isBest
                              ? 'bg-emerald-600 hover:bg-emerald-700 text-white hover:scale-102'
                              : 'bg-slate-900 hover:bg-slate-800 text-white'
                          }`}
                        >
                          <ShoppingCart className="w-4 h-4" />
                          <span>
                            {basketLoadedStoreId === match.store.id
                              ? 'Basket Loaded!'
                              : 'Order from this Store'}
                          </span>
                        </button>
                      </div>
                    </div>

                    {/* Stock status indicator pill */}
                    <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {match.isCompleteMatch ? (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-lg">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>
                              All {match.availableItemCount}/{match.totalItemCount} Items In Stock
                            </span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-800 bg-amber-100 px-2.5 py-1 rounded-lg">
                            <AlertCircle className="w-3.5 h-3.5" />
                            <span>
                              {match.availableItemCount}/{match.totalItemCount} Items Available ({match.missingItems.length} missing)
                            </span>
                          </span>
                        )}
                      </div>

                      {/* Matched product tags */}
                      <div className="text-[11px] text-slate-500">
                        Prep Speed: <strong>{match.store.avgPrepTimeMinutes} mins</strong>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
