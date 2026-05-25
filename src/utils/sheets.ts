/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Asset, MaintenanceLog, BreakdownLog, Expense, ScheduleLog, AuditLog, AppDatabase } from '../types';

// Structured headers definitions with comprehensive geospatial, financial, and audit fields
export const SHEET_HEADERS = {
  Assets: ["ID", "Name", "Category", "Status", "Barcode", "Location", "Quantity", "Purchase Date", "Purchase Price", "Warranty Expiry", "Notes", "Latitude", "Longitude", "Asset Type"],
  Maintenance: ["ID", "Asset ID", "Task Name", "Done By", "Date", "Cost", "Next Service Date", "Status", "Notes", "Invoice Ref", "Vendor Name", "Technician", "Payment Type", "Voucher Number"],
  Breakdowns: ["ID", "Asset ID", "Reported Date", "Description", "Downtime Hours", "Resolution", "Cost", "Severity", "Status", "Invoice Ref", "Vendor Name", "Technician", "Payment Type", "Voucher Number"],
  Expenses: ["ID", "Name", "Category", "Date", "Amount", "Asset ID (Optional)", "Reference No", "Approved By", "Notes"],
  Schedules: ["ID", "Event Name", "Asset ID", "Scheduled Date", "Duration Minutes", "Staff Assigned", "Frequency", "Status", "Notes"],
  AuditLogs: ["ID", "Timestamp", "User", "Action", "Details"]
};

export type TableName = keyof typeof SHEET_HEADERS;

// Map to cache sheetIds for deleting rows
interface SheetMetadata {
  id: string; // Spreadsheet ID
  sheetIds: Record<string, number>; // Tab name -> number ID
}

let sheetMetadataCache: SheetMetadata | null = null;

// Fetch spreadsheet details including sheetIds
export async function fetchSpreadsheetMetadata(accessToken: string, spreadsheetId: string): Promise<Record<string, number>> {
  if (sheetMetadataCache && sheetMetadataCache.id === spreadsheetId) {
    return sheetMetadataCache.sheetIds;
  }

  const res = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch spreadsheet metadata: ${res.statusText}`);
  }

  const data = await res.json();
  const sheetIds: Record<string, number> = {};

  if (data.sheets) {
    for (const sheet of data.sheets) {
      const title = sheet.properties?.title;
      const id = sheet.properties?.sheetId;
      if (title !== undefined && id !== undefined) {
        sheetIds[title] = id;
      }
    }
  }

  sheetMetadataCache = { id: spreadsheetId, sheetIds };
  return sheetIds;
}

// Create a new spreadsheet with the standard operational structure including AuditLogs
export async function createOperationalSpreadsheet(accessToken: string): Promise<string> {
  const body = {
    properties: {
      title: "Eafa Asset Management Database"
    },
    sheets: Object.keys(SHEET_HEADERS).map(name => ({
      properties: { title: name }
    }))
  };

  const res = await fetch(`https://sheets.googleapis.com/v4/spreadsheets`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  });

  if (!res.ok) {
    const errText = await res.text();
    console.error("Create spreadsheet failed:", errText);
    throw new Error(`Failed to create spreadsheet: ${res.statusText}`);
  }

  const sNode = await res.json();
  const spreadsheetId = sNode.spreadsheetId;

  // Initialize columns headers for all tabs
  const ranges = Object.entries(SHEET_HEADERS).map(([tab, cols]) => {
    return {
      range: `${tab}!A1:${String.fromCharCode(65 + cols.length - 1)}1`,
      values: [cols]
    };
  });

  const uploadRes = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values:batchUpdate`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      valueInputOption: 'USER_ENTERED',
      data: ranges
    })
  });

  if (!uploadRes.ok) {
    console.warn("Failed to set worksheet headers", await uploadRes.text());
  }

  return spreadsheetId;
}

// Fetch all values from a specific tab range
export async function fetchSheetValues(accessToken: string, spreadsheetId: string, tabName: string): Promise<string[][]> {
  const range = `${tabName}!A2:Z9999`; // Start at row 2 to bypass header row
  const res = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(range)}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (res.status === 404) {
    return [];
  }

  if (!res.ok) {
    throw new Error(`Failed to fetch values for tab ${tabName}: ${res.statusText}`);
  }

  const json = await res.json();
  return json.values || [];
}

// Fetch all database tables compiled into AppDatabase
export async function fetchAllDataFromSheets(accessToken: string, spreadsheetId: string): Promise<AppDatabase> {
  // Let's gather all data in parallel
  const [assetsRaw, maintenanceRaw, breakdownsRaw, expensesRaw, schedulesRaw, auditLogsRaw] = await Promise.all([
    fetchSheetValues(accessToken, spreadsheetId, 'Assets'),
    fetchSheetValues(accessToken, spreadsheetId, 'Maintenance'),
    fetchSheetValues(accessToken, spreadsheetId, 'Breakdowns'),
    fetchSheetValues(accessToken, spreadsheetId, 'Expenses'),
    fetchSheetValues(accessToken, spreadsheetId, 'Schedules'),
    fetchSheetValues(accessToken, spreadsheetId, 'AuditLogs').catch(() => []) // AuditLogs might be missing on legacy sheets
  ]);

  // Map raw string matrices into models
  const assets: Asset[] = assetsRaw.map((row): Asset => ({
    id: row[0] || '',
    name: row[1] || '',
    category: row[2] || '',
    status: (row[3] as any) || 'Active',
    barcode: row[4] || '',
    location: row[5] || '',
    quantity: parseInt(row[6] || '0', 10) || 0,
    purchaseDate: row[7] || '',
    purchasePrice: parseFloat(row[8] || '0') || 0,
    warrantyExpiry: row[9] || '',
    notes: row[10] || '',
    latitude: row[11] ? parseFloat(row[11]) : undefined,
    longitude: row[12] ? parseFloat(row[12]) : undefined,
    assetType: (row[13] as any) || 'Static'
  })).filter(a => a.id);

  const maintenance: MaintenanceLog[] = maintenanceRaw.map((row): MaintenanceLog => ({
    id: row[0] || '',
    assetId: row[1] || '',
    taskName: row[2] || '',
    doneBy: row[3] || '',
    date: row[4] || '',
    cost: parseFloat(row[5] || '0') || 0,
    nextServiceDate: row[6] || '',
    status: (row[7] as any) || 'Pending',
    notes: row[8] || '',
    invoiceRef: row[9] || '',
    vendorName: row[10] || '',
    technician: row[11] || '',
    paymentType: (row[12] as any) || 'Cash',
    voucherNumber: row[13] || ''
  })).filter(m => m.id);

  const breakdowns: BreakdownLog[] = breakdownsRaw.map((row): BreakdownLog => ({
    id: row[0] || '',
    assetId: row[1] || '',
    reportedDate: row[2] || '',
    description: row[3] || '',
    downtimeHours: parseFloat(row[4] || '0') || 0,
    resolution: row[5] || '',
    cost: parseFloat(row[6] || '0') || 0,
    severity: (row[7] as any) || 'Medium',
    status: (row[8] as any) || 'Open',
    invoiceRef: row[9] || '',
    vendorName: row[10] || '',
    technician: row[11] || '',
    paymentType: (row[12] as any) || 'Cash',
    voucherNumber: row[13] || ''
  })).filter(b => b.id);

  const expenses: Expense[] = expensesRaw.map((row): Expense => ({
    id: row[0] || '',
    name: row[1] || '',
    category: row[2] || '',
    date: row[3] || '',
    amount: parseFloat(row[4] || '0') || 0,
    assetId: row[5] || undefined,
    referenceNo: row[6] || '',
    approvedBy: row[7] || '',
    notes: row[8] || ''
  })).filter(e => e.id);

  const schedules: ScheduleLog[] = schedulesRaw.map((row): ScheduleLog => ({
    id: row[0] || '',
    eventName: row[1] || '',
    assetId: row[2] || '',
    scheduledDate: row[3] || '',
    durationMinutes: parseInt(row[4] || '60', 10) || 60,
    staffAssigned: row[5] || '',
    frequency: (row[6] as any) || 'One-time',
    status: (row[7] as any) || 'Scheduled',
    notes: row[8] || ''
  })).filter(s => s.id);

  const auditLogs: AuditLog[] = auditLogsRaw.map((row): AuditLog => ({
    id: row[0] || '',
    timestamp: row[1] || '',
    user: row[2] || '',
    action: row[3] || '',
    details: row[4] || ''
  })).filter(au => au.id);

  return { assets, maintenance, breakdowns, expenses, schedules, auditLogs };
}

// Convert object to Row fields matching headers exactly
function modelToRowArray(tableName: TableName, obj: any): string[] {
  switch (tableName) {
    case 'Assets':
      return [
        obj.id || '',
        obj.name || '',
        obj.category || '',
        obj.status || 'Active',
        obj.barcode || '',
        obj.location || '',
        String(obj.quantity || 0),
        obj.purchaseDate || '',
        String(obj.purchasePrice || 0),
        obj.warrantyExpiry || '',
        obj.notes || '',
        obj.latitude !== undefined ? String(obj.latitude) : '',
        obj.longitude !== undefined ? String(obj.longitude) : '',
        obj.assetType || 'Static'
      ];
    case 'Maintenance':
      return [
        obj.id || '',
        obj.assetId || '',
        obj.taskName || '',
        obj.doneBy || '',
        obj.date || '',
        String(obj.cost || 0),
        obj.nextServiceDate || '',
        obj.status || 'Pending',
        obj.notes || '',
        obj.invoiceRef || '',
        obj.vendorName || '',
        obj.technician || '',
        obj.paymentType || 'Cash',
        obj.voucherNumber || ''
      ];
    case 'Breakdowns':
      return [
        obj.id || '',
        obj.assetId || '',
        obj.reportedDate || '',
        obj.description || '',
        String(obj.downtimeHours || 0),
        obj.resolution || '',
        String(obj.cost || 0),
        obj.severity || 'Medium',
        obj.status || 'Open',
        obj.invoiceRef || '',
        obj.vendorName || '',
        obj.technician || '',
        obj.paymentType || 'Cash',
        obj.voucherNumber || ''
      ];
    case 'Expenses':
      return [
        obj.id || '',
        obj.name || '',
        obj.category || '',
        obj.date || '',
        String(obj.amount || 0),
        obj.assetId || '',
        obj.referenceNo || '',
        obj.approvedBy || '',
        obj.notes || ''
      ];
    case 'Schedules':
      return [
        obj.id || '',
        obj.eventName || '',
        obj.assetId || '',
        obj.scheduledDate || '',
        String(obj.durationMinutes || 0),
        obj.staffAssigned || '',
        obj.frequency || 'One-time',
        obj.status || 'Scheduled',
        obj.notes || ''
      ];
    case 'AuditLogs':
      return [
        obj.id || '',
        obj.timestamp || '',
        obj.user || '',
        obj.action || '',
        obj.details || ''
      ];
    default:
      return [];
  }
}

// Add a single record to Google Sheets in real-time
export async function appendRecordToSheet(accessToken: string, spreadsheetId: string, tableName: TableName, record: any): Promise<void> {
  const values = [modelToRowArray(tableName, record)];
  const range = `${tableName}!A2`;
  
  const res = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(range)}:append?valueInputOption=USER_ENTERED`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ values })
  });

  if (!res.ok) {
    throw new Error(`Failed to append record to sheet ${tableName}: ${res.statusText}`);
  }
}

// Update a record in Google Sheets in real-time
export async function updateRecordInSheet(accessToken: string, spreadsheetId: string, tableName: TableName, recordId: string, updatedRecord: any): Promise<void> {
  const currentValues = await fetchSheetValues(accessToken, spreadsheetId, tableName);
  // Find index of record by matching first element in row (ID)
  const relativeIndex = currentValues.findIndex(row => row[0] === recordId);
  if (relativeIndex === -1) {
    throw new Error(`Record with ID ${recordId} not found in Google Sheet tab ${tableName}`);
  }

  const actualRowIndex = relativeIndex + 2;
  const values = [modelToRowArray(tableName, updatedRecord)];
  const numColumns = SHEET_HEADERS[tableName].length;
  const colLetter = String.fromCharCode(65 + numColumns - 1);
  const range = `${tableName}!A${actualRowIndex}:${colLetter}${actualRowIndex}`;

  const res = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(range)}?valueInputOption=USER_ENTERED`, {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ values })
  });

  if (!res.ok) {
    throw new Error(`Failed to update record index ${actualRowIndex} in tab ${tableName}: ${res.statusText}`);
  }
}

// Delete a record from Google Sheets in real-time
export async function deleteRecordFromSheet(accessToken: string, spreadsheetId: string, tableName: TableName, recordId: string): Promise<void> {
  const currentValues = await fetchSheetValues(accessToken, spreadsheetId, tableName);
  const relativeIndex = currentValues.findIndex(row => row[0] === recordId);
  if (relativeIndex === -1) {
    throw new Error(`Record with ID ${recordId} not found in Google Sheet tab ${tableName}`);
  }

  const deleteIndex = relativeIndex + 1;

  const sheetIds = await fetchSpreadsheetMetadata(accessToken, spreadsheetId);
  const sheetId = sheetIds[tableName];

  if (sheetId === undefined) {
    throw new Error(`Sheet ID for tab ${tableName} not found in metadata`);
  }

  const res = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}:batchUpdate`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      requests: [
        {
          deleteDimension: {
            range: {
              sheetId: sheetId,
              dimension: "ROWS",
              startIndex: deleteIndex,
              endIndex: deleteIndex + 1
            }
          }
        }
      ]
    })
  });

  if (!res.ok) {
    throw new Error(`Failed to delete row at index ${deleteIndex} in tab ${tableName}: ${res.statusText}`);
  }
}

// Bulk upload all current database tables to sheets
export async function uploadFullDatabaseToSheets(accessToken: string, spreadsheetId: string, db: AppDatabase): Promise<void> {
  const data: Array<{ range: string; values: string[][] }> = [];

  if (db.assets && db.assets.length > 0) {
    data.push({
      range: `Assets!A2:N${db.assets.length + 1}`,
      values: db.assets.map(a => modelToRowArray('Assets', a))
    });
  }
  if (db.maintenance && db.maintenance.length > 0) {
    data.push({
      range: `Maintenance!A2:N${db.maintenance.length + 1}`,
      values: db.maintenance.map(m => modelToRowArray('Maintenance', m))
    });
  }
  if (db.breakdowns && db.breakdowns.length > 0) {
    data.push({
      range: `Breakdowns!A2:N${db.breakdowns.length + 1}`,
      values: db.breakdowns.map(b => modelToRowArray('Breakdowns', b))
    });
  }
  if (db.expenses && db.expenses.length > 0) {
    data.push({
      range: `Expenses!A2:I${db.expenses.length + 1}`,
      values: db.expenses.map(e => modelToRowArray('Expenses', e))
    });
  }
  if (db.schedules && db.schedules.length > 0) {
    data.push({
      range: `Schedules!A2:I${db.schedules.length + 1}`,
      values: db.schedules.map(s => modelToRowArray('Schedules', s))
    });
  }
  if (db.auditLogs && db.auditLogs.length > 0) {
    data.push({
      range: `AuditLogs!A2:E${db.auditLogs.length + 1}`,
      values: db.auditLogs.map(au => modelToRowArray('AuditLogs', au))
    });
  }

  if (data.length === 0) return;

  const res = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values:batchUpdate`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      valueInputOption: 'USER_ENTERED',
      data
    })
  });

  if (!res.ok) {
    const errText = await res.text();
    console.error("Bulk upload failed:", errText);
    throw new Error(`Failed to upload full database to sheets: ${res.statusText}`);
  }
}
