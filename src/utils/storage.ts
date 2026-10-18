import {
  Appointment,
  ProductOrder,
  ServicingRequest,
  UserAccount,
} from '../types/clinic';
import {
  INITIAL_APPOINTMENTS,
  INITIAL_ORDERS,
  INITIAL_SERVICING,
} from '../data/mockClinicData';

const APPOINTMENTS_KEY = 'SR_CLINIC_APPOINTMENTS_V1';
const ORDERS_KEY = 'SR_CLINIC_ORDERS_V1';
const SERVICING_KEY = 'SR_CLINIC_SERVICING_V1';
const USERS_KEY = 'SR_CLINIC_USERS_V1';
const CURRENT_USER_KEY = 'SR_CLINIC_CURRENT_USER_V1';

export const INITIAL_USERS: UserAccount[] = [
  {
    id: 'CUST-101',
    name: 'Venkatesh Rao',
    email: 'venkatesh@gmail.com',
    phone: '9845012345',
    role: 'customer',
    password: 'password123',
    age: 58,
    gender: 'Male',
    createdAt: '2026-01-10T10:00:00.000Z',
  },
  {
    id: 'CUST-102',
    name: 'Sunita Sharma',
    email: 'sunita.sharma@yahoo.com',
    phone: '9876543210',
    role: 'customer',
    password: 'password123',
    age: 34,
    gender: 'Female',
    createdAt: '2026-03-15T11:00:00.000Z',
  },
  {
    id: 'ADM-01',
    name: 'Dr. Shiva Ranjani',
    email: 'admin@shivaranjani.com',
    phone: '9845000000',
    role: 'admin',
    password: 'admin123',
    designation: 'Chief Audiologist & Clinic Director',
    createdAt: '2025-01-01T08:00:00.000Z',
  },
];

export function getUsers(): UserAccount[] {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (!raw) {
      localStorage.setItem(USERS_KEY, JSON.stringify(INITIAL_USERS));
      return INITIAL_USERS;
    }
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error reading users from storage:', err);
    return INITIAL_USERS;
  }
}

export function saveUsers(users: UserAccount[]) {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch (err) {
    console.error('Error saving users:', err);
  }
}

export function getCurrentUser(): UserAccount | null {
  try {
    const raw = localStorage.getItem(CURRENT_USER_KEY);
    if (!raw) {
      // Default to logged-in demo customer Venkatesh Rao so Patient History is immediately visible and rich!
      const defaultUser = INITIAL_USERS[0];
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(defaultUser));
      return defaultUser;
    }
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error reading current user:', err);
    return INITIAL_USERS[0];
  }
}

export function setCurrentUser(user: UserAccount | null) {
  try {
    if (user) {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(CURRENT_USER_KEY);
    }
    window.dispatchEvent(new Event('sr_clinic_auth_changed'));
  } catch (err) {
    console.error('Error setting current user:', err);
  }
}

export function getAppointments(): Appointment[] {
  try {
    const raw = localStorage.getItem(APPOINTMENTS_KEY);
    if (!raw) {
      localStorage.setItem(APPOINTMENTS_KEY, JSON.stringify(INITIAL_APPOINTMENTS));
      return INITIAL_APPOINTMENTS;
    }
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error reading appointments from storage:', err);
    return INITIAL_APPOINTMENTS;
  }
}

export function saveAppointments(apts: Appointment[]) {
  try {
    localStorage.setItem(APPOINTMENTS_KEY, JSON.stringify(apts));
    window.dispatchEvent(new Event('sr_clinic_data_changed'));
  } catch (err) {
    console.error('Error saving appointments:', err);
  }
}

export function getOrders(): ProductOrder[] {
  try {
    const raw = localStorage.getItem(ORDERS_KEY);
    if (!raw) {
      localStorage.setItem(ORDERS_KEY, JSON.stringify(INITIAL_ORDERS));
      return INITIAL_ORDERS;
    }
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error reading orders from storage:', err);
    return INITIAL_ORDERS;
  }
}

export function saveOrders(orders: ProductOrder[]) {
  try {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
    window.dispatchEvent(new Event('sr_clinic_data_changed'));
  } catch (err) {
    console.error('Error saving orders:', err);
  }
}

export function getServicingRequests(): ServicingRequest[] {
  try {
    const raw = localStorage.getItem(SERVICING_KEY);
    if (!raw) {
      localStorage.setItem(SERVICING_KEY, JSON.stringify(INITIAL_SERVICING));
      return INITIAL_SERVICING;
    }
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error reading servicing requests from storage:', err);
    return INITIAL_SERVICING;
  }
}

export function saveServicingRequests(requests: ServicingRequest[]) {
  try {
    localStorage.setItem(SERVICING_KEY, JSON.stringify(requests));
    window.dispatchEvent(new Event('sr_clinic_data_changed'));
  } catch (err) {
    console.error('Error saving servicing requests:', err);
  }
}

export function resetClinicDataToDefault() {
  localStorage.setItem(APPOINTMENTS_KEY, JSON.stringify(INITIAL_APPOINTMENTS));
  localStorage.setItem(ORDERS_KEY, JSON.stringify(INITIAL_ORDERS));
  localStorage.setItem(SERVICING_KEY, JSON.stringify(INITIAL_SERVICING));
  window.dispatchEvent(new Event('sr_clinic_data_changed'));
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}
