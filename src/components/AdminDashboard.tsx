/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { DatabaseState, Thought, Photo, Template } from '../types';
import { 
  LayoutDashboard, Image as ImageIcon, Sparkles, MessageSquare, 
  Settings, Shield, Plus, Trash2, CheckCircle2, Star, Key, 
  Download, Share2, Users, ArrowLeft, RefreshCcw 
} from 'lucide-react';

interface AdminDashboardProps {
  token: string;
  data: DatabaseState;
  onRefreshData: () => void;
  onBackToHome: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  token,
  data,
  onRefreshData,
  onBackToHome
}) => {
  const [activeSection, setActiveSection] = useState<'overview' | 'photos' | 'morning' | 'night' | 'templates' | 'settings' | 'security'>('overview');

  // Thought Form State
  const [thoughtText, setThoughtText] = useState('');
  const [thoughtCategory, setThoughtCategory] = useState('Motivation');
  const [thoughtType, setThoughtType] = useState<'morning' | 'night'>('morning');
  const [thoughtDate, setThoughtDate] = useState(new Date().toISOString().split('T')[0]);
  const [thoughtFeatured, setThoughtFeatured] = useState(false);
  const [editingThoughtId, setEditingThoughtId] = useState<string | null>(null);

  // Photo Form State
  const [photoUrl, setPhotoUrl] = useState('');
  const [photoName, setPhotoName] = useState('');

  // Template Form State
  const [tplName, setTplName] = useState('');
  const [tplType, setTplType] = useState<'morning' | 'night'>('morning');
  const [tplBgGradient, setTplBgGradient] = useState('from-amber-950 to-slate-950');
  const [tplBgImage, setTplBgImage] = useState('');

  // Settings State
  const [siteTitle, setSiteTitle] = useState(data.settings.siteTitle);
  const [tagline, setTagline] = useState(data.settings.tagline);
  const [signature, setSignature] = useState(data.settings.signature);

  // Password Change State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordMsg, setPasswordMsg] = useState<{ success: boolean; text: string } | null>(null);

  // Handlers for Thoughts
  const handleSaveThought = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!thoughtText) return;
    try {
      const res = await fetch('/api/admin/thoughts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          id: editingThoughtId,
          type: thoughtType,
          category: thoughtCategory,
          text: thoughtText,
          date: thoughtDate,
          isFeatured: thoughtFeatured
        })
      });
      if (!res.ok) throw new Error('Failed to save thought');
      setThoughtText('');
      setEditingThoughtId(null);
      setThoughtFeatured(false);
      onRefreshData();
      alert('Thought saved successfully!');
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleDeleteThought = async (id: string) => {
    if (!confirm('Are you sure you want to delete this thought?')) return;
    try {
      const res = await fetch(`/api/admin/thoughts/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to delete');
      onRefreshData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Handlers for Photos
  const handleAddPhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!photoUrl) return;
    try {
      const res = await fetch('/api/admin/photos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ url: photoUrl, name: photoName, isDefault: data.photos.length === 0 })
      });
      if (!res.ok) throw new Error('Failed to upload photo');
      setPhotoUrl('');
      setPhotoName('');
      onRefreshData();
      alert('Photo uploaded successfully!');
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleDeletePhoto = async (id: string) => {
    if (!confirm('Delete this photo?')) return;
    try {
      await fetch(`/api/admin/photos/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      onRefreshData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleSetDefaultPhoto = async (id: string) => {
    try {
      await fetch(`/api/admin/photos/default/${id}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      onRefreshData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Handlers for Settings
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ siteTitle, tagline, signature })
      });
      if (!res.ok) throw new Error('Failed to update settings');
      onRefreshData();
      alert('Website settings updated successfully!');
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Handlers for Password Change
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMsg(null);
    try {
      const res = await fetch('/api/auth/password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ currentPassword, newPassword })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update password');
      setPasswordMsg({ success: true, text: 'Password changed successfully!' });
      setCurrentPassword('');
      setNewPassword('');
    } catch (err: any) {
      setPasswordMsg({ success: false, text: err.message });
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row">
      
      {/* Admin Sidebar */}
      <aside className="w-full md:w-72 bg-slate-900 border-r border-amber-500/20 p-6 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center">
                <Shield className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <h2 className="font-bold text-amber-200 text-sm">Admin Dashboard</h2>
                <p className="text-[10px] text-slate-400">ID: abhishek (Secure)</p>
              </div>
            </div>
          </div>

          <nav className="space-y-1.5">
            <button
              onClick={() => setActiveSection('overview')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition ${activeSection === 'overview' ? 'bg-amber-500 text-slate-950 font-bold shadow-lg shadow-amber-500/20' : 'text-slate-300 hover:bg-slate-800'}`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Overview & Stats</span>
            </button>

            <button
              onClick={() => setActiveSection('photos')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition ${activeSection === 'photos' ? 'bg-amber-500 text-slate-950 font-bold shadow-lg shadow-amber-500/20' : 'text-slate-300 hover:bg-slate-800'}`}
            >
              <ImageIcon className="w-4 h-4" />
              <span>Profile Photos</span>
            </button>

            <button
              onClick={() => { setActiveSection('morning'); setThoughtType('morning'); }}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition ${activeSection === 'morning' ? 'bg-amber-500 text-slate-950 font-bold shadow-lg shadow-amber-500/20' : 'text-slate-300 hover:bg-slate-800'}`}
            >
              <Sparkles className="w-4 h-4" />
              <span>Good Morning Thoughts</span>
            </button>

            <button
              onClick={() => { setActiveSection('night'); setThoughtType('night'); }}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition ${activeSection === 'night' ? 'bg-amber-500 text-slate-950 font-bold shadow-lg shadow-amber-500/20' : 'text-slate-300 hover:bg-slate-800'}`}
            >
              <MessageSquare className="w-4 h-4" />
              <span>Good Night Thoughts</span>
            </button>

            <button
              onClick={() => setActiveSection('templates')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition ${activeSection === 'templates' ? 'bg-amber-500 text-slate-950 font-bold shadow-lg shadow-amber-500/20' : 'text-slate-300 hover:bg-slate-800'}`}
            >
              <ImageIcon className="w-4 h-4" />
              <span>Templates & Styles</span>
            </button>

            <button
              onClick={() => setActiveSection('settings')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition ${activeSection === 'settings' ? 'bg-amber-500 text-slate-950 font-bold shadow-lg shadow-amber-500/20' : 'text-slate-300 hover:bg-slate-800'}`}
            >
              <Settings className="w-4 h-4" />
              <span>Website Settings</span>
            </button>

            <button
              onClick={() => setActiveSection('security')}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition ${activeSection === 'security' ? 'bg-amber-500 text-slate-950 font-bold shadow-lg shadow-amber-500/20' : 'text-slate-300 hover:bg-slate-800'}`}
            >
              <Key className="w-4 h-4" />
              <span>Security & Password</span>
            </button>
          </nav>
        </div>

        <div className="pt-6 border-t border-slate-800 mt-6">
          <button
            onClick={onBackToHome}
            className="w-full py-2.5 px-4 rounded-xl bg-slate-950 border border-amber-500/30 text-amber-300 text-sm font-medium hover:bg-slate-800 transition flex items-center justify-center space-x-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Website</span>
          </button>
        </div>
      </aside>

      {/* Admin Content Main */}
      <main className="flex-1 p-6 sm:p-10 overflow-y-auto">
        
        {/* OVERVIEW SECTION */}
        {activeSection === 'overview' && (
          <div className="space-y-8">
            <div>
              <h1 className="text-3xl font-serif font-bold text-amber-200">Admin Dashboard Overview</h1>
              <p className="text-slate-400 text-sm mt-1">Manage content, view usage statistics, and configure your website.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-slate-900 border border-amber-500/20 rounded-3xl p-6 shadow-xl">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-amber-500/10 text-amber-400 rounded-2xl"><Download className="w-6 h-6" /></div>
                  <span className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-full">+12% this week</span>
                </div>
                <h3 className="text-2xl font-bold text-white">{data.stats.downloads}</h3>
                <p className="text-xs text-slate-400 mt-1">Total Poster Downloads</p>
              </div>

              <div className="bg-slate-900 border border-blue-500/20 rounded-3xl p-6 shadow-xl">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-blue-500/10 text-blue-400 rounded-2xl"><Share2 className="w-6 h-6" /></div>
                  <span className="text-xs font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-full">+18% this week</span>
                </div>
                <h3 className="text-2xl font-bold text-white">{data.stats.shares}</h3>
                <p className="text-xs text-slate-400 mt-1">WhatsApp & Direct Shares</p>
              </div>

              <div className="bg-slate-900 border border-purple-500/20 rounded-3xl p-6 shadow-xl">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-purple-500/10 text-purple-400 rounded-2xl"><MessageSquare className="w-6 h-6" /></div>
                </div>
                <h3 className="text-2xl font-bold text-white">{data.thoughts.length}</h3>
                <p className="text-xs text-slate-400 mt-1">Total Active Thoughts</p>
              </div>

              <div className="bg-slate-900 border border-emerald-500/20 rounded-3xl p-6 shadow-xl">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-2xl"><ImageIcon className="w-6 h-6" /></div>
                </div>
                <h3 className="text-2xl font-bold text-white">{data.photos.length}</h3>
                <p className="text-xs text-slate-400 mt-1">Profile Photos Uploaded</p>
              </div>
            </div>

            <div className="bg-slate-900 border border-amber-500/20 rounded-3xl p-6 shadow-xl">
              <h3 className="text-lg font-bold text-amber-200 mb-4">Quick System Status</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between py-2 border-b border-slate-800">
                  <span className="text-slate-400">Admin Username</span>
                  <span className="font-semibold text-amber-300">abhishek</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-800">
                  <span className="text-slate-400">Server Authentication</span>
                  <span className="font-semibold text-emerald-400 flex items-center space-x-1">
                    <CheckCircle2 className="w-4 h-4" /> <span>Secure Token & Cookie Active</span>
                  </span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-slate-400">Database Storage</span>
                  <span className="font-semibold text-emerald-400">Persistent JSON Storage Active</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* PHOTOS MANAGEMENT */}
        {activeSection === 'photos' && (
          <div className="space-y-8">
            <div>
              <h1 className="text-3xl font-serif font-bold text-amber-200">Profile Photo Management</h1>
              <p className="text-slate-400 text-sm mt-1">Upload and manage photographs of Shiv Kumar Singh for posters. Natural identity is preserved.</p>
            </div>

            <div className="bg-slate-900 border border-amber-500/20 rounded-3xl p-6 shadow-xl">
              <h3 className="text-lg font-bold text-amber-300 mb-4">Upload New Photograph</h3>
              <form onSubmit={handleAddPhoto} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Photo Image URL (Unsplash / Cloudinary / Direct Link)</label>
                  <input
                    type="url"
                    value={photoUrl}
                    onChange={(e) => setPhotoUrl(e.target.value)}
                    placeholder="https://images.unsplash.com/photo-..."
                    required
                    className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Photo Title / Description</label>
                  <input
                    type="text"
                    value={photoName}
                    onChange={(e) => setPhotoName(e.target.value)}
                    placeholder="e.g. Formal Studio Portrait"
                    className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-amber-400"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm shadow-md transition"
                >
                  Upload Photograph
                </button>
              </form>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {data.photos.map((p) => (
                <div key={p.id} className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-xl p-4 flex flex-col justify-between">
                  <div className="relative h-60 rounded-2xl overflow-hidden mb-4">
                    <img src={p.url} alt={p.name} className="w-full h-full object-cover" />
                    {p.isDefault && (
                      <span className="absolute top-3 right-3 px-3 py-1 bg-amber-500 text-slate-950 font-bold text-xs rounded-full shadow-lg">
                        Default Active
                      </span>
                    )}
                  </div>
                  <div>
                    <h4 className="font-bold text-amber-200">{p.name}</h4>
                    <p className="text-[10px] text-slate-400 mt-1">Added: {new Date(p.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div className="mt-4 flex items-center justify-between pt-3 border-t border-slate-800">
                    {!p.isDefault && (
                      <button
                        onClick={() => handleSetDefaultPhoto(p.id)}
                        className="px-3 py-1.5 rounded-xl bg-slate-950 border border-amber-500/30 text-amber-300 text-xs font-semibold hover:bg-slate-800 transition"
                      >
                        Set as Default
                      </button>
                    )}
                    <button
                      onClick={() => handleDeletePhoto(p.id)}
                      className="p-2 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* THOUGHTS MANAGEMENT (Morning & Night) */}
        {(activeSection === 'morning' || activeSection === 'night') && (
          <div className="space-y-8">
            <div>
              <h1 className="text-3xl font-serif font-bold text-amber-200">
                {activeSection === 'morning' ? 'Good Morning Thoughts Management' : 'Good Night Thoughts Management'}
              </h1>
              <p className="text-slate-400 text-sm mt-1">Add, edit or delete daily Hindi quotes and thoughts.</p>
            </div>

            <div className="bg-slate-900 border border-amber-500/20 rounded-3xl p-6 shadow-xl">
              <h3 className="text-lg font-bold text-amber-300 mb-4">
                {editingThoughtId ? 'Edit Thought' : 'Add New Thought'}
              </h3>
              <form onSubmit={handleSaveThought} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Category</label>
                    <select
                      value={thoughtCategory}
                      onChange={(e) => setThoughtCategory(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-100"
                    >
                      <option value="Motivation">Motivation</option>
                      <option value="Success">Success</option>
                      <option value="Life Lessons">Life Lessons</option>
                      <option value="Spirituality">Spirituality</option>
                      <option value="Positive Thinking">Positive Thinking</option>
                      <option value="Relationships">Relationships</option>
                      <option value="Discipline">Discipline</option>
                      <option value="Inspirational Thoughts">Inspirational Thoughts</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Schedule Date</label>
                    <input
                      type="date"
                      value={thoughtDate}
                      onChange={(e) => setThoughtDate(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Thought Text (Hindi)</label>
                  <textarea
                    value={thoughtText}
                    onChange={(e) => setThoughtText(e.target.value)}
                    rows={3}
                    required
                    placeholder="सुविचार यहाँ लिखें..."
                    className="w-full px-4 py-2.5 bg-slate-950 border border-amber-500/30 rounded-xl text-sm text-slate-100 focus:outline-none focus:border-amber-400"
                  ></textarea>
                </div>

                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    id="featured"
                    checked={thoughtFeatured}
                    onChange={(e) => setThoughtFeatured(e.target.checked)}
                    className="w-4 h-4 accent-amber-500"
                  />
                  <label htmlFor="featured" className="text-xs font-semibold text-slate-300">Set as Featured Thought</label>
                </div>

                <div className="flex space-x-3">
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm shadow-md transition"
                  >
                    {editingThoughtId ? 'Update Thought' : 'Add Thought'}
                  </button>
                  {editingThoughtId && (
                    <button
                      type="button"
                      onClick={() => { setEditingThoughtId(null); setThoughtText(''); }}
                      className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-sm hover:bg-slate-700 transition"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* List thoughts */}
            <div className="space-y-4">
              {data.thoughts.filter(t => t.type === activeSection).map((t) => (
                <div key={t.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-center justify-between shadow-md">
                  <div>
                    <div className="flex items-center space-x-2 mb-2">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/10 text-amber-300 border border-amber-500/30">{t.category}</span>
                      <span className="text-xs text-slate-400">{t.date}</span>
                      {t.isFeatured && <span className="px-2 py-0.5 bg-yellow-500/20 text-yellow-300 text-[10px] rounded-full font-bold">Featured</span>}
                    </div>
                    <p className="text-slate-100 font-serif text-base">"{t.text}"</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => {
                        setEditingThoughtId(t.id);
                        setThoughtText(t.text);
                        setThoughtCategory(t.category);
                        setThoughtFeatured(t.isFeatured);
                      }}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs rounded-xl transition"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteThought(t.id)}
                      className="p-2 bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded-xl transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TEMPLATES MANAGEMENT */}
        {activeSection === 'templates' && (
          <div className="space-y-8">
            <div>
              <h1 className="text-3xl font-serif font-bold text-amber-200">Poster Template Management</h1>
              <p className="text-slate-400 text-sm mt-1">Manage luxury templates and backgrounds for Good Morning & Good Night posters.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {data.templates.map((tpl) => (
                <div key={tpl.id} className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl flex flex-col justify-between">
                  <div className={`h-36 rounded-2xl p-4 bg-gradient-to-br ${tpl.bgGradient} relative flex flex-col justify-between`}>
                    {tpl.bgImage && <div className="absolute inset-0 bg-cover bg-center opacity-40 rounded-2xl" style={{ backgroundImage: `url(${tpl.bgImage})` }}></div>}
                    <span className="relative z-10 text-xs font-bold px-2.5 py-1 bg-slate-950/80 rounded-full w-max text-amber-300 uppercase">{tpl.type}</span>
                    <span className="relative z-10 text-xs font-bold text-white">{tpl.name}</span>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between">
                    <span className="text-xs text-slate-400">Frame: {tpl.frameStyle}</span>
                    <span className="text-xs font-semibold text-amber-400">{tpl.isDefault ? 'Default' : ''}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* WEBSITE SETTINGS */}
        {activeSection === 'settings' && (
          <div className="space-y-8">
            <div>
              <h1 className="text-3xl font-serif font-bold text-amber-200">Website Settings & Branding</h1>
              <p className="text-slate-400 text-sm mt-1">Customize website titles, tagline, and default signature.</p>
            </div>

            <div className="bg-slate-900 border border-amber-500/20 rounded-3xl p-6 shadow-xl max-w-2xl">
              <form onSubmit={handleSaveSettings} className="space-y-5">
                <div>
                  <label className="block text-xs font-semibold text-amber-300 mb-1">Website Title</label>
                  <input
                    type="text"
                    value={siteTitle}
                    onChange={(e) => setSiteTitle(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-amber-300 mb-1">Tagline (Hindi)</label>
                  <input
                    type="text"
                    value={tagline}
                    onChange={(e) => setTagline(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-amber-300 mb-1">Default Signature Name</label>
                  <input
                    type="text"
                    value={signature}
                    onChange={(e) => setSignature(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-100"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm shadow-md transition"
                >
                  Save Settings
                </button>
              </form>
            </div>
          </div>
        )}

        {/* SECURITY & PASSWORD */}
        {activeSection === 'security' && (
          <div className="space-y-8">
            <div>
              <h1 className="text-3xl font-serif font-bold text-amber-200">Security & Password Settings</h1>
              <p className="text-slate-400 text-sm mt-1">Change admin password securely with server-side hashing.</p>
            </div>

            <div className="bg-slate-900 border border-amber-500/20 rounded-3xl p-6 shadow-xl max-w-2xl">
              {passwordMsg && (
                <div className={`mb-4 p-4 rounded-xl text-xs font-semibold ${passwordMsg.success ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-red-500/20 text-red-300 border border-red-500/40'}`}>
                  {passwordMsg.text}
                </div>
              )}
              <form onSubmit={handleChangePassword} className="space-y-5">
                <div>
                  <label className="block text-xs font-semibold text-amber-300 mb-1">Current Password</label>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    required
                    className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-amber-300 mb-1">New Password (min 6 characters)</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-100"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm shadow-md transition"
                >
                  Update Admin Password
                </button>
              </form>
            </div>
          </div>
        )}

      </main>

    </div>
  );
};
