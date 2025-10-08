import React, { useState, useCallback } from 'react';
import { PriceOrderConfirmation, OptionsReport, UnifiedData, Equipment } from './types';
import { extractDataFromPdf } from './services/geminiService';
import { generateOrderPdf } from './services/pdfGenerator';
import { PriceOrderConfirmationSchema, OptionsReportSchema } from './constants';
import FileUpload from './components/FileUpload';
import DataEditor from './components/DataEditor';
import { DownloadIcon, LoaderIcon, ProcessIcon } from './components/Icons';

const App: React.FC = () => {
  const [priceOrderPdf, setPriceOrderPdf] = useState<File | null>(null);
  const [optionsReportPdf, setOptionsReportPdf] = useState<File | null>(null);
  const [mergedData, setMergedData] = useState<UnifiedData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);

  const handleProcessPdfs = useCallback(async () => {
    if (!priceOrderPdf || !optionsReportPdf) {
      setError('Please upload both PDF files to proceed.');
      return;
    }
    console.log("🚀 Kicking off PDF processing workflow...");
    console.time("Total PDF Processing Time");
    setIsLoading(true);
    setError(null);
    setMergedData(null);
    setPdfUrl(null);

    try {
      console.log("[1/3] 🧠 Starting parallel data extraction via Gemini. This is the longest step and may take up to a minute.");
      const [priceOrderData, optionsReportData] = await Promise.all([
        extractDataFromPdf<PriceOrderConfirmation>(priceOrderPdf, PriceOrderConfirmationSchema, "Extract data for Price Order Confirmation"),
        extractDataFromPdf<OptionsReport>(optionsReportPdf, OptionsReportSchema, "Extract data for Options Report"),
      ]);

      console.log("[2/3] ✅ Data extraction successful for both documents.");

      if (!priceOrderData || !optionsReportData) {
        throw new Error("Failed to extract data from one or both PDFs.");
      }
      
      console.log("[3/3] 🧩 Merging extracted data into a unified structure...");
      
      const standard_equipment = optionsReportData.sections.standard_equipment.items;

      // De-duplicate options to create a single, clean list
      const allOptions: Equipment[] = [...priceOrderData.options];
      const existingOptionCodes = new Set(priceOrderData.options.map(o => o.code));

      const additionalOptions = [
          ...optionsReportData.sections.optional_equipment.items,
          ...(optionsReportData.sections.fleet_options?.items || [])
      ];

      additionalOptions.forEach(option => {
          if (!existingOptionCodes.has(option.code)) {
              allOptions.push(option);
              existingOptionCodes.add(option.code);
          }
      });

      // Combine and de-duplicate header and footer notes
      const header_notes = [
        ...(priceOrderData.header_notes || []),
        ...(optionsReportData.header_notes || [])
      ].filter((note, index, self) => self.indexOf(note) === index && note.trim() !== "");
      
      const footer_notes = [
        ...(priceOrderData.footer_notes || []),
        ...(optionsReportData.footer_notes || [])
      ].filter((note, index, self) => self.indexOf(note) === index && note.trim() !== "");
      
      const unified: UnifiedData = {
        ...priceOrderData,
        standard_equipment: standard_equipment,
        options: allOptions,
        header_notes,
        footer_notes,
      };
      
      console.log("🎉 Data merged successfully. Ready for review and final PDF generation.");
      setMergedData(unified);

    } catch (err) {
      console.error("⛔ An error occurred during the PDF processing workflow:", err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred during processing.');
    } finally {
      setIsLoading(false);
      console.timeEnd("Total PDF Processing Time");
      console.log("🏁 PDF processing workflow finished.");
    }
  }, [priceOrderPdf, optionsReportPdf]);
  
  const handleGeneratePdf = useCallback(async () => {
    if (!mergedData) return;
    console.log("📄 Starting high-quality PDF generation...");
    console.time("PDF Generation Time");
    setIsLoading(true);
    setError(null);
    try {
        const pdfBlob = await generateOrderPdf(mergedData);
        const url = URL.createObjectURL(pdfBlob);
        setPdfUrl(url);
        console.log("✅ PDF generated successfully. Download link is now available.");

    } catch (err) {
        console.error("⛔ Failed to generate PDF:", err);
        setError("Could not generate the PDF. Please try again.");
    } finally {
        setIsLoading(false);
        console.timeEnd("PDF Generation Time");
        console.log("🏁 PDF generation finished.");
    }
  }, [mergedData]);


  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans">
      <header className="bg-white border-b border-slate-200">
        <div className="container mx-auto px-6 py-4">
          <h1 className="text-3xl font-bold text-slate-900">Vehicle Order Processor</h1>
          <p className="text-slate-500 mt-1">Automate PDF data extraction and document generation with AI.</p>
        </div>
      </header>
      
      <main className="container mx-auto px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <FileUpload
            title="Price Order Confirmation"
            onFileSelect={setPriceOrderPdf}
            file={priceOrderPdf}
            id="price-order-pdf"
          />
          <FileUpload
            title="Options Report"
            onFileSelect={setOptionsReportPdf}
            file={optionsReportPdf}
            id="options-report-pdf"
          />
        </div>

        <div className="mt-8 text-center">
          <button
            onClick={handleProcessPdfs}
            disabled={!priceOrderPdf || !optionsReportPdf || isLoading}
            className="inline-flex items-center justify-center bg-indigo-600 text-white font-semibold py-3 px-8 rounded-lg shadow-md hover:bg-indigo-700 disabled:bg-slate-400 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105"
          >
            {isLoading ? <LoaderIcon /> : <ProcessIcon />}
            <span className="ml-2">{isLoading ? 'Processing...' : 'Process PDFs'}</span>
          </button>
        </div>

        {error && (
          <div className="mt-6 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative" role="alert">
            <strong className="font-bold">Error: </strong>
            <span className="block sm:inline">{error}</span>
          </div>
        )}

        {mergedData && (
          <div className="mt-10 bg-white p-8 rounded-xl shadow-lg border border-slate-200">
            <h2 className="text-2xl font-bold mb-6 text-slate-800 border-b border-slate-200 pb-4">Extracted & Merged Data</h2>
            <DataEditor data={mergedData} setData={setMergedData} />

            <div className="mt-8 pt-6 border-t border-slate-200 flex flex-col sm:flex-row flex-wrap items-center justify-center gap-4">
                <button
                    onClick={handleGeneratePdf}
                    disabled={isLoading}
                    className="inline-flex items-center justify-center bg-emerald-600 text-white font-semibold py-3 px-8 rounded-lg shadow-md hover:bg-emerald-700 disabled:bg-gray-400 transition-colors duration-300 transform hover:scale-105"
                >
                    {isLoading ? <LoaderIcon /> : <DownloadIcon />}
                    <span className="ml-2">{isLoading ? 'Generating...' : 'Generate Final PDF'}</span>
                </button>
                {pdfUrl && (
                    <a
                        href={pdfUrl}
                        download={`Vehicle_Order_Summary_${mergedData.vehicle.vin}.pdf`}
                        className="inline-flex items-center justify-center bg-slate-700 text-white font-semibold py-3 px-8 rounded-lg shadow-md hover:bg-slate-800 transition-colors duration-300"
                    >
                        <DownloadIcon />
                        <span className="ml-2">Download Now</span>
                    </a>
                )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
