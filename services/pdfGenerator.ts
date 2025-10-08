import jsPDF from 'jspdf';
import { UnifiedData, CommercialFan } from '../types';

// --- CONSTANTS ---
const MARGIN = 0.75;
const PAGE_WIDTH = 8.5;
const PAGE_HEIGHT = 14; // Legal size
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;
const FOOTER_HEIGHT = 0.5;
const HEADER_HEIGHT = 1.2;

const COLORS = {
    TEXT: '#1e293b', // slate-800
    HEADER_TEXT: '#000000',
    LIGHT_TEXT: '#64748b', // slate-500
    LINE: '#cbd5e1', // slate-300
};

const FONTS = {
    HELVETICA: 'helvetica',
    SIZES: {
        TITLE: 18,
        H1: 12,
        H2: 10,
        BODY: 9,
        SMALL: 8,
    },
};

// --- STATE MANAGER ---
class PdfState {
    doc: jsPDF;
    y: number;
    data: UnifiedData;

    constructor(doc: jsPDF, data: UnifiedData) {
        this.doc = doc;
        this.y = MARGIN;
        this.data = data;
    }

    checkPageBreak(neededHeight: number): void {
        if (this.y + neededHeight > PAGE_HEIGHT - MARGIN - FOOTER_HEIGHT) {
            this.addPage();
        }
    }
    
    addPage(): void {
        this.doc.addPage();
        this.y = MARGIN;
        this.drawPageHeader();
    }
    
    drawPageHeader(): void {
        const { doc, data } = this;
        const page = doc.getNumberOfPages();
        if (page > 1) { // Don't draw header on first page, as it's custom
             doc.setFont(FONTS.HELVETICA, 'bold');
             doc.setFontSize(FONTS.SIZES.H2);
             doc.setTextColor(COLORS.TEXT);
             doc.text('Vehicle Order Summary', MARGIN, MARGIN);

             doc.setFont(FONTS.HELVETICA, 'normal');
             doc.setFontSize(FONTS.SIZES.SMALL);
             doc.setTextColor(COLORS.LIGHT_TEXT);
             doc.text(`VIN: ${data.vehicle.vin}`, PAGE_WIDTH - MARGIN, MARGIN, { align: 'right' });

             this.y += 0.3;
             doc.setDrawColor(COLORS.LINE);
             doc.setLineWidth(0.01);
             doc.line(MARGIN, this.y, PAGE_WIDTH - MARGIN, this.y);
             this.y += 0.3;
        }
    }
}

// --- DRAWING HELPERS ---
const drawDocumentHeader = (state: PdfState) => {
    const { doc, data } = state;
    doc.setFont(FONTS.HELVETICA, 'bold');
    doc.setFontSize(FONTS.SIZES.TITLE);
    doc.setTextColor(COLORS.HEADER_TEXT);
    doc.text('Vehicle Order Summary', MARGIN, state.y);

    doc.setFont(FONTS.HELVETICA, 'normal');
    doc.setFontSize(FONTS.SIZES.BODY);
    state.y += 0.3;
    doc.text(`Order #${data.metadata.order_number}`, MARGIN, state.y);

    doc.setFont(FONTS.HELVETICA, 'bold');
    doc.setFontSize(FONTS.SIZES.H2);
    doc.text(data.dealer.name, PAGE_WIDTH - MARGIN, state.y - 0.3, { align: 'right' });
    
    doc.setFont(FONTS.HELVETICA, 'normal');
    doc.setFontSize(FONTS.SIZES.BODY);
    const dealerAddress = doc.splitTextToSize(data.dealer.address, 2.5);
    doc.text(dealerAddress, PAGE_WIDTH - MARGIN, state.y - 0.15, { align: 'right' });
    const addressHeight = (dealerAddress.length * FONTS.SIZES.BODY) / 72;
    doc.text(`Dealer Code: ${data.dealer.code}`, PAGE_WIDTH - MARGIN, state.y - 0.15 + addressHeight + 0.1, { align: 'right' });

    state.y += Math.max(0.4, addressHeight);
    doc.setDrawColor(COLORS.HEADER_TEXT);
    doc.setLineWidth(0.02);
    doc.line(MARGIN, state.y, PAGE_WIDTH - MARGIN, state.y);

    state.y += 0.3;
};

const drawNotes = (state: PdfState, title: string, notes: string[] | undefined) => {
    if (!notes || notes.length === 0) return;
    
    state.y += 0.2;
    state.checkPageBreak(0.5 + notes.length * 0.2);

    state.doc.setFont(FONTS.HELVETICA, 'bold');
    state.doc.setFontSize(FONTS.SIZES.H2);
    state.doc.text(title, MARGIN, state.y);
    state.y += 0.25;

    state.doc.setFont(FONTS.HELVETICA, 'normal');
    state.doc.setFontSize(FONTS.SIZES.BODY);
    state.doc.setTextColor(COLORS.LIGHT_TEXT);

    notes.forEach(note => {
        const lines = state.doc.splitTextToSize(note, CONTENT_WIDTH - 0.2);
        const neededHeight = lines.length * (FONTS.SIZES.BODY / 72) + 0.1;
        state.checkPageBreak(neededHeight);
        state.doc.text(`• ${note}`, MARGIN + 0.1, state.y, { maxWidth: CONTENT_WIDTH - 0.2 });
        state.y += neededHeight;
    });

    state.doc.setTextColor(COLORS.TEXT);
    state.y += 0.2;
}

const drawVehicleDetails = (state: PdfState) => {
    state.doc.setFont(FONTS.HELVETICA, 'bold');
    state.doc.setFontSize(FONTS.SIZES.H1);
    state.doc.text('Vehicle Details', MARGIN, state.y);
    state.y += 0.25;

    const col1X = MARGIN;
    const col2X = MARGIN + CONTENT_WIDTH / 2;

    const drawDetail = (label: string, value: string, x: number, yPos: number) => {
        state.doc.setFont(FONTS.HELVETICA, 'bold');
        state.doc.setFontSize(FONTS.SIZES.BODY);
        state.doc.text(label, x, yPos);
        const labelWidth = state.doc.getTextWidth(label);
        state.doc.setFont(FONTS.HELVETICA, 'normal');
        state.doc.text(value, x + labelWidth + 0.08, yPos);
    };

    drawDetail('VIN:', state.data.vehicle.vin, col1X, state.y);
    drawDetail('Model:', `${state.data.vehicle.year} ${state.data.vehicle.make} ${state.data.vehicle.model}`, col2X, state.y);
    state.y += 0.2;
    drawDetail('Exterior:', state.data.vehicle.exterior_color, col1X, state.y);
    drawDetail('Interior:', state.data.vehicle.interior_color, col2X, state.y);
    state.y += 0.2;
    drawDetail('Order Date:', state.data.metadata.order_date, col1X, state.y);
    drawDetail('Order Type:', `${state.data.order_details.order_type} (Priority ${state.data.order_details.priority})`, col2X, state.y);
    
    state.y += 0.4;
};

const drawTable = (state: PdfState, title: string, items: CommercialFan[]) => {
    if (!items || items.length === 0) return;
    
    state.checkPageBreak(1.0); // Space for header and a few rows

    state.doc.setFont(FONTS.HELVETICA, 'bold');
    state.doc.setFontSize(FONTS.SIZES.H1);
    state.doc.text(title, MARGIN, state.y);
    state.y += 0.25;

    const colWidths = { code: 1, desc: 3.7, msrp: 1.2, invoice: 1.2 };
    const colPositions = {
        code: MARGIN,
        desc: MARGIN + colWidths.code,
        msrp: PAGE_WIDTH - MARGIN - colWidths.invoice - colWidths.msrp,
        invoice: PAGE_WIDTH - MARGIN - colWidths.invoice,
    };
    const lineHeight = FONTS.SIZES.BODY / 72;

    const drawHeader = () => {
        state.doc.setFont(FONTS.HELVETICA, 'bold');
        state.doc.setFontSize(FONTS.SIZES.BODY);
        state.doc.text('Code', colPositions.code, state.y);
        state.doc.text('Description', colPositions.desc, state.y);
        state.doc.text('MSRP', colPositions.msrp + colWidths.msrp, state.y, { align: 'right' });
        state.doc.text('FWP / Invoice', colPositions.invoice + colWidths.invoice, state.y, { align: 'right' });
        state.y += 0.1;
        state.doc.setDrawColor(COLORS.LINE);
        state.doc.setLineWidth(0.01);
        state.doc.line(MARGIN, state.y, PAGE_WIDTH - MARGIN, state.y);
        state.y += lineHeight * 1.5;
    };
    
    drawHeader();

    state.doc.setFont(FONTS.HELVETICA, 'normal');
    items.forEach(item => {
        const descriptionLines = state.doc.splitTextToSize(item.description, colWidths.desc - 0.1);
        const rowHeight = descriptionLines.length * lineHeight + 0.15;

        if (state.y + rowHeight > PAGE_HEIGHT - MARGIN - FOOTER_HEIGHT) {
            state.addPage();
            drawHeader();
        }
        
        const rowY = state.y;
        state.doc.text(item.code, colPositions.code, rowY);
        state.doc.text(descriptionLines, colPositions.desc, rowY);
        state.doc.text(`$${item.msrp?.toLocaleString()}`, colPositions.msrp + colWidths.msrp, rowY, { align: 'right' });
        state.doc.text(`$${item.invoice?.toLocaleString()}`, colPositions.invoice + colWidths.invoice, rowY, { align: 'right' });

        state.y += rowHeight;
        state.doc.setDrawColor(241, 245, 249); // slate-100
        state.doc.line(MARGIN, state.y - 0.08, PAGE_WIDTH - MARGIN, state.y - 0.08);
    });
    
    state.y += 0.3; // Space after table
};

const drawTotals = (state: PdfState) => {
    state.checkPageBreak(1.5);
    const footerX = PAGE_WIDTH - MARGIN - 3.5;
    
    state.doc.setDrawColor(COLORS.HEADER_TEXT);
    state.doc.setLineWidth(0.02);
    state.doc.line(footerX, state.y, PAGE_WIDTH - MARGIN, state.y);
    state.y += 0.25;

    const printTotal = (label: string, value: number, isBold: boolean = false) => {
        state.doc.setFontSize(FONTS.SIZES.BODY);
        state.doc.setFont(FONTS.HELVETICA, isBold ? 'bold' : 'normal');
        state.doc.text(label, footerX, state.y);
        state.doc.text(`$${value?.toLocaleString()}`, PAGE_WIDTH - MARGIN, state.y, { align: 'right' });
        state.y += 0.25;
    };
    
    printTotal('Base MSRP:', state.data.totals.base_msrp);
    printTotal('Total Options:', state.data.totals.total_options);
    printTotal('Destination Charge:', state.data.totals.destination_charge);
    state.y += 0.05;
    state.doc.setDrawColor(COLORS.LINE);
    state.doc.setLineWidth(0.01);
    state.doc.line(footerX, state.y, PAGE_WIDTH - MARGIN, state.y);
    state.y += 0.2;
    
    state.doc.setFontSize(FONTS.SIZES.H1);
    printTotal('Total MSRP:', state.data.totals.total_msrp, true);
};

const drawPageNumbers = (doc: jsPDF) => {
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFont(FONTS.HELVETICA, 'normal');
        doc.setFontSize(FONTS.SIZES.SMALL);
        doc.setTextColor(COLORS.LIGHT_TEXT);
        doc.text(
            `Page ${i} of ${pageCount} | Generated: ${new Date().toLocaleDateString()}`,
            PAGE_WIDTH / 2,
            PAGE_HEIGHT - MARGIN / 2,
            { align: 'center' }
        );
    }
}

// --- MAIN GENERATOR ---
export const generateOrderPdf = (data: UnifiedData): Promise<Blob> => {
    return new Promise((resolve) => {
        const doc = new jsPDF({
            orientation: 'portrait',
            unit: 'in',
            format: 'legal',
        });
        
        const state = new PdfState(doc, data);

        drawDocumentHeader(state);
        drawNotes(state, "Header Notes", data.header_notes);
        drawVehicleDetails(state);

        drawTable(state, "Standard Equipment", data.standard_equipment);
        drawTable(state, "Packages", data.packages);
        drawTable(state, "Options", data.options);
        drawTable(state, "Paint / Seat / Trim", data.paint_seat_trim);

        drawNotes(state, "Footer Notes / Disclaimers", data.footer_notes);
        drawTotals(state);
        
        drawPageNumbers(doc);

        resolve(doc.output('blob'));
    });
};
