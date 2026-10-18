import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  User,
  Phone,
  FileText,
  CheckCircle2,
  ShieldCheck,
  AlertCircle,
  Stethoscope,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { CLINIC_TESTS } from '../../data/mockClinicData';
import { Appointment, TestType } from '../../types/clinic';
import { saveAppointments, getAppointments, formatINR } from '../../utils/storage';
import confetti from 'canvas-confetti';

interface BookAppointmentProps {
  onBookingSuccess: (appointment: Appointment) => void;
}

export const BookAppointment: React.FC<BookAppointmentProps> = ({ onBookingSuccess }) => {
  const [selectedTest, setSelectedTest] = useState<TestType>('PTA');
  const [patientName, setPatientName] = useState('');
  const [phone, setPhone] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [date, setDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });
  const [timeSlot, setTimeSlot] = useState('10:00 AM - 10:45 AM');
  const [notes, setNotes] = useState('');
  const [paymentOption, setPaymentOption] = useState<'Pay at Clinic' | 'Paid'>('Pay at Clinic');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedApt, setConfirmedApt] = useState<Appointment | null>(null);

  const activeTest = CLINIC_TESTS.find((t) => t.id === selectedTest) || CLINIC_TESTS[0];

  const timeSlots = [
    '09:30 AM - 10:15 AM',
    '10:30 AM - 11:15 AM',
    '11:30 AM - 12:15 PM',
    '02:30 PM - 03:15 PM',
    '03:45 PM - 04:30 PM',
    '04:45 PM - 05:30 PM',
    '05:45 PM - 06:30 PM',
    '06:30 PM - 07:15 PM',
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName.trim() || !phone.trim() || !age) {
      alert('Please fill in the required patient details.');
      return;
    }

    if (phone.replace(/\D/g, '').length < 10) {
      alert('Please enter a valid 10-digit mobile number.');
      return;
    }

    setIsSubmitting(true);

    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const newAppointment: Appointment = {
      id: `SR-APT-${randomNum}`,
      patientName: patientName.trim(),
      phone: phone.trim(),
      age: parseInt(age, 10),
      gender,
      test: selectedTest,
      fee: activeTest.price,
      date,
      timeSlot,
      status: 'Pending',
      notes: notes.trim() || 'Standard diagnostic consultation request',
      paymentStatus: paymentOption,
      createdAt: new Date().toISOString(),
    };

    setTimeout(() => {
      const existing = getAppointments();
      saveAppointments([newAppointment, ...existing]);
      setIsSubmitting(false);
      setConfirmedApt(newAppointment);
      onBookingSuccess(newAppointment);

      try {
        confetti({
          particleCount: 70,
          spread: 60,
          origin: { y: 0.6 },
        });
      } catch {
        // ignore if not supported
      }
    }, 400);
  };

  const handleResetForm = () => {
    setConfirmedApt(null);
    setPatientName('');
    setPhone('');
    setAge('');
    setNotes('');
  };

  return (
    <div className="space-y-8">
      {/* Test Pricing Highlights Banner */}
      <div className="bg-gradient-to-r from-teal-900 via-teal-800 to-slate-900 text-white rounded-3xl p-6 md:p-8 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 -mt-10 -mr-10 w-64 h-64 bg-teal-500/10 rounded-full blur-2xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-teal-400/20 text-teal-300 border border-teal-400/30">
              <Sparkles className="w-3.5 h-3.5" /> Official Clinical Diagnostic Pricing
            </span>
            <h2 className="text-2xl md:text-3xl font-extrabold mt-3 tracking-tight">
              Book Audiological Evaluation & Speech Care
            </h2>
            <p className="text-sm text-teal-100/90 mt-2 leading-relaxed">
              Performed by certified RCI audiologists in our sound-treated audio booth. Transparent rates, computerized audiograms, and instantaneous reporting.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            {CLINIC_TESTS.map((test) => (
              <div
                key={test.id}
                onClick={() => setSelectedTest(test.id)}
                className={`cursor-pointer rounded-2xl p-3.5 px-5 transition-all text-left flex-1 min-w-[130px] border ${
                  selectedTest === test.id
                    ? 'bg-white text-slate-900 border-white shadow-lg scale-105'
                    : 'bg-white/10 hover:bg-white/15 text-white border-white/20'
                }`}
              >
                <div className="text-xs font-semibold opacity-80 uppercase tracking-wide">
                  {test.id}
                </div>
                <div className={`text-xl font-extrabold ${selectedTest === test.id ? 'text-teal-700' : 'text-teal-300'}`}>
                  {formatINR(test.price)}
                </div>
                <div className="text-[11px] truncate mt-0.5 opacity-90">{test.fullName.split(' ')[0]}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {confirmedApt ? (
        /* Booking Confirmation Card */
        <div className="bg-white rounded-3xl border border-emerald-200 p-6 md:p-8 shadow-sm">
          <div className="flex items-center gap-4 text-emerald-700 mb-6 pb-6 border-b border-emerald-100">
            <div className="w-14 h-14 rounded-2xl bg-emerald-100 flex items-center justify-center text-emerald-600 shadow-inner">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                Appointment Requested Successfully
              </span>
              <h3 className="text-2xl font-black text-slate-900">
                Booking ID: {confirmedApt.id}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Submitted to Shiva Ranjani Clinic • Our staff will verify and confirm your slot.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 p-5 bg-slate-50 rounded-2xl border border-slate-200/80 mb-6">
            <div>
              <span className="text-xs text-slate-500 font-medium">Patient Name</span>
              <p className="font-bold text-slate-800 text-sm">{confirmedApt.patientName}</p>
              <span className="text-xs text-slate-400">
                {confirmedApt.age} yrs • {confirmedApt.gender}
              </span>
            </div>
            <div>
              <span className="text-xs text-slate-500 font-medium">Diagnostic Test</span>
              <p className="font-bold text-teal-800 text-sm">{confirmedApt.test}</p>
              <span className="text-xs text-slate-500 font-semibold">{formatINR(confirmedApt.fee)}</span>
            </div>
            <div>
              <span className="text-xs text-slate-500 font-medium">Scheduled Date & Time</span>
              <p className="font-bold text-slate-800 text-sm">{confirmedApt.date}</p>
              <span className="text-xs text-slate-600 font-medium">{confirmedApt.timeSlot}</span>
            </div>
            <div>
              <span className="text-xs text-slate-500 font-medium">Approval Status</span>
              <div>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300">
                  <Clock className="w-3 h-3" /> Pending Confirmation
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => window.print()}
              className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-2 cursor-pointer transition shadow-xs"
            >
              <FileText className="w-4 h-4" /> Print Appointment Token
            </button>
            <button
              onClick={handleResetForm}
              className="px-5 py-2.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 text-xs font-bold flex items-center gap-2 cursor-pointer transition border border-teal-200"
            >
              Book Another Appointment
            </button>
          </div>
        </div>
      ) : (
        /* Appointment Booking Form */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-white rounded-3xl p-6 md:p-8 border border-slate-200/90 shadow-sm">
            <div className="mb-6">
              <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <Stethoscope className="w-5 h-5 text-teal-600" />
                Patient & Appointment Registration
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Fill the information below to reserve your diagnostic slot at Shiva Ranjani Speech & Hearing Clinic.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Step 1: Select Test */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5">
                  1. Select Clinical Test *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {CLINIC_TESTS.map((test) => {
                    const isSelected = selectedTest === test.id;
                    return (
                      <div
                        key={test.id}
                        onClick={() => setSelectedTest(test.id)}
                        className={`cursor-pointer rounded-2xl p-4 border-2 transition-all flex flex-col justify-between ${
                          isSelected
                            ? 'border-teal-600 bg-teal-50/50 shadow-sm'
                            : 'border-slate-200 hover:border-slate-300 bg-white'
                        }`}
                      >
                        <div className="flex justify-between items-start mb-2">
                          <span className="font-extrabold text-base text-slate-900">{test.name}</span>
                          <span
                            className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                              isSelected ? 'border-teal-600 bg-teal-600' : 'border-slate-300'
                            }`}
                          >
                            {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 font-medium mb-3 leading-snug">{test.fullName}</p>
                        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                          <span className="text-[11px] text-slate-400">{test.duration}</span>
                          <span className="text-base font-black text-teal-800">{formatINR(test.price)}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Patient Info */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5">
                  2. Patient Details *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Patient Full Name *
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        required
                        type="text"
                        value={patientName}
                        onChange={(e) => setPatientName(e.target.value)}
                        placeholder="e.g. Ramesh Kumar"
                        className="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Mobile Number (for SMS & WhatsApp update) *
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        required
                        type="tel"
                        maxLength={10}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                        placeholder="10-digit number (e.g. 9845012345)"
                        className="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Patient Age (Years) *
                    </label>
                    <input
                      required
                      type="number"
                      min={1}
                      max={115}
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      placeholder="e.g. 52"
                      className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Gender *
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {(['Male', 'Female', 'Other'] as const).map((g) => (
                        <button
                          key={g}
                          type="button"
                          onClick={() => setGender(g)}
                          className={`py-2 text-xs font-bold rounded-xl border transition ${
                            gender === g
                              ? 'bg-teal-700 text-white border-teal-700 shadow-xs'
                              : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {g}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Step 3: Date & Slot */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5">
                  3. Preferred Date & Time Slot *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Appointment Date *
                    </label>
                    <div className="relative">
                      <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        required
                        type="date"
                        min={new Date().toISOString().split('T')[0]}
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Time Slot *
                    </label>
                    <div className="relative">
                      <Clock className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                      <select
                        value={timeSlot}
                        onChange={(e) => setTimeSlot(e.target.value)}
                        className="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition cursor-pointer"
                      >
                        {timeSlots.map((slot) => (
                          <option key={slot} value={slot}>
                            {slot}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {/* Notes & Symptoms */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Symptoms / Reason for Visit / Doctor Referral (Optional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Difficulty hearing TV, ringing in ear (tinnitus), ear fullness, pediatrician referral..."
                  className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition"
                />
              </div>

              {/* Payment Mode Preference */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-bold text-slate-800">Payment Option</span>
                  <p className="text-xs text-slate-500">Pay conveniently upon arriving at clinic or online.</p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentOption('Pay at Clinic')}
                    className={`px-3 py-1.5 text-xs font-bold rounded-lg border cursor-pointer transition ${
                      paymentOption === 'Pay at Clinic'
                        ? 'bg-teal-700 text-white border-teal-700'
                        : 'bg-white text-slate-600 border-slate-300'
                    }`}
                  >
                    Pay at Clinic (Cash / UPI / Card)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentOption('Paid')}
                    className={`px-3 py-1.5 text-xs font-bold rounded-lg border cursor-pointer transition ${
                      paymentOption === 'Paid'
                        ? 'bg-teal-700 text-white border-teal-700'
                        : 'bg-white text-slate-600 border-slate-300'
                    }`}
                  >
                    Pre-pay via UPI
                  </button>
                </div>
              </div>

              {/* Submit CTA */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 px-6 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 shadow-lg shadow-teal-600/25 cursor-pointer transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
              >
                {isSubmitting ? (
                  <span>Reserving Slot...</span>
                ) : (
                  <>
                    Confirm & Book {activeTest.name} Appointment • {formatINR(activeTest.price)}
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Test Information & Clinic Assurance Column */}
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm">
              <span className="text-[11px] font-bold uppercase tracking-wider text-teal-700 bg-teal-50 px-2.5 py-1 rounded-full border border-teal-200">
                Selected Test Information
              </span>
              <h4 className="text-lg font-bold text-slate-900 mt-3">{activeTest.fullName}</h4>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">{activeTest.description}</p>

              <div className="mt-4 pt-4 border-t border-slate-100 space-y-2.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500">Test Duration:</span>
                  <span className="font-semibold text-slate-800">{activeTest.duration}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500">Official Clinic Fee:</span>
                  <span className="font-extrabold text-base text-teal-800">{formatINR(activeTest.price)}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500">Report Delivery:</span>
                  <span className="font-semibold text-emerald-700">Immediate Post-Test</span>
                </div>
              </div>

              <div className="mt-5 p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 text-amber-900 text-xs">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <p className="leading-snug">{activeTest.requirements}</p>
                </div>
              </div>
            </div>

            <div className="bg-slate-900 text-slate-200 rounded-3xl p-6 shadow-md">
              <h4 className="text-sm font-bold text-white flex items-center gap-2 mb-3">
                <ShieldCheck className="w-4 h-4 text-teal-400" />
                Clinic Standards & Care Guarantee
              </h4>
              <ul className="text-xs text-slate-300 space-y-2.5">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-400" />
                  Standard ANSI calibrated audiometric instruments
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-400" />
                  Free 1st follow-up consultation within 15 days
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-400" />
                  Wheelchair accessible & senior citizen priority
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-400" />
                  Specialized pediatric play audiometry for toddlers
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
