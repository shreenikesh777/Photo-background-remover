import React, { useState } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { ComparisonView } from './components/ComparisonView';
import { Button } from './components/Button';
import { editImageWithGemini } from './services/geminiService';
import { ImageFile, AppState } from './types';
import { Sparkles, Wand2, Trash2, RefreshCw, Command, Eraser, Aperture, Layers } from 'lucide-react';

const SUGGESTED_PROMPTS = [
  { text: "Remove the background", icon: <Eraser size={14} /> },
  { text: "Add a warm vintage filter", icon: <Aperture size={14} /> },
  { text: "Make it look like a studio product shot", icon: <Layers size={14} /> },
  { text: "Change the background to a marble table", icon: <Wand2 size={14} /> },
];

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [originalImage, setOriginalImage] = useState<ImageFile | null>(null);
  const [editedImage, setEditedImage] = useState<ImageFile | null>(null);
  const [prompt, setPrompt] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleImageSelected = (base64: string, mimeType: string, fileName: string) => {
    const newImage: ImageFile = {
      id: Date.now().toString(),
      data: base64,
      mimeType,
      name: fileName,
    };
    setOriginalImage(newImage);
    setEditedImage(null);
    setAppState(AppState.IDLE);
    setError(null);
  };

  const handleReset = () => {
    setOriginalImage(null);
    setEditedImage(null);
    setPrompt('');
    setAppState(AppState.IDLE);
    setError(null);
  };

  const handleEdit = async () => {
    if (!originalImage || !prompt.trim()) return;

    setAppState(AppState.EDITING);
    setError(null);

    // If we have an edited image already, we act on the *edited* image for the next step, 
    // effectively chaining edits. Or should we always edit the original?
    // For a "cleanup" workflow, chaining usually makes sense.
    // Let's edit the currently visible image (which is editedImage if exists, else original).
    const sourceImage = editedImage || originalImage;

    try {
      const result = await editImageWithGemini(sourceImage.data, sourceImage.mimeType, prompt);
      
      if (result) {
        setEditedImage({
          id: Date.now().toString(),
          data: result.imageData,
          mimeType: result.mimeType,
          name: `edited-${sourceImage.name}`
        });
        setAppState(AppState.SUCCESS);
      } else {
        setError("The model didn't return an image. It might have refused the request or only returned text.");
        setAppState(AppState.ERROR);
      }
    } catch (err: any) {
      setError(err.message || "Something went wrong while communicating with Gemini.");
      setAppState(AppState.ERROR);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleEdit();
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 selection:bg-indigo-500/30">
      
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-indigo-600 rounded-lg">
               <Sparkles className="text-white h-5 w-5" />
            </div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
              ProductStudio AI
            </h1>
          </div>
          <div className="text-sm text-slate-500 font-medium hidden sm:block">
            Powered by Gemini 2.5 Flash
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Error Banner */}
        {error && (
          <div className="mb-6 p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-red-200 flex items-center justify-between animate-in slide-in-from-top-2">
            <div className="flex items-center">
              <span className="mr-2">⚠️</span>
              {error}
            </div>
            <button onClick={() => setError(null)} className="text-red-400 hover:text-red-300">
              Dismiss
            </button>
          </div>
        )}

        {!originalImage ? (
          // Empty State - Upload
          <div className="max-w-3xl mx-auto mt-12 space-y-8">
            <div className="text-center space-y-4">
              <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white">
                Professional Image Editing <br/>
                <span className="text-indigo-500">Just by asking.</span>
              </h2>
              <p className="text-lg text-slate-400 max-w-2xl mx-auto">
                Upload your product photos and let Gemini clean them up, remove backgrounds, or style them creatively.
              </p>
            </div>
            
            <ImageUploader onImageSelected={handleImageSelected} />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-8 text-center">
               <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                 <Eraser className="w-8 h-8 text-indigo-400 mx-auto mb-3" />
                 <h3 className="font-semibold text-white mb-1">Cleanup</h3>
                 <p className="text-sm text-slate-400">Remove unwanted objects or backgrounds instantly.</p>
               </div>
               <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                 <Aperture className="w-8 h-8 text-pink-400 mx-auto mb-3" />
                 <h3 className="font-semibold text-white mb-1">Filters</h3>
                 <p className="text-sm text-slate-400">Apply professional color grading and styles.</p>
               </div>
               <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                 <Layers className="w-8 h-8 text-emerald-400 mx-auto mb-3" />
                 <h3 className="font-semibold text-white mb-1">Restyle</h3>
                 <p className="text-sm text-slate-400">Change materials or settings with a text prompt.</p>
               </div>
            </div>
          </div>
        ) : (
          // Editor State
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-[calc(100vh-140px)] min-h-[600px]">
            
            {/* Left Column: Image View */}
            <div className="lg:col-span-2 flex flex-col h-full space-y-4">
              <div className="flex-1 min-h-0">
                <ComparisonView 
                  original={originalImage} 
                  edited={editedImage} 
                  isProcessing={appState === AppState.EDITING} 
                />
              </div>
            </div>

            {/* Right Column: Controls */}
            <div className="flex flex-col h-full bg-slate-900 rounded-xl border border-slate-800 p-6 shadow-xl">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-white flex items-center">
                  <Command className="mr-2 h-4 w-4 text-indigo-400" />
                  Editor Command
                </h3>
                <Button variant="ghost" size="sm" onClick={handleReset} icon={<Trash2 size={14} />}>
                  Start Over
                </Button>
              </div>

              <div className="space-y-6 flex-1 overflow-y-auto pr-2 custom-scrollbar">
                
                {/* Prompt Input */}
                <div className="space-y-3">
                  <label className="block text-sm font-medium text-slate-400">
                    What would you like to do?
                  </label>
                  <div className="relative">
                    <textarea
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder="e.g., Remove the background..."
                      className="w-full h-32 bg-slate-950 border border-slate-700 rounded-lg p-3 text-slate-200 placeholder:text-slate-600 focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none transition-all"
                      disabled={appState === AppState.EDITING}
                    />
                    <div className="absolute bottom-3 right-3 text-xs text-slate-600">
                      {prompt.length} chars
                    </div>
                  </div>
                  
                  <Button 
                    className="w-full" 
                    onClick={handleEdit}
                    disabled={!prompt.trim() || appState === AppState.EDITING}
                    isLoading={appState === AppState.EDITING}
                    icon={<Wand2 size={16} />}
                  >
                    {appState === AppState.EDITING ? 'Processing...' : 'Generate Edit'}
                  </Button>
                </div>

                {/* Suggestions */}
                <div className="space-y-3">
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Quick Actions
                  </label>
                  <div className="grid grid-cols-1 gap-2">
                    {SUGGESTED_PROMPTS.map((suggestion, idx) => (
                      <button
                        key={idx}
                        onClick={() => setPrompt(suggestion.text)}
                        className="flex items-center w-full p-3 text-left text-sm text-slate-300 bg-slate-800/50 hover:bg-slate-800 border border-slate-700/50 hover:border-slate-600 rounded-lg transition-all group"
                      >
                        <span className="p-2 bg-slate-900 rounded-md text-slate-400 group-hover:text-indigo-400 mr-3 transition-colors">
                          {suggestion.icon}
                        </span>
                        {suggestion.text}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Tips */}
                <div className="bg-indigo-900/20 border border-indigo-500/20 rounded-lg p-4">
                   <h4 className="text-indigo-300 text-sm font-medium mb-1 flex items-center">
                     <Sparkles size={12} className="mr-2" /> 
                     Pro Tip
                   </h4>
                   <p className="text-xs text-indigo-200/70">
                     Be specific about what you want to change. "Remove background" works best for products. For style changes, describe the lighting or texture.
                   </p>
                </div>

                {/* History/Undo placeholder (could be expanded) */}
                {editedImage && (
                   <div className="pt-4 border-t border-slate-800">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="w-full text-slate-500 hover:text-slate-300"
                        onClick={() => {
                          setEditedImage(null);
                          setPrompt('');
                        }}
                        icon={<RefreshCw size={14} />}
                      >
                        Undo Last Edit
                      </Button>
                   </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;