/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AppDatabase } from '../types';

export const INITIAL_MOCK_DATABASE: AppDatabase = {
  assets: [
    {
      id: "AST-1001",
      name: "Main Frame Cluster - Rack A",
      category: "IT Infrastructure",
      status: "Active",
      barcode: "84729104",
      location: "Islamabad Sector H-9",
      quantity: 1,
      purchaseDate: "2024-03-12",
      purchasePrice: 1250000,
      warrantyExpiry: "2027-03-12",
      notes: "Mission critical server stack running direct database nodes.",
      latitude: 33.6844,
      longitude: 73.0479,
      assetType: "Static"
    },
    {
      id: "AST-1002",
      name: "HVAC Climate Unit - Zone 4",
      category: "Facility Machinery",
      status: "Active",
      barcode: "38192048",
      location: "Lahore Head Office Roof",
      quantity: 2,
      purchaseDate: "2023-05-20",
      purchasePrice: 480000,
      warrantyExpiry: "2026-05-20",
      notes: "Monitors warehouse server racks ambient temperature.",
      latitude: 31.5204,
      longitude: 74.3587,
      assetType: "Static"
    },
    {
      id: "AST-1003",
      name: "Hydraulic Heavy Forklift F-250",
      category: "Warehouse Logistics",
      status: "Maintenance",
      barcode: "92810482",
      location: "Karachi Port Yard A",
      quantity: 1,
      purchaseDate: "2022-09-15",
      purchasePrice: 3200000,
      warrantyExpiry: "2025-09-15",
      notes: "Requires regular hydraulic reservoir level checkouts.",
      latitude: 24.8607,
      longitude: 67.0011,
      assetType: "Movable"
    },
    {
      id: "AST-1004",
      name: "Cisco PoE Switch 48-Port",
      category: "IT Infrastructure",
      status: "Active",
      barcode: "10293847",
      location: "Islamabad Sector G-6",
      quantity: 4,
      purchaseDate: "2025-01-10",
      purchasePrice: 185000,
      warrantyExpiry: "2028-01-10",
      notes: "Feeds PoE office IP cams and communication lines.",
      latitude: 33.7297,
      longitude: 73.0746,
      assetType: "Static"
    },
    {
      id: "AST-1005",
      name: "3-Axis Precision CNC Milling",
      category: "Manufacturing",
      status: "Broken",
      barcode: "55610283",
      location: "Faisalabad Industrial Area B",
      quantity: 1,
      purchaseDate: "2021-11-20",
      purchasePrice: 6500000,
      warrantyExpiry: "2026-11-20",
      notes: "Spindle motor overheating. Replacement scheduled.",
      latitude: 31.4504,
      longitude: 73.1350,
      assetType: "Static"
    },
    {
      id: "AST-1006",
      name: "Mobile Inspection Patrol Van",
      category: "Fleet Vehicles",
      status: "Active",
      barcode: "44729103",
      location: "Peshawar Operations Depot",
      quantity: 1,
      purchaseDate: "2023-01-11",
      purchasePrice: 4200000,
      warrantyExpiry: "2027-01-11",
      notes: "Equipped with diagnostic telemetry logging equipment.",
      latitude: 34.0151,
      longitude: 71.5249,
      assetType: "Movable"
    }
  ],
  maintenance: [
    {
      id: "MN-1001",
      assetId: "AST-1001",
      taskName: "Liquid coolant replacement & core blow out",
      doneBy: "TechMaster Services",
      date: "2025-05-10",
      cost: 45000,
      nextServiceDate: "2025-11-10",
      status: "Completed",
      notes: "All cluster temps dropped by an average of 8C.",
      invoiceRef: "INV-TM-2025-88",
      vendorName: "TechMaster Services Pakistan",
      technician: "Syed Fahad",
      paymentType: "Bank Transfer",
      voucherNumber: ""
    },
    {
      id: "MN-1002",
      assetId: "AST-1003",
      taskName: "Hydraulic seal inspection and fluid top",
      doneBy: "Operations Staff A",
      date: "2025-05-22",
      cost: 12000,
      nextServiceDate: "2025-06-22",
      status: "Completed",
      notes: "Slight slow fluid seepage detected at seals on piston arm.",
      invoiceRef: "INV-FL-049",
      vendorName: "Karachi Hydraulics Ltd",
      technician: "Kamran Khan",
      paymentType: "Cash",
      voucherNumber: "VCH-2025-0012"
    },
    {
      id: "MN-1003",
      assetId: "AST-1002",
      taskName: "Bi-monthly condenser panel power wash",
      doneBy: "Newlife Facilities Team",
      date: "2026-05-24",
      cost: 0,
      nextServiceDate: "2026-07-24",
      status: "Pending",
      notes: "Scheduled cleaning to maximize energy efficiency prior to peak summer.",
      invoiceRef: "",
      vendorName: "Self Service Facility",
      technician: "Internal Tech Team",
      paymentType: "Voucher",
      voucherNumber: "INT-FAC-01"
    }
  ],
  breakdowns: [
    {
      id: "BD-1001",
      assetId: "AST-1005",
      reportedDate: "2026-05-21",
      description: "CNC Spindle motor locked down due to massive overheating incident.",
      downtimeHours: 72,
      resolution: "Requires full stator winding replacements.",
      cost: 240000,
      severity: "Critical",
      status: "Resolving",
      invoiceRef: "INV-CNC-9921",
      vendorName: "Industrial Electro-Motors Faisalabad",
      technician: "Muhammad Ali",
      paymentType: "Bank Transfer",
      voucherNumber: ""
    },
    {
      id: "BD-1002",
      assetId: "AST-1003",
      reportedDate: "2026-05-18",
      description: "Forklift flat tire on left-rear load-handling tire.",
      downtimeHours: 4,
      resolution: "Inner tube puncture vulcanized and tire re-inflated.",
      cost: 8500,
      severity: "High",
      status: "Resolved",
      invoiceRef: "INV-VULC-881",
      vendorName: "Port Road Tyres Service",
      technician: "Asif Tyrewala",
      paymentType: "Cash",
      voucherNumber: "VCH-2026-3392"
    }
  ],
  expenses: [
    {
      id: "EXP-1001",
      name: "Heavy Duty Hydraulic Fluid Drum x5",
      category: "Supplies/Materials",
      date: "2026-05-02",
      amount: 45000,
      assetId: "AST-1003",
      referenceNo: "PO-9104820",
      approvedBy: "finance.manager@newlife.com",
      notes: "Bulk reserve supply of hydraulic fluid logs."
    },
    {
      id: "EXP-1002",
      name: "Cisco SmartNet Annual Support Contract",
      category: "Software/Licensing",
      date: "2026-01-15",
      amount: 420000,
      assetId: "AST-1004",
      referenceNo: "INV-CISCO-8219",
      approvedBy: "it.director@newlife.com",
      notes: "Firmware and device replacement SLA coverage."
    },
    {
      id: "EXP-1003",
      name: "Safety Signage & Floor Markers Pack",
      category: "Facility/Office",
      date: "2026-04-18",
      amount: 11500,
      referenceNo: "NEWLIFE-FAC-3311",
      approvedBy: "operations.admin@newlife.com",
      notes: "OSHA standard floor path line designations."
    },
    // Corresponding auto-generated expenses for initial data mapping
    {
      id: "EXP-AUTO-MN-1001",
      name: "Maintenance: Liquid coolant replacement & core blow out",
      category: "Maintenance Outlay",
      date: "2025-05-10",
      amount: 45000,
      assetId: "AST-1001",
      referenceNo: "INV-TM-2025-88",
      approvedBy: "TechMaster Services",
      notes: "Auto-generated from Maintenance Log MN-1001. Vendor: TechMaster Services Pakistan. Tech: Syed Fahad."
    },
    {
      id: "EXP-AUTO-MN-1002",
      name: "Maintenance: Hydraulic seal inspection and fluid top",
      category: "Maintenance Outlay",
      date: "2025-05-22",
      amount: 12000,
      assetId: "AST-1003",
      referenceNo: "VCH-2025-0012",
      approvedBy: "Operations Staff A",
      notes: "Auto-generated from Maintenance Log MN-1002. Vendor: Karachi Hydraulics Ltd. Tech: Kamran Khan."
    },
    {
      id: "EXP-AUTO-BD-1001",
      name: "Repair: CNC Spindle motor locked down",
      category: "Breakdown Outlay",
      date: "2026-05-21",
      amount: 240000,
      assetId: "AST-1005",
      referenceNo: "INV-CNC-9921",
      approvedBy: "Staff System",
      notes: "Auto-generated from Breakdown Incident BD-1001. Vendor: Industrial Electro-Motors Faisalabad. Tech: Muhammad Ali."
    },
    {
      id: "EXP-AUTO-BD-1002",
      name: "Repair: Forklift flat tire on left-rear",
      category: "Breakdown Outlay",
      date: "2026-05-18",
      amount: 8500,
      assetId: "AST-1003",
      referenceNo: "VCH-2026-3392",
      approvedBy: "Staff System",
      notes: "Auto-generated from Breakdown Incident BD-1002. Vendor: Port Road Tyres Service. Tech: Asif Tyrewala."
    }
  ],
  schedules: [
    {
      id: "SCH-1001",
      eventName: "HVAC Zone-4 Major Condenser Audit",
      assetId: "AST-1002",
      scheduledDate: "2026-06-15",
      durationMinutes: 120,
      staffAssigned: "Sarah J. (Lead HVAC Tech)",
      frequency: "Annual",
      status: "Scheduled",
      notes: "Required regulatory safety certification assessment."
    },
    {
      id: "SCH-1002",
      eventName: "Rack Server Air Filter Inspections",
      assetId: "AST-1001",
      scheduledDate: "2026-05-30",
      durationMinutes: 45,
      staffAssigned: "David L. (IT Support)",
      frequency: "Monthly",
      status: "Scheduled",
      notes: "Pull files and spray clean frames to limit particulates."
    }
  ],
  auditLogs: [
    {
      id: "AUD-1001",
      timestamp: "2026-05-25 11:30:00",
      user: "System Bootstrap",
      action: "Database Initialized",
      details: "Pristine capital asset database system launched."
    }
  ]
};
