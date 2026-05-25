/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { jsPDF } from 'jspdf';
import { AppDatabase } from '../types';

export function exportDatabaseToPDF(db: AppDatabase, title: string = "Operational Data Summary") {
  const doc = new jsPDF('p', 'mm', 'a4');
  const now = new Date();
  const formattedDate = now.toLocaleDateString() + ' ' + now.toLocaleTimeString();

  let y = 15;
  const margin = 15;
  const pageWidth = 190; // 210 - margins

  // Helper to draw a horizontal rule
  const drawLine = () => {
    doc.setDrawColor(220, 220, 225);
    doc.setLineWidth(0.3);
    doc.line(margin, y, margin + pageWidth, y);
    y += 6;
  };

  // Helper to print text and advance Y
  const printText = (text: string, fontSize: number, isBold: boolean, color: [number, number, number] = [30, 41, 59], align: 'left' | 'center' = 'left') => {
    doc.setFontSize(fontSize);
    doc.setFont('helvetica', isBold ? 'bold' : 'normal');
    doc.setTextColor(color[0], color[1], color[2]);
    
    if (align === 'center') {
      doc.text(text, 105, y, { align: 'center' });
    } else {
      doc.text(text, margin, y);
    }
    y += fontSize * 0.4 + 4;
  };

  // Helper to print standard multi-column tables with pagination
  const drawTable = (
    tableTitle: string,
    headers: string[],
    widths: number[],
    rows: string[][]
  ) => {
    // Check if table title fits page, otherwise page break
    if (y > 250) {
      doc.addPage();
      y = 20;
    }

    printText(tableTitle, 12, true, [15, 23, 42]);
    y += 1;

    // Header draw
    doc.setFillColor(241, 245, 249);
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.2);
    doc.rect(margin, y - 4, pageWidth, 7, 'F');
    
    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(51, 65, 85);
    
    let currentX = margin;
    headers.forEach((header, i) => {
      doc.text(header, currentX + 2, y + 1);
      currentX += widths[i];
    });
    y += 6;

    // Rows draw
    doc.setFont('helvetica', 'normal');
    if (rows.length === 0) {
      doc.setTextColor(148, 163, 184);
      doc.text("No records available", margin + 5, y + 2);
      y += 8;
      drawLine();
      return;
    }

    rows.forEach((row) => {
      if (y > 265) {
        doc.addPage();
        y = 20;

        // Redraw Header on new page
        doc.setFillColor(241, 245, 249);
        doc.rect(margin, y - 4, pageWidth, 7, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(51, 65, 85);
        let nestedX = margin;
        headers.forEach((hdr, i) => {
          doc.text(hdr, nestedX + 2, y + 1);
          nestedX += widths[i];
        });
        y += 6;
        doc.setFont('helvetica', 'normal');
      }

      doc.setTextColor(71, 85, 105);
      let cellX = margin;
      row.forEach((cell, i) => {
        const textStr = String(cell || '');
        // Truncate cell content if it overflows column width
        const maxChars = Math.floor(widths[i] * 0.45);
        const cellText = textStr.length > maxChars ? textStr.substring(0, maxChars - 2) + ".." : textStr;
        doc.text(cellText, cellX + 2, y + 1);
        cellX += widths[i];
      });
      y += 6;
    });

    y += 2;
    drawLine();
  };

  // --- Title Header ---
  printText("NEWLIFE SYSTEMS PORTAL", 8, true, [99, 102, 241], 'center');
  printText(title.toUpperCase(), 18, true, [15, 23, 42], 'center');
  printText(`Operations Audit and Operational Metrics Database`, 9, false, [100, 116, 139], 'center');
  printText(`Generated on: ${formattedDate}`, 8, false, [148, 163, 184], 'center');
  y += 4;
  drawLine();

  // --- Metrics Summary Grid ---
  printText("Core Operational Metrics Summary", 11, true, [15, 23, 42]);
  
  const totalAssets = db.assets.reduce((sum, a) => sum + (a.quantity || 1), 0);
  const totalAssetValue = db.assets.reduce((sum, a) => sum + ((a.purchasePrice || 0) * (a.quantity || 1)), 0);
  const totalMaintCost = db.maintenance.reduce((sum, m) => sum + (m.cost || 0), 0);
  const totalBreakdownCost = db.breakdowns.reduce((sum, b) => sum + (b.cost || 0), 0);
  const totalOtherExpenses = db.expenses.reduce((sum, e) => sum + (e.amount || 0), 0);
  const grandTotalCost = totalMaintCost + totalBreakdownCost + totalOtherExpenses;

  doc.setFillColor(248, 250, 252);
  doc.rect(margin, y - 1, pageWidth, 28, 'F');

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(100, 116, 139);
  doc.text("TOTAL TRACKED ASSETS", margin + 5, y + 5);
  doc.text("TOTAL INVENTORY HOLDINGS", margin + 65, y + 5);
  doc.text("TOTAL EXPENSES & COSTS", margin + 125, y + 5);

  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 41, 59);
  doc.text(`${totalAssets} units`, margin + 5, y + 12);
  doc.text(`$${totalAssetValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, margin + 65, y + 12);
  doc.text(`$${grandTotalCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, margin + 125, y + 12);

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text(`Active catalog count: ${db.assets.length}`, margin + 5, y + 19);
  doc.text(`Coverage breakdown count: ${db.breakdowns.filter(b => b.status === "Open").length} open critical breakdowns`, margin + 65, y + 19);
  doc.text(`Maint: $${totalMaintCost.toLocaleString()} | Repairs: $${totalBreakdownCost.toLocaleString()} | Incidentals: $${totalOtherExpenses.toLocaleString()}`, margin + 125, y + 19);

  y += 24;
  drawLine();

  // --- 1. ASSET TABLE ---
  const assetCols = ["ID", "Name", "Category", "Status", "Barcode", "Location", "Qty"];
  const assetWidths = [20, 40, 30, 25, 30, 30, 15];
  const assetRows = db.assets.map(a => [
    a.id,
    a.name,
    a.category,
    a.status,
    a.barcode,
    a.location,
    String(a.quantity || 1)
  ]);
  drawTable("Asset Directory & Catalog", assetCols, assetWidths, assetRows);

  // --- 2. MAINTENANCE LOGS ---
  const maintCols = ["ID", "Asset ID", "Task Description", "Technician", "Date", "Cost", "Status"];
  const maintWidths = [20, 25, 45, 30, 25, 20, 25];
  const maintRows = db.maintenance.map(m => [
    m.id,
    m.assetId,
    m.taskName,
    m.doneBy,
    m.date,
    `$${m.cost}`,
    m.status
  ]);
  drawTable("Asset Maintenance Logs", maintCols, maintWidths, maintRows);

  // --- 3. BREAKDOWNS ---
  const bdCols = ["ID", "Asset ID", "Fault reported", "Hrs Down", "Status", "Severity", "Repair Cost"];
  const bdWidths = [20, 25, 50, 20, 25, 25, 25];
  const bdRows = db.breakdowns.map(b => [
    b.id,
    b.assetId,
    b.description,
    `${b.downtimeHours}h`,
    b.status,
    b.severity,
    `$${b.cost}`
  ]);
  drawTable("Breakdowns & Incidents", bdCols, bdWidths, bdRows);

  // --- 4. EXPENSES ---
  const expCols = ["ID", "Category", "Item / Expense Title", "Date", "Ref No", "Amount", "Approver"];
  const expWidths = [20, 30, 45, 25, 25, 20, 25];
  const expRows = db.expenses.map(e => [
    e.id,
    e.category,
    e.name,
    e.date,
    e.referenceNo || '-',
    `$${e.amount}`,
    e.approvedBy || '-'
  ]);
  drawTable("Operations & Purchase Expenses", expCols, expWidths, expRows);

  // --- 5. SCHEDULES ---
  const schCols = ["ID", "Event Title", "Asset Ref", "Sch Date", "Duration", "Staff Assigned", "Status"];
  const schWidths = [20, 45, 25, 25, 20, 30, 25];
  const schRows = db.schedules.map(s => [
    s.id,
    s.eventName,
    s.assetId,
    s.scheduledDate,
    `${s.durationMinutes}m`,
    s.staffAssigned,
    s.status
  ]);
  drawTable("Schedules and Frequency Calendars", schCols, schWidths, schRows);

  // Print ending page footer
  doc.setFontSize(8);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(148, 163, 184);
  doc.text("End of audit. Prepared dynamically via the Google Systems and Sheets Real-Time Service Panel.", 105, y > 275 ? 285 : y + 6, { align: 'center' });

  // Save the PDF trigger
  doc.save(`Newlife_Inventory_Report_${now.toISOString().split('T')[0]}.pdf`);
}
