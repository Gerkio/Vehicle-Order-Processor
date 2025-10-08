import React from 'react';
import type { UnifiedData, CommercialFan } from '../types';

interface DataEditorProps {
  data: UnifiedData;
  setData: React.Dispatch<React.SetStateAction<UnifiedData | null>>;
}

const DataEditor: React.FC<DataEditorProps> = ({ data, setData }) => {

  const handleFieldChange = <T, K extends keyof T>(
    object: T,
    field: K,
    value: T[K],
    path: string
  ) => {
    setData(prevData => {
        if (!prevData) return null;
        const newData = JSON.parse(JSON.stringify(prevData));
        let current = newData;
        const pathParts = path.split('.');
        for (let i = 0; i < pathParts.length - 1; i++) {
            current = current[pathParts[i]];
        }
        current[pathParts[pathParts.length - 1]][field] = value;
        return newData;
    });
  };
  
  const handleItemChange = (
    // FIX: By constraining `listName` to only the keys that are actually used and are guaranteed
    // to be arrays of `CommercialFan` compatible objects, we make the subsequent indexing safe.
    // The original `keyof UnifiedData` was too broad and included non-array types, causing the error.
    listName: 'standard_equipment' | 'packages' | 'options',
    index: number, 
    field: keyof CommercialFan, 
    value: any, 
  ) => {
     setData(prevData => {
        if (!prevData) return null;
        const newData = JSON.parse(JSON.stringify(prevData)) as UnifiedData;
        // The cast `as CommercialFan[]` is no longer needed because `listName` is now specific enough
        // for TypeScript to infer the correct array type.
        (newData[listName])[index][field] = value;
        return newData;
    });
  };

  return (
    <div className="space-y-8">
      {/* Vehicle Info */}
      <Section title="Vehicle Information">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <InputField label="VIN" value={data.vehicle.vin} onChange={(e) => handleFieldChange(data.vehicle, 'vin', e.target.value, 'vehicle')} />
          <InputField label="Year" value={String(data.vehicle.year)} onChange={(e) => handleFieldChange(data.vehicle, 'year', Number(e.target.value), 'vehicle')} type="number" />
          <InputField label="Make" value={data.vehicle.make} onChange={(e) => handleFieldChange(data.vehicle, 'make', e.target.value, 'vehicle')} />
          <InputField label="Model" value={data.vehicle.model} onChange={(e) => handleFieldChange(data.vehicle, 'model', e.target.value, 'vehicle')} />
          <InputField label="Exterior Color" value={data.vehicle.exterior_color} onChange={(e) => handleFieldChange(data.vehicle, 'exterior_color', e.target.value, 'vehicle')} />
          <InputField label="Interior Color" value={data.vehicle.interior_color} onChange={(e) => handleFieldChange(data.vehicle, 'interior_color', e.target.value, 'vehicle')} />
        </div>
      </Section>

      {/* Options & Packages */}
       <Section title="Standard Equipment">
         <OptionsTable items={data.standard_equipment} onUpdate={(idx, field, val) => handleItemChange('standard_equipment', idx, field, val)} />
      </Section>
      <Section title="Packages">
         <OptionsTable items={data.packages} onUpdate={(idx, field, val) => handleItemChange('packages', idx, field, val)} />
      </Section>
      <Section title="Options">
         <OptionsTable items={data.options} onUpdate={(idx, field, val) => handleItemChange('options', idx, field, val)} />
      </Section>
      
      {/* Notes Section */}
      {(data.header_notes?.length > 0 || data.footer_notes?.length > 0) && (
        <Section title="Document Notes">
            <div className="space-y-4">
                {data.header_notes && data.header_notes.length > 0 && <NotesEditor notes={data.header_notes} title="Header Notes" path="header_notes" setData={setData} />}
                {data.footer_notes && data.footer_notes.length > 0 && <NotesEditor notes={data.footer_notes} title="Footer Notes" path="footer_notes" setData={setData} />}
            </div>
        </Section>
      )}

      {/* Totals */}
      <Section title="Pricing Summary">
         <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <InputField label="Base MSRP" value={String(data.totals.base_msrp)} onChange={(e) => handleFieldChange(data.totals, 'base_msrp', Number(e.target.value), 'totals')} type="number" prefix="$" />
            <InputField label="Total Options" value={String(data.totals.total_options)} onChange={(e) => handleFieldChange(data.totals, 'total_options', Number(e.target.value), 'totals')} type="number" prefix="$" />
            <InputField label="Destination Charge" value={String(data.totals.destination_charge)} onChange={(e) => handleFieldChange(data.totals, 'destination_charge', Number(e.target.value), 'totals')} type="number" prefix="$" />
            <InputField label="Total MSRP" value={String(data.totals.total_msrp)} onChange={(e) => handleFieldChange(data.totals, 'total_msrp', Number(e.target.value), 'totals')} type="number" prefix="$" />
         </div>
      </Section>
    </div>
  );
};

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div>
        <h4 className="text-lg font-semibold text-slate-700 mb-3 pb-2 border-b border-slate-200">{title}</h4>
        {children}
    </div>
);

interface InputFieldProps {
    label: string;
    value: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    type?: string;
    prefix?: string;
}

const InputField: React.FC<InputFieldProps> = ({ label, value, onChange, type = 'text', prefix }) => (
    <div>
        <label className="block text-sm font-medium text-slate-600 mb-1">{label}</label>
        <div className="relative">
            {prefix && <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">{prefix}</span>}
            <input
                type={type}
                value={value}
                onChange={onChange}
                className={`w-full px-3 py-2 border border-slate-300 bg-slate-50 text-slate-800 rounded-md shadow-sm focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white transition ${prefix ? 'pl-7' : ''}`}
            />
        </div>
    </div>
);

const OptionsTable: React.FC<{ items: CommercialFan[], onUpdate: (index: number, field: keyof CommercialFan, value: any) => void }> = ({ items, onUpdate }) => (
    <div className="overflow-x-auto rounded-lg border border-slate-200">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-100">
                <tr>
                    <th className="px-3 py-2 text-left text-xs font-medium text-slate-500 uppercase tracking-wider w-1/6">Code</th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-slate-500 uppercase tracking-wider w-3/6">Description</th>
                    <th className="px-3 py-2 text-right text-xs font-medium text-slate-500 uppercase tracking-wider w-1/6">MSRP</th>
                    <th className="px-3 py-2 text-right text-xs font-medium text-slate-500 uppercase tracking-wider w-1/6">FWP/Invoice</th>
                </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
                {(items || []).map((item, index) => (
                    <tr key={`${item.code}-${index}`} className="odd:bg-white even:bg-slate-50">
                        <td className="px-1 py-0 whitespace-nowrap"><input type="text" value={item.code} onChange={(e) => onUpdate(index, 'code', e.target.value)} className="w-full border border-transparent p-1 bg-transparent hover:border-slate-300 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 rounded text-sm text-slate-800" /></td>
                        <td className="px-1 py-0"><input type="text" value={item.description} onChange={(e) => onUpdate(index, 'description', e.target.value)} className="w-full border border-transparent p-1 bg-transparent hover:border-slate-300 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 rounded text-sm text-slate-800" /></td>
                        <td className="px-1 py-0 text-right whitespace-nowrap"><input type="number" value={item.msrp} onChange={(e) => onUpdate(index, 'msrp', Number(e.target.value))} className="w-24 text-right border border-transparent p-1 bg-transparent hover:border-slate-300 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 rounded text-sm text-slate-800" /></td>
                        <td className="px-1 py-0 text-right whitespace-nowrap"><input type="number" value={item.invoice} onChange={(e) => onUpdate(index, 'invoice', Number(e.target.value))} className="w-24 text-right border border-transparent p-1 bg-transparent hover:border-slate-300 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 rounded text-sm text-slate-800" /></td>
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
);

interface NotesEditorProps {
    notes: string[];
    title: string;
    path: keyof UnifiedData;
    setData: React.Dispatch<React.SetStateAction<UnifiedData | null>>;
}

const NotesEditor: React.FC<NotesEditorProps> = ({ notes, title, path, setData }) => {
    const handleNoteChange = (index: number, value: string) => {
        setData(prevData => {
            if (!prevData) return null;
            const newData = JSON.parse(JSON.stringify(prevData));
            (newData[path] as string[])[index] = value;
            return newData;
        });
    };

    return (
        <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">{title}</label>
            <div className="space-y-2">
                {notes.map((note, index) => (
                    <textarea
                        key={index}
                        value={note}
                        onChange={(e) => handleNoteChange(index, e.target.value)}
                        rows={2}
                        className="w-full px-3 py-2 border border-slate-300 bg-slate-50 text-slate-800 rounded-md shadow-sm focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white transition text-sm"
                    />
                ))}
            </div>
        </div>
    );
};


export default DataEditor;