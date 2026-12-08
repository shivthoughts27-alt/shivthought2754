/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { DatabaseState, Thought } from './types';
import { Navbar } from './components/Navbar';
import { UserPanel } from './components/UserPanel';
import { PosterGenerator } from './components/PosterGenerator';
import { AdminLoginModal } from './components/AdminLoginModal';
import { AdminDashboard } from './components/AdminDashboard';
import { Sparkles } from 'lucide-react';

export default function App() {
  const [dbData, setDbData] = useState<DatabaseState | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<string>('home'); // 'home', 'night', 'generator', 'favorites', 'admin-dashboard'
  
  // Admin auth state
  const [adminToken, setAdminToken] = useState<string | null>(() => localStorage.getItem('shiv_admin_token'));
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  // Selected thought for generator
  const [generatorThought, setGeneratorThought] = useState<Thought | null>(null);
  const [generatorType, setGeneratorType] = useState<'morning' | 'night'>('morning');

  const fetchData = async () => {
    try {
      const endpoint = adminToken && activeTab === 'admin-dashboard' ? '/api/admin/data' : '/api/public/content';
      const headers: Record<string, string> = {};
      if (adminToken && activeTab === 'admin-dashboard') {
        headers['Authorization'] = `Bearer ${adminToken}`;
      }
      const res = await fetch(endpoint, { headers });
      if (res.status === 401 && adminToken) {
        // Token expired or invalid
        handleAdminLogout();
        return;
      }
      const data = await res.json();
      if (activeTab === 'admin-dashboard') {
        setDbData(data);
      } else {
        // Public content response structure has settings, photos, thoughts, templates, stats
        setDbData(data);
      }
    } catch (err) {
      console.error('Failed to fetch data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [activeTab, adminToken]);

  // Verify admin token on mount
  useEffect(() => {
    if (adminToken) {
      fetch('/api/auth/verify', {
        headers: { 'Authorization': `Bearer ${adminToken}` }
      })
        .then(res => {
          if (res.ok) {
            setIsAdminLoggedIn(true);
          } else {
            handleAdminLogout();
          }
        })
        .catch(() => handleAdminLogout());
    }
  }, [adminToken]);

  const handleAdminLoginSuccess = (token: string) => {
    setAdminToken(token);
    localStorage.setItem('shiv_admin_token', token);
    setIsAdminLoggedIn(true);
    setActiveTab('admin-dashboard');
  };

  const handleAdminLogout = async () => {
    if (adminToken) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${adminToken}` }
        });
      } catch {}
    }
    setAdminToken(null);
    localStorage.removeItem('shiv_admin_token');
    setIsAdminLoggedIn(false);
    if (activeTab === 'admin-dashboard') {
      setActiveTab('home');
    }
  };

  const handleSelectThoughtForGenerator = (thought: Thought, type: 'morning' | 'night') => {
    setGeneratorThought(thought);
    setGeneratorType(type);
    setActiveTab('generator');
  };

  if (loading || !dbData) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-amber-300">
        <div className="w-16 h-16 rounded-full border-4 border-amber-500/30 border-t-amber-400 animate-spin mb-4"></div>
        <h2 className="text-xl font-serif font-bold tracking-wider">SHIV KUMAR SINGH</h2>
        <p className="text-xs text-slate-400 mt-1">हर सुबह नई सोच, हर रात नई सीख...</p>
      </div>
    );
  }

  // If Admin Dashboard is active and user is logged in
  if (activeTab === 'admin-dashboard' && isAdminLoggedIn) {
    return (
      <AdminDashboard
        token={adminToken!}
        data={dbData}
        onRefreshData={fetchData}
        onBackToHome={() => setActiveTab('home')}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      
      {/* Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isAdminLoggedIn={isAdminLoggedIn}
        onOpenAdminLogin={() => setIsLoginModalOpen(true)}
        onAdminLogout={handleAdminLogout}
        siteTitle={dbData.settings.siteTitle}
        tagline={dbData.settings.tagline}
        signature={dbData.settings.signature}
      />

      {/* Main Content Router */}
      <main className="flex-1">
        {activeTab === 'home' || activeTab === 'night' || activeTab === 'favorites' ? (
          <UserPanel
            tab={activeTab as any}
            thoughts={dbData.thoughts}
            photos={dbData.photos}
            templates={dbData.templates}
            onSelectThoughtForGenerator={handleSelectThoughtForGenerator}
            signature={dbData.settings.signature}
          />
        ) : activeTab === 'generator' ? (
          <PosterGenerator
            initialThought={generatorThought}
            initialType={generatorType}
            thoughts={dbData.thoughts}
            photos={dbData.photos}
            templates={dbData.templates}
            signature={dbData.settings.signature}
          />
        ) : null}
      </main>

      {/* Footer */}
      <footer className="bg-slate-950 border-t border-amber-500/20 py-8 px-4 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <p className="font-serif font-bold text-amber-300 text-sm">{dbData.settings.siteTitle}</p>
            <p className="text-slate-400 mt-1">{dbData.settings.tagline}</p>
          </div>
          <p className="text-amber-300/80 font-serif font-medium">
            Designed with Royal Gold & Respect — Signature: {dbData.settings.signature}
          </p>
        </div>
      </footer>

      {/* Admin Login Modal */}
      <AdminLoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onLoginSuccess={handleAdminLoginSuccess}
      />

    </div>
  );
}
