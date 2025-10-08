import React, { useCallback } from 'react';
import { UploadIcon } from './Icons';

interface FileUploadProps {
  title: string;
  onFileSelect: (file: File | null) => void;
  file: File | null;
  id: string;
}

const FileUpload: React.FC<FileUploadProps> = ({ title, onFileSelect, file, id }) => {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFileSelect(e.target.files[0]);
    } else {
      onFileSelect(null);
    }
  };

  const handleDragOver = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        onFileSelect(e.dataTransfer.files[0]);
    }
  }, [onFileSelect]);

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg border border-slate-200">
      <h3 className="text-xl font-semibold text-slate-800 mb-4">{title}</h3>
      <label
        htmlFor={id}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        className="flex justify-center w-full h-32 px-4 transition-all duration-300 bg-slate-50 border-2 border-slate-300 border-dashed rounded-md appearance-none cursor-pointer hover:border-indigo-400 hover:bg-slate-100 focus:outline-none"
      >
        <span className="flex items-center space-x-2">
          <UploadIcon />
          <span className="font-medium text-slate-600">
            {file ? file.name : 'Drop files to Attach, or '}
            <span className="text-indigo-600 underline">{file ? 'change' : 'browse'}</span>
          </span>
        </span>
        <input
          id={id}
          type="file"
          accept=".pdf"
          onChange={handleFileChange}
          className="hidden"
        />
      </label>
    </div>
  );
};

export default FileUpload;