import React, { useState, useRef } from 'react';
import { X, Loader2, Sparkles, Upload, Camera } from 'lucide-react';
import { DiaryEntry } from '../types';
import { generateDiaryEntry } from '../services/geminiService';

interface DiaryModalProps {
  onClose: () => void;
  isOpen: boolean;
  selectedEntry: DiaryEntry | null;
  onSave?: (entry: Omit<DiaryEntry, 'id' | 'position' | 'rotation'>) => void;
}

export const DiaryModal: React.FC<DiaryModalProps> = ({ onClose, isOpen, selectedEntry, onSave }) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [notes, setNotes] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!imagePreview) return;
    
    setIsGenerating(true);
    // Strip data:image/...;base64, prefix for API
    const base64Data = imagePreview.split(',')[1];
    
    const result = await generateDiaryEntry(base64Data, notes);
    setTitle(result.title);
    setContent(result.content);
    setIsGenerating(false);
  };

  const handleSave = () => {
    if (onSave && imagePreview && title && content) {
      onSave({
        title,
        content,
        imageUrl: imagePreview,
        date: new Date().toLocaleDateString()
      });
      onClose();
      // Reset form
      setTitle('');
      setContent('');
      setImagePreview(null);
      setNotes('');
    }
  };

  // View Mode
  if (selectedEntry) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
        <div className="relative w-full max-w-lg bg-white/30 backdrop-blur-xl border border-white/40 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] text-slate-800">
           {/* Glass Reflection effect */}
           <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/20 to-transparent pointer-events-none" />
           
           <button 
             onClick={onClose}
             className="absolute top-4 right-4 p-2 bg-white/40 hover:bg-white/60 rounded-full transition-colors z-10"
           >
             <X size={20} className="text-slate-700" />
           </button>

           <div className="h-64 w-full bg-black/5 flex items-center justify-center relative overflow-hidden">
              <img src={selectedEntry.imageUrl} alt={selectedEntry.title} className="w-full h-full object-cover" />
           </div>

           <div className="p-8 overflow-y-auto">
             <div className="flex justify-between items-end mb-4 border-b border-white/30 pb-2">
               <h2 className="text-3xl font-serif italic text-slate-900">{selectedEntry.title}</h2>
               <span className="text-sm text-slate-600 font-medium mb-1">{selectedEntry.date}</span>
             </div>
             <p className="text-lg leading-relaxed font-light text-slate-800 whitespace-pre-line font-serif">
               {selectedEntry.content}
             </p>
           </div>
        </div>
      </div>
    );
  }

  // Create Mode
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="relative w-full max-w-lg bg-white/60 backdrop-blur-2xl border border-white/60 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
         
         <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-b from-white/40 to-transparent pointer-events-none" />
         
         <div className="flex justify-between items-center p-6 border-b border-white/30">
            <h2 className="text-2xl font-serif text-slate-800">New Memory</h2>
            <button 
              onClick={onClose}
              className="p-2 bg-white/40 hover:bg-white/60 rounded-full transition-colors"
            >
              <X size={20} />
            </button>
         </div>

         <div className="p-6 overflow-y-auto space-y-6">
            
            {/* Image Upload Area */}
            <div 
              className={`relative w-full h-48 rounded-2xl border-2 border-dashed border-slate-300 flex flex-col items-center justify-center cursor-pointer transition-all hover:border-blue-400 hover:bg-blue-50/30 overflow-hidden group ${imagePreview ? 'border-none' : ''}`}
              onClick={() => fileInputRef.current?.click()}
            >
              {imagePreview ? (
                <>
                  <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                    <span className="flex items-center gap-2"><Upload size={18} /> Change Photo</span>
                  </div>
                </>
              ) : (
                <div className="text-center text-slate-500">
                  <Camera className="mx-auto mb-2 opacity-50" size={32} />
                  <p className="text-sm font-medium">Click to upload a photo</p>
                </div>
              )}
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*"
                onChange={handleFileChange}
              />
            </div>

            {/* AI Generator Controls */}
            {imagePreview && (
              <div className="bg-blue-50/50 rounded-xl p-4 border border-blue-100">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                  Add Context (Optional)
                </label>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    value={notes} 
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="E.g., Walking on the beach at sunset..."
                    className="flex-1 bg-white/80 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
                  />
                  <button 
                    onClick={handleGenerate}
                    disabled={isGenerating}
                    className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 hover:shadow-lg hover:shadow-indigo-500/30 transition-all disabled:opacity-70"
                  >
                    {isGenerating ? <Loader2 className="animate-spin" size={16} /> : <Sparkles size={16} />}
                    {isGenerating ? 'Writing...' : 'AI Write'}
                  </button>
                </div>
              </div>
            )}

            {/* Manual Edit Fields */}
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Title</label>
                <input 
                  type="text" 
                  value={title} 
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 font-serif text-lg focus:outline-none focus:ring-2 focus:ring-blue-300 placeholder-slate-400"
                  placeholder="Title of your memory"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Entry</label>
                <textarea 
                  value={content} 
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full bg-white/50 border border-white/60 rounded-xl px-4 py-3 font-serif text-base focus:outline-none focus:ring-2 focus:ring-blue-300 min-h-[120px] placeholder-slate-400"
                  placeholder="What happened today?"
                />
              </div>
            </div>

         </div>

         <div className="p-6 pt-2">
            <button 
              onClick={handleSave}
              disabled={!title || !content || !imagePreview}
              className="w-full bg-slate-900 text-white py-3 rounded-xl font-medium hover:bg-slate-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-xl shadow-slate-900/10"
            >
              Save Memory
            </button>
         </div>

      </div>
    </div>
  );
};
