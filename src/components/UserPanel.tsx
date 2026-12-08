/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Thought, Photo, Template } from '../types';
import { Sun, Moon, Search, Heart, Share2, Sparkles, Download, Copy, Check, Quote } from 'lucide-react';

interface UserPanelProps {
  tab: 'home' | 'night' | 'favorites';
  thoughts: Thought[];
  photos: Photo[];
  templates: Template[];
  onSelectThoughtForGenerator: (thought: Thought, type: 'morning' | 'night') => void;
  signature: string;
}

const CATEGORIES = [
  'All',
  'Motivation',
  'Success',
  'Life Lessons',
  'Spirituality',
  'Positive Thinking',
  'Relationships',
  'Discipline',
  'Inspirational Thoughts'
];

export const UserPanel: React.FC<UserPanelProps> = ({
  tab,
  thoughts,
  photos,
  templates,
  onSelectThoughtForGenerator,
  signature
}) => {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('shiv_favorites');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filterType = tab === 'night' ? 'night' : 'morning';

  const filteredThoughts = thoughts.filter((t) => {
    if (tab === 'favorites') {
      return favorites.includes(t.id);
    }
    if (t.type !== filterType) return false;
    if (selectedCategory !== 'All' && t.category !== selectedCategory) return false;
    if (searchQuery && !t.text.toLowerCase().includes(searchQuery.toLowerCase()) && !t.category.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    return true;
  });

  const toggleFavorite = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    let updated;
    if (favorites.includes(id)) {
      updated = favorites.filter((f) => f !== id);
    } else {
      updated = [...favorites, id];
    }
    setFavorites(updated);
    try {
      localStorage.setItem('shiv_favorites', JSON.stringify(updated));
    } catch {}
  };

  const copyText = (text: string, id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(`${text}\n\n- ${signature}`);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const defaultPhoto = photos.find(p => p.isDefault) || photos[0];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-20">
      
      {/* Hero Banner */}
      <div className="relative overflow-hidden bg-gradient-to-b from-slate-900 via-slate-950 to-slate-950 border-b border-amber-500/20 py-16 px-4 sm:px-6 lg:px-8">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#d4af37_1px,transparent_1px)] [background-size:16px_16px]"></div>
        
        <div className="max-w-5xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-sm mb-6 animate-fade-in">
            {tab === 'night' ? <Moon className="w-4 h-4 text-blue-400" /> : <Sun className="w-4 h-4 text-amber-400" />}
            <span className="font-medium tracking-wide">
              {tab === 'night' ? 'शुभ रात्रि • Good Night Thoughts & Learnings' : 'शुभ प्रभात • Daily Thoughts & Inspiration'}
            </span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight font-serif bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500 bg-clip-text text-transparent mb-4">
            {tab === 'night' ? 'हर रात नई सीख' : 'हर सुबह नई सोच'}
          </h1>
          <p className="text-lg sm:text-xl text-slate-300 max-w-2xl mx-auto font-light leading-relaxed">
            {tab === 'night' 
              ? 'सुकून भरी रात के लिए अनमोल विचार, जीवन के पाठ और प्रेरणादायक संदेश।' 
              : 'दिन की शुरुआत सकारात्मक ऊर्जा, प्रेरणा और सफलता के विचारों के साथ करें।'}
          </p>

          {/* Search Bar */}
          <div className="mt-8 max-w-xl mx-auto relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-amber-400/60" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="सुविचार या श्रेणी खोजें (Search thoughts)..."
              className="w-full pl-12 pr-4 py-4 bg-slate-900/90 border border-amber-500/30 rounded-2xl text-slate-100 placeholder-slate-400 focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 shadow-xl transition"
            />
          </div>

          {/* Categories Filter */}
          {tab !== 'favorites' && (
            <div className="mt-6 flex flex-wrap justify-center gap-2 max-w-4xl mx-auto">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-all ${
                    selectedCategory === cat
                      ? 'bg-amber-500 text-slate-950 font-bold shadow-lg shadow-amber-500/30 scale-105'
                      : 'bg-slate-900/80 border border-slate-800 text-slate-300 hover:border-amber-500/40 hover:text-amber-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

        </div>
      </div>

      {/* Main Thoughts Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        {filteredThoughts.length === 0 ? (
          <div className="text-center py-20 bg-slate-900/40 rounded-3xl border border-slate-800/80 p-8">
            <Quote className="w-16 h-16 text-amber-500/30 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-amber-200 mb-2">कोई सुविचार नहीं मिला</h3>
            <p className="text-slate-400 text-sm max-w-md mx-auto">
              {tab === 'favorites' 
                ? 'आपने अभी तक किसी भी सुविचार को पसंदीदा (Favorites) के रूप में सहेजा नहीं है।' 
                : 'इस श्रेणी में अभी कोई सुविचार उपलब्ध नहीं है। कृपया दूसरी श्रेणी चुनें।'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {filteredThoughts.map((thought) => {
              const isFav = favorites.includes(thought.id);
              return (
                <div
                  key={thought.id}
                  onClick={() => onSelectThoughtForGenerator(thought, thought.type)}
                  className="group relative bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 rounded-3xl border border-amber-500/20 hover:border-amber-500/60 p-6 shadow-xl hover:shadow-2xl hover:shadow-amber-500/10 transition-all duration-300 cursor-pointer flex flex-col justify-between"
                >
                  {/* Card Header */}
                  <div className="flex items-center justify-between mb-4">
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-300 border border-amber-500/30">
                      {thought.category}
                    </span>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={(e) => toggleFavorite(thought.id, e)}
                        className={`p-2 rounded-full transition ${isFav ? 'bg-red-500/20 text-red-400' : 'bg-slate-800/80 text-slate-400 hover:text-red-400'}`}
                        title="Save to Favorites"
                      >
                        <Heart className={`w-4 h-4 ${isFav ? 'fill-red-400 text-red-400' : ''}`} />
                      </button>
                      <button
                        onClick={(e) => copyText(thought.text, thought.id, e)}
                        className="p-2 rounded-full bg-slate-800/80 text-slate-400 hover:text-amber-300 transition"
                        title="Copy Text"
                      >
                        {copiedId === thought.id ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Thought Body */}
                  <div className="my-4 relative">
                    <Quote className="absolute -top-3 -left-2 w-8 h-8 text-amber-500/10 -z-10" />
                    <p className="text-slate-100 text-base sm:text-lg font-serif leading-relaxed line-clamp-4">
                      "{thought.text}"
                    </p>
                  </div>

                  {/* Card Footer */}
                  <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between mt-4">
                    <div className="flex items-center space-x-2">
                      {defaultPhoto && (
                        <img 
                          src={defaultPhoto.url} 
                          alt="Shiv Kumar Singh" 
                          className="w-8 h-8 rounded-full object-cover border border-amber-500/40"
                        />
                      )}
                      <div>
                        <p className="text-xs font-bold text-amber-300">{signature || "शिव कुमार सिंह"}</p>
                        <p className="text-[10px] text-slate-400">{thought.date}</p>
                      </div>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectThoughtForGenerator(thought, thought.type);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-500 hover:to-yellow-500 text-slate-950 font-bold text-xs flex items-center space-x-1.5 shadow-md shadow-amber-500/20 transition group-hover:scale-105"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Make Poster</span>
                    </button>
                  </div>

                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
};
