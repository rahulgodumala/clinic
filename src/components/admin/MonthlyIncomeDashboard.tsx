import React, { useState } from 'react';
import {
  IndianRupee,
  Calendar,
  Download,
  Printer,
  TrendingUp,
  Stethoscope,
  Ear,
  Battery,
  Wrench,
  FileSpreadsheet,
} from 'lucide-react';
import { Appointment, ProductOrder, ServicingRequest } from '../../types/clinic';
import { formatINR } from '../../utils/storage';

interface MonthlyIncomeDashboardProps {
  appointments: Appointment[];
  orders: ProductOrder[];
  servicing: ServicingRequest[];
  selectedMonth: string;
  onSelectMonth: (month: string) => void;
}

export const MonthlyIncomeDashboard: React.FC<MonthlyIncomeDashboardProps> = ({
  appointments,
  orders,
  servicing,
  selectedMonth,
  onSelectMonth,
}) => {
  // Generate list of available months (last 6 months)
  const monthOptions = (() => {
    const opts = [];
    const now = new Date();
    for (let i = 0; i < 6; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const val = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleString('en-US', { month: 'long', year: 'numeric' });
      opts.push({ val, label });
    }
    return opts;
  })();

  // 1. Diagnostic Tests Revenue (PTA: 600, IA: 600, BERA: 1500)
  const monthAppointments = appointments.filter(
    (a) => (a.status === 'Completed' || a.status === 'Confirmed') && a.date.startsWith(selectedMonth)
  );
  const ptaCount = monthAppointments.filter((a) => a.test === 'PTA').length;
  const iaCount = monthAppointments.filter((a) => a.test === 'IA').length;
  const beraCount = monthAppointments.filter((a) => a.test === 'BERA').length;

  const ptaTotal = ptaCount * 600;
  const iaTotal = iaCount * 600;
  const beraTotal = beraCount * 1500;
  const diagnosticTestsTotal = ptaTotal + iaTotal + beraTotal;

  // 2. Hearing Aid Sales Revenue
  const monthHaOrders = orders.filter(
    (o) => o.type === 'Hearing Aid' && o.status !== 'Cancelled' && o.date.startsWith(selectedMonth)
  );
  const hearingAidTotal = monthHaOrders.reduce((sum, o) => sum + o.totalAmount, 0);

  // 3. Battery Sheets Revenue
  const monthBatOrders = orders.filter(
    (o) => o.type === 'Battery Sheet' && o.status !== 'Cancelled' && o.date.startsWith(selectedMonth)
  );
  const batteryTotal = monthBatOrders.reduce((sum, o) => sum + o.totalAmount, 0);

  // 4. Paid Servicing Revenue
  const monthServicing = servicing.filter(
    (s) => s.type === 'Paid Servicing' && s.date.startsWith(selectedMonth)
  );
  const servicingTotal = monthServicing.reduce((sum, s) => sum + s.fee, 0);

  // Grand Total for the month
  const grandTotal = diagnosticTestsTotal + hearingAidTotal + batteryTotal + servicingTotal;

  // Calculate percentages
  const getPercent = (val: number) => {
    if (grandTotal === 0) return 0;
    return Math.round((val / grandTotal) * 100);
  };

  const selectedMonthObj = monthOptions.find((m) => m.val === selectedMonth) || monthOptions[0];

  return (
    <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200/90 shadow-sm space-y-8">
      {/* Top Banner & Month Selector */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-teal-700 bg-teal-50 px-2.5 py-1 rounded-md border border-teal-200">
            Financial Ledger & Analytics
          </span>
          <h3 className="text-2xl font-black text-slate-900 mt-2">
            Monthly Clinic Revenue & Income Dashboard
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Automated billing breakdown for Shiva Ranjani Speech and Hearing Clinic.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl">
            <Calendar className="w-4 h-4 text-slate-500" />
            <select
              value={selectedMonth}
              onChange={(e) => onSelectMonth(e.target.value)}
              className="bg-transparent text-xs font-bold text-slate-800 focus:outline-none cursor-pointer"
            >
              {monthOptions.map((opt) => (
                <option key={opt.val} value={opt.val}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={() => window.print()}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition shadow-xs"
          >
            <Printer className="w-4 h-4" /> Print Statement
          </button>
        </div>
      </div>

      {/* Hero Grand Total Box */}
      <div className="bg-gradient-to-r from-slate-900 via-teal-950 to-slate-900 text-white rounded-3xl p-6 md:p-8 shadow-xl relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-teal-400">
            Total Revenue Booked • {selectedMonthObj.label}
          </span>
          <h2 className="text-3xl md:text-5xl font-black text-teal-300 mt-2">
            {formatINR(grandTotal)}
          </h2>
          <p className="text-xs text-slate-300 mt-2">
            Includes diagnostic test fees, digital hearing aids, zinc-air battery packs, and lab servicing receipts.
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur-xs p-5 rounded-2xl border border-white/20 text-xs space-y-2 min-w-[220px]">
          <div className="flex justify-between">
            <span className="text-slate-300">Total Invoiced Transactions:</span>
            <span className="font-bold text-white">
              {monthAppointments.length + monthHaOrders.length + monthBatOrders.length + monthServicing.length}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-300">Avg Ticket Size:</span>
            <span className="font-bold text-white">
              {formatINR(
                grandTotal /
                  Math.max(
                    1,
                    monthAppointments.length + monthHaOrders.length + monthBatOrders.length + monthServicing.length
                  )
              )}
            </span>
          </div>
          <div className="flex justify-between pt-1 border-t border-white/20">
            <span className="text-slate-300">Reporting Currency:</span>
            <span className="font-bold text-teal-300">INR (₹)</span>
          </div>
        </div>
      </div>

      {/* 4 Category Revenue Breakdown Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Category 1: Tests */}
        <div className="p-5 rounded-3xl bg-teal-50/70 border border-teal-200/80 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start mb-3">
              <span className="w-10 h-10 rounded-2xl bg-teal-100 text-teal-800 flex items-center justify-center">
                <Stethoscope className="w-5 h-5" />
              </span>
              <span className="text-xs font-black text-teal-800 bg-teal-200/50 px-2 py-0.5 rounded-md">
                {getPercent(diagnosticTestsTotal)}% Share
              </span>
            </div>
            <span className="text-xs font-bold text-teal-900 uppercase tracking-wide">
              Diagnostic Tests
            </span>
            <p className="text-2xl font-black text-teal-950 mt-1">
              {formatINR(diagnosticTestsTotal)}
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-teal-200/60 text-[11px] text-teal-800 space-y-1">
            <div className="flex justify-between">
              <span>PTA ({ptaCount} tests @ ₹600):</span>
              <span className="font-bold">{formatINR(ptaTotal)}</span>
            </div>
            <div className="flex justify-between">
              <span>IA ({iaCount} tests @ ₹600):</span>
              <span className="font-bold">{formatINR(iaTotal)}</span>
            </div>
            <div className="flex justify-between">
              <span>BERA ({beraCount} tests @ ₹1500):</span>
              <span className="font-bold">{formatINR(beraTotal)}</span>
            </div>
          </div>
        </div>

        {/* Category 2: Hearing Aids */}
        <div className="p-5 rounded-3xl bg-blue-50/70 border border-blue-200/80 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start mb-3">
              <span className="w-10 h-10 rounded-2xl bg-blue-100 text-blue-800 flex items-center justify-center">
                <Ear className="w-5 h-5" />
              </span>
              <span className="text-xs font-black text-blue-800 bg-blue-200/50 px-2 py-0.5 rounded-md">
                {getPercent(hearingAidTotal)}% Share
              </span>
            </div>
            <span className="text-xs font-bold text-blue-900 uppercase tracking-wide">
              Hearing Aid Sales
            </span>
            <p className="text-2xl font-black text-blue-950 mt-1">
              {formatINR(hearingAidTotal)}
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-blue-200/60 text-[11px] text-blue-800 space-y-1">
            <div className="flex justify-between">
              <span>Units Dispensed:</span>
              <span className="font-bold">{monthHaOrders.length} Instruments</span>
            </div>
            <div className="flex justify-between">
              <span>Warranty:</span>
              <span className="font-bold">2-3 Years Included</span>
            </div>
          </div>
        </div>

        {/* Category 3: Batteries */}
        <div className="p-5 rounded-3xl bg-amber-50/70 border border-amber-200/80 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start mb-3">
              <span className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center">
                <Battery className="w-5 h-5" />
              </span>
              <span className="text-xs font-black text-amber-800 bg-amber-200/50 px-2 py-0.5 rounded-md">
                {getPercent(batteryTotal)}% Share
              </span>
            </div>
            <span className="text-xs font-bold text-amber-900 uppercase tracking-wide">
              Battery Sheets
            </span>
            <p className="text-2xl font-black text-amber-950 mt-1">
              {formatINR(batteryTotal)}
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-amber-200/60 text-[11px] text-amber-800 space-y-1">
            <div className="flex justify-between">
              <span>Sheet Packs Sold:</span>
              <span className="font-bold">
                {monthBatOrders.reduce((sum, o) => sum + o.quantity, 0)} Sheets
              </span>
            </div>
            <div className="flex justify-between">
              <span>Total Cells:</span>
              <span className="font-bold">
                {monthBatOrders.reduce((sum, o) => sum + o.quantity, 0) * 6} Zinc-Air Cells
              </span>
            </div>
          </div>
        </div>

        {/* Category 4: Paid Servicing */}
        <div className="p-5 rounded-3xl bg-purple-50/70 border border-purple-200/80 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start mb-3">
              <span className="w-10 h-10 rounded-2xl bg-purple-100 text-purple-800 flex items-center justify-center">
                <Wrench className="w-5 h-5" />
              </span>
              <span className="text-xs font-black text-purple-800 bg-purple-200/50 px-2 py-0.5 rounded-md">
                {getPercent(servicingTotal)}% Share
              </span>
            </div>
            <span className="text-xs font-bold text-purple-900 uppercase tracking-wide">
              Paid Servicing
            </span>
            <p className="text-2xl font-black text-purple-950 mt-1">
              {formatINR(servicingTotal)}
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-purple-200/60 text-[11px] text-purple-800 space-y-1">
            <div className="flex justify-between">
              <span>Paid Repair Jobs:</span>
              <span className="font-bold">{monthServicing.length} @ ₹450 Fee</span>
            </div>
            <div className="flex justify-between">
              <span>Warranty Jobs:</span>
              <span className="font-bold">
                {servicing.filter((s) => s.type === 'Under Warranty' && s.date.startsWith(selectedMonth)).length} Free Jobs
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Proportion Bar */}
      <div>
        <div className="flex justify-between items-center text-xs font-bold text-slate-700 mb-2">
          <span>Income Distribution Proportion</span>
          <span>100% Accounted</span>
        </div>
        <div className="w-full h-4 bg-slate-100 rounded-full overflow-hidden flex shadow-inner">
          <div
            style={{ width: `${getPercent(diagnosticTestsTotal)}%` }}
            className="bg-teal-600 transition-all"
            title={`Tests: ${getPercent(diagnosticTestsTotal)}%`}
          />
          <div
            style={{ width: `${getPercent(hearingAidTotal)}%` }}
            className="bg-blue-600 transition-all"
            title={`Hearing Aids: ${getPercent(hearingAidTotal)}%`}
          />
          <div
            style={{ width: `${getPercent(batteryTotal)}%` }}
            className="bg-amber-500 transition-all"
            title={`Batteries: ${getPercent(batteryTotal)}%`}
          />
          <div
            style={{ width: `${getPercent(servicingTotal)}%` }}
            className="bg-purple-600 transition-all"
            title={`Servicing: ${getPercent(servicingTotal)}%`}
          />
        </div>
        <div className="flex items-center gap-4 mt-2 text-[11px] text-slate-500 flex-wrap">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-teal-600" /> Diagnostic Tests ({getPercent(diagnosticTestsTotal)}%)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600" /> Hearing Aids ({getPercent(hearingAidTotal)}%)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Battery Sheets ({getPercent(batteryTotal)}%)
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-purple-600" /> Paid Servicing ({getPercent(servicingTotal)}%)
          </span>
        </div>
      </div>

      {/* Itemized Transactions Table for Selected Month */}
      <div className="space-y-3 pt-2">
        <h4 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
          <FileSpreadsheet className="w-4 h-4 text-teal-600" />
          Itemized Monthly Revenue Ledger ({selectedMonthObj.label})
        </h4>

        <div className="overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-slate-700 uppercase font-bold text-[11px] border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Ref ID</th>
                <th className="py-3 px-4">Source Category</th>
                <th className="py-3 px-4">Patient / Customer</th>
                <th className="py-3 px-4">Particulars</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4 text-right">Credit (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {monthAppointments.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-mono font-bold text-slate-500">{a.id}</td>
                  <td className="py-3 px-4 font-semibold text-teal-700">Diagnostic Test</td>
                  <td className="py-3 px-4 font-bold text-slate-900">{a.patientName}</td>
                  <td className="py-3 px-4 text-slate-600">{a.test} Audiometry Test</td>
                  <td className="py-3 px-4 text-slate-500">{a.date}</td>
                  <td className="py-3 px-4 font-black text-slate-900 text-right">
                    {formatINR(a.fee)}
                  </td>
                </tr>
              ))}

              {monthHaOrders.map((o) => (
                <tr key={o.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-mono font-bold text-slate-500">{o.id}</td>
                  <td className="py-3 px-4 font-semibold text-blue-700">Hearing Aid Sale</td>
                  <td className="py-3 px-4 font-bold text-slate-900">{o.customerName}</td>
                  <td className="py-3 px-4 text-slate-600">{o.itemTitle}</td>
                  <td className="py-3 px-4 text-slate-500">{o.date}</td>
                  <td className="py-3 px-4 font-black text-slate-900 text-right">
                    {formatINR(o.totalAmount)}
                  </td>
                </tr>
              ))}

              {monthBatOrders.map((b) => (
                <tr key={b.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-mono font-bold text-slate-500">{b.id}</td>
                  <td className="py-3 px-4 font-semibold text-amber-700">Battery Supply</td>
                  <td className="py-3 px-4 font-bold text-slate-900">{b.customerName}</td>
                  <td className="py-3 px-4 text-slate-600">{b.itemTitle}</td>
                  <td className="py-3 px-4 text-slate-500">{b.date}</td>
                  <td className="py-3 px-4 font-black text-slate-900 text-right">
                    {formatINR(b.totalAmount)}
                  </td>
                </tr>
              ))}

              {monthServicing.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-mono font-bold text-slate-500">{s.id}</td>
                  <td className="py-3 px-4 font-semibold text-purple-700">Paid Servicing</td>
                  <td className="py-3 px-4 font-bold text-slate-900">{s.customerName}</td>
                  <td className="py-3 px-4 text-slate-600">{s.brandAndModel} (Inspection & Repair)</td>
                  <td className="py-3 px-4 text-slate-500">{s.date}</td>
                  <td className="py-3 px-4 font-black text-slate-900 text-right">
                    {formatINR(s.fee)}
                  </td>
                </tr>
              ))}

              {grandTotal === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-slate-400">
                    No transactions recorded for this month.
                  </td>
                </tr>
              )}
            </tbody>
            <tfoot className="bg-slate-100 text-slate-900 font-black text-xs border-t border-slate-200">
              <tr>
                <td colSpan={5} className="py-3.5 px-4 text-right uppercase">
                  Total Monthly Inflow:
                </td>
                <td className="py-3.5 px-4 text-right text-base text-teal-800">
                  {formatINR(grandTotal)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
};
