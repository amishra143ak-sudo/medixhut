import React from 'react';
import { useStore } from '../../context/StoreContext';
import {
  IndianRupee,
  CheckCircle2,
  Clock,
  Landmark,
  FileText,
  TrendingUp,
  Download,
  AlertCircle,
} from 'lucide-react';

export const RetailerEarnings: React.FC = () => {
  const { activeStore, settlements, orders } = useStore();

  const storeSettlements = settlements.filter(
    (s) => (s.storeId ? s.storeId === activeStore.id : true)
  );
  const storeOrders = orders.filter(
    (o) => o.storeId === activeStore.id && o.orderStatus === 'DELIVERED'
  );

  const totalGrossSales = storeSettlements.reduce(
    (sum, s) => sum + (s.grossOrderAmount ?? s.customerPaid),
    0
  );
  const totalCommission = storeSettlements.reduce(
    (sum, s) => sum + (s.platformCommissionAmount ?? s.platformCommission),
    0
  );
  const totalNetPayout = storeSettlements.reduce(
    (sum, s) => sum + (s.retailerPayoutAmount ?? s.retailerPayable),
    0
  );

  const settledAmount = storeSettlements
    .filter((s) => (s.settlementStatus ?? s.status) === 'SETTLED')
    .reduce((sum, s) => sum + (s.retailerPayoutAmount ?? s.retailerPayable), 0);

  const pendingSettlement = totalNetPayout - settledAmount;

  const formatDate = (iso?: string) => {
    if (!iso) return 'Today';
    try {
      const d = new Date(iso);
      return d.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    } catch {
      return 'Today';
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">
            Earnings & Settlement Ledger
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Transparent breakdown of gross sales, platform fees (3%), and automated bank payouts
          </p>
        </div>

        {/* Bank Account Info Chip */}
        <div className="flex items-center gap-2 p-2.5 rounded-2xl bg-white border border-slate-200 shadow-2xs text-xs">
          <div className="p-2 rounded-xl bg-blue-50 text-blue-700">
            <Landmark className="w-4 h-4" />
          </div>
          <div>
            <div className="font-bold text-slate-900">
              {activeStore.bankDetails?.bankName || 'HDFC Bank'} (A/C: ••••{activeStore.bankDetails?.accountNumber.slice(-4) || '9876'})
            </div>
            <div className="text-[10px] text-slate-500">
              IFSC: {activeStore.bankDetails?.ifsc || 'HDFC0001234'} • Daily T+1 Settlement
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Total Gross Grocery Sales
          </div>
          <div className="text-2xl font-black text-slate-900 mt-1">
            ₹{totalGrossSales}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            From {storeOrders.length} delivered customer orders
          </div>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Platform Commission (3%)
          </div>
          <div className="text-2xl font-black text-rose-600 mt-1">
            -₹{totalCommission.toFixed(2)}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Charged only on successfully completed deliveries
          </div>
        </div>

        <div className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white rounded-3xl p-5 shadow-sm">
          <div className="text-xs font-bold text-emerald-100 uppercase tracking-wider">
            Total Net Payout
          </div>
          <div className="text-2xl font-black mt-1">
            ₹{totalNetPayout.toFixed(2)}
          </div>
          <div className="text-[11px] text-emerald-100 mt-1 flex items-center justify-between">
            <span>Settled: ₹{settledAmount.toFixed(0)}</span>
            <span>Pending: ₹{pendingSettlement.toFixed(0)}</span>
          </div>
        </div>
      </div>

      {/* Settlements Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="font-extrabold text-base text-slate-900">
              Order Settlement Transactions
            </h3>
            <p className="text-xs text-slate-500">
              Itemized ledger for every completed order
            </p>
          </div>

          <button
            onClick={() => alert('Exporting ledger CSV report for tax filing...')}
            className="px-3.5 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download CSV</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="p-4">Date & Order</th>
                <th className="p-4">Gross Order Total</th>
                <th className="p-4">Platform Fee (3%)</th>
                <th className="p-4">Net Payout to Store</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Bank UTR</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {storeSettlements.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400">
                    No completed settlements yet. Deliveries will appear here automatically.
                  </td>
                </tr>
              ) : (
                storeSettlements.map((item) => {
                  const gross = item.grossOrderAmount ?? item.customerPaid;
                  const comm = item.platformCommissionAmount ?? item.platformCommission;
                  const payout = item.retailerPayoutAmount ?? item.retailerPayable;
                  const status = item.settlementStatus ?? item.status;

                  return (
                    <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="p-4">
                        <div className="font-bold text-slate-900 font-mono">
                          #{item.orderNumber}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {formatDate(item.createdAt || item.date)}
                        </div>
                      </td>

                      <td className="p-4 font-bold text-slate-900 text-sm">
                        ₹{gross}
                      </td>

                      <td className="p-4 font-medium text-rose-600">
                        -₹{comm.toFixed(2)}
                      </td>

                      <td className="p-4 font-black text-emerald-700 text-sm">
                        ₹{payout.toFixed(2)}
                      </td>

                      <td className="p-4">
                        {status === 'SETTLED' ? (
                          <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Bank Transferred</span>
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span>Processing (T+1)</span>
                          </span>
                        )}
                      </td>

                      <td className="p-4 text-right font-mono text-slate-500 text-[11px]">
                        {item.settlementBatchId || 'UTR-MOCK-9831'}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
