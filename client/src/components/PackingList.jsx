import React, { useState } from 'react';
import {
  CheckSquare,
  Square,
  Plus,
  Trash2,
  Package,
  CheckCircle2,
  Filter,
} from 'lucide-react';

const PACKING_PRESETS = [
  'Passport & Travel Insurance',
  'Universal Power Adapter',
  'Phone Charger & Cable',
  'Walking Sneakers',
  'Prescription Medication',
  'Toothbrush & Toiletries',
  'Sunscreen SPF 50',
  'Compact Rain Jacket',
  'Noise Cancelling Earbuds',
];

export const PackingList = ({
  items = [],
  canEdit = false,
  onAddItem,
  onToggleItem,
  onDeleteItem,
  loading = false,
}) => {
  const [newLabel, setNewLabel] = useState('');
  const [newCategory, setNewCategory] = useState('General');
  const [filter, setFilter] = useState('all'); // 'all', 'packed', 'unpacked'

  const total = items.length;
  const packedCount = items.filter((i) => i.isPacked).length;
  const progress = total > 0 ? Math.round((packedCount / total) * 100) : 0;

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!newLabel.trim()) return;
    onAddItem({ label: newLabel.trim(), category: newCategory.trim() });
    setNewLabel('');
  };

  const handleQuickAdd = (presetLabel) => {
    onAddItem({ label: presetLabel, category: 'Essentials' });
  };

  const filteredItems = items.filter((item) => {
    if (filter === 'packed') return item.isPacked;
    if (filter === 'unpacked') return !item.isPacked;
    return true;
  });

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 space-y-6">
      {/* Header with progress */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
        <div>
          <h3 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
            <Package className="w-5 h-5 text-brand-600" />
            <span>Trip Packing Checklist</span>
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Keep everyone coordinated and ready for departure.
          </p>
        </div>

        {/* Progress pill */}
        <div className="flex items-center space-x-3 bg-slate-50 px-4 py-2 rounded-xl border border-slate-100">
          <div className="text-right">
            <p className="text-xs font-semibold text-slate-700">
              {packedCount} of {total} packed
            </p>
            <p className="text-[10px] text-slate-400">{progress}% ready</p>
          </div>
          <div className="w-20 bg-slate-200 rounded-full h-2 overflow-hidden">
            <div
              className="bg-emerald-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Add New Item Input (Editors / Owners) */}
      {canEdit && (
        <form onSubmit={handleAddSubmit} className="flex flex-wrap sm:flex-nowrap gap-2">
          <input
            type="text"
            placeholder="Add an item (e.g. Travel adapter, Swimsuit)..."
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            className="flex-1 px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
          <select
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            className="px-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <option value="General">General</option>
            <option value="Clothing">Clothing</option>
            <option value="Electronics">Electronics</option>
            <option value="Documents">Documents</option>
            <option value="Essentials">Essentials</option>
            <option value="Health">Health</option>
          </select>
          <button
            type="submit"
            disabled={!newLabel.trim() || loading}
            className="px-4 py-2.5 text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700 disabled:opacity-50 active:scale-95 rounded-xl shadow-xs transition-all flex items-center space-x-1"
          >
            <Plus className="w-4 h-4" />
            <span>Add</span>
          </button>
        </form>
      )}

      {/* Filters */}
      <div className="flex items-center justify-between text-xs pt-1">
        <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1 rounded-lg font-medium transition-colors ${
              filter === 'all' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All ({total})
          </button>
          <button
            onClick={() => setFilter('unpacked')}
            className={`px-3 py-1 rounded-lg font-medium transition-colors ${
              filter === 'unpacked' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            To Pack ({total - packedCount})
          </button>
          <button
            onClick={() => setFilter('packed')}
            className={`px-3 py-1 rounded-lg font-medium transition-colors ${
              filter === 'packed' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Packed ({packedCount})
          </button>
        </div>

        {canEdit && items.length === 0 && (
          <div className="hidden md:flex items-center space-x-1.5 text-slate-400">
            <span>Quick add:</span>
            {PACKING_PRESETS.slice(0, 3).map((p) => (
              <button
                key={p}
                onClick={() => handleQuickAdd(p)}
                className="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-md text-[11px] transition-colors"
              >
                + {p}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Item list */}
      {filteredItems.length === 0 ? (
        <div className="py-12 text-center text-slate-400 text-sm">
          <Package className="w-10 h-10 mx-auto text-slate-300 mb-2 stroke-[1.5]" />
          <p className="font-medium text-slate-600">
            {filter === 'all'
              ? 'Your packing list is empty.'
              : filter === 'packed'
              ? 'No packed items yet.'
              : 'Everything is packed and ready!'}
          </p>
          {canEdit && filter === 'all' && (
            <p className="text-xs text-slate-400 mt-1">
              Add your luggage essentials using the input above.
            </p>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {filteredItems.map((item) => (
            <div
              key={item._id}
              className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                item.isPacked
                  ? 'bg-slate-50/70 border-slate-200/60 opacity-75'
                  : 'bg-white border-slate-200/90 shadow-xs hover:border-slate-300'
              }`}
            >
              <button
                type="button"
                onClick={() => canEdit && onToggleItem(item)}
                disabled={!canEdit}
                className="flex items-center space-x-3 text-left flex-1 min-w-0 pr-2 group"
              >
                <div className="flex-shrink-0">
                  {item.isPacked ? (
                    <CheckSquare className="w-5 h-5 text-emerald-600" />
                  ) : (
                    <Square className="w-5 h-5 text-slate-300 group-hover:text-brand-500 transition-colors" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <span
                    className={`text-sm font-medium block truncate ${
                      item.isPacked ? 'line-through text-slate-400' : 'text-slate-800'
                    }`}
                  >
                    {item.label}
                  </span>
                  {item.category && item.category !== 'General' && (
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
                      {item.category}
                    </span>
                  )}
                </div>
              </button>

              {canEdit && (
                <button
                  type="button"
                  onClick={() => onDeleteItem(item)}
                  title="Remove item"
                  className="p-1 text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors flex-shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PackingList;
