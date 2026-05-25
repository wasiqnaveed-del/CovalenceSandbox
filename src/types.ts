/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'ADMIN' | 'STAFF' | 'GUEST';

export interface AppUser {
  username: string;
  role: UserRole;
  fullName: string;
}

export interface Asset {
  id: string; // e.g. AST-1001
  name: string;
  category: string;
  status: 'Active' | 'Maintenance' | 'Broken' | 'Disposed';
  barcode: string;
  location: string;
  quantity: number;
  purchaseDate: string;
  purchasePrice: number;
  warrantyExpiry: string;
  notes: string;
  // Geospatial coordinate fields
  latitude?: number;
  longitude?: number;
  // Movable vs Static Asset classification
  assetType: 'Movable' | 'Static';
}

export interface MaintenanceLog {
  id: string; // e.g. MN-1001
  assetId: string;
  taskName: string;
  doneBy: string;
  date: string;
  cost: number;
  nextServiceDate: string;
  status: 'Pending' | 'Completed';
  notes: string;
  // Financial verification fields
  invoiceRef?: string;
  vendorName?: string;
  technician?: string;
  paymentType?: 'Cash' | 'Voucher' | 'Card' | 'Bank Transfer';
  voucherNumber?: string;
}

export interface BreakdownLog {
  id: string; // e.g. BD-1001
  assetId: string;
  reportedDate: string;
  description: string;
  downtimeHours: number;
  resolution: string;
  cost: number;
  severity: 'Medium' | 'High' | 'Critical';
  status: 'Open' | 'Resolving' | 'Resolved';
  // Financial verification fields
  invoiceRef?: string;
  vendorName?: string;
  technician?: string;
  paymentType?: 'Cash' | 'Voucher' | 'Card' | 'Bank Transfer';
  voucherNumber?: string;
}

export interface Expense {
  id: string; // e.g. EXP-1001
  name: string;
  category: string;
  date: string;
  amount: number;
  assetId?: string;
  referenceNo: string;
  approvedBy: string;
  notes: string;
}

export interface ScheduleLog {
  id: string; // e.g. SCH-1001
  eventName: string;
  assetId: string;
  scheduledDate: string;
  durationMinutes: number;
  staffAssigned: string;
  frequency: 'One-time' | 'Weekly' | 'Monthly' | 'Annual';
  status: 'Scheduled' | 'In Progress' | 'Completed' | 'Cancelled';
  notes: string;
}

export interface AuditLog {
  id: string; // e.g. AUD-1001
  timestamp: string;
  user: string;
  action: string;
  details: string;
}

export interface AppDatabase {
  assets: Asset[];
  maintenance: MaintenanceLog[];
  breakdowns: BreakdownLog[];
  expenses: Expense[];
  schedules: ScheduleLog[];
  auditLogs: AuditLog[];
}
