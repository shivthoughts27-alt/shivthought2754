/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Thought {
  id: string;
  type: 'morning' | 'night';
  category: string;
  text: string;
  author: string;
  date: string;
  isFeatured: boolean;
}

export interface Photo {
  id: string;
  url: string;
  name: string;
  isDefault: boolean;
  createdAt: string;
}

export interface Template {
  id: string;
  name: string;
  type: 'morning' | 'night';
  bgGradient: string;
  bgImage: string;
  textColor: string;
  accentColor: string;
  frameStyle: string;
  isDefault: boolean;
}

export interface Settings {
  siteTitle: string;
  tagline: string;
  signature: string;
  primaryColor: string;
}

export interface Stats {
  downloads: number;
  shares: number;
  visitors: number;
}

export interface DatabaseState {
  settings: Settings;
  photos: Photo[];
  thoughts: Thought[];
  templates: Template[];
  stats: Stats;
}
