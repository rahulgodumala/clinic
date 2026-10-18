import React from 'react';
import {
  X,
  Printer,
  Ear,
  Calendar,
  Clock,
  Phone,
  User,
  CheckCircle,
  FileText,
} from 'lucide-react';
import { Appointment } from '../types/clinic';
import { formatINR } from '../utils/storage';

interface ReceiptModalProps {
  appointment: Appointment | null;
  onClose: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({ appointment, onClose }) => {
  if (!appointment) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 md:p-8 shadow-2xl relative">
        <button
          onClick={onClose}
          className="no-print absolute top-5 right-5 text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Printable Slip Container */}
        <div className="border border-slate-200 rounded-2xl p-6 bg-white shadow-2xs">
          {/* Clinic Header */}
          <div className="flex items-center gap-3 pb-4 border-b border-slate-200">
            <div className="w-12 h-12 rounded-xl bg-teal-700 text-white flex items-center justify-center">
              <Ear className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-900 leading-tight">
                Shiva Ranjani
              </h2>
              <p className="text-[11px] font-bold text-teal-800 uppercase tracking-wider">
                Speech and Hearing Clinic
              </p>
              <p className="text-[10px] text-slate-500">
                #42, 1st Cross, Near Central Bus Stand • Tel: +91 98450 12345
              </p>
            </div>
          </div>

          <div className="my-4 flex justify-between items-center bg-slate-50 p-2.5 rounded-xl text-xs">
            <span className="font-mono font-bold text-slate-600">
              Slip ID: {appointment.id}
            </span>
            <span className="font-semibold text-slate-500">
              Date: {appointment.date}
            </span>
          </div>

          {/* Patient Details */}
          <div className="space-y-2 text-xs py-2">
            <div className="flex justify-between">
              <span className="text-slate-500">Patient Name:</span>
              <span className="font-extrabold text-slate-900">{appointment.patientName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Age / Gender:</span>
              <span className="font-semibold text-slate-800">
                {appointment.age} Years • {appointment.gender}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Contact Mobile:</span>
              <span className="font-semibold text-slate-800">{appointment.phone}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Scheduled Time Slot:</span>
              <span className="font-bold text-teal-800">{appointment.timeSlot}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Status:</span>
              <span className="font-bold text-slate-800">{appointment.status}</span>
            </div>
          </div>

          {/* Test & Fee Table */}
          <div className="mt-4 border-t border-b border-slate-200 py-3 space-y-2 text-xs">
            <div className="flex justify-between font-bold text-slate-800">
              <span>Investigation / Diagnostic Test</span>
              <span>Amount</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>{appointment.test} (Audiological Evaluation)</span>
              <span className="font-black text-slate-900">{formatINR(appointment.fee)}</span>
            </div>
            {appointment.notes && (
              <p className="text-[10px] text-slate-400 italic pt-1">
                Clinical Indication: {appointment.notes}
              </p>
            )}
          </div>

          {/* Total & Payment Mode */}
          <div className="mt-3 flex justify-between items-center text-xs">
            <div>
              <span className="text-[10px] text-slate-400 block">Payment Mode:</span>
              <span className="font-bold text-slate-700">{appointment.paymentStatus}</span>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-slate-400 block">Total Due:</span>
              <span className="text-lg font-black text-teal-800">
                {formatINR(appointment.fee)}
              </span>
            </div>
          </div>

          {/* Pre-test guidelines */}
          <div className="mt-5 pt-3 border-t border-slate-100 text-[10px] text-slate-500 leading-normal">
            <p className="font-bold text-slate-700 mb-0.5">Instructions for Patient:</p>
            Please report 15 minutes before slot time. Avoid prolonged loud noise exposure before audiometric testing.
          </div>
        </div>

        {/* Modal Action Buttons */}
        <div className="no-print mt-6 flex justify-between gap-3">
          <button
            onClick={() => window.print()}
            className="flex-1 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition shadow-xs"
          >
            <Printer className="w-4 h-4" /> Print Patient Slip
          </button>
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
