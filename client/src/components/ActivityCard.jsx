import React from 'react';
import {
  GripVertical,
  Clock,
  MapPin,
  DollarSign,
  Edit2,
  Trash2,
  Utensils,
  Plane,
  Bed,
  Compass,
  ShoppingBag,
  Landmark,
  Car,
  Ticket,
} from 'lucide-react';

const CATEGORY_CONFIG = {
  Sightseeing: {
    icon: Landmark,
    badgeBg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    iconColor: 'text-emerald-600',
  },
  'Food & Dining': {
    icon: Utensils,
    badgeBg: 'bg-amber-50 text-amber-700 border-amber-200',
    iconColor: 'text-amber-600',
  },
  Flight: {
    icon: Plane,
    badgeBg: 'bg-sky-50 text-sky-700 border-sky-200',
    iconColor: 'text-sky-600',
  },
  Transport: {
    icon: Car,
    badgeBg: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    iconColor: 'text-indigo-600',
  },
  Lodging: {
    icon: Bed,
    badgeBg: 'bg-purple-50 text-purple-700 border-purple-200',
    iconColor: 'text-purple-600',
  },
  Activity: {
    icon: Ticket,
    badgeBg: 'bg-blue-50 text-blue-700 border-blue-200',
    iconColor: 'text-blue-600',
  },
  Shopping: {
    icon: ShoppingBag,
    badgeBg: 'bg-pink-50 text-pink-700 border-pink-200',
    iconColor: 'text-pink-600',
  },
  Other: {
    icon: Compass,
    badgeBg: 'bg-slate-50 text-slate-700 border-slate-200',
    iconColor: 'text-slate-600',
  },
};

export const ActivityCard = ({
  activity,
  index,
  currency = 'USD',
  canEdit = false,
  onEdit,
  onDelete,
  // Drag and drop handlers
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
  isDragging = false,
}) => {
  const config = CATEGORY_CONFIG[activity.category] || CATEGORY_CONFIG.Other;
  const CategoryIcon = config.icon;

  return (
    <div
      draggable={canEdit}
      onDragStart={(e) => onDragStart && onDragStart(e, activity, index)}
      onDragOver={(e) => onDragOver && onDragOver(e, activity, index)}
      onDrop={(e) => onDrop && onDrop(e, activity, index)}
      onDragEnd={onDragEnd}
      className={`group relative flex items-start p-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all duration-200 ${
        isDragging ? 'opacity-40 scale-[0.98] border-brand-400' : ''
      }`}
    >
      {/* Drag handle */}
      {canEdit && (
        <div
          title="Drag to reorder activity"
          className="mr-2 text-slate-300 hover:text-slate-500 cursor-grab active:cursor-grabbing self-center transition-colors"
        >
          <GripVertical className="w-5 h-5" />
        </div>
      )}

      {/* Category Icon */}
      <div
        className={`p-2.5 rounded-xl mr-3.5 flex-shrink-0 ${config.badgeBg}`}
      >
        <CategoryIcon className={`w-5 h-5 ${config.iconColor}`} />
      </div>

      {/* Main content */}
      <div className="flex-1 min-w-0 pr-2">
        <div className="flex flex-wrap items-center gap-2 mb-1">
          {activity.time && (
            <span className="inline-flex items-center space-x-1 px-2 py-0.5 text-xs font-semibold bg-slate-100 text-slate-700 rounded-md">
              <Clock className="w-3 h-3 text-slate-400" />
              <span>{activity.time}</span>
            </span>
          )}

          <span className={`px-2 py-0.5 text-[11px] font-medium rounded-md border ${config.badgeBg}`}>
            {activity.category}
          </span>

          {activity.cost > 0 && (
            <span className="text-xs font-bold text-slate-900 ml-auto sm:ml-0 bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-md border border-emerald-100">
              {currency} {Number(activity.cost).toLocaleString()}
            </span>
          )}
        </div>

        <h4 className="text-base font-bold text-slate-800 leading-snug break-words">
          {activity.title}
        </h4>

        {activity.location && (
          <p className="mt-1 flex items-center space-x-1 text-xs text-slate-500 truncate">
            <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
            <span className="truncate">{activity.location}</span>
          </p>
        )}

        {activity.notes && (
          <p className="mt-2 text-xs text-slate-600 bg-slate-50/80 p-2.5 rounded-xl border border-slate-100/80 leading-relaxed italic">
            "{activity.notes}"
          </p>
        )}
      </div>

      {/* Actions (Owner / Editor only) */}
      {canEdit && (
        <div className="flex items-center space-x-1 opacity-80 group-hover:opacity-100 transition-opacity flex-shrink-0 ml-2">
          <button
            onClick={() => onEdit(activity)}
            title="Edit Activity"
            className="p-1.5 text-slate-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => onDelete(activity)}
            title="Delete Activity"
            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};

export default ActivityCard;
