import React from 'react';

interface LoaderProps {
  message: string;
}

const Loader: React.FC<LoaderProps> = ({ message }) => {
  return (
    <div className="flex flex-col items-center justify-center p-16">
      <div className="relative w-20 h-20">
          <div className="absolute inset-0 border-[1px] border-amber-500/30 rounded-full"></div>
          <div className="absolute inset-0 border-t-[1px] border-amber-500 rounded-full animate-spin duration-1000"></div>
          <div className="absolute inset-4 border-[1px] border-amber-300/20 rounded-full animate-ping duration-[3s]"></div>
      </div>
      <p className="mt-8 text-amber-500/80 text-xs font-serif tracking-[0.2em] uppercase animate-pulse">{message || 'Processing frames...'}</p>
    </div>
  );
};

export default Loader;