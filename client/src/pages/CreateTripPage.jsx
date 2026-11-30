import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Compass,
  MapPin,
  Calendar,
  Wallet,
  Image,
  ArrowRight,
  Sparkles,
  ChevronLeft,
  Check,
} from 'lucide-react';
import api from '../api/axios';

const CURATED_COVERS = [
  {
    label: 'Tokyo Neon & Cityscape',
    url: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1200&q=80',
  },
  {
    label: 'Paris & Eiffel Tower',
    url: 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=1200&q=80',
  },
  {
    label: 'Amalfi Coast Positano',
    url: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1200&q=80',
  },
  {
    label: 'Swiss Alps Mountain Vista',
    url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80',
  },
  {
    label: 'Tropical Beach Turquoise',
    url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
  },
  {
    label: 'Vintage Travel Map & Compass',
    url: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1200&q=80',
  },
];

const CURRENCIES = ['USD', 'EUR', 'GBP', 'JPY', 'CHF', 'CAD', 'AUD', 'INR', 'SGD'];

export const CreateTripPage = () => {
  const navigate = useNavigate();

  // Tomorrow as default start, +5 days as default end
  const defaultStart = new Date();
  defaultStart.setDate(defaultStart.getDate() + 7);
  const defaultEnd = new Date(defaultStart);
  defaultEnd.setDate(defaultStart.getDate() + 4);

  const [formData, setFormData] = useState({
    title: '',
    destination: '',
    startDate: defaultStart.toISOString().split('T')[0],
    endDate: defaultEnd.toISOString().split('T')[0],
    currency: 'USD',
    budget: '',
    coverUrl: CURATED_COVERS[0].url,
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Calculate duration
  const start = new Date(formData.startDate);
  const end = new Date(formData.endDate);
  const diffTime = end - start;
  const calculatedDays = diffTime >= 0 ? Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1 : 0;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.destination.trim()) {
      setError('Please provide a trip title and destination.');
      return;
    }

    if (calculatedDays <= 0) {
      setError('End date cannot be earlier than start date.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await api.post('/trips', {
        title: formData.title.trim(),
        destination: formData.destination.trim(),
        startDate: formData.startDate,
        endDate: formData.endDate,
        currency: formData.currency,
        budget: Number(formData.budget) || 0,
        coverUrl: formData.coverUrl,
      });

      if (res.data.success) {
        navigate(`/trips/${res.data.data._id}`);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create trip.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fadeIn">
      <button
        onClick={() => navigate('/dashboard')}
        className="inline-flex items-center space-x-1 text-sm font-semibold text-slate-500 hover:text-slate-800 mb-6 transition-colors"
      >
        <ChevronLeft className="w-4 h-4" />
        <span>Back to Dashboard</span>
      </button>

      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xl overflow-hidden">
        {/* Banner header */}
        <div className="p-6 sm:p-8 bg-gradient-to-r from-brand-600 via-sky-600 to-indigo-700 text-white">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-semibold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Itinerary Generator</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Create New Trip</h1>
          <p className="text-sky-100 text-sm mt-1">
            Fill in travel dates and destinations to automatically generate your day-by-day itinerary schedule.
          </p>
        </div>

        {error && (
          <div className="m-6 p-4 bg-rose-50 border border-rose-200 text-rose-700 text-sm rounded-2xl">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
          {/* Title & Destination */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Trip Title *
              </label>
              <input
                type="text"
                name="title"
                required
                placeholder="e.g. Summer in Tokyo & Kyoto"
                value={formData.title}
                onChange={handleChange}
                className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center space-x-1">
                <MapPin className="w-3.5 h-3.5 text-brand-600" />
                <span>Destination *</span>
              </label>
              <input
                type="text"
                name="destination"
                required
                placeholder="e.g. Tokyo, Japan"
                value={formData.destination}
                onChange={handleChange}
                className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          {/* Dates & Auto-Generated Duration Indicator */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center space-x-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>Start Date *</span>
              </label>
              <input
                type="date"
                name="startDate"
                required
                value={formData.startDate}
                onChange={handleChange}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center space-x-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>End Date *</span>
              </label>
              <input
                type="date"
                name="endDate"
                required
                value={formData.endDate}
                onChange={handleChange}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div className="flex flex-col justify-center">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Schedule Length
              </span>
              <div className="mt-1 flex items-baseline space-x-1.5">
                <span className="text-2xl font-extrabold text-brand-600">
                  {calculatedDays > 0 ? calculatedDays : 0}
                </span>
                <span className="text-xs font-bold text-slate-600">Itinerary Days</span>
              </div>
              <span className="text-[11px] text-slate-400">
                {calculatedDays > 0
                  ? `Automatically generates Day 1 to Day ${calculatedDays}`
                  : 'Invalid dates'}
              </span>
            </div>
          </div>

          {/* Currency & Total Budget */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Trip Currency
              </label>
              <select
                name="currency"
                value={formData.currency}
                onChange={handleChange}
                className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                {CURRENCIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center space-x-1">
                <Wallet className="w-3.5 h-3.5 text-slate-400" />
                <span>Total Budget ({formData.currency})</span>
              </label>
              <input
                type="number"
                name="budget"
                min="0"
                step="any"
                placeholder="e.g. 3000"
                value={formData.budget}
                onChange={handleChange}
                className="w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          {/* Cover Photo Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2 flex items-center space-x-1">
              <Image className="w-3.5 h-3.5 text-slate-400" />
              <span>Select Cover Photo Preset</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {CURATED_COVERS.map((cover, i) => {
                const isSelected = formData.coverUrl === cover.url;
                return (
                  <div
                    key={i}
                    onClick={() => setFormData((prev) => ({ ...prev, coverUrl: cover.url }))}
                    className={`relative h-24 rounded-2xl overflow-hidden cursor-pointer border-2 transition-all group ${
                      isSelected
                        ? 'border-brand-600 ring-2 ring-brand-200 shadow-md scale-[1.02]'
                        : 'border-transparent opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img src={cover.url} alt={cover.label} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-slate-900/40 flex items-end p-2 text-white text-[11px] font-semibold">
                      <span className="truncate">{cover.label}</span>
                    </div>
                    {isSelected && (
                      <div className="absolute top-2 right-2 p-1 bg-brand-600 text-white rounded-full">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Custom URL Option */}
            <div className="mt-3">
              <input
                type="url"
                name="coverUrl"
                placeholder="Or paste custom image URL: https://..."
                value={formData.coverUrl}
                onChange={handleChange}
                className="w-full px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500 font-mono"
              />
            </div>
          </div>

          {/* Submit */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="px-5 py-2.5 text-sm font-semibold text-slate-600 hover:text-slate-900 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || calculatedDays <= 0}
              className="px-6 py-2.5 text-sm font-bold text-white bg-brand-600 hover:bg-brand-700 active:scale-95 disabled:opacity-50 rounded-xl shadow-md transition-all flex items-center space-x-2"
            >
              <span>{loading ? 'Generating Itinerary...' : 'Create Trip & Schedule'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateTripPage;
