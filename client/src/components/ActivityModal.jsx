import React, { useState, useEffect } from 'react';
import { X, MapPin, DollarSign, Clock, Tag, Calendar, FileText } from 'lucide-react';

const CATEGORIES = [
  'Sightseeing',
  'Food & Dining',
  'Activity',
  'Transport',
  'Flight',
  'Lodging',
  'Shopping',
  'Other',
];

export const ActivityModal = ({
  isOpen,
  onClose,
  onSubmit,
  initialData = null,
  durationDays = 1,
  selectedDay = 1,
  currency = 'USD',
  loading = false,
}) => {
  const [formData, setFormData] = useState({
    dayNumber: selectedDay || 1,
    title: '',
    category: 'Activity',
    time: '10:00',
    location: '',
    cost: 0,
    notes: '',
    lat: '',
    lng: '',
  });

  const [error, setError] = useState('');

  useEffect(() => {
    if (initialData) {
      setFormData({
        dayNumber: initialData.dayNumber || selectedDay || 1,
        title: initialData.title || '',
        category: initialData.category || 'Activity',
        time: initialData.time || '',
        location: initialData.location || '',
        cost: initialData.cost !== undefined ? initialData.cost : 0,
        notes: initialData.notes || '',
        lat: initialData.coordinates?.lat !== null && initialData.coordinates?.lat !== undefined ? initialData.coordinates.lat : '',
        lng: initialData.coordinates?.lng !== null && initialData.coordinates?.lng !== undefined ? initialData.coordinates.lng : '',
      });
    } else {
      setFormData({
        dayNumber: selectedDay || 1,
        title: '',
        category: 'Activity',
        time: '10:00',
        location: '',
        cost: 0,
        notes: '',
        lat: '',
        lng: '',
      });
    }
    setError('');
  }, [initialData, selectedDay, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      setError('Activity title is required');
      return;
    }

    const payload = {
      dayNumber: Number(formData.dayNumber),
      title: formData.title.trim(),
      category: formData.category,
      time: formData.time,
      location: formData.location.trim(),
      cost: Number(formData.cost) || 0,
      notes: formData.notes.trim(),
      coordinates: {
        lat: formData.lat !== '' && !isNaN(Number(formData.lat)) ? Number(formData.lat) : null,
        lng: formData.lng !== '' && !isNaN(Number(formData.lng)) ? Number(formData.lng) : null,
      },
    };

    onSubmit(payload);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn overflow-y-auto">
      <div className="relative w-full max-w-lg p-6 my-8 bg-white rounded-2xl shadow-2xl border border-slate-100">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <h3 className="text-lg font-bold text-slate-900">
            {initialData ? 'Edit Activity' : 'Add New Activity'}
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mt-4 p-3 text-sm text-rose-600 bg-rose-50 border border-rose-200 rounded-xl">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Day & Time Row */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1 flex items-center space-x-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>Itinerary Day</span>
              </label>
              <select
                name="dayNumber"
                value={formData.dayNumber}
                onChange={handleChange}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                {Array.from({ length: durationDays }, (_, i) => i + 1).map((d) => (
                  <option key={d} value={d}>
                    Day {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1 flex items-center space-x-1">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span>Time (Optional)</span>
              </label>
              <input
                type="time"
                name="time"
                value={formData.time}
                onChange={handleChange}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Activity Title *
            </label>
            <input
              type="text"
              name="title"
              required
              placeholder="e.g. Visit Louvre Museum & Mona Lisa"
              value={formData.title}
              onChange={handleChange}
              className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          {/* Category & Cost Row */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1 flex items-center space-x-1">
                <Tag className="w-3.5 h-3.5 text-slate-400" />
                <span>Category</span>
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1 flex items-center space-x-1">
                <DollarSign className="w-3.5 h-3.5 text-slate-400" />
                <span>Cost ({currency})</span>
              </label>
              <input
                type="number"
                name="cost"
                min="0"
                step="any"
                placeholder="0"
                value={formData.cost}
                onChange={handleChange}
                className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          {/* Location */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1 flex items-center space-x-1">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              <span>Location / Venue</span>
            </label>
            <input
              type="text"
              name="location"
              placeholder="e.g. Rue de Rivoli, 75001 Paris"
              value={formData.location}
              onChange={handleChange}
              className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          {/* Map Coordinates (Optional) */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-semibold text-slate-600 flex items-center space-x-1">
                <MapPin className="w-3.5 h-3.5 text-brand-500" />
                <span>Map Coordinates (Optional)</span>
              </label>
              <span className="text-[11px] text-slate-400">Lat & Lng for map pin</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                step="any"
                name="lat"
                placeholder="Latitude (e.g. 48.8606)"
                value={formData.lat}
                onChange={handleChange}
                className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
              <input
                type="number"
                step="any"
                name="lng"
                placeholder="Longitude (e.g. 2.3376)"
                value={formData.lng}
                onChange={handleChange}
                className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1 flex items-center space-x-1">
              <FileText className="w-3.5 h-3.5 text-slate-400" />
              <span>Notes & Booking Details</span>
            </label>
            <textarea
              name="notes"
              rows={2}
              placeholder="Add tips, confirmation codes, ticket references, or dress codes..."
              value={formData.notes}
              onChange={handleChange}
              className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          {/* Modal Actions */}
          <div className="pt-3 flex items-center justify-end space-x-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 text-sm font-semibold text-slate-600 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700 active:scale-95 rounded-xl shadow-sm transition-all"
            >
              {loading ? 'Saving...' : initialData ? 'Save Changes' : 'Add Activity'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ActivityModal;
