/**
 * Saved Places & Frequent Journeys View
 * Enables 1-tap journey planning to Home, Work, University, and custom locations.
 */

import React, { useState } from 'react';
import {
  Bookmark,
  Home,
  Briefcase,
  GraduationCap,
  MapPin,
  Plus,
  Trash2,
  ArrowRight,
} from 'lucide-react';
import { SavedPlace } from '../../types/transit';

interface FavoritesViewProps {
  savedPlaces: SavedPlace[];
  onSelectPlaceAsDestination: (place: SavedPlace) => void;
  onAddPlace: (place: Omit<SavedPlace, 'id'>) => void;
  onDeletePlace: (id: string) => void;
}

export const FavoritesView: React.FC<FavoritesViewProps> = ({
  savedPlaces,
  onSelectPlaceAsDestination,
  onAddPlace,
  onDeletePlace,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState('');
  const [type, setType] = useState<SavedPlace['type']>('HOME');
  const [address, setAddress] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !address) return;

    // Approximate Colombo center coordinates for new custom bookmarks
    onAddPlace({
      name,
      type,
      address,
      lat: 6.9147,
      lng: 79.8778,
    });

    setName('');
    setAddress('');
    setShowAddForm(false);
  };

  const getIcon = (placeType: SavedPlace['type']) => {
    switch (placeType) {
      case 'HOME':
        return <Home className="w-5 h-5 text-blue-600" />;
      case 'WORK':
        return <Briefcase className="w-5 h-5 text-amber-600" />;
      case 'UNIVERSITY':
        return <GraduationCap className="w-5 h-5 text-purple-600" />;
      default:
        return <MapPin className="w-5 h-5 text-emerald-600" />;
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-blue-100 text-blue-700">
              <Bookmark className="w-5 h-5" />
            </span>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Saved Places & Quick Journeys
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Pin frequent Colombo destinations for immediate 1-tap route discovery
          </p>
        </div>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Custom Place</span>
        </button>
      </div>

      {/* Add Place Form */}
      {showAddForm && (
        <form
          onSubmit={handleCreate}
          className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4 animate-in fade-in duration-150"
        >
          <h3 className="font-bold text-slate-900 text-sm">Save New Location</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Label Name</label>
              <input
                type="text"
                placeholder="e.g. My Office, Gym"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as any)}
                className="w-full text-xs p-2.5 rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="HOME">Home</option>
                <option value="WORK">Work</option>
                <option value="UNIVERSITY">University</option>
                <option value="CUSTOM">Custom Landmark</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Area / Landmark</label>
              <input
                type="text"
                placeholder="e.g. Cinnamon Gardens, Colombo 07"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
                className="w-full text-xs p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-xl text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700 shadow-xs"
            >
              Save Location
            </button>
          </div>
        </form>
      )}

      {/* Places List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {savedPlaces.map((place) => (
          <div
            key={place.id}
            className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs hover:shadow-sm transition-all flex items-center justify-between gap-3 group"
          >
            <div className="flex items-center gap-3.5">
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 group-hover:scale-105 transition-transform">
                {getIcon(place.type)}
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-sm">{place.name}</h4>
                <p className="text-xs text-slate-500">{place.address}</p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => onSelectPlaceAsDestination(place)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold transition-colors"
                title="Plan route to this place"
              >
                <span>Plan</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => onDeletePlace(place.id)}
                className="p-2 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                title="Remove"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
