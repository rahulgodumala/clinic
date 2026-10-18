import React, { useState } from 'react';
import {
  CalendarCheck,
  Ear,
  BatteryCharging,
  Wrench,
  History,
  Award,
  ShieldCheck,
  Headphones,
  CheckCircle,
} from 'lucide-react';
import { BookAppointment } from './customer/BookAppointment';
import { HearingAidCatalog } from './customer/HearingAidCatalog';
import { BatterySheetCatalog } from './customer/BatterySheetCatalog';
import { ServicingRequestForm } from './customer/ServicingRequest';
import { PatientHistory } from './customer/PatientHistory';
import { Appointment, ProductOrder, ServicingRequest, UserAccount } from '../types/clinic';

interface CustomerPortalProps {
  currentUser: UserAccount | null;
  appointments: Appointment[];
  orders: ProductOrder[];
  servicing: ServicingRequest[];
  onBookingSuccess: (appointment: Appointment) => void;
  onOrderSuccess: (order: ProductOrder) => void;
  onRequestSuccess: (request: ServicingRequest) => void;
  onPrintApt: (apt: Appointment) => void;
  onOpenLogin: () => void;
  onOpenTracker: () => void;
}

export type CustomerTab =
  | 'book-appointment'
  | 'hearing-aids'
  | 'battery-sheets'
  | 'servicing'
  | 'patient-history';

export const CustomerPortal: React.FC<CustomerPortalProps> = ({
  currentUser,
  appointments,
  orders,
  servicing,
  onBookingSuccess,
  onOrderSuccess,
  onRequestSuccess,
  onPrintApt,
  onOpenLogin,
  onOpenTracker,
}) => {
  const [activeTab, setActiveTab] = useState<CustomerTab>('book-appointment');

  const tabs = [
    {
      id: 'book-appointment' as const,
      label: '1. Book Appointment',
      badge: 'PTA • IA • BERA',
      icon: CalendarCheck,
    },
    {
      id: 'hearing-aids' as const,
      label: '2. Hearing Aids',
      badge: 'BTE • RIC • CIC',
      icon: Ear,
    },
    {
      id: 'battery-sheets' as const,
      label: '3. Battery Sheets',
      badge: 'Zinc-Air 6-Pack',
      icon: BatteryCharging,
    },
    {
      id: 'servicing' as const,
      label: '4. Servicing & Repair',
      badge: 'Warranty & Paid',
      icon: Wrench,
    },
    {
      id: 'patient-history' as const,
      label: '5. Patient History',
      badge: 'Visits & Orders',
      icon: History,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Clinic Trust Badges Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-2xs flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-800">RCI Certified</h4>
            <p className="text-[11px] text-slate-500">Licensed Audiologists</p>
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-2xs flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-800">Calibrated Lab</h4>
            <p className="text-[11px] text-slate-500">ANSI Standard Booth</p>
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-2xs flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center shrink-0">
            <Headphones className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-800">Free Trial Session</h4>
            <p className="text-[11px] text-slate-500">Binaural Fitting & Demo</p>
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-2xs flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
            <CheckCircle className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-800">Instant Reports</h4>
            <p className="text-[11px] text-slate-500">Same-Day Delivery</p>
          </div>
        </div>
      </div>

      {/* Main Tabs Navigation */}
      <div className="bg-white p-2 rounded-2xl border border-slate-200/80 shadow-xs flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 min-w-[155px] flex items-center justify-between p-3 rounded-xl transition-all cursor-pointer ${
                isActive
                  ? 'bg-teal-700 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center gap-2">
                <Icon className={`w-4 h-4 ${isActive ? 'text-teal-200' : 'text-slate-400'}`} />
                <span className="text-xs sm:text-sm font-bold text-left">{tab.label}</span>
              </div>
              <span
                className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                  isActive ? 'bg-teal-800 text-teal-100' : 'bg-slate-100 text-slate-500'
                }`}
              >
                {tab.badge}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active Tab View */}
      <div>
        {activeTab === 'book-appointment' && (
          <BookAppointment onBookingSuccess={onBookingSuccess} />
        )}
        {activeTab === 'hearing-aids' && (
          <HearingAidCatalog onOrderSuccess={onOrderSuccess} />
        )}
        {activeTab === 'battery-sheets' && (
          <BatterySheetCatalog onOrderSuccess={onOrderSuccess} />
        )}
        {activeTab === 'servicing' && (
          <ServicingRequestForm onRequestSuccess={onRequestSuccess} />
        )}
        {activeTab === 'patient-history' && (
          <PatientHistory
            currentUser={currentUser}
            appointments={appointments}
            orders={orders}
            servicing={servicing}
            onPrintApt={onPrintApt}
            onOpenLogin={onOpenLogin}
            onRequestServiceForDevice={(model, serial, warNo) => {
              setActiveTab('servicing');
            }}
            onReorderBattery={() => {
              setActiveTab('battery-sheets');
            }}
          />
        )}
      </div>
    </div>
  );
};
