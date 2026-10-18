import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  Ear,
  Battery,
  Wrench,
  FileText,
  Printer,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  ShoppingBag,
  RotateCw,
  Search,
  Filter,
  User,
  Sparkles,
} from 'lucide-react';
import { Appointment, ProductOrder, ServicingRequest, UserAccount } from '../../types/clinic';
import { formatINR } from '../../utils/storage';

interface PatientHistoryProps {
  currentUser: UserAccount | null;
  appointments: Appointment[];
  orders: ProductOrder[];
  servicing: ServicingRequest[];
  onPrintApt: (apt: Appointment) => void;
  onOpenLogin: () => void;
  onRequestServiceForDevice?: (model: string, serial?: string, warrantyNo?: string) => void;
  onReorderBattery?: (code: string) => void;
}

export const PatientHistory: React.FC<PatientHistoryProps> = ({
  currentUser,
  appointments,
  orders,
  servicing,
  onPrintApt,
  onOpenLogin,
  onRequestServiceForDevice,
  onReorderBattery,
}) => {
  const [activeFilter, setActiveFilter] = useState<'ALL' | 'APPOINTMENTS' | 'HEARING_AIDS' | 'BATTERIES' | 'SERVICING'>('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  // Match records by current user phone or id or patientName
  const userPhone = currentUser?.phone || '9845012345'; // default fallback for demo preview
  const userName = currentUser?.name?.toLowerCase() || 'venkatesh';

  const patientAppointments = appointments.filter((a) => {
    return (
      (currentUser && a.phone === currentUser.phone) ||
      a.phone === userPhone ||
      a.patientName.toLowerCase().includes(userName)
    );
  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const patientHearingAids = orders.filter((o) => {
    return (
      o.type === 'Hearing Aid' &&
      ((currentUser && o.phone === currentUser.phone) ||
        o.phone === userPhone ||
        o.customerName.toLowerCase().includes(userName))
    );
  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const patientBatteries = orders.filter((o) => {
    return (
      o.type === 'Battery Sheet' &&
      ((currentUser && o.phone === currentUser.phone) ||
        o.phone === userPhone ||
        o.customerName.toLowerCase().includes(userName))
    );
  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const patientServicing = servicing.filter((s) => {
    return (
      (currentUser && s.phone === currentUser.phone) ||
      s.phone === userPhone ||
      s.customerName.toLowerCase().includes(userName)
    );
  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const totalSpent =
    patientAppointments.filter((a) => a.status === 'Completed').reduce((sum, a) => sum + a.fee, 0) +
    patientHearingAids.reduce((sum, o) => sum + o.totalAmount, 0) +
    patientBatteries.reduce((sum, o) => sum + o.totalAmount, 0) +
    patientServicing.reduce((sum, s) => sum + s.fee, 0);

  const getTestColor = (test: string) => {
    if (test === 'BERA') return 'bg-purple-100 text-purple-800 border-purple-200';
    if (test === 'PTA') return 'bg-teal-100 text-teal-800 border-teal-200';
    return 'bg-blue-100 text-blue-800 border-blue-200';
  };

  return (
    <div className="space-y-6">
      {/* Patient Profile & Health Records Card */}
      <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/90 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-teal-600 to-teal-800 text-white flex items-center justify-center text-2xl font-black shadow-md shadow-teal-700/20">
            {currentUser?.name ? currentUser.name.charAt(0) : 'V'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-black text-slate-900">
                {currentUser?.name || 'Venkatesh Rao'}
              </h2>
              <span className="bg-teal-50 text-teal-700 text-xs font-bold px-2.5 py-0.5 rounded-full border border-teal-200">
                Verified Patient File
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Contact: <strong>{currentUser?.phone || '9845012345'}</strong> • {currentUser?.email || 'venkatesh@gmail.com'}
              {currentUser?.age ? ` • Age: ${currentUser.age} yrs` : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {!currentUser ? (
            <button
              onClick={onOpenLogin}
              className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition cursor-pointer shadow-xs"
            >
              Sign In to Your Account
            </button>
          ) : (
            <div className="text-right">
              <span className="text-[11px] text-slate-400 block font-medium">Cumulative Clinical Care</span>
              <span className="text-xl font-black text-teal-800">{formatINR(totalSpent)}</span>
            </div>
          )}
        </div>
      </div>

      {/* 4 Summary Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Appointments Count */}
        <div
          onClick={() => setActiveFilter('APPOINTMENTS')}
          className={`p-4 rounded-2xl border transition cursor-pointer ${
            activeFilter === 'APPOINTMENTS'
              ? 'bg-teal-50 border-teal-500 shadow-xs'
              : 'bg-white border-slate-200/80 hover:bg-slate-50'
          }`}
        >
          <div className="flex justify-between items-center mb-1">
            <span className="text-xs font-bold text-slate-500 uppercase">Consultations</span>
            <Calendar className="w-4 h-4 text-teal-600" />
          </div>
          <p className="text-2xl font-black text-slate-900">{patientAppointments.length}</p>
          <span className="text-[11px] text-slate-400 font-medium">Diagnostic Tests</span>
        </div>

        {/* Hearing Aids */}
        <div
          onClick={() => setActiveFilter('HEARING_AIDS')}
          className={`p-4 rounded-2xl border transition cursor-pointer ${
            activeFilter === 'HEARING_AIDS'
              ? 'bg-blue-50 border-blue-500 shadow-xs'
              : 'bg-white border-slate-200/80 hover:bg-slate-50'
          }`}
        >
          <div className="flex justify-between items-center mb-1">
            <span className="text-xs font-bold text-slate-500 uppercase">Hearing Aids</span>
            <Ear className="w-4 h-4 text-blue-600" />
          </div>
          <p className="text-2xl font-black text-slate-900">{patientHearingAids.length}</p>
          <span className="text-[11px] text-slate-400 font-medium">Instruments Owned</span>
        </div>

        {/* Batteries */}
        <div
          onClick={() => setActiveFilter('BATTERIES')}
          className={`p-4 rounded-2xl border transition cursor-pointer ${
            activeFilter === 'BATTERIES'
              ? 'bg-amber-50 border-amber-500 shadow-xs'
              : 'bg-white border-slate-200/80 hover:bg-slate-50'
          }`}
        >
          <div className="flex justify-between items-center mb-1">
            <span className="text-xs font-bold text-slate-500 uppercase">Battery Packs</span>
            <Battery className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-black text-slate-900">{patientBatteries.length}</p>
          <span className="text-[11px] text-slate-400 font-medium">Zinc-Air Sheets</span>
        </div>

        {/* Servicing */}
        <div
          onClick={() => setActiveFilter('SERVICING')}
          className={`p-4 rounded-2xl border transition cursor-pointer ${
            activeFilter === 'SERVICING'
              ? 'bg-purple-50 border-purple-500 shadow-xs'
              : 'bg-white border-slate-200/80 hover:bg-slate-50'
          }`}
        >
          <div className="flex justify-between items-center mb-1">
            <span className="text-xs font-bold text-slate-500 uppercase">Servicing</span>
            <Wrench className="w-4 h-4 text-purple-600" />
          </div>
          <p className="text-2xl font-black text-slate-900">{patientServicing.length}</p>
          <span className="text-[11px] text-slate-400 font-medium">Repairs & Cleans</span>
        </div>
      </div>

      {/* Filter Tabs & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200">
        <div className="flex items-center gap-1.5 flex-wrap">
          {[
            { id: 'ALL' as const, label: 'All History' },
            { id: 'APPOINTMENTS' as const, label: `Appointments (${patientAppointments.length})` },
            { id: 'HEARING_AIDS' as const, label: `Hearing Aids (${patientHearingAids.length})` },
            { id: 'BATTERIES' as const, label: `Batteries (${patientBatteries.length})` },
            { id: 'SERVICING' as const, label: `Servicing (${patientServicing.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveFilter(tab.id)}
              className={`px-3 py-1.5 text-xs font-bold rounded-xl transition cursor-pointer ${
                activeFilter === tab.id
                  ? 'bg-teal-700 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search records..."
            className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-500"
          />
        </div>
      </div>

      {/* ================= 1. APPOINTMENTS SECTION ================= */}
      {(activeFilter === 'ALL' || activeFilter === 'APPOINTMENTS') && (
        <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200/90 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-teal-600" />
                Chronological Test Appointments & Clinical Consultations
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Full chronological history of PTA, IA, and BERA tests with audiologist notes and results.
              </p>
            </div>
            <span className="text-xs font-bold text-teal-800 bg-teal-50 px-2.5 py-1 rounded-lg border border-teal-200">
              {patientAppointments.length} Recorded Visits
            </span>
          </div>

          {patientAppointments.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-xs">
              No past appointments recorded for this profile.
            </div>
          ) : (
            <div className="space-y-4">
              {patientAppointments.map((apt) => (
                <div
                  key={apt.id}
                  className="p-5 rounded-2xl border border-slate-200 hover:border-teal-500/50 bg-slate-50/50 hover:bg-slate-50 transition flex flex-col md:flex-row md:items-start justify-between gap-4"
                >
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="font-mono text-xs font-bold text-slate-400 bg-white px-2 py-0.5 rounded border border-slate-200">
                        {apt.id}
                      </span>
                      <span
                        className={`text-xs font-extrabold px-2.5 py-0.5 rounded-md border ${getTestColor(
                          apt.test
                        )}`}
                      >
                        {apt.test} Test • {formatINR(apt.fee)}
                      </span>
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                          apt.status === 'Completed'
                            ? 'bg-emerald-100 text-emerald-800'
                            : apt.status === 'Confirmed'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {apt.status}
                      </span>
                    </div>

                    <div className="flex items-center gap-4 text-xs text-slate-600 flex-wrap">
                      <span className="font-semibold text-slate-800">
                        📅 Test Date: {apt.date}
                      </span>
                      <span>⏰ Slot: {apt.timeSlot}</span>
                      <span>Payment: {apt.paymentStatus}</span>
                    </div>

                    {apt.notes && (
                      <div className="bg-white p-3 rounded-xl border border-slate-200/80 text-xs text-slate-700 leading-relaxed">
                        <strong className="text-teal-900 block mb-0.5">Clinical Audiologist Findings & Notes:</strong>
                        {apt.notes}
                      </div>
                    )}
                  </div>

                  <div className="shrink-0 self-start md:self-center">
                    <button
                      type="button"
                      onClick={() => onPrintApt(apt)}
                      className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold border border-slate-200 flex items-center gap-1.5 cursor-pointer transition shadow-2xs"
                    >
                      <Printer className="w-3.5 h-3.5 text-slate-500" /> View / Print Slip
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ================= 2. PURCHASED HEARING AIDS SECTION ================= */}
      {(activeFilter === 'ALL' || activeFilter === 'HEARING_AIDS') && (
        <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200/90 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                <Ear className="w-5 h-5 text-blue-600" />
                Purchased Digital Hearing Aids & Active Warranties
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Clinically dispensed hearing instruments with serial verification and warranty protection.
              </p>
            </div>
            <span className="text-xs font-bold text-blue-800 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200">
              {patientHearingAids.length} Instruments
            </span>
          </div>

          {patientHearingAids.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-xs">
              No hearing aid purchases recorded yet. Browse our catalog to request a free trial!
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {patientHearingAids.map((ha) => (
                <div
                  key={ha.id}
                  className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 transition space-y-3"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 bg-blue-100 px-2 py-0.5 rounded">
                        Hearing Aid
                      </span>
                      <h4 className="font-extrabold text-sm text-slate-900 mt-1">{ha.itemTitle}</h4>
                      <p className="text-[11px] text-slate-500">Order ID: {ha.id} • Purchased on {ha.date}</p>
                    </div>
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                      {ha.status}
                    </span>
                  </div>

                  <div className="p-3 bg-white rounded-xl border border-slate-200 text-xs space-y-1">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Invoice Amount:</span>
                      <span className="font-extrabold text-slate-900">{formatINR(ha.totalAmount)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Fulfillment:</span>
                      <span className="font-medium text-slate-700">{ha.deliveryType}</span>
                    </div>
                    <div className="text-[11px] text-teal-800 font-semibold pt-1">
                      🛡️ {ha.warrantyDetail}
                    </div>
                  </div>

                  {onRequestServiceForDevice && (
                    <button
                      type="button"
                      onClick={() => onRequestServiceForDevice(ha.itemTitle, 'SG-90182-AX', 'SR-WAR-2025-884')}
                      className="w-full py-2 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 text-xs font-bold border border-teal-200 flex items-center justify-center gap-1.5 cursor-pointer transition"
                    >
                      <Wrench className="w-3.5 h-3.5 text-teal-700" /> Book Servicing for this Device
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ================= 3. PURCHASED BATTERIES SECTION ================= */}
      {(activeFilter === 'ALL' || activeFilter === 'BATTERIES') && (
        <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200/90 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                <Battery className="w-5 h-5 text-amber-600" />
                Purchased Zinc-Air Battery Sheets
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Past blister sheet power supply orders with convenient 1-click re-order replenishment.
              </p>
            </div>
            <span className="text-xs font-bold text-amber-800 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200">
              {patientBatteries.length} Battery Orders
            </span>
          </div>

          {patientBatteries.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-xs">
              No battery sheet orders placed yet.
            </div>
          ) : (
            <div className="space-y-3">
              {patientBatteries.map((bat) => (
                <div
                  key={bat.id}
                  className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-slate-400 font-bold">{bat.id}</span>
                      <h4 className="font-extrabold text-slate-900">{bat.itemTitle}</h4>
                    </div>
                    <p className="text-slate-500 text-[11px] mt-0.5">
                      Ordered: {bat.date} • Qty: {bat.quantity} Sheets ({bat.quantity * 6} Cells) • Paid: {formatINR(bat.totalAmount)}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-200 text-slate-800">
                      {bat.status}
                    </span>
                    {onReorderBattery && (
                      <button
                        type="button"
                        onClick={() => onReorderBattery('BAT-312')}
                        className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer transition shadow-2xs"
                      >
                        <RotateCw className="w-3 h-3" /> Re-Order
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ================= 4. COMPLETED SERVICING SECTION ================= */}
      {(activeFilter === 'ALL' || activeFilter === 'SERVICING') && (
        <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200/90 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                <Wrench className="w-5 h-5 text-purple-600" />
                Completed Device Servicing & Lab Maintenance History
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Ultrasonic cleanings, microphone mesh replacements, moisture chamber drying, and calibration logs.
              </p>
            </div>
            <span className="text-xs font-bold text-purple-800 bg-purple-50 px-2.5 py-1 rounded-lg border border-purple-200">
              {patientServicing.length} Service Tickets
            </span>
          </div>

          {patientServicing.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-xs">
              No servicing records found. You can book warranty or paid repairs under Device Servicing.
            </div>
          ) : (
            <div className="space-y-3">
              {patientServicing.map((srv) => (
                <div
                  key={srv.id}
                  className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 transition space-y-2.5 text-xs"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-slate-400 font-bold">{srv.id}</span>
                      <h4 className="font-extrabold text-slate-900">{srv.brandAndModel}</h4>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          srv.type === 'Under Warranty'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-purple-100 text-purple-800'
                        }`}
                      >
                        {srv.type} (Fee: {formatINR(srv.fee)})
                      </span>
                    </div>

                    <span className="px-2.5 py-0.5 rounded-full font-bold text-[11px] bg-emerald-100 text-emerald-800">
                      {srv.status}
                    </span>
                  </div>

                  <p className="text-slate-600">
                    <strong>Reported Issue:</strong> {srv.issueDescription}
                  </p>

                  {srv.technicianNotes && (
                    <div className="p-3 bg-teal-50/60 rounded-xl border border-teal-200/60 text-teal-900 text-xs">
                      <strong className="block font-bold mb-0.5">Audiology Lab Technician Report:</strong>
                      {srv.technicianNotes}
                    </div>
                  )}

                  <div className="text-[11px] text-slate-400 flex justify-between pt-1">
                    <span>Intake Date: {srv.date}</span>
                    <span>S/N: {srv.serialNumber || 'Verified in Lab'}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
