import React, { useState } from 'react';
import {
  Wrench,
  ShieldCheck,
  CreditCard,
  CheckCircle2,
  AlertCircle,
  FileCheck,
  User,
  Phone,
  Tag,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { ServicingRequest, ServiceType } from '../../types/clinic';
import { saveServicingRequests, getServicingRequests, formatINR } from '../../utils/storage';
import confetti from 'canvas-confetti';

interface ServicingRequestProps {
  onRequestSuccess: (request: ServicingRequest) => void;
}

export const ServicingRequestForm: React.FC<ServicingRequestProps> = ({ onRequestSuccess }) => {
  const [serviceCategory, setServiceCategory] = useState<ServiceType>('Under Warranty');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [brandAndModel, setBrandAndModel] = useState('');
  const [serialNumber, setSerialNumber] = useState('');
  const [warrantyNumber, setWarrantyNumber] = useState('');
  const [issueDescription, setIssueDescription] = useState('');
  const [selectedIssueTags, setSelectedIssueTags] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRequest, setSubmittedRequest] = useState<ServicingRequest | null>(null);

  const commonFaults = [
    'No sound / Completely Dead',
    'Low or Muffled Volume',
    'High-pitched Whistling (Feedback)',
    'Intermittent Crackling / Static',
    'Excessive Battery Drain',
    'Wax Guard Blocked',
    'Battery Door Broken / Loose',
    'Moisture / Sweat Exposure',
  ];

  const handleToggleIssue = (fault: string) => {
    setSelectedIssueTags((prev) =>
      prev.includes(fault) ? prev.filter((f) => f !== fault) : [...prev, fault]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim() || !brandAndModel.trim()) {
      alert('Please fill in the required fields.');
      return;
    }

    if (phone.replace(/\D/g, '').length < 10) {
      alert('Please enter a valid 10-digit mobile number.');
      return;
    }

    if (serviceCategory === 'Under Warranty' && !warrantyNumber.trim() && !serialNumber.trim()) {
      alert('Please provide your Warranty Card / Clinic Bill Number or Serial Number for warranty verification.');
      return;
    }

    setIsSubmitting(true);
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const combinedIssue = [
      selectedIssueTags.join(', '),
      issueDescription.trim(),
    ]
      .filter(Boolean)
      .join(' — ');

    const newRequest: ServicingRequest = {
      id: `SR-SRV-${randomNum}`,
      type: serviceCategory,
      customerName: customerName.trim(),
      phone: phone.trim(),
      brandAndModel: brandAndModel.trim(),
      serialNumber: serialNumber.trim() || undefined,
      warrantyNumber: serviceCategory === 'Under Warranty' ? warrantyNumber.trim() : undefined,
      issueDescription: combinedIssue || 'General acoustic inspection and cleaning',
      fee: serviceCategory === 'Under Warranty' ? 0 : 450,
      status: 'Request Received',
      technicianNotes: 'Intake logged online. Waiting for device handover at clinic lab.',
      date: new Date().toISOString().split('T')[0],
      createdAt: new Date().toISOString(),
    };

    setTimeout(() => {
      const existing = getServicingRequests();
      saveServicingRequests([newRequest, ...existing]);
      setIsSubmitting(false);
      setSubmittedRequest(newRequest);
      onRequestSuccess(newRequest);

      try {
        confetti({
          particleCount: 65,
          spread: 60,
          origin: { y: 0.6 },
        });
      } catch {
        // ignore
      }
    }, 450);
  };

  const handleReset = () => {
    setSubmittedRequest(null);
    setCustomerName('');
    setPhone('');
    setBrandAndModel('');
    setSerialNumber('');
    setWarrantyNumber('');
    setIssueDescription('');
    setSelectedIssueTags([]);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Servicing Banner */}
      <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/90 shadow-sm">
        <span className="text-xs font-bold text-teal-700 bg-teal-50 px-3 py-1 rounded-full border border-teal-200 uppercase tracking-wider">
          Audiological Lab & Repair Station
        </span>
        <h2 className="text-2xl font-black text-slate-900 mt-2">
          Hearing Aid Servicing & Diagnostic Repair
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl leading-relaxed">
          Ultrasonic chamber cleaning, moisture evacuation, receiver replacement, transducer recalibration, and real-ear acoustic verification for all brands.
        </p>
      </div>

      {submittedRequest ? (
        /* Confirmation Job Card */
        <div className="bg-white rounded-3xl border border-emerald-200 p-6 md:p-8 shadow-sm">
          <div className="flex items-center gap-4 text-emerald-700 mb-6 pb-6 border-b border-emerald-100">
            <div className="w-14 h-14 rounded-2xl bg-emerald-100 flex items-center justify-center text-emerald-600 shadow-inner">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                Service Job Ticket Registered
              </span>
              <h3 className="text-2xl font-black text-slate-900">
                Job Card #{submittedRequest.id}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Shiva Ranjani Speech and Hearing Clinic Lab
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 p-5 bg-slate-50 rounded-2xl border border-slate-200/80 mb-6 text-xs">
            <div>
              <span className="text-slate-400 font-medium">Customer:</span>
              <p className="font-bold text-slate-800 text-sm mt-0.5">{submittedRequest.customerName}</p>
              <span className="text-slate-500">{submittedRequest.phone}</span>
            </div>
            <div>
              <span className="text-slate-400 font-medium">Service Category:</span>
              <p className="font-bold text-teal-800 text-sm mt-0.5">{submittedRequest.type}</p>
              <span className="font-bold text-slate-700">Fee: {formatINR(submittedRequest.fee)}</span>
            </div>
            <div>
              <span className="text-slate-400 font-medium">Device:</span>
              <p className="font-bold text-slate-800 text-sm mt-0.5">{submittedRequest.brandAndModel}</p>
              <span className="text-slate-400">S/N: {submittedRequest.serialNumber || 'N/A'}</span>
            </div>
            <div>
              <span className="text-slate-400 font-medium">Intake Status:</span>
              <div className="mt-1">
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200 inline-block">
                  {submittedRequest.status}
                </span>
              </div>
            </div>
          </div>

          <div className="p-4 bg-teal-50/60 rounded-2xl border border-teal-100 text-xs text-teal-900 mb-6">
            <p className="font-bold mb-1">Next Step Instructions:</p>
            Please bring or courier your device with its protective carry case to our clinic reception:
            <br />
            <strong>Shiva Ranjani Speech and Hearing Clinic</strong> (#42, 1st Cross, Near Central Bus Stand). Please mention Job Card ID <strong>{submittedRequest.id}</strong> at intake.
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => window.print()}
              className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-2 cursor-pointer transition shadow-xs"
            >
              <FileCheck className="w-4 h-4" /> Print Job Ticket Slip
            </button>
            <button
              onClick={handleReset}
              className="px-5 py-2.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 text-xs font-bold flex items-center gap-2 cursor-pointer transition border border-teal-200"
            >
              Book Another Service
            </button>
          </div>
        </div>
      ) : (
        /* Servicing Intake Form */
        <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200/90 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* 1. Category Switch: a. Under Warranty vs b. Paid Servicing */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5">
                1. Select Servicing Category *
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* a. Under Warranty */}
                <div
                  onClick={() => setServiceCategory('Under Warranty')}
                  className={`cursor-pointer rounded-2xl p-5 border-2 transition-all flex flex-col justify-between ${
                    serviceCategory === 'Under Warranty'
                      ? 'border-teal-600 bg-teal-50/40 shadow-sm'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center">
                        <ShieldCheck className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-extrabold text-sm text-slate-900">
                          a. Under Warranty
                        </h4>
                        <span className="text-[11px] text-teal-700 font-semibold">
                          Free Clinic Service (₹0)
                        </span>
                      </div>
                    </div>
                    <span
                      className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                        serviceCategory === 'Under Warranty'
                          ? 'border-teal-600 bg-teal-600'
                          : 'border-slate-300'
                      }`}
                    >
                      {serviceCategory === 'Under Warranty' && (
                        <span className="w-1.5 h-1.5 rounded-full bg-white" />
                      )}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                    For devices purchased at Shiva Ranjani Clinic or under active manufacturer warranty. Requires warranty card / invoice.
                  </p>
                  <div className="mt-3 pt-3 border-t border-slate-100/80 flex items-center justify-between text-xs font-bold text-teal-800">
                    <span>Clinic Fee:</span>
                    <span className="text-emerald-700 font-extrabold text-sm">FREE (₹0)</span>
                  </div>
                </div>

                {/* b. Paid Servicing */}
                <div
                  onClick={() => setServiceCategory('Paid Servicing')}
                  className={`cursor-pointer rounded-2xl p-5 border-2 transition-all flex flex-col justify-between ${
                    serviceCategory === 'Paid Servicing'
                      ? 'border-purple-600 bg-purple-50/40 shadow-sm'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
                        <Wrench className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-extrabold text-sm text-slate-900">
                          b. Paid Servicing
                        </h4>
                        <span className="text-[11px] text-purple-700 font-semibold">
                          Out-of-Warranty / Any Brand
                        </span>
                      </div>
                    </div>
                    <span
                      className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                        serviceCategory === 'Paid Servicing'
                          ? 'border-purple-600 bg-purple-600'
                          : 'border-slate-300'
                      }`}
                    >
                      {serviceCategory === 'Paid Servicing' && (
                        <span className="w-1.5 h-1.5 rounded-full bg-white" />
                      )}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                    For older devices or instruments purchased elsewhere. Includes diagnostic check, ultrasonic de-waxing, and acoustic tune-up.
                  </p>
                  <div className="mt-3 pt-3 border-t border-slate-100/80 flex items-center justify-between text-xs font-bold text-purple-900">
                    <span>Standard Inspection Fee:</span>
                    <span className="text-purple-800 font-extrabold text-sm">{formatINR(450)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 2. Customer Information */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5">
                2. Customer & Contact Details *
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Customer Name *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      required
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g. Parvati Nambiar"
                      className="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Contact Phone (for status SMS) *
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      required
                      type="tel"
                      maxLength={10}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                      placeholder="10-digit mobile number"
                      className="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* 3. Device Details & Warranty Info */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5">
                3. Hearing Aid Information *
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Brand & Model *
                  </label>
                  <input
                    required
                    type="text"
                    value={brandAndModel}
                    onChange={(e) => setBrandAndModel(e.target.value)}
                    placeholder="e.g. Phonak Naída / Signia Pure Charge&Go"
                    className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Device Serial Number (Printed on casing or bill)
                  </label>
                  <input
                    type="text"
                    value={serialNumber}
                    onChange={(e) => setSerialNumber(e.target.value)}
                    placeholder="e.g. PH-88912-K"
                    className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>

              {serviceCategory === 'Under Warranty' && (
                <div className="mt-4 p-4 rounded-2xl bg-teal-50/70 border border-teal-200 space-y-2">
                  <label className="block text-xs font-bold text-teal-900">
                    Clinic Bill Number / Warranty Card ID *
                  </label>
                  <input
                    required
                    type="text"
                    value={warrantyNumber}
                    onChange={(e) => setWarrantyNumber(e.target.value)}
                    placeholder="e.g. SR-WAR-2025-104 or Clinic Invoice No."
                    className="w-full px-3 py-2 text-sm bg-white border border-teal-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                  <p className="text-[11px] text-teal-700">
                    Our team will match this with your clinic purchase records to provide 100% free repair service.
                  </p>
                </div>
              )}
            </div>

            {/* 4. Fault Symptoms Checklist */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                4. Select Observed Symptoms / Faults
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
                {commonFaults.map((fault) => {
                  const isChecked = selectedIssueTags.includes(fault);
                  return (
                    <button
                      key={fault}
                      type="button"
                      onClick={() => handleToggleIssue(fault)}
                      className={`p-2.5 rounded-xl text-xs font-semibold text-left border transition cursor-pointer flex items-center justify-between ${
                        isChecked
                          ? 'bg-teal-700 text-white border-teal-700 shadow-xs'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <span className="leading-tight">{fault}</span>
                    </button>
                  );
                })}
              </div>

              <textarea
                rows={2}
                value={issueDescription}
                onChange={(e) => setIssueDescription(e.target.value)}
                placeholder="Additional notes about when the issue started, left or right ear, drops, water exposure..."
                className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            {/* Fee summary bar */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div>
                <span className="font-bold text-slate-800">
                  {serviceCategory === 'Under Warranty' ? 'Warranty Covered Service' : 'Standard Diagnostic Service'}
                </span>
                <p className="text-slate-500">
                  {serviceCategory === 'Under Warranty'
                    ? 'Covered under Shiva Ranjani warranty program.'
                    : 'Inspection fee is ₹450. Component replacement quoted after lab check.'}
                </p>
              </div>
              <div className="text-right">
                <span className="text-[11px] text-slate-400 block">Payable Amount</span>
                <span className="text-lg font-black text-slate-900">
                  {serviceCategory === 'Under Warranty' ? '₹0 (FREE)' : formatINR(450)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 shadow-lg shadow-teal-600/25 cursor-pointer transition hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
            >
              {isSubmitting ? (
                'Submitting Service Request...'
              ) : (
                <>
                  Generate Service Job Card •{' '}
                  {serviceCategory === 'Under Warranty' ? 'Free Service' : formatINR(450)}
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
