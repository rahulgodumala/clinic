export type UserRole = 'customer' | 'admin';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  password?: string;
  age?: number;
  gender?: 'Male' | 'Female' | 'Other';
  designation?: string;
  createdAt: string;
}

export type TestType = 'PTA' | 'IA' | 'BERA' | 'Speech Evaluation' | 'Audiological Profile (PTA + IA)';

export interface TestInfo {
  id: TestType;
  name: string;
  fullName: string;
  price: number;
  duration: string;
  description: string;
  requirements: string;
  badgeColor: string;
}

export type AppointmentStatus = 'Pending' | 'Confirmed' | 'Completed' | 'Cancelled';

export interface Appointment {
  id: string;
  patientName: string;
  phone: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  test: TestType;
  fee: number;
  date: string; // YYYY-MM-DD
  timeSlot: string;
  status: AppointmentStatus;
  notes?: string;
  paymentStatus: 'Paid' | 'Pay at Clinic';
  createdAt: string;
  updatedAt?: string;
}

export interface HearingAidProduct {
  id: string;
  name: string;
  brand: string;
  style: 'BTE' | 'RIC' | 'CIC' | 'ITC';
  channels: number;
  price: number;
  description: string;
  features: string[];
  batteryType: 'Rechargeable' | 'Size 312' | 'Size 13' | 'Size 10';
  warrantyYears: number;
  suitableLoss: 'Mild to Moderate' | 'Moderate to Severe' | 'Severe to Profound';
  imageTag: string;
}

export interface BatterySheetProduct {
  id: string;
  code: string;
  colorName: string;
  colorHex: string;
  suitableFor: string;
  pricePerSheet: number;
  cellsPerSheet: number;
  shelfLife: string;
  inStock: boolean;
}

export type OrderType = 'Hearing Aid' | 'Battery Sheet';
export type OrderStatus = 'Order Placed' | 'Confirmed' | 'Dispatched' | 'Delivered' | 'Cancelled';

export interface ProductOrder {
  id: string;
  type: OrderType;
  customerName: string;
  phone: string;
  email?: string;
  address?: string;
  deliveryType: 'Clinic Pickup' | 'Home Delivery';
  itemId: string;
  itemTitle: string;
  unitPrice: number;
  quantity: number;
  totalAmount: number;
  status: OrderStatus;
  warrantyDetail: string;
  date: string; // YYYY-MM-DD
  createdAt: string;
}

export type ServiceType = 'Under Warranty' | 'Paid Servicing';
export type ServiceStatus = 'Request Received' | 'Device Received' | 'In-Inspection' | 'Parts Replaced' | 'Ready for Pickup' | 'Completed';

export interface ServicingRequest {
  id: string;
  type: ServiceType;
  customerName: string;
  phone: string;
  brandAndModel: string;
  serialNumber?: string;
  warrantyNumber?: string;
  issueDescription: string;
  fee: number;
  status: ServiceStatus;
  technicianNotes?: string;
  date: string; // YYYY-MM-DD
  createdAt: string;
}

export interface ClinicRevenueSummary {
  month: string; // YYYY-MM
  testRevenue: number;
  hearingAidRevenue: number;
  batteryRevenue: number;
  servicingRevenue: number;
  totalRevenue: number;
  appointmentCount: number;
  orderCount: number;
}
