import React, { useState } from 'react';
import {
  Calendar,
  Search,
  Filter,
  Plus,
  Printer,
  Phone,
  User,
  Clock,
  CheckCircle2,
  AlertCircle,
  X,
} from 'lucide-react';
import { Appointment, AppointmentStatus, TestType } from '../../types/clinic';
import { CLINIC_TESTS } from '../../data/mockClinicData';
import { formatINR } from '../../utils/storage';

interface AllAppointmentsProps {
  appointments: Appointment[];
  onUpdateStatus: (id: string, status: AppointmentStatus) => void;
  onAddAppointment: (appointment: Appointment) => void;
  onPrintApt: (apt: Appointment) => void;
}

export const AllAppointments: React.FC<AllAppointmentsProps> = ({
  appointments,
  onUpdateStatus,
  onAddAppointment,
  onPrintApt,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [testFilter, setTestFilter] = useState<string>('ALL');
  const [isNewWalkInOpen, setIsNewWalkInOpen] = useState(false);

  // New Walk-in form state
  const [walkInName, setWalkInName] = useState('');
  const [walkInPhone, setWalkInPhone] = useState('');
  const [walkInAge, setWalkInAge] = useState('');
  const [walkInGender, setWalkInGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [walkInTest, setWalkInTest] = useState<TestType>('PTA');
  const [walkInDate, setWalkInDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [walkInTime, setWalkInTime] = useState('11:30 AM - 12:15 PM');
  const [walkInNotes, setWalkInNotes] = useState('Direct clinic walk-in consultation');

  const filteredAppointments = appointments.filter((apt) => {
    // Search
    const term = searchTerm.toLowerCase();
    const matchesSearch =
      !term ||
      apt.patientName.toLowerCase().includes(term) ||
      apt.phone.includes(term) ||
      apt.id.toLowerCase().includes(term);

    // Status filter
    const matchesStatus = statusFilter === 'ALL' || apt.status === statusFilter;

    // Test filter
    const matchesTest = testFilter === 'ALL' || apt.test === testFilter;

    return matchesSearch && matchesStatus && matchesTest;
  });

  const handleCreateWalkIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!walkInName.trim() || !walkInPhone.trim() || !walkInAge) {
      alert('Please fill in required fields.');
      return;
    }

    const testItem = CLINIC_TESTS.find((t) => t.id === walkInTest) || CLINIC_TESTS[0];
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const newApt: Appointment = {
      id: `SR-APT-${randomNum}`,
      patientName: walkInName.trim(),
      phone: walkInPhone.trim(),
      age: parseInt(walkInAge, 10),
      gender: walkInGender,
      test: walkInTest,
      fee: testItem.price,
      date: walkInDate,
      timeSlot: walkInTime,
      status: 'Confirmed', // Walk-ins confirmed by default
      notes: walkInNotes,
      paymentStatus: 'Pay at Clinic',
      createdAt: new Date().toISOString(),
    };

    onAddAppointment(newApt);
    setIsNewWalkInOpen(false);
    setWalkInName('');
    setWalkInPhone('');
    setWalkInAge('');
  };

  const getStatusBadge = (status: AppointmentStatus) => {
    switch (status) {
      case 'Confirmed':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Pending':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Completed':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Cancelled':
        return 'bg-rose-100 text-rose-800 border-rose-200';
    }
  };

  const getTestColor = (test: string) => {
    if (test === 'BERA') return 'bg-purple-100 text-purple-800 border-purple-200';
    if (test === 'PTA') return 'bg-teal-100 text-teal-800 border-teal-200';
    return 'bg-blue-100 text-blue-800 border-blue-200'; // IA
  };

  return (
    <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200/90 shadow-sm space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <h3 className="text-xl font-black text-slate-900">
            Appointment Master Dashboard
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Complete schedule registry for pure tone audiometry, tympanometry, and brainstem evoked response tests.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsNewWalkInOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold flex items-center gap-2 cursor-pointer transition shadow-xs self-start md:self-auto"
        >
          <Plus className="w-4 h-4" /> Book New Walk-in Patient
        </button>
      </div>

      {/* Filters Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search patient, phone, or ID..."
            className="w-full pl-10 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-xs text-slate-500 font-medium">Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full bg-transparent text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer"
          >
            <option value="ALL">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        {/* Test Filter */}
        <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl">
          <span className="text-xs text-slate-500 font-medium">Diagnostic Test:</span>
          <select
            value={testFilter}
            onChange={(e) => setTestFilter(e.target.value)}
            className="w-full bg-transparent text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer"
          >
            <option value="ALL">All Tests</option>
            <option value="PTA">PTA (₹600)</option>
            <option value="IA">IA (₹600)</option>
            <option value="BERA">BERA (₹1,500)</option>
          </select>
        </div>
      </div>

      {/* Appointments Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200">
        <table className="w-full text-left text-xs text-slate-600">
          <thead className="bg-slate-50 text-slate-700 uppercase font-bold text-[11px] border-b border-slate-200">
            <tr>
              <th className="py-3.5 px-4">Booking ID</th>
              <th className="py-3.5 px-4">Patient Name & Info</th>
              <th className="py-3.5 px-4">Test Selected</th>
              <th className="py-3.5 px-4">Fee</th>
              <th className="py-3.5 px-4">Date & Slot</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4 text-center">Manage</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredAppointments.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-10 text-slate-400">
                  No appointments match the selected filters.
                </td>
              </tr>
            ) : (
              filteredAppointments.map((apt) => (
                <tr key={apt.id} className="hover:bg-slate-50/70 transition">
                  <td className="py-3.5 px-4 font-mono font-bold text-slate-500">
                    {apt.id}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-extrabold text-slate-900 text-sm">{apt.patientName}</div>
                    <div className="text-[11px] text-slate-400">
                      {apt.phone} • {apt.age}y ({apt.gender})
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`font-extrabold px-2 py-0.5 rounded border text-[11px] ${getTestColor(
                        apt.test
                      )}`}
                    >
                      {apt.test}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-black text-slate-800">
                    {formatINR(apt.fee)}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-slate-700">{apt.date}</div>
                    <div className="text-[11px] text-slate-400">{apt.timeSlot}</div>
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full font-bold text-[11px] border ${getStatusBadge(
                        apt.status
                      )}`}
                    >
                      {apt.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <select
                        value={apt.status}
                        onChange={(e) =>
                          onUpdateStatus(apt.id, e.target.value as AppointmentStatus)
                        }
                        className="py-1 px-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-500 font-medium cursor-pointer"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => onPrintApt(apt)}
                        title="Print / View Patient Slip"
                        className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg cursor-pointer transition"
                      >
                        <Printer className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* New Walk-in Patient Modal */}
      {isNewWalkInOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 md:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsNewWalkInOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-black text-slate-900 mb-1">
              Add Walk-in Appointment
            </h3>
            <p className="text-xs text-slate-500 mb-5">
              Instantly register in-person patients arriving at the front desk.
            </p>

            <form onSubmit={handleCreateWalkIn} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Patient Full Name *
                </label>
                <input
                  required
                  type="text"
                  value={walkInName}
                  onChange={(e) => setWalkInName(e.target.value)}
                  placeholder="e.g. Nagaraj Bhat"
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Mobile Phone *
                  </label>
                  <input
                    required
                    type="tel"
                    maxLength={10}
                    value={walkInPhone}
                    onChange={(e) => setWalkInPhone(e.target.value.replace(/\D/g, ''))}
                    placeholder="10-digit number"
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Age (Years) *
                  </label>
                  <input
                    required
                    type="number"
                    min={1}
                    max={110}
                    value={walkInAge}
                    onChange={(e) => setWalkInAge(e.target.value)}
                    placeholder="e.g. 58"
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Diagnostic Test *
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {CLINIC_TESTS.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setWalkInTest(t.id)}
                      className={`p-2.5 rounded-xl text-left border cursor-pointer transition ${
                        walkInTest === t.id
                          ? 'border-teal-700 bg-teal-50 text-teal-900 font-bold'
                          : 'border-slate-200 bg-white text-slate-600'
                      }`}
                    >
                      <div className="text-xs font-extrabold">{t.name}</div>
                      <div className="text-[11px] text-teal-700 font-black">{formatINR(t.price)}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Date *
                  </label>
                  <input
                    required
                    type="date"
                    value={walkInDate}
                    onChange={(e) => setWalkInDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Time Slot *
                  </label>
                  <select
                    value={walkInTime}
                    onChange={(e) => setWalkInTime(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="10:00 AM - 10:45 AM">10:00 AM - 10:45 AM</option>
                    <option value="11:30 AM - 12:15 PM">11:30 AM - 12:15 PM</option>
                    <option value="02:30 PM - 03:15 PM">02:30 PM - 03:15 PM</option>
                    <option value="04:30 PM - 05:15 PM">04:30 PM - 05:15 PM</option>
                    <option value="06:00 PM - 06:45 PM">06:00 PM - 06:45 PM</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Reception Notes
                </label>
                <input
                  type="text"
                  value={walkInNotes}
                  onChange={(e) => setWalkInNotes(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs sm:text-sm shadow-md transition cursor-pointer"
              >
                Register & Confirm Walk-in
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
