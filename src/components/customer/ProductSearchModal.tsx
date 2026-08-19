import React, { useState, useMemo } from 'react';
import { useStore } from '../../context/StoreContext';
import { calculateDistanceKm, estimateDeliveryMinutes } from '../../services/mapService';
import { Product } from '../../types';
import {
  Search,
  X,
  Store as StoreIcon,
  Clock,
  MapPin,
  Plus,
  Minus,
  Check,
  Sparkles,
  ShoppingBag,
} from 'lucide-react';

interface ProductSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectStore?: (storeId: string) => void;
}

export const ProductSearchModal: React.FC<ProductSearchModalProps> = ({
  isOpen,
  onClose,
  onSelectStore,
}) => {
  const {
    products,
    stores,
    selectedAddress,
    cart,
    addToCart,
    updateCartQuantity,
    cartStoreId,
  } = useStore();

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  if (!isOpen) return null;

  // Search filter across products
  const matchingProducts = useMemo(() => {
    if (!query.trim() && selectedCategory === 'ALL') {
      // Return popular items
      return products.slice(0, 15);
    }

    const q = query.toLowerCase().trim();
    return products.filter((prod) => {
      const matchCategory =
        selectedCategory === 'ALL' || prod.category === selectedCategory;
      const matchText =
        !q ||
        prod.name.toLowerCase().includes(q) ||
        prod.brand.toLowerCase().includes(q) ||
        prod.category.toLowerCase().includes(q) ||
        prod.tags?.some((t) => t.toLowerCase().includes(q));

      return matchCategory && matchText;
    });
  }, [products, query, selectedCategory]);

  // Group matched products by name to show multi-store comparison matrix
  const groupedProducts = useMemo(() => {
    const map = new Map<string, Product[]>();
    matchingProducts.forEach((p) => {
      const existing = map.get(p.name) || [];
      existing.push(p);
      map.set(p.name, existing);
    });
    return Array.from(map.entries()).map(([name, variants]) => ({
      name,
      variants,
    }));
  }, [matchingProducts]);

  const categoriesList = [
    'ALL',
    'Rice & Atta',
    'Dal & Pulses',
    'Oil & Ghee',
    'Dairy',
    'Bread & Bakery',
    'Biscuits & Snacks',
    'Beverages',
    'Personal Care',
    'Household',
    'Fruits & Vegetables',
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-start justify-center p-3 sm:p-6 pt-12 sm:pt-16">
      <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[88vh] animate-in fade-in zoom-in-95 duration-200">
        {/* Search Header */}
        <div className="p-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="flex-1 flex items-center bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 shadow-xs focus-within:ring-2 focus-within:ring-emerald-500 focus-within:border-emerald-500">
              <Search className="w-5 h-5 text-slate-400 mr-2 shrink-0" />
              <input
                type="text"
                autoFocus
                placeholder="Search across nearby local stores (e.g. Fortune Oil, Atta, Maggi, Milk)..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full text-sm text-slate-900 focus:outline-none placeholder:text-slate-400"
              />
              {query && (
                <button
                  onClick={() => setQuery('')}
                  className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Quick Category Filter Pills */}
          <div className="flex gap-1.5 overflow-x-auto mt-3 pb-1 no-scrollbar text-xs">
            {categoriesList.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 rounded-full font-medium shrink-0 transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {cat === 'ALL' ? 'All Categories' : cat}
              </button>
            ))}
          </div>
        </div>

        {/* Results Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          {groupedProducts.length === 0 ? (
            <div className="py-16 text-center text-slate-400">
              <ShoppingBag className="w-12 h-12 mx-auto text-slate-300 mb-3" />
              <h4 className="font-bold text-slate-700 text-base">No matching products found</h4>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Try searching for general terms like "Oil", "Atta", "Salt", "Dairy" or browse categories.
              </p>
            </div>
          ) : (
            groupedProducts.map(({ name, variants }) => {
              const sample = variants[0];
              return (
                <div
                  key={name}
                  className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs hover:border-slate-300 transition-all"
                >
                  {/* Product Header */}
                  <div className="flex items-start gap-3.5 mb-3">
                    <img
                      src={sample.image}
                      alt={name}
                      className="w-16 h-16 rounded-xl object-cover border border-slate-100 bg-slate-50 shrink-0"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                          {sample.brand}
                        </span>
                        <span className="text-[11px] text-slate-500 font-medium">
                          {sample.unit}
                        </span>
                      </div>
                      <h4 className="font-bold text-slate-900 text-sm sm:text-base mt-0.5">
                        {name}
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                        Available from {variants.length} local {variants.length === 1 ? 'store' : 'stores'} nearby
                      </p>
                    </div>
                  </div>

                  {/* Multi-Store Comparison Matrix Table */}
                  <div className="border border-slate-100 rounded-xl overflow-hidden bg-slate-50/50">
                    <div className="grid grid-cols-12 text-[11px] font-bold text-slate-500 uppercase tracking-wider px-3 py-2 bg-slate-100 border-b border-slate-200">
                      <div className="col-span-5 sm:col-span-4">Retailer</div>
                      <div className="col-span-3 sm:col-span-3">Price & MRP</div>
                      <div className="hidden sm:block sm:col-span-2">Distance / ETA</div>
                      <div className="col-span-4 sm:col-span-3 text-right">Action</div>
                    </div>

                    <div className="divide-y divide-slate-100">
                      {variants.map((variant) => {
                        const store = stores.find((s) => s.id === variant.storeId);
                        if (!store) return null;

                        const distanceKm = calculateDistanceKm(
                          { latitude: selectedAddress.latitude, longitude: selectedAddress.longitude },
                          { latitude: store.latitude, longitude: store.longitude }
                        );
                        const etaMinutes = estimateDeliveryMinutes(
                          distanceKm,
                          store.avgPrepTimeMinutes
                        );

                        const cartItem = cart.find((c) => c.product.id === variant.id);
                        const isOutOfStock =
                          variant.stockStatus === 'OUT_OF_STOCK' || variant.stockQuantity <= 0;

                        return (
                          <div
                            key={variant.id}
                            className="grid grid-cols-12 items-center px-3 py-2.5 text-xs hover:bg-white transition-colors"
                          >
                            {/* Store Name & Rating */}
                            <div className="col-span-5 sm:col-span-4 pr-2">
                              <button
                                onClick={() => {
                                  if (onSelectStore) {
                                    onSelectStore(store.id);
                                    onClose();
                                  }
                                }}
                                className="font-semibold text-slate-900 hover:text-emerald-600 text-left block truncate cursor-pointer"
                              >
                                {store.name}
                              </button>
                              <div className="flex items-center gap-1 text-[11px] text-slate-500">
                                <span className="text-amber-600 font-bold">★ {store.rating}</span>
                                <span>• {store.area}</span>
                              </div>
                            </div>

                            {/* Price */}
                            <div className="col-span-3 sm:col-span-3">
                              <div className="flex items-baseline gap-1.5">
                                <span className="font-bold text-slate-900 text-sm">
                                  ₹{variant.sellingPrice}
                                </span>
                                {variant.mrp > variant.sellingPrice && (
                                  <span className="text-[11px] text-slate-400 line-through">
                                    ₹{variant.mrp}
                                  </span>
                                )}
                              </div>
                              {variant.mrp > variant.sellingPrice && (
                                <span className="text-[10px] text-emerald-600 font-semibold">
                                  Save ₹{variant.mrp - variant.sellingPrice}
                                </span>
                              )}
                            </div>

                            {/* Distance & ETA */}
                            <div className="hidden sm:block sm:col-span-2 text-slate-600 text-[11px]">
                              <div className="flex items-center gap-1 font-medium">
                                <MapPin className="w-3 h-3 text-slate-400" />
                                <span>{distanceKm} km</span>
                              </div>
                              <div className="flex items-center gap-1 text-slate-500">
                                <Clock className="w-3 h-3 text-slate-400" />
                                <span>~{etaMinutes} min</span>
                              </div>
                            </div>

                            {/* Action Button */}
                            <div className="col-span-4 sm:col-span-3 flex justify-end">
                              {isOutOfStock ? (
                                <span className="text-[11px] font-semibold text-rose-500 bg-rose-50 px-2 py-1 rounded-md">
                                  Out of Stock
                                </span>
                              ) : cartItem ? (
                                <div className="flex items-center gap-1 bg-emerald-600 text-white rounded-lg p-0.5 shadow-xs">
                                  <button
                                    onClick={() =>
                                      updateCartQuantity(variant.id, cartItem.quantity - 1)
                                    }
                                    className="p-1 hover:bg-emerald-700 rounded transition-colors cursor-pointer"
                                  >
                                    <Minus className="w-3 h-3" />
                                  </button>
                                  <span className="font-bold px-1.5 text-xs">
                                    {cartItem.quantity}
                                  </span>
                                  <button
                                    onClick={() =>
                                      updateCartQuantity(variant.id, cartItem.quantity + 1)
                                    }
                                    className="p-1 hover:bg-emerald-700 rounded transition-colors cursor-pointer"
                                  >
                                    <Plus className="w-3 h-3" />
                                  </button>
                                </div>
                              ) : (
                                <button
                                  onClick={() => addToCart(variant, 1)}
                                  className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white border border-emerald-300 hover:border-emerald-600 rounded-lg font-bold text-xs transition-all shadow-xs flex items-center gap-1 cursor-pointer"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                  <span>ADD</span>
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
