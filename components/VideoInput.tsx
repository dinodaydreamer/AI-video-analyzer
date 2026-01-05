import React, { useState, useCallback } from 'react';
import { UploadIcon, SparklesIcon } from './Icons';

interface VideoInputProps {
  onFileSelect: (file: File) => void;
  onAnalyze: () => void;
}

const VideoInput: React.FC<VideoInputProps> = ({ onFileSelect, onAnalyze }) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (files: FileList | null) => {
    if (files && files.length > 0) {
      const file = files[0];
      if (file.type.startsWith('video/')) {
        setSelectedFile(file);
        onFileSelect(file);
      } else {
        alert('Vui lòng chọn một tệp video hợp lệ.');
      }
    }
  };

  const onDragEnter = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const onDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const onDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const onDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleFileChange(e.dataTransfer.files);
  }, [handleFileChange]);

  return (
    <div className="flex flex-col items-center justify-center w-full py-8">
      <div
        onDragEnter={onDragEnter}
        onDragLeave={onDragLeave}
        onDragOver={onDragOver}
        onDrop={onDrop}
        className={`w-full p-16 border border-dashed rounded-sm transition-all duration-500 bg-neutral-900/20 backdrop-blur-sm ${
          isDragging 
            ? 'border-amber-400 bg-amber-900/10 shadow-[0_0_40px_rgba(245,158,11,0.1)]' 
            : 'border-neutral-700 hover:border-amber-500/30 hover:bg-neutral-800/30'
        }`}
      >
        <input
          type="file"
          id="video-upload"
          className="hidden"
          accept="video/*"
          onChange={(e) => handleFileChange(e.target.files)}
        />
        <label htmlFor="video-upload" className="flex flex-col items-center justify-center cursor-pointer group">
          <div className={`p-5 rounded-full mb-6 transition-all duration-500 ${selectedFile ? 'bg-amber-500 text-black' : 'bg-neutral-800 border border-neutral-700 text-neutral-400 group-hover:border-amber-500 group-hover:text-amber-500'}`}>
             <UploadIcon className="w-8 h-8" />
          </div>
          <p className="text-2xl font-serif tracking-widest text-neutral-200 mb-3 group-hover:text-amber-500 transition-colors">
            {selectedFile ? 'Footage Loaded' : 'Upload Footage'}
          </p>
          {selectedFile ? (
            <span className="text-amber-500 font-mono mt-2 text-xs border-b border-amber-500/30 pb-1 tracking-wider uppercase">{selectedFile.name}</span>
          ) : (
            <p className="text-neutral-600 text-[10px] uppercase tracking-[0.2em]">Drop MP4, MOV, AVI here</p>
          )}
        </label>
      </div>

      <button
        onClick={onAnalyze}
        disabled={!selectedFile}
        className="mt-12 group relative w-full sm:w-auto overflow-hidden bg-transparent border border-amber-600 text-amber-500 font-bold py-4 px-12 rounded-sm disabled:opacity-30 disabled:cursor-not-allowed disabled:border-neutral-800 disabled:text-neutral-600 transition-all duration-500"
      >
        <div className="absolute inset-0 w-full h-full bg-amber-500/0 group-hover:bg-amber-500 transition-all duration-300"></div>
        <span className="relative z-10 flex items-center justify-center gap-3 tracking-[0.25em] uppercase text-xs group-hover:text-black transition-colors duration-300">
          <SparklesIcon className="w-4 h-4"/>
          Analyze Scene
        </span>
      </button>
    </div>
  );
};

export default VideoInput;