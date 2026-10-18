import React, { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  Calendar,
  Clock,
  Phone,
  User,
  AlertCircle,
  FileText,
  Check,
  Send,
} from 'lucide-react';
import { Appointment } from '../../types/clinic';
import { formatINR } from '../../utils/storage';

interface PendingAppointmentsProps {
  appointments: Appointment[];
  onUpdateStatus: (id: string, status: Appointment['status']) => void;
  onReschedule: (id: string, newDate: string, newTime: string) => void;
}

export const PendingAppointments: React.FC<PendingAppointmentsProps> = ({
  appointments,
  onUpdateStatus,
  onReschedule,
}) => {
  const [reschedulingApt, setReschedulingApt] = useState<Appointment | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleTime, setRescheduleTime] = useState('10:00 AM - 10:45 AM');

  const pending = appointments.filter((a) => a.status === 'Pending');

  const handleOpenReschedule = (apt: Appointment) => {
    setReschedulingApt(apt);
    setRescheduleDate(apt.date);
    setRescheduleTime(apt.timeSlot);
  };

  const handleConfirmReschedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reschedulingApt || !rescheduleDate) return;
    onReschedule(reschedulingApt.id, rescheduleDate, rescheduleTime);
    setReschedulingApt(null);
  };

  const getTestColor = (test: string) => {
    if (test === 'BERA') return 'bg-purple-100 text-purple-800 border-purple-200';
    if (test === 'PTA') return 'bg-teal-100 text-teal-800 border-teal-200';
    return 'bg-blue-100 text-blue-800 border-blue-200'; // IA
  };

  return (
    <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200/90 shadow-sm space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-xl font-black text-slate-900">
              Pending Patient Appointments
            </h3>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-amber-100 text-amber-800 border border-amber-300">
              {pending.length} Waiting
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Appointments booked by customers through the website waiting for clinic confirmation and schedule lock.
          </p>
        </div>
      </div>

      {pending.length === 0 ? (
        <div className="text-center py-16 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
          <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
          <h4 className="text-base font-bold text-slate-800">All Appointments Processed!</h4>
          <p className="text-xs text-slate-500 mt-1">
            There are currently no pending appointment requests waiting for staff confirmation.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {pending.map((apt) => (
            <div
              key={apt.id}
              className="p-5 rounded-2xl border border-slate-200 hover:border-teal-500/50 bg-white shadow-2xs hover:shadow-xs transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-5"
            >
              {/* Patient info */}
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="font-mono text-xs font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
                    {apt.id}
                  </span>
                  <h4 className="text-base font-extrabold text-slate-900">
                    {apt.patientName}
                  </h4>
                  <span className="text-xs text-slate-500 font-medium">
                    ({apt.age} yrs • {apt.gender})
                  </span>
                  <span
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-md border ${getTestColor(
                      apt.test
                    )}`}
                  >
                    {apt.test} • {formatINR(apt.fee)}
                  </span>
                </div>

                <div className="flex items-center gap-4 text-xs text-slate-600 flex-wrap">
                  <a
                    href={`tel:${apt.phone}`}
                    className="flex items-center gap-1 font-semibold text-teal-800 hover:underline"
                  >
                    <Phone className="w-3.5 h-3.5 text-teal-600" />
                    {apt.phone}
                  </a>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    {apt.date}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    {apt.timeSlot}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    Mode: {apt.paymentStatus}
                  </span>
                </div>

                {apt.notes && (
                  <p className="text-xs text-slate-500 bg-slate-50 p-2.5 rounded-xl border border-slate-100 leading-snug">
                    <strong className="text-slate-700">Symptoms / Referral:</strong> {apt.notes}
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 self-start lg:self-auto shrink-0 flex-wrap">
                <button
                  type="button"
                  onClick={() => onUpdateStatus(apt.id, 'Confirmed')}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition shadow-xs"
                >
                  <Check className="w-4 h-4" /> Confirm Slot
                </button>

                <button
                  type="button"
                  onClick={() => handleOpenReschedule(apt)}
                  className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer transition"
                >
                  Reschedule
                </button>

                <button
                  type="button"
                  onClick={() => onUpdateStatus(apt.id, 'Cancelled')}
                  className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold cursor-pointer transition border border-rose-200"
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Reschedule Modal */}
      {reschedulingApt && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl relative">
            <h4 className="text-lg font-bold text-slate-900 mb-1">
              Reschedule Appointment
            </h4>
            <p className="text-xs text-slate-500 mb-4">
              Patient: <strong>{reschedulingApt.patientName}</strong> ({reschedulingApt.test})
            </p>

            <form onSubmit={handleConfirmReschedule} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  New Date *
                </label>
                <input
                  required
                  type="date"
                  value={rescheduleDate}
                  onChange={(e) => setRescheduleDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  New Time Slot *
                </label>
                <select
                  value={rescheduleTime}
                  onChange={(e) => setRescheduleTime(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  <option value="09:30 AM - 10:15 AM">09:30 AM - 10:15 AM</option>
                  <option value="10:30 AM - 11:15 AM">10:30 AM - 11:15 AM</option>
                  <option value="11:30 AM - 12:15 PM">11:30 AM - 12:15 PM</option>
                  <option value="02:30 PM - 03:15 PM">02:30 PM - 03:15 PM</option>
                  <option value="03:45 PM - 04:30 PM">03:45 PM - 04:30 PM</option>
                  <option value="04:45 PM - 05:30 PM">04:45 PM - 05:30 PM</option>
                  <option value="05:45 PM - 06:30 PM">05:45 PM - 06:30 PM</option>
                </select>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition cursor-pointer"
                >
                  Save & Confirm Slot
                </button>
                <button
                  type="button"
                  onClick={() => setReschedulingApt(null)}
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
