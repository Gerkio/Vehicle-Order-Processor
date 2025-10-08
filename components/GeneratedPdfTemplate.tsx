import React, { forwardRef } from 'react';
import type { UnifiedData, CommercialFan } from '../types';

interface GeneratedPdfTemplateProps {
    data: UnifiedData;
}

const GeneratedPdfTemplate = forwardRef<HTMLDivElement, GeneratedPdfTemplateProps>(({ data }, ref) => {
    
    const renderTable = (title: string, items: CommercialFan[]) => {
        if (!items || items.length === 0) return null;
        return (
            <div className="mb-6" style={{ breakInside: 'avoid' }}>
                <h3 className="text-base font-bold text-black bg-slate-100 p-2 rounded-t-md border-b">{title}</h3>
                <table className="w-full text-xs">
                    <thead>
                        <tr className="border-b border-slate-200">
                            <th className="p-2 text-left font-semibold w-1/6">Code</th>
                            <th className="p-2 text-left font-semibold w-3/6">Description</th>
                            <th className="p-2 text-right font-semibold w-1/6">MSRP</th>
                            <th className="p-2 text-right font-semibold w-1/6">FWP/Invoice</th>
                        </tr>
                    </thead>
                    <tbody>
                        {items.map((item, index) => (
                            <tr key={`${item.code}-${index}`} className="border-b border-slate-200 last:border-b-0">
                                <td className="p-2 align-top">{item.code}</td>
                                <td className="p-2 align-top">{item.description}</td>
                                <td className="p-2 text-right align-top">${item.msrp?.toLocaleString()}</td>
                                <td className="p-2 text-right align-top">${item.invoice?.toLocaleString()}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        );
    };

    const renderNotes = (title: string, notes: string[] | undefined) => {
        if (!notes || notes.length === 0) return null;
        return (
            <div className="mt-4 p-3 bg-slate-50 rounded-md border text-xs" style={{ breakInside: 'avoid' }}>
                <h4 className="font-bold mb-2">{title}</h4>
                <ul className="list-disc list-inside">
                    {notes.map((note, index) => <li key={index} className="mb-1">{note}</li>)}
                </ul>
            </div>
        );
    };
    
    return (
        // Width is set to ~7 inches at 96dpi to fit within a standard page with 0.75" margins
        <div ref={ref} className="bg-white p-12 text-black" style={{ width: '672px', fontFamily: 'sans-serif' }}>
            {renderNotes("Header Notes", data.header_notes)}
            <header className="flex justify-between items-start pt-4 pb-4 border-b-2 border-black">
                <div>
                    <h1 className="text-3xl font-bold">Vehicle Order Summary</h1>
                    <p className="text-sm">Order #{data.metadata.order_number}</p>
                </div>
                <div className="text-right text-xs">
                    <p className="font-semibold text-sm">{data.dealer.name}</p>
                    <p>{data.dealer.address}</p>
                    <p>Dealer Code: {data.dealer.code}</p>
                </div>
            </header>

            <section className="mt-6">
                <h2 className="text-lg font-bold mb-3">Vehicle Details</h2>
                <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm p-3 bg-slate-50 rounded-md border">
                    <div><strong>VIN:</strong> {data.vehicle.vin}</div>
                    <div><strong>Model:</strong> {data.vehicle.year} {data.vehicle.make} {data.vehicle.model}</div>
                    <div><strong>Exterior:</strong> {data.vehicle.exterior_color}</div>
                    <div><strong>Interior:</strong> {data.vehicle.interior_color}</div>
                    <div><strong>Order Date:</strong> {data.metadata.order_date}</div>
                    <div><strong>Order Type:</strong> {data.order_details.order_type} (Priority {data.order_details.priority})</div>
                </div>
            </section>

            <section className="mt-8">
                 {renderTable("Standard Equipment", data.standard_equipment)}
                 {renderTable("Packages", data.packages)}
                 {renderTable("Options", data.options)}
                 {renderTable("Paint / Seat / Trim", data.paint_seat_trim)}
            </section>

            {renderNotes("Footer Notes / Disclaimers", data.footer_notes)}
            
            <footer className="mt-8 pt-4 border-t-2 border-black flex justify-end" style={{ breakInside: 'avoid' }}>
                <div className="w-2/5 text-sm">
                    <div className="flex justify-between py-1">
                        <span className="font-semibold">Base MSRP:</span>
                        <span>${data.totals.base_msrp?.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between py-1">
                        <span className="font-semibold">Total Options:</span>
                        <span>${data.totals.total_options?.toLocaleString()}</span>
                    </div>
                     <div className="flex justify-between py-1 border-b">
                        <span className="font-semibold">Destination Charge:</span>
                        <span>${data.totals.destination_charge?.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between py-2 mt-1">
                        <span className="font-bold text-base">Total MSRP:</span>
                        <span className="font-bold text-base">${data.totals.total_msrp?.toLocaleString()}</span>
                    </div>
                </div>
            </footer>
        </div>
    );
});

GeneratedPdfTemplate.displayName = 'GeneratedPdfTemplate';

export default GeneratedPdfTemplate;
