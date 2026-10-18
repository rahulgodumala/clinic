import React, { useState } from 'react';
import {
  Package,
  Wrench,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Phone,
  User,
  ShieldCheck,
  Edit3,
  X,
  Truck,
} from 'lucide-react';
import { ProductOrder, ServicingRequest, OrderStatus, ServiceStatus } from '../../types/clinic';
import { formatINR } from '../../utils/storage';

interface PurchasingRequestsProps {
  orders: ProductOrder[];
  servicing: ServicingRequest[];
  onUpdateOrderStatus: (id: string, status: OrderStatus) => void;
  onUpdateServiceStatus: (id: string, status: ServiceStatus, notes?: string) => void;
}

export const PurchasingRequests: React.FC<PurchasingRequestsProps> = ({
  orders,
  servicing,
  onUpdateOrderStatus,
  onUpdateServiceStatus,
}) => {
  const [activeCategory, setActiveCategory] = useState<'ALL' | 'ORDERS' | 'SERVICING'>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [editingService, setEditingService] = useState<ServicingRequest | null>(null);
  const [techNotes, setTechNotes] = useState('');

  const cleanTerm = searchTerm.toLowerCase();

  const filteredOrders = orders.filter((o) => {
    if (activeCategory === 'SERVICING') return false;
    if (!cleanTerm) return true;
    return (
      o.customerName.toLowerCase().includes(cleanTerm) ||
      o.phone.includes(cleanTerm) ||
      o.id.toLowerCase().includes(cleanTerm) ||
      o.itemTitle.toLowerCase().includes(cleanTerm)
    );
  });

  const filteredServicing = servicing.filter((s) => {
    if (activeCategory === 'ORDERS') return false;
    if (!cleanTerm) return true;
    return (
      s.customerName.toLowerCase().includes(cleanTerm) ||
      s.phone.includes(cleanTerm) ||
      s.id.toLowerCase().includes(cleanTerm) ||
      s.brandAndModel.toLowerCase().includes(cleanTerm)
    );
  });

  const handleOpenEditNotes = (s: ServicingRequest) => {
    setEditingService(s);
    setTechNotes(s.technicianNotes || '');
  };

  const handleSaveTechNotes = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingService) return;
    onUpdateServiceStatus(editingService.id, editingService.status, techNotes);
    setEditingService(null);
  };

  return (
    <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200/90 shadow-sm space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <h3 className="text-xl font-black text-slate-900">
            Purchasing & Servicing Requests Pipeline
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Track customer orders for digital hearing aids, zinc-air battery sheets, and repair jobs.
          </p>
        </div>

        {/* Tab Filters */}
        <div className="flex items-center gap-1.5 bg-slate-100 p-1.5 rounded-2xl border border-slate-200/80">
          <button
            type="button"
            onClick={() => setActiveCategory('ALL')}
            className={`px-3 py-1.5 text-xs font-bold rounded-xl transition cursor-pointer ${
              activeCategory === 'ALL'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Requests ({orders.length + servicing.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveCategory('ORDERS')}
            className={`px-3 py-1.5 text-xs font-bold rounded-xl transition cursor-pointer ${
              activeCategory === 'ORDERS'
                ? 'bg-white text-teal-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Product Orders ({orders.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveCategory('SERVICING')}
            className={`px-3 py-1.5 text-xs font-bold rounded-xl transition cursor-pointer ${
              activeCategory === 'SERVICING'
                ? 'bg-white text-purple-800 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Servicing Tickets ({servicing.length})
          </button>
        </div>
      </div>

      {/* Search Input */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Filter customer, phone, or item name..."
          className="w-full pl-10 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
        />
      </div>

      {/* 1. PRODUCT ORDERS TABLE */}
      {activeCategory !== 'SERVICING' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-extrabold text-slate-800 flex items-center gap-2">
              <Package className="w-4 h-4 text-teal-600" />
              Hearing Aid & Battery Sheet Orders ({filteredOrders.length})
            </h4>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-slate-700 uppercase font-bold text-[11px] border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Order ID</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Ordered Item</th>
                  <th className="py-3 px-4">Total Amount</th>
                  <th className="py-3 px-4">Delivery</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-center">Update</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="text-center py-6 text-slate-400">
                      No matching product orders found.
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((ord) => (
                    <tr key={ord.id} className="hover:bg-slate-50/70 transition">
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-500">{ord.id}</td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            ord.type === 'Hearing Aid'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {ord.type}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900">{ord.customerName}</div>
                        <div className="text-[11px] text-slate-400">{ord.phone}</div>
                      </td>
                      <td className="py-3.5 px-4 max-w-xs">
                        <div className="font-semibold text-slate-800 line-clamp-1">{ord.itemTitle}</div>
                        <div className="text-[10px] text-slate-400">{ord.warrantyDetail}</div>
                      </td>
                      <td className="py-3.5 px-4 font-black text-slate-900">
                        {formatINR(ord.totalAmount)}
                      </td>
                      <td className="py-3.5 px-4 text-[11px]">
                        <span className="font-medium text-slate-700">{ord.deliveryType}</span>
                        {ord.address && (
                          <div className="text-[10px] text-slate-400 truncate max-w-[120px]">
                            {ord.address}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            ord.status === 'Delivered'
                              ? 'bg-emerald-100 text-emerald-800'
                              : ord.status === 'Dispatched'
                              ? 'bg-blue-100 text-blue-800'
                              : ord.status === 'Confirmed'
                              ? 'bg-indigo-100 text-indigo-800'
                              : ord.status === 'Cancelled'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {ord.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <select
                          value={ord.status}
                          onChange={(e) =>
                            onUpdateOrderStatus(ord.id, e.target.value as OrderStatus)
                          }
                          className="py-1 px-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500 font-medium cursor-pointer"
                        >
                          <option value="Order Placed">Order Placed</option>
                          <option value="Confirmed">Confirmed</option>
                          <option value="Dispatched">Dispatched</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 2. SERVICING REQUESTS TABLE */}
      {activeCategory !== 'ORDERS' && (
        <div className="space-y-3 pt-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-extrabold text-slate-800 flex items-center gap-2">
              <Wrench className="w-4 h-4 text-purple-600" />
              Device Servicing & Repair Tickets ({filteredServicing.length})
            </h4>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-slate-700 uppercase font-bold text-[11px] border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Ticket ID</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Hearing Aid Model</th>
                  <th className="py-3 px-4">Issue Description</th>
                  <th className="py-3 px-4">Service Fee</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-center">Manage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredServicing.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="text-center py-6 text-slate-400">
                      No matching servicing requests found.
                    </td>
                  </tr>
                ) : (
                  filteredServicing.map((srv) => (
                    <tr key={srv.id} className="hover:bg-slate-50/70 transition">
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-500">{srv.id}</td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            srv.type === 'Under Warranty'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-purple-100 text-purple-800'
                          }`}
                        >
                          {srv.type}
                        </span>
                        {srv.warrantyNumber && (
                          <div className="text-[10px] text-slate-400 mt-0.5 font-mono">
                            {srv.warrantyNumber}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900">{srv.customerName}</div>
                        <div className="text-[11px] text-slate-400">{srv.phone}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-800">{srv.brandAndModel}</div>
                        <div className="text-[10px] text-slate-400">
                          S/N: {srv.serialNumber || 'N/A'}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 max-w-xs">
                        <div className="text-slate-700 line-clamp-2 leading-relaxed">
                          {srv.issueDescription}
                        </div>
                        {srv.technicianNotes && (
                          <div className="text-[10px] text-teal-700 font-medium mt-1">
                            Note: {srv.technicianNotes}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-black text-slate-900">
                        {srv.fee === 0 ? (
                          <span className="text-emerald-700 font-bold">₹0 (Warranty)</span>
                        ) : (
                          formatINR(srv.fee)
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            srv.status === 'Completed'
                              ? 'bg-emerald-100 text-emerald-800'
                              : srv.status === 'Ready for Pickup'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-purple-100 text-purple-800'
                          }`}
                        >
                          {srv.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <select
                            value={srv.status}
                            onChange={(e) =>
                              onUpdateServiceStatus(srv.id, e.target.value as ServiceStatus)
                            }
                            className="py-1 px-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500 font-medium cursor-pointer"
                          >
                            <option value="Request Received">Received</option>
                            <option value="Device Received">Device in Lab</option>
                            <option value="In-Inspection">In-Inspection</option>
                            <option value="Parts Replaced">Parts Replaced</option>
                            <option value="Ready for Pickup">Ready for Pickup</option>
                            <option value="Completed">Completed</option>
                          </select>

                          <button
                            type="button"
                            onClick={() => handleOpenEditNotes(srv)}
                            title="Edit technician notes"
                            className="p-1.5 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-lg cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Technician Notes Modal */}
      {editingService && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl relative">
            <h4 className="text-lg font-bold text-slate-900 mb-1">
              Audiology Lab Technician Note
            </h4>
            <p className="text-xs text-slate-500 mb-4">
              Ticket: {editingService.id} ({editingService.brandAndModel})
            </p>

            <form onSubmit={handleSaveTechNotes} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Technician Diagnostic Findings & Action Taken
                </label>
                <textarea
                  required
                  rows={4}
                  value={techNotes}
                  onChange={(e) => setTechNotes(e.target.value)}
                  placeholder="e.g. Cleaned acoustic nozzle, replaced wax barrier, matched gain curve on hearing aid analyzer..."
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition cursor-pointer"
                >
                  Save Note
                </button>
                <button
                  type="button"
                  onClick={() => setEditingService(null)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
