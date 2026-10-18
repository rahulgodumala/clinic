import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Header } from './components/Header';
import { CustomerPortal } from './components/CustomerPortal';
import { AdminPortal } from './components/AdminPortal';
import { ReceiptModal } from './components/ReceiptModal';
import { CustomerTrackerModal } from './components/customer/CustomerTrackerModal';
import { AuthModal } from './components/auth/AuthModal';
import {
  Appointment,
  AppointmentStatus,
  ProductOrder,
  OrderStatus,
  ServicingRequest,
  ServiceStatus,
  UserRole,
} from './types/clinic';
import {
  getAppointments,
  saveAppointments,
  getOrders,
  saveOrders,
  getServicingRequests,
  saveServicingRequests,
} from './utils/storage';
import { CheckCircle2, Phone, MapPin, Clock } from 'lucide-react';

function ClinicMainApp() {
  const { currentUser } = useAuth();

  const [currentPortal, setCurrentPortal] = useState<'customer' | 'admin'>('customer');
  const [appointments, setAppointments] = useState<Appointment[]>(() => getAppointments());
  const [orders, setOrders] = useState<ProductOrder[]>(() => getOrders());
  const [servicing, setServicing] = useState<ServicingRequest[]>(() => getServicingRequests());

  // Modals
  const [selectedReceiptApt, setSelectedReceiptApt] = useState<Appointment | null>(null);
  const [isTrackerOpen, setIsTrackerOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authRoleTarget, setAuthRoleTarget] = useState<UserRole>('customer');

  // Notification Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // Sync state when changes occur in storage
  useEffect(() => {
    const handleDataChanged = () => {
      setAppointments(getAppointments());
      setOrders(getOrders());
      setServicing(getServicingRequests());
    };

    window.addEventListener('sr_clinic_data_changed', handleDataChanged);
    return () => window.removeEventListener('sr_clinic_data_changed', handleDataChanged);
  }, []);

  const handlePortalSwitch = (portal: 'customer' | 'admin') => {
    if (portal === 'admin' && currentUser?.role !== 'admin') {
      // If user is not yet logged in as admin, open the admin authentication form
      setAuthRoleTarget('admin');
      setIsAuthOpen(true);
      setCurrentPortal('admin');
    } else {
      setCurrentPortal(portal);
    }
  };

  // Appointment Status Updater
  const handleUpdateAptStatus = (id: string, newStatus: AppointmentStatus) => {
    const updated = appointments.map((a) => (a.id === id ? { ...a, status: newStatus } : a));
    setAppointments(updated);
    saveAppointments(updated);
    showToast(`Appointment ${id} status updated to ${newStatus}`);
  };

  // Reschedule handler
  const handleRescheduleApt = (id: string, newDate: string, newTime: string) => {
    const updated = appointments.map((a) =>
      a.id === id ? { ...a, date: newDate, timeSlot: newTime, status: 'Confirmed' as const } : a
    );
    setAppointments(updated);
    saveAppointments(updated);
    showToast(`Appointment ${id} rescheduled to ${newDate} (${newTime})`);
  };

  // Add Walk-in
  const handleAddAppointment = (newApt: Appointment) => {
    const updated = [newApt, ...appointments];
    setAppointments(updated);
    saveAppointments(updated);
    showToast(`Walk-in patient ${newApt.patientName} scheduled!`);
  };

  // Order Status Updater
  const handleUpdateOrderStatus = (id: string, newStatus: OrderStatus) => {
    const updated = orders.map((o) => (o.id === id ? { ...o, status: newStatus } : o));
    setOrders(updated);
    saveOrders(updated);
    showToast(`Order ${id} status changed to ${newStatus}`);
  };

  // Service Status Updater
  const handleUpdateServiceStatus = (id: string, newStatus: ServiceStatus, notes?: string) => {
    const updated = servicing.map((s) =>
      s.id === id
        ? {
            ...s,
            status: newStatus,
            technicianNotes: notes !== undefined ? notes : s.technicianNotes,
          }
        : s
    );
    setServicing(updated);
    saveServicingRequests(updated);
    showToast(`Service ticket ${id} marked as ${newStatus}`);
  };

  const pendingAppointmentsCount = appointments.filter((a) => a.status === 'Pending').length;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
      {/* Clinic Header */}
      <Header
        currentPortal={currentPortal}
        onSelectPortal={handlePortalSwitch}
        pendingCount={pendingAppointmentsCount}
        onOpenTracker={() => setIsTrackerOpen(true)}
        onOpenAuth={(role) => {
          setAuthRoleTarget(role || 'customer');
          setIsAuthOpen(true);
        }}
      />

      {/* Main View Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 lg:p-8">
        {currentPortal === 'customer' ? (
          <CustomerPortal
            currentUser={currentUser}
            appointments={appointments}
            orders={orders}
            servicing={servicing}
            onBookingSuccess={(newApt) => {
              setAppointments(getAppointments());
              showToast(`Appointment booked successfully for ${newApt.patientName} (${newApt.test})!`);
            }}
            onOrderSuccess={(newOrd) => {
              setOrders(getOrders());
              showToast(`Order placed successfully: ${newOrd.itemTitle}!`);
            }}
            onRequestSuccess={(newSrv) => {
              setServicing(getServicingRequests());
              showToast(`Servicing job ticket ${newSrv.id} registered!`);
            }}
            onPrintApt={(apt) => setSelectedReceiptApt(apt)}
            onOpenLogin={() => {
              setAuthRoleTarget('customer');
              setIsAuthOpen(true);
            }}
            onOpenTracker={() => setIsTrackerOpen(true)}
          />
        ) : (
          <AdminPortal
            appointments={appointments}
            orders={orders}
            servicing={servicing}
            onUpdateAptStatus={handleUpdateAptStatus}
            onRescheduleApt={handleRescheduleApt}
            onAddAppointment={handleAddAppointment}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onUpdateServiceStatus={handleUpdateServiceStatus}
            onPrintApt={(apt) => setSelectedReceiptApt(apt)}
          />
        )}
      </main>

      {/* Clinic Footer */}
      <footer className="no-print bg-white border-t border-slate-200 mt-auto py-8">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-slate-500">
          <div>
            <h4 className="font-bold text-slate-800 text-sm mb-2">
              Shiva Ranjani Speech and Hearing Clinic
            </h4>
            <p className="leading-relaxed">
              Specialized center for comprehensive audiological diagnostics, Pure Tone Audiometry (PTA), Impedance Audiometry (IA), BERA testing, digital hearing aid dispensing, and speech-language rehabilitation.
            </p>
          </div>
          <div>
            <h4 className="font-bold text-slate-800 text-sm mb-2">Official Diagnostic Rates</h4>
            <ul className="space-y-1">
              <li className="flex justify-between">
                <span>1. PTA (Pure Tone Audiometry):</span>
                <strong className="text-teal-700">₹600</strong>
              </li>
              <li className="flex justify-between">
                <span>2. IA (Impedance Audiometry):</span>
                <strong className="text-teal-700">₹600</strong>
              </li>
              <li className="flex justify-between">
                <span>3. BERA (Brainstem Evoked Response):</span>
                <strong className="text-teal-700">₹1,500</strong>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-slate-800 text-sm mb-2">Clinic Help Desk & Support</h4>
            <p>Appointments: +91 98450 12345</p>
            <p>Clinic Desk: 080-26543210</p>
            <p>Email: care@shivaranjani.com</p>
            <p className="text-[11px] text-slate-400 mt-2">
              © {new Date().getFullYear()} Shiva Ranjani Speech and Hearing Clinic. All rights reserved.
            </p>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <ReceiptModal
        appointment={selectedReceiptApt}
        onClose={() => setSelectedReceiptApt(null)}
      />

      <CustomerTrackerModal
        isOpen={isTrackerOpen}
        onClose={() => setIsTrackerOpen(false)}
        appointments={appointments}
        orders={orders}
        servicing={servicing}
      />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        defaultRole={authRoleTarget}
        onSuccess={() => {
          showToast('Authentication successful!');
        }}
      />

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-xl text-xs font-bold flex items-center gap-2.5 animate-bounce">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ClinicMainApp />
    </AuthProvider>
  );
}
