/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Sun, Moon, Sparkles, Heart, Shield, LogOut, LayoutDashboard } from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isAdminLoggedIn: boolean;
  onOpenAdminLogin: () => void;
  onAdminLogout: () => void;
  siteTitle: string;
  tagline: string;
  signature: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  isAdminLoggedIn,
  onOpenAdminLogin,
  onAdminLogout,
  siteTitle,
  tagline,
  signature
}) => {
  return (
    <header className="sticky top-0 z-50 bg-slate-950/95 backdrop-blur-md border-b border-amber-500/30 text-amber-100 shadow-2xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo & Branding */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('home')}>
            <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-amber-600 via-yellow-500 to-amber-300 p-0.5 shadow-lg shadow-amber-500/20 flex items-center justify-center">
              <div className="w-full h-full bg-slate-950 rounded-full flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-amber-400 animate-pulse" />
              </div>
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-wider bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500 bg-clip-text text-transparent font-serif">
                {siteTitle || "SHIV KUMAR SINGH"}
              </h1>
              <p className="text-xs text-amber-300/80 italic font-sans">
                {tagline || "हर सुबह नई सोच, हर रात नई सीख"}
              </p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-2">
            <button
              onClick={() => setActiveTab('home')}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 flex items-center space-x-2 ${
                activeTab === 'home'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50 shadow-inner'
                  : 'text-slate-300 hover:text-amber-200 hover:bg-slate-900'
              }`}
            >
              <Sun className="w-4 h-4 text-amber-400" />
              <span>Good Morning</span>
            </button>

            <button
              onClick={() => setActiveTab('night')}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 flex items-center space-x-2 ${
                activeTab === 'night'
                  ? 'bg-blue-500/20 text-blue-300 border border-blue-500/50 shadow-inner'
                  : 'text-slate-300 hover:text-blue-200 hover:bg-slate-900'
              }`}
            >
              <Moon className="w-4 h-4 text-blue-400" />
              <span>Good Night</span>
            </button>

            <button
              onClick={() => setActiveTab('generator')}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 flex items-center space-x-2 ${
                activeTab === 'generator'
                  ? 'bg-gradient-to-r from-amber-600 to-yellow-600 text-slate-950 font-bold shadow-lg shadow-amber-500/30'
                  : 'bg-slate-900 text-amber-300 border border-amber-500/30 hover:bg-slate-800'
              }`}
            >
              <Sparkles className="w-4 h-4 text-amber-200" />
              <span>Poster Studio</span>
            </button>

            <button
              onClick={() => setActiveTab('favorites')}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 flex items-center space-x-2 ${
                activeTab === 'favorites'
                  ? 'bg-red-500/20 text-red-300 border border-red-500/50 shadow-inner'
                  : 'text-slate-300 hover:text-red-200 hover:bg-slate-900'
              }`}
            >
              <Heart className="w-4 h-4 text-red-400" />
              <span>Favorites</span>
            </button>
          </nav>

          {/* Admin Section */}
          <div className="flex items-center space-x-3">
            {isAdminLoggedIn ? (
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setActiveTab('admin-dashboard')}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm transition shadow-lg shadow-amber-500/20 flex items-center space-x-2"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span className="hidden sm:inline">Admin Dashboard</span>
                </button>
                <button
                  onClick={onAdminLogout}
                  title="Logout"
                  className="p-2 rounded-xl bg-slate-900 border border-red-500/30 text-red-400 hover:bg-red-500/10 transition"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenAdminLogin}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-amber-500/30 text-amber-300 text-sm font-medium transition flex items-center space-x-2 shadow-md"
              >
                <Shield className="w-4 h-4 text-amber-400" />
                <span>Admin Login</span>
              </button>
            )}
          </div>

        </div>

        {/* Mobile Navigation Bar */}
        <div className="flex md:hidden items-center justify-around py-3 border-t border-slate-800 text-xs">
          <button
            onClick={() => setActiveTab('home')}
            className={`flex flex-col items-center space-y-1 ${activeTab === 'home' ? 'text-amber-400 font-bold' : 'text-slate-400'}`}
          >
            <Sun className="w-4 h-4" />
            <span>Morning</span>
          </button>
          <button
            onClick={() => setActiveTab('night')}
            className={`flex flex-col items-center space-y-1 ${activeTab === 'night' ? 'text-blue-400 font-bold' : 'text-slate-400'}`}
          >
            <Moon className="w-4 h-4" />
            <span>Night</span>
          </button>
          <button
            onClick={() => setActiveTab('generator')}
            className={`flex flex-col items-center space-y-1 ${activeTab === 'generator' ? 'text-amber-400 font-bold' : 'text-slate-400'}`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Studio</span>
          </button>
          <button
            onClick={() => setActiveTab('favorites')}
            className={`flex flex-col items-center space-y-1 ${activeTab === 'favorites' ? 'text-red-400 font-bold' : 'text-slate-400'}`}
          >
            <Heart className="w-4 h-4" />
            <span>Saved</span>
          </button>
        </div>

      </div>
    </header>
  );
};
