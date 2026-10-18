import React, { useState } from 'react';
import {
  X,
  Search,
  Calendar,
  Package,
  Wrench,
  Clock,
  CheckCircle2,
  AlertCircle,
  Phone,
} from 'lucide-react';
import { Appointment, ProductOrder, ServicingRequest } from '../../types/clinic';
import { formatINR } from '../../utils/storage';

interface CustomerTrackerModalProps {
  isOpen: boolean;
  onClose: () => void;
  appointments: Appointment[];
  orders: ProductOrder[];
  servicing: ServicingRequest[];
}

export const CustomerTrackerModal: React.FC<CustomerTrackerModalProps> = ({
  isOpen,
  onClose,
  appointments,
  orders,
  servicing,
}) => {
  const [query, setQuery] = useState('');
  const [hasSearched, setHasSearched] = useState(false);

  if (!isOpen) return null;

  const cleanQuery = query.trim().toLowerCase();

  const matchedApts = appointments.filter((a) => {
    if (!cleanQuery) return false;
    return (
      a.phone.includes(cleanQuery) ||
      a.id.toLowerCase().includes(cleanQuery) ||
      a.patientName.toLowerCase().includes(cleanQuery)
    );
  });

  const matchedOrders = orders.filter((o) => {
    if (!cleanQuery) return false;
    return (
      o.phone.includes(cleanQuery) ||
      o.id.toLowerCase().includes(cleanQuery) ||
      o.customerName.toLowerCase().includes(cleanQuery)
    );
  });

  const matchedServicing = servicing.filter((s) => {
    if (!cleanQuery) return false;
    return (
      s.phone.includes(cleanQuery) ||
      s.id.toLowerCase().includes(cleanQuery) ||
      s.customerName.toLowerCase().includes(cleanQuery)
    );
  });

  const totalResults = matchedApts.length + matchedOrders.length + matchedServicing.length;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setHasSearched(true);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 md:p-8 shadow-2xl relative max-h-[85vh] flex flex-col">
        <div className="flex justify-between items-center pb-4 border-b border-slate-100">
          <div>
            <h3 className="text-xl font-bold text-slate-900">
              Track Your Appointment or Order
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Enter your 10-digit mobile number or ID (e.g., SR-APT-1001)
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search bar */}
        <form onSubmit={handleSearch} className="my-4 flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setHasSearched(false);
              }}
              placeholder="e.g. 9845012345 or SR-APT-1001"
              className="w-full pl-10 pr-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl cursor-pointer transition shadow-xs"
          >
            Find Records
          </button>
        </form>

        {/* Quick test search chips */}
        <div className="flex items-center gap-2 mb-4 text-[11px] text-slate-500 flex-wrap">
          <span>Try quick demo phones:</span>
          {['9845012345', '9876543210', '9731234567', '9845551122'].map((demo) => (
            <button
              key={demo}
              type="button"
              onClick={() => {
                setQuery(demo);
                setHasSearched(true);
              }}
              className="px-2 py-0.5 bg-slate-100 hover:bg-teal-50 hover:text-teal-700 rounded-md font-mono text-slate-700 cursor-pointer"
            >
              {demo}
            </button>
          ))}
        </div>

        {/* Results Area */}
        <div className="overflow-y-auto flex-1 space-y-4 pr-1">
          {cleanQuery && totalResults === 0 ? (
            <div className="text-center py-12 text-slate-400 text-xs">
              <AlertCircle className="w-8 h-8 mx-auto mb-2 text-slate-300" />
              No appointments or orders found matching "{query}".
              <br />
              Please check the phone number or visit our clinic desk.
            </div>
          ) : (
            <>
              {/* Appointments */}
              {matchedApts.map((a) => (
                <div
                  key={a.id}
                  className="p-4 rounded-2xl border border-slate-200/90 bg-slate-50/60 hover:bg-slate-50 transition"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="p-2 rounded-xl bg-teal-100 text-teal-800">
                        <Calendar className="w-4 h-4" />
                      </span>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-sm text-slate-900">{a.patientName}</span>
                          <span className="font-mono text-[10px] text-slate-400">({a.id})</span>
                        </div>
                        <span className="text-xs text-slate-500 font-medium">
                          {a.test} Diagnostic Test • {formatINR(a.fee)}
                        </span>
                      </div>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                        a.status === 'Confirmed'
                          ? 'bg-emerald-100 text-emerald-800'
                          : a.status === 'Pending'
                          ? 'bg-amber-100 text-amber-800'
                          : a.status === 'Completed'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {a.status}
                    </span>
                  </div>
                  <div className="mt-3 pt-2 border-t border-slate-200/60 flex justify-between items-center text-xs text-slate-600">
                    <span>
                      📅 {a.date} | ⏰ {a.timeSlot}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      Payment: {a.paymentStatus}
                    </span>
                  </div>
                </div>
              ))}

              {/* Product Orders */}
              {matchedOrders.map((o) => (
                <div
                  key={o.id}
                  className="p-4 rounded-2xl border border-slate-200/90 bg-slate-50/60 hover:bg-slate-50 transition"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="p-2 rounded-xl bg-blue-100 text-blue-800">
                        <Package className="w-4 h-4" />
                      </span>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-sm text-slate-900">{o.itemTitle}</span>
                          <span className="font-mono text-[10px] text-slate-400">({o.id})</span>
                        </div>
                        <span className="text-xs text-slate-500 font-medium">
                          Qty: {o.quantity} • Total: {formatINR(o.totalAmount)}
                        </span>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-200 text-slate-800">
                      {o.status}
                    </span>
                  </div>
                  <div className="mt-3 pt-2 border-t border-slate-200/60 flex justify-between items-center text-xs text-slate-600">
                    <span>Fulfillment: {o.deliveryType}</span>
                    <span className="text-[11px] text-slate-400">Ordered: {o.date}</span>
                  </div>
                </div>
              ))}

              {/* Servicing */}
              {matchedServicing.map((s) => (
                <div
                  key={s.id}
                  className="p-4 rounded-2xl border border-slate-200/90 bg-slate-50/60 hover:bg-slate-50 transition"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="p-2 rounded-xl bg-purple-100 text-purple-800">
                        <Wrench className="w-4 h-4" />
                      </span>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-sm text-slate-900">
                            {s.brandAndModel}
                          </span>
                          <span className="font-mono text-[10px] text-slate-400">({s.id})</span>
                        </div>
                        <span className="text-xs text-slate-500 font-medium">
                          {s.type} • Fee: {formatINR(s.fee)}
                        </span>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-purple-100 text-purple-800">
                      {s.status}
                    </span>
                  </div>
                  <div className="mt-3 pt-2 border-t border-slate-200/60 text-xs text-slate-600">
                    <p className="line-clamp-1"><strong>Fault:</strong> {s.issueDescription}</p>
                    {s.technicianNotes && (
                      <p className="text-teal-700 text-[11px] mt-1">
                        <strong>Lab Update:</strong> {s.technicianNotes}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
