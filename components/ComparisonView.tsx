import React, { useState } from 'react';
import { Download, Maximize2, ArrowLeftRight } from 'lucide-react';
import { Button } from './Button';
import { ImageFile } from '../types';

interface ComparisonViewProps {
  original: ImageFile;
  edited: ImageFile | null;
  isProcessing: boolean;
}

export const ComparisonView: React.FC<ComparisonViewProps> = ({ original, edited, isProcessing }) => {
  const [showOriginal, setShowOriginal] = useState(false);

  // Helper to construct data URI
  const getSrc = (img: ImageFile) => `data:${img.mimeType};base64,${img.data}`;

  const handleDownload = () => {
    if (!edited) return;
    const link = document.createElement('a');
    link.href = getSrc(edited);
    link.download = `edited-${edited.name}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // If we have an edited image, we show the toggle view
  // If we only have original (or processing), we just show original with a loader overlay
  
  const currentImage = (edited && !showOriginal) ? edited : original;
  const isShowingEdited = !!edited && !showOriginal;

  return (
    <div className="relative w-full h-full min-h-[400px] bg-slate-950/50 rounded-xl overflow-hidden border border-slate-800 flex flex-col">
      
      {/* Toolbar */}
      <div className="absolute top-4 right-4 z-20 flex space-x-2">
        {edited && (
          <Button
            size="sm"
            variant="secondary"
            className="backdrop-blur-md bg-slate-900/80"
            onMouseDown={() => setShowOriginal(true)}
            onMouseUp={() => setShowOriginal(false)}
            onMouseLeave={() => setShowOriginal(false)}
            title="Hold to see original"
            icon={<ArrowLeftRight size={14} />}
          >
            Hold for Original
          </Button>
        )}
        
        {edited && (
          <Button
            size="sm"
            variant="primary"
            onClick={handleDownload}
            icon={<Download size={14} />}
          >
            Download
          </Button>
        )}
      </div>

      {/* Label Tag */}
      <div className="absolute top-4 left-4 z-20">
         <span className={`
           px-3 py-1 rounded-full text-xs font-semibold tracking-wide uppercase backdrop-blur-md border shadow-xl
           ${isShowingEdited ? 'bg-indigo-500/20 border-indigo-500/30 text-indigo-300' : 'bg-slate-800/80 border-slate-700 text-slate-300'}
         `}>
           {isShowingEdited ? 'Edited Version' : 'Original Image'}
         </span>
      </div>

      {/* Image Container */}
      <div className="flex-1 relative flex items-center justify-center p-4">
        {/* Background grid pattern for transparency */}
        <div className="absolute inset-0 z-0 opacity-20"
             style={{
               backgroundImage: 'radial-gradient(#475569 1px, transparent 1px)',
               backgroundSize: '20px 20px'
             }}
        ></div>

        <img 
          src={getSrc(currentImage)} 
          alt="Workspace" 
          className="max-w-full max-h-[600px] object-contain relative z-10 rounded-lg shadow-2xl transition-all duration-300"
        />

        {isProcessing && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-slate-900/60 backdrop-blur-sm">
             <div className="relative">
               <div className="w-16 h-16 border-4 border-slate-600 border-t-indigo-500 rounded-full animate-spin"></div>
               <div className="absolute inset-0 flex items-center justify-center">
                 <Maximize2 size={20} className="text-indigo-400 animate-pulse" />
               </div>
             </div>
             <p className="mt-4 text-indigo-200 font-medium animate-pulse">Gemini is working its magic...</p>
          </div>
        )}
      </div>
    </div>
  );
};