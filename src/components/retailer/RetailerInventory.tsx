import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { Product, StockStatus } from '../../types';
import {
  AlertTriangle,
  Plus,
  Minus,
  CheckCircle2,
  XCircle,
  Package,
  Search,
  RefreshCw,
} from 'lucide-react';

export const RetailerInventory: React.FC = () => {
  const { activeStore, products, updateProduct } = useStore();
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const storeProducts = products.filter((p) => p.storeId === activeStore.id);

  const filtered = storeProducts.filter((p) => {
    const matchStatus =
      filterStatus === 'ALL' ||
      (filterStatus === 'LOW_STOCK' && p.stockStatus === 'LOW_STOCK') ||
      (filterStatus === 'OUT_OF_STOCK' && p.stockStatus === 'OUT_OF_STOCK') ||
      (filterStatus === 'IN_STOCK' && p.stockStatus === 'IN_STOCK');

    const q = searchQuery.toLowerCase().trim();
    const matchSearch =
      !q || p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q);

    return matchStatus && matchSearch;
  });

  const lowStockCount = storeProducts.filter((p) => p.stockStatus === 'LOW_STOCK').length;
  const outOfStockCount = storeProducts.filter((p) => p.stockStatus === 'OUT_OF_STOCK').length;

  const handleQuickAddStock = (prod: Product, amount: number) => {
    const newQty = Math.max(0, prod.stockQuantity + amount);
    updateProduct(prod.id, { stockQuantity: newQty });
  };

  const handleToggleOutOfStock = (prod: Product) => {
    if (prod.stockQuantity > 0) {
      updateProduct(prod.id, { stockQuantity: 0 });
    } else {
      updateProduct(prod.id, { stockQuantity: 15 });
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Title & Low Stock Alert Summary */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">
            Inventory & Stock Manager
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Keep your local store inventory accurate to maintain a high Smart Ranking score
          </p>
        </div>
      </div>

      {/* Stock Health Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div
          onClick={() => setFilterStatus('ALL')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer ${
            filterStatus === 'ALL'
              ? 'border-slate-900 bg-slate-900 text-white shadow-sm'
              : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-900'
          }`}
        >
          <div className="text-xs font-semibold opacity-80">Total SKUs</div>
          <div className="text-2xl font-black mt-1">{storeProducts.length}</div>
        </div>

        <div
          onClick={() => setFilterStatus('LOW_STOCK')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer ${
            filterStatus === 'LOW_STOCK'
              ? 'border-amber-500 bg-amber-500 text-white shadow-sm'
              : 'border-amber-200 bg-amber-50/60 hover:bg-amber-100/60 text-amber-900'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold">Low Stock SKUs</span>
            <AlertTriangle className="w-4 h-4" />
          </div>
          <div className="text-2xl font-black mt-1">{lowStockCount}</div>
        </div>

        <div
          onClick={() => setFilterStatus('OUT_OF_STOCK')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer ${
            filterStatus === 'OUT_OF_STOCK'
              ? 'border-rose-600 bg-rose-600 text-white shadow-sm'
              : 'border-rose-200 bg-rose-50/60 hover:bg-rose-100/60 text-rose-900'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold">Out of Stock SKUs</span>
            <XCircle className="w-4 h-4" />
          </div>
          <div className="text-2xl font-black mt-1">{outOfStockCount}</div>
        </div>
      </div>

      {/* Search Filter */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
        <input
          type="text"
          placeholder="Search products in inventory..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full text-xs pl-10 pr-3 py-2.5 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500"
        />
      </div>

      {/* Inventory Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="p-4">Product</th>
                <th className="p-4">Current Stock</th>
                <th className="p-4">Min. Threshold</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Quick Restock Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((prod) => (
                <tr key={prod.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={prod.image}
                        alt={prod.name}
                        className="w-10 h-10 rounded-xl object-cover border border-slate-100 bg-slate-50 shrink-0"
                      />
                      <div>
                        <div className="font-bold text-slate-900 line-clamp-1">
                          {prod.name}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {prod.brand} • {prod.unit} • ₹{prod.sellingPrice}
                        </div>
                      </div>
                    </div>
                  </td>

                  <td className="p-4">
                    <span className="font-black text-sm text-slate-900">
                      {prod.stockQuantity}
                    </span>
                    <span className="text-slate-500 text-[11px] ml-1">units</span>
                  </td>

                  <td className="p-4 text-slate-600 font-medium">
                    {prod.minStockAlert} units
                  </td>

                  <td className="p-4">
                    {prod.stockStatus === 'OUT_OF_STOCK' ? (
                      <span className="text-[10px] font-bold bg-rose-100 text-rose-800 px-2 py-0.5 rounded-md">
                        Out of Stock
                      </span>
                    ) : prod.stockStatus === 'LOW_STOCK' ? (
                      <span className="text-[10px] font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-md">
                        Low Stock Alert
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-md">
                        In Stock
                      </span>
                    )}
                  </td>

                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => handleQuickAddStock(prod, 5)}
                        className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg transition-colors cursor-pointer"
                        title="Add 5 units"
                      >
                        +5
                      </button>
                      <button
                        onClick={() => handleQuickAddStock(prod, 20)}
                        className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg transition-colors cursor-pointer"
                        title="Add 20 units"
                      >
                        +20
                      </button>
                      <button
                        onClick={() => handleToggleOutOfStock(prod)}
                        className={`px-2.5 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
                          prod.stockQuantity > 0
                            ? 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                            : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        }`}
                      >
                        {prod.stockQuantity > 0 ? 'Mark OOS' : 'In Stock (15)'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
