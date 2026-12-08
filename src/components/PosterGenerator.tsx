/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { Thought, Photo, Template } from '../types';
import { Download, Share2, Sparkles, RefreshCw, ZoomIn, ZoomOut, Move, Check, Image as ImageIcon } from 'lucide-react';
import * as htmlToImage from 'html-to-image';

interface PosterGeneratorProps {
  initialThought?: Thought | null;
  initialType?: 'morning' | 'night';
  thoughts: Thought[];
  photos: Photo[];
  templates: Template[];
  signature: string;
}

export const PosterGenerator: React.FC<PosterGeneratorProps> = ({
  initialThought,
  initialType = 'morning',
  thoughts,
  photos,
  templates,
  signature
}) => {
  const [posterType, setPosterType] = useState<'morning' | 'night'>(initialThought?.type || initialType);
  const [selectedThoughtText, setSelectedThoughtText] = useState<string>(
    initialThought?.text || thoughts.find(t => t.type === posterType)?.text || "हर सुबह एक नया अवसर है।"
  );
  
  // Selected photo
  const defaultPhoto = photos.find(p => p.isDefault) || photos[0];
  const [selectedPhotoId, setSelectedPhotoId] = useState<string>(defaultPhoto?.id || '');
  
  // Selected template
  const defaultTemplate = templates.find(t => t.type === posterType && t.isDefault) || templates.find(t => t.type === posterType) || templates[0];
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(defaultTemplate?.id || '');

  // Customizations
  const [customSignature, setCustomSignature] = useState(signature || "शिव कुमार सिंह");
  const [photoZoom, setPhotoZoom] = useState<number>(100);
  const [photoOffsetX, setPhotoOffsetX] = useState<number>(0);
  const [photoOffsetY, setPhotoOffsetY] = useState<number>(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);

  const posterRef = useRef<HTMLDivElement>(null);

  const activePhoto = photos.find(p => p.id === selectedPhotoId) || defaultPhoto;
  const activeTemplate = templates.find(t => t.id === selectedTemplateId) || defaultTemplate;

  const filteredThoughts = thoughts.filter(t => t.type === posterType);
  const filteredTemplates = templates.filter(t => t.type === posterType);

  // Handle Download PNG
  const handleDownloadPNG = async () => {
    if (!posterRef.current) return;
    setIsGenerating(true);
    try {
      const dataUrl = await htmlToImage.toPng(posterRef.current, { cacheBust: true, pixelRatio: 2 });
      const link = document.createElement('a');
      link.download = `shiv-kumar-singh-${posterType}-poster-${Date.now()}.png`;
      link.href = dataUrl;
      link.click();
      setDownloadSuccess('PNG Downloaded Successfully!');
      trackAction('download');
      setTimeout(() => setDownloadSuccess(null), 3000);
    } catch (err) {
      console.error('Error downloading PNG:', err);
      alert('Failed to generate image. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  // Handle Download JPG
  const handleDownloadJPG = async () => {
    if (!posterRef.current) return;
    setIsGenerating(true);
    try {
      const dataUrl = await htmlToImage.toJpeg(posterRef.current, { quality: 0.95, cacheBust: true, pixelRatio: 2 });
      const link = document.createElement('a');
      link.download = `shiv-kumar-singh-${posterType}-poster-${Date.now()}.jpg`;
      link.href = dataUrl;
      link.click();
      setDownloadSuccess('JPG Downloaded Successfully!');
      trackAction('download');
      setTimeout(() => setDownloadSuccess(null), 3000);
    } catch (err) {
      console.error('Error downloading JPG:', err);
      alert('Failed to generate image. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  // Handle WhatsApp Share
  const handleWhatsAppShare = () => {
    const text = `*${posterType === 'morning' ? '☀️ शुभ प्रभात (Good Morning)' : '🌙 शुभ रात्रि (Good Night)'}*\n\n"${selectedThoughtText}"\n\n— *${customSignature}*\n\n(Generated via Shiv Kumar Singh Daily Thoughts)`;
    const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
    window.open(whatsappUrl, '_blank');
    trackAction('share');
  };

  const trackAction = async (action: 'download' | 'share') => {
    try {
      await fetch('/api/user/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action })
      });
    } catch {}
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-sm mb-4">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Professional 9:16 HD Poster Studio</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-serif font-bold bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500 bg-clip-text text-transparent">
            डिजिटल पोस्टर जनरेटर (Poster Studio)
          </h1>
          <p className="text-slate-400 mt-2 text-sm sm:text-base">
            सुविचार, बैकग्राउंड टेम्पलेट और अपनी तस्वीर के साथ आकर्षक एचडी पोस्टर बनाएं।
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Controls Panel (Left 7 Cols) */}
          <div className="lg:col-span-7 bg-slate-900/90 border border-amber-500/20 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
            
            {/* 1. Switch Type: Morning / Night */}
            <div>
              <label className="block text-sm font-semibold text-amber-300 mb-3">1. ग्रीटिंग प्रकार (Greeting Type)</label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => {
                    setPosterType('morning');
                    const firstTpl = templates.find(t => t.type === 'morning');
                    if (firstTpl) setSelectedTemplateId(firstTpl.id);
                    const firstTh = thoughts.find(t => t.type === 'morning');
                    if (firstTh) setSelectedThoughtText(firstTh.text);
                  }}
                  className={`py-3 rounded-2xl font-medium text-sm flex items-center justify-center space-x-2 transition ${
                    posterType === 'morning'
                      ? 'bg-amber-500 text-slate-950 font-bold shadow-lg shadow-amber-500/30'
                      : 'bg-slate-950 border border-slate-800 text-slate-300 hover:border-amber-500/40'
                  }`}
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Good Morning (सुप्रभात)</span>
                </button>
                <button
                  onClick={() => {
                    setPosterType('night');
                    const firstTpl = templates.find(t => t.type === 'night');
                    if (firstTpl) setSelectedTemplateId(firstTpl.id);
                    const firstTh = thoughts.find(t => t.type === 'night');
                    if (firstTh) setSelectedThoughtText(firstTh.text);
                  }}
                  className={`py-3 rounded-2xl font-medium text-sm flex items-center justify-center space-x-2 transition ${
                    posterType === 'night'
                      ? 'bg-blue-600 text-white font-bold shadow-lg shadow-blue-500/30'
                      : 'bg-slate-950 border border-slate-800 text-slate-300 hover:border-blue-500/40'
                  }`}
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Good Night (शुभ रात्रि)</span>
                </button>
              </div>
            </div>

            {/* 2. Thought Selection & Custom Text */}
            <div>
              <label className="block text-sm font-semibold text-amber-300 mb-2">2. सुविचार (Thought & Message)</label>
              <select
                onChange={(e) => {
                  if (e.target.value) setSelectedThoughtText(e.target.value);
                }}
                className="w-full mb-3 px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-sm focus:outline-none focus:border-amber-500"
              >
                <option value="">-- प्रीसेट सुविचार चुनें (Select preset thought) --</option>
                {filteredThoughts.map(t => (
                  <option key={t.id} value={t.text}>[{t.category}] {t.text.substring(0, 60)}...</option>
                ))}
              </select>
              <textarea
                value={selectedThoughtText}
                onChange={(e) => setSelectedThoughtText(e.target.value)}
                rows={3}
                className="w-full px-4 py-3 bg-slate-950 border border-amber-500/30 rounded-2xl text-slate-100 text-sm focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20"
                placeholder="यहाँ अपना विचार लिखें..."
              ></textarea>
            </div>

            {/* 3. Template Selection */}
            <div>
              <label className="block text-sm font-semibold text-amber-300 mb-3">3. डिज़ाइन टेम्पलेट (Template & Background)</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {filteredTemplates.map(tpl => (
                  <div
                    key={tpl.id}
                    onClick={() => setSelectedTemplateId(tpl.id)}
                    className={`relative rounded-2xl p-3 border cursor-pointer transition flex flex-col justify-between h-24 overflow-hidden ${
                      selectedTemplateId === tpl.id
                        ? 'border-amber-400 ring-2 ring-amber-400/30 bg-amber-500/10'
                        : 'border-slate-800 bg-slate-950 hover:border-slate-700'
                    }`}
                  >
                    {tpl.bgImage && (
                      <div className="absolute inset-0 opacity-40 bg-cover bg-center" style={{ backgroundImage: `url(${tpl.bgImage})` }}></div>
                    )}
                    <div className="relative z-10 text-xs font-bold text-amber-200 truncate">{tpl.name}</div>
                    <div className="relative z-10 flex items-center justify-between">
                      <span className="text-[10px] text-slate-300 uppercase">{tpl.frameStyle}</span>
                      {selectedTemplateId === tpl.id && <Check className="w-4 h-4 text-amber-400" />}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 4. Photo Selection & Positioning */}
            <div>
              <label className="block text-sm font-semibold text-amber-300 mb-3">4. प्रोफ़ाइल फोटो और समायोजन (Photo & Position)</label>
              <div className="flex flex-wrap gap-3 mb-4">
                {photos.map(p => (
                  <div
                    key={p.id}
                    onClick={() => setSelectedPhotoId(p.id)}
                    className={`relative w-16 h-16 rounded-2xl overflow-hidden border-2 cursor-pointer transition ${
                      selectedPhotoId === p.id ? 'border-amber-400 scale-105 shadow-lg shadow-amber-400/20' : 'border-slate-800 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={p.url} alt={p.name} className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>

              {/* Zoom & Offset Sliders */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-950 p-4 rounded-2xl border border-slate-800">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Zoom: {photoZoom}%</label>
                  <input
                    type="range"
                    min="80"
                    max="180"
                    value={photoZoom}
                    onChange={(e) => setPhotoZoom(Number(e.target.value))}
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Offset X: {photoOffsetX}px</label>
                  <input
                    type="range"
                    min="-50"
                    max="50"
                    value={photoOffsetX}
                    onChange={(e) => setPhotoOffsetX(Number(e.target.value))}
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Offset Y: {photoOffsetY}px</label>
                  <input
                    type="range"
                    min="-50"
                    max="50"
                    value={photoOffsetY}
                    onChange={(e) => setPhotoOffsetY(Number(e.target.value))}
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                </div>
              </div>
            </div>

            {/* 5. Signature */}
            <div>
              <label className="block text-sm font-semibold text-amber-300 mb-2">5. हस्ताक्षर (Signature)</label>
              <input
                type="text"
                value={customSignature}
                onChange={(e) => setCustomSignature(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-amber-300 font-bold text-sm focus:outline-none focus:border-amber-400"
              />
            </div>

          </div>

          {/* Live Preview Panel (Right 5 Cols) */}
          <div className="lg:col-span-5 flex flex-col items-center">
            
            <div className="sticky top-28 w-full flex flex-col items-center">
              <span className="text-xs uppercase tracking-widest text-amber-400 font-semibold mb-3">Live 9:16 HD Preview</span>

              {/* Poster Container (9:16 Aspect Ratio) */}
              <div 
                ref={posterRef}
                className={`relative w-[320px] h-[568px] sm:w-[360px] sm:h-[640px] rounded-3xl overflow-hidden shadow-2xl border-4 border-amber-500/50 flex flex-col justify-between p-6 bg-gradient-to-br ${activeTemplate?.bgGradient || 'from-amber-950 to-slate-950'}`}
              >
                {/* Background Image if available */}
                {activeTemplate?.bgImage && (
                  <div className="absolute inset-0 bg-cover bg-center opacity-30 mix-blend-overlay pointer-events-none" style={{ backgroundImage: `url(${activeTemplate.bgImage})` }}></div>
                )}
                
                {/* Decorative Frame Elements */}
                <div className="absolute inset-3 border border-amber-400/30 rounded-2xl pointer-events-none"></div>

                {/* Top Header Badge */}
                <div className="relative z-10 text-center pt-2">
                  <div className="inline-block px-4 py-1 rounded-full bg-slate-950/70 border border-amber-400/40 text-amber-300 text-xs font-bold tracking-widest uppercase shadow-lg">
                    {posterType === 'morning' ? '☀️ सुप्रभात् • Good Morning' : '🌙 शुभ रात्रि • Good Night'}
                  </div>
                </div>

                {/* Center Content: Photo & Thought */}
                <div className="relative z-10 my-auto flex flex-col items-center text-center px-2">
                  
                  {/* Photo with natural appearance */}
                  {activePhoto && (
                    <div className="relative mb-6">
                      <div className="absolute -inset-2 bg-gradient-to-r from-amber-400 to-yellow-600 rounded-full blur-sm opacity-70 animate-pulse"></div>
                      <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-full p-1 bg-gradient-to-tr from-amber-300 via-yellow-400 to-amber-600 shadow-2xl overflow-hidden">
                        <img
                          src={activePhoto.url}
                          alt={activePhoto.name}
                          style={{
                            transform: `scale(${photoZoom / 100}) translate(${photoOffsetX}px, ${photoOffsetY}px)`,
                            transition: 'transform 0.1s ease-out'
                          }}
                          className="w-full h-full rounded-full object-cover bg-slate-900"
                        />
                      </div>
                    </div>
                  )}

                  {/* Thought Text */}
                  <div className="bg-slate-950/60 backdrop-blur-md p-5 rounded-2xl border border-amber-500/30 shadow-2xl max-w-sm">
                    <p className="text-amber-100 font-serif text-sm sm:text-base leading-relaxed font-medium">
                      "{selectedThoughtText}"
                    </p>
                  </div>

                </div>

                {/* Footer Signature */}
                <div className="relative z-10 text-center pb-2">
                  <p className="text-xs text-amber-300/80 italic">प्रेरक विचार एवं मार्गदर्शन</p>
                  <h3 className="text-base sm:text-lg font-bold font-serif text-amber-200 tracking-wider mt-0.5">
                    — {customSignature || "शिव कुमार सिंह"}
                  </h3>
                  <p className="text-[10px] text-slate-400 mt-1">हर सुबह नई सोच, हर रात नई सीख</p>
                </div>

              </div>

              {/* Action Buttons */}
              <div className="mt-6 w-full max-w-[360px] space-y-3">
                {downloadSuccess && (
                  <div className="p-3 bg-emerald-500/20 border border-emerald-500/50 rounded-xl text-emerald-300 text-xs text-center font-semibold animate-bounce">
                    {downloadSuccess}
                  </div>
                )}
                
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={handleDownloadPNG}
                    disabled={isGenerating}
                    className="py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-bold text-sm shadow-xl shadow-amber-500/20 flex items-center justify-center space-x-2 transition disabled:opacity-50"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download PNG</span>
                  </button>

                  <button
                    onClick={handleDownloadJPG}
                    disabled={isGenerating}
                    className="py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 border border-amber-500/40 text-amber-300 font-bold text-sm shadow-xl flex items-center justify-center space-x-2 transition disabled:opacity-50"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download JPG</span>
                  </button>
                </div>

                <button
                  onClick={handleWhatsAppShare}
                  className="w-full py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-xl shadow-emerald-600/30 flex items-center justify-center space-x-2 transition"
                >
                  <Share2 className="w-4 h-4" />
                  <span>Share on WhatsApp (व्हाट्सएप शेयर)</span>
                </button>
              </div>

            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
