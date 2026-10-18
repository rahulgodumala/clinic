import React from 'react';
import {
  IndianRupee,
  Calendar,
  Clock,
  Package,
  TrendingUp,
  CheckCircle2,
  CalendarCheck,
} from 'lucide-react';
import { Appointment, ProductOrder, ServicingRequest } from '../../types/clinic';
import { formatINR } from '../../utils/storage';

interface AdminKPIsProps {
  appointments: Appointment[];
  orders: ProductOrder[];
  servicing: ServicingRequest[];
  selectedMonth: string; // YYYY-MM
}

export const AdminKPIs: React.FC<AdminKPIsProps> = ({
  appointments,
  orders,
  servicing,
  selectedMonth,
}) => {
  // 1. Pending Appointments
  const pendingAppointments = appointments.filter((a) => a.status === 'Pending').length;

  // 2. Active Orders and Servicing
  const pendingOrders = orders.filter((o) => o.status !== 'Delivered' && o.status !== 'Cancelled').length;
  const activeServicing = servicing.filter((s) => s.status !== 'Completed').length;
  const totalActionRequests = pendingOrders + activeServicing;

  // 3. Current Month Revenue Calculation
  // Test revenue (Confirmed or Completed)
  const monthTestRev = appointments
    .filter((a) => (a.status === 'Completed' || a.status === 'Confirmed') && a.date.startsWith(selectedMonth))
    .reduce((sum, a) => sum + a.fee, 0);

  // Orders revenue
  const monthOrderRev = orders
    .filter((o) => o.status !== 'Cancelled' && o.date.startsWith(selectedMonth))
    .reduce((sum, o) => sum + o.totalAmount, 0);

  // Servicing revenue
  const monthServicingRev = servicing
    .filter((s) => s.date.startsWith(selectedMonth))
    .reduce((sum, s) => sum + s.fee, 0);

  const currentMonthTotal = monthTestRev + monthOrderRev + monthServicingRev;

  // 4. Lifetime Total Gross
  const lifetimeTestRev = appointments
    .filter((a) => a.status === 'Completed' || a.status === 'Confirmed')
    .reduce((sum, a) => sum + a.fee, 0);

  const lifetimeOrderRev = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.totalAmount, 0);

  const lifetimeServicingRev = servicing.reduce((sum, s) => sum + s.fee, 0);
  const lifetimeTotal = lifetimeTestRev + lifetimeOrderRev + lifetimeServicingRev;

  // Today's appointments count
  const todayStr = new Date().toISOString().split('T')[0];
  const todayAppointments = appointments.filter((a) => a.date === todayStr && a.status !== 'Cancelled').length;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* 1. Monthly Income */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs flex items-center justify-between">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded-md border border-teal-200">
            Monthly Income
          </span>
          <p className="text-2xl font-black text-slate-900 mt-2">
            {formatINR(currentMonthTotal)}
          </p>
          <span className="text-[11px] text-teal-700 font-semibold flex items-center gap-1 mt-1">
            <TrendingUp className="w-3.5 h-3.5" /> For {selectedMonth}
          </span>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-teal-100 text-teal-800 flex items-center justify-center">
          <IndianRupee className="w-6 h-6" />
        </div>
      </div>

      {/* 2. Pending Appointments */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs flex items-center justify-between">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-md border border-amber-200">
            Pending Appointments
          </span>
          <p className="text-2xl font-black text-amber-600 mt-2">
            {pendingAppointments}
          </p>
          <span className="text-[11px] text-slate-500 font-medium mt-1 block">
            Awaiting clinic confirmation
          </span>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center">
          <Clock className="w-6 h-6" />
        </div>
      </div>

      {/* 3. Purchasing & Servicing Orders */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs flex items-center justify-between">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-md border border-indigo-200">
            Active Orders & Service
          </span>
          <p className="text-2xl font-black text-indigo-700 mt-2">
            {totalActionRequests}
          </p>
          <span className="text-[11px] text-slate-500 font-medium mt-1 block">
            {pendingOrders} Orders • {activeServicing} Repairs
          </span>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
          <Package className="w-6 h-6" />
        </div>
      </div>

      {/* 4. Lifetime Gross Revenue */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs flex items-center justify-between">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-md">
            Lifetime Revenue
          </span>
          <p className="text-2xl font-black text-slate-900 mt-2">
            {formatINR(lifetimeTotal)}
          </p>
          <span className="text-[11px] text-slate-500 font-medium mt-1 block">
            {todayAppointments} appointments scheduled today
          </span>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-800 flex items-center justify-center">
          <CalendarCheck className="w-6 h-6" />
        </div>
      </div>
    </div>
  );
};
