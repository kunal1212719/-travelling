import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Calendar,
  MapPin,
  Wallet,
  Clock,
  Plus,
  Users,
  Share2,
  FileDown,
  Trash2,
  Edit,
  Globe,
  Lock,
  ChevronLeft,
  Luggage,
  Sparkles,
  Map as MapIcon,
  PieChart as ChartIcon,
  ListTodo,
  CheckCircle2,
} from 'lucide-react';
import api from '../api/axios';
import LoadingSpinner from '../components/LoadingSpinner';
import ActivityCard from '../components/ActivityCard';
import ActivityModal from '../components/ActivityModal';
import InviteModal from '../components/InviteModal';
import ShareModal from '../components/ShareModal';
import ConfirmModal from '../components/ConfirmModal';
import TripMap from '../components/TripMap';
import BudgetTracker from '../components/BudgetTracker';
import PackingList from '../components/PackingList';

export const TripDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [trip, setTrip] = useState(null);
  const [activities, setActivities] = useState([]);
  const [packingItems, setPackingItems] = useState([]);
  const [budgetData, setBudgetData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Active view tab: 'itinerary', 'map', 'budget', 'packing'
  const [activeTab, setActiveTab] = useState('itinerary');
  const [selectedDay, setSelectedDay] = useState(1);

  // Modals state
  const [isActivityModalOpen, setIsActivityModalOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState(null);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isPdfLoading, setIsPdfLoading] = useState(false);

  // Drag and drop state
  const [draggedActivity, setDraggedActivity] = useState(null);

  useEffect(() => {
    loadTripData();
  }, [id]);

  const loadTripData = async () => {
    try {
      setLoading(true);
      const [tripRes, budgetRes] = await Promise.all([
        api.get(`/trips/${id}`),
        api.get(`/trips/${id}/budget`).catch(() => ({ data: { data: null } })),
      ]);

      if (tripRes.data.success) {
        const tripData = tripRes.data.data;
        setTrip(tripData);
        setActivities(tripData.activities || []);
        setPackingItems(tripData.packingItems || []);
      }
      if (budgetRes.data?.success) {
        setBudgetData(budgetRes.data.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load trip details');
    } finally {
      setLoading(false);
    }
  };

  const reloadBudget = async () => {
    try {
      const res = await api.get(`/trips/${id}/budget`);
      if (res.data.success) {
        setBudgetData(res.data.data);
      }
    } catch (err) {}
  };

  const userRole = trip?.role || 'viewer';
  const isOwner = userRole === 'owner';
  const canEdit = userRole === 'owner' || userRole === 'editor';

  // Activity Actions
  const handleOpenAddActivity = () => {
    setEditingActivity(null);
    setIsActivityModalOpen(true);
  };

  const handleOpenEditActivity = (activity) => {
    setEditingActivity(activity);
    setIsActivityModalOpen(true);
  };

  const handleSaveActivity = async (payload) => {
    try {
      if (editingActivity) {
        const res = await api.put(`/activities/${editingActivity._id}`, payload);
        if (res.data.success) {
          setActivities((prev) =>
            prev.map((a) => (a._id === editingActivity._id ? res.data.data : a))
          );
        }
      } else {
        const res = await api.post(`/trips/${id}/activities`, payload);
        if (res.data.success) {
          setActivities((prev) => [...prev, res.data.data]);
        }
      }
      setIsActivityModalOpen(false);
      setEditingActivity(null);
      reloadBudget();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save activity');
    }
  };

  const handleDeleteActivity = async (activity) => {
    if (!window.confirm(`Delete activity "${activity.title}"?`)) return;
    try {
      const res = await api.delete(`/activities/${activity._id}`);
      if (res.data.success) {
        setActivities((prev) => prev.filter((a) => a._id !== activity._id));
        reloadBudget();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete activity');
    }
  };

  // Drag and drop activity reordering & moving across days
  const handleDragStart = (e, activity) => {
    setDraggedActivity(activity);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', activity._id);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = async (e, targetActivity, targetIndex) => {
    e.preventDefault();
    if (!draggedActivity || draggedActivity._id === targetActivity._id) {
      setDraggedActivity(null);
      return;
    }

    const currentDayActs = activities
      .filter((a) => a.dayNumber === targetActivity.dayNumber)
      .sort((a, b) => (a.order || 0) - (b.order || 0));

    // Remove dragged activity and insert at target position
    const filtered = currentDayActs.filter((a) => a._id !== draggedActivity._id);
    const newTargetIdx = filtered.findIndex((a) => a._id === targetActivity._id);
    filtered.splice(newTargetIdx, 0, { ...draggedActivity, dayNumber: targetActivity.dayNumber });

    // Build payload with new order indexes
    const reorderedPayload = filtered.map((item, idx) => ({
      id: item._id,
      order: idx,
      dayNumber: targetActivity.dayNumber,
    }));

    // Optimistic UI update
    setActivities((prev) => {
      const otherActs = prev.filter(
        (a) => a.dayNumber !== targetActivity.dayNumber && a._id !== draggedActivity._id
      );
      return [...otherActs, ...filtered];
    });

    setDraggedActivity(null);

    try {
      const res = await api.patch(`/trips/${id}/activities/reorder`, {
        dayNumber: targetActivity.dayNumber,
        activities: reorderedPayload,
      });
      if (res.data.success) {
        setActivities(res.data.data);
      }
    } catch (err) {
      console.error('Failed to reorder activities:', err);
      loadTripData();
    }
  };

  // Move activity to a different day via day pill drop
  const handleDropOnDay = async (e, dayNum) => {
    e.preventDefault();
    if (!draggedActivity || draggedActivity.dayNumber === dayNum) return;

    try {
      const res = await api.put(`/activities/${draggedActivity._id}`, {
        dayNumber: dayNum,
      });

      if (res.data.success) {
        setActivities((prev) =>
          prev.map((a) => (a._id === draggedActivity._id ? { ...a, dayNumber: dayNum } : a))
        );
      }
    } catch (err) {
      console.error('Failed to move day:', err);
    } finally {
      setDraggedActivity(null);
    }
  };

  // Packing items actions
  const handleAddPackingItem = async ({ label, category }) => {
    try {
      const res = await api.post(`/trips/${id}/packing`, { label, category });
      if (res.data.success) {
        setPackingItems((prev) => [res.data.data, ...prev]);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add item');
    }
  };

  const handleTogglePackingItem = async (item) => {
    try {
      const res = await api.put(`/trips/${id}/packing/${item._id}`, {
        isPacked: !item.isPacked,
      });
      if (res.data.success) {
        setPackingItems((prev) =>
          prev.map((i) => (i._id === item._id ? res.data.data : i))
        );
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to toggle item');
    }
  };

  const handleDeletePackingItem = async (item) => {
    try {
      const res = await api.delete(`/trips/${id}/packing/${item._id}`);
      if (res.data.success) {
        setPackingItems((prev) => prev.filter((i) => i._id !== item._id));
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete item');
    }
  };

  // Trip Deletion (Owner)
  const handleDeleteTrip = async () => {
    try {
      const res = await api.delete(`/trips/${id}`);
      if (res.data.success) {
        navigate('/dashboard');
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete trip');
    }
  };

  // PDF Export Stream Download
  const handleDownloadPdf = async () => {
    setIsPdfLoading(true);
    try {
      const response = await api.get(`/trips/${id}/itinerary.pdf`, {
        responseType: 'blob',
      });

      const blob = new Blob([response.data], { type: 'application/pdf' });
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.setAttribute('download', `${trip.title.replace(/\s+/g, '_')}_Itinerary.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(downloadUrl);
    } catch (err) {
      alert('Failed to export PDF itinerary.');
    } finally {
      setIsPdfLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading trip itinerary..." />;
  }

  if (error || !trip) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-2xl font-bold text-slate-800">Trip Not Found or Restricted</h2>
        <p className="text-slate-500 text-sm">{error || 'You may not have permission to view this itinerary.'}</p>
        <Link
          to="/dashboard"
          className="inline-flex items-center space-x-2 px-5 py-2.5 text-sm font-bold text-white bg-brand-600 rounded-xl"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Return to Dashboard</span>
        </Link>
      </div>
    );
  }

  const durationDays = trip.durationDays || 1;
  const start = new Date(trip.startDate);
  const end = new Date(trip.endDate);

  // Group activities by selected day or show all
  const filteredActivities =
    selectedDay === 'all'
      ? activities
      : activities.filter((a) => a.dayNumber === Number(selectedDay));

  filteredActivities.sort((a, b) => (a.order || 0) - (b.order || 0));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 animate-fadeIn">
      {/* Top Breadcrumb & Action bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <Link
          to="/dashboard"
          className="inline-flex items-center space-x-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Dashboard</span>
          <span className="text-slate-300">/</span>
          <span className="text-slate-700 font-bold truncate max-w-[200px]">{trip.title}</span>
        </Link>

        {/* Action Buttons Toolbar */}
        <div className="flex flex-wrap items-center gap-2">
          {/* PDF Download */}
          <button
            onClick={handleDownloadPdf}
            disabled={isPdfLoading}
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl shadow-xs transition-all active:scale-95"
            title="Download PDF Itinerary"
          >
            <FileDown className="w-4 h-4 text-rose-600" />
            <span>{isPdfLoading ? 'Generating...' : 'Export PDF'}</span>
          </button>

          {/* Share Modal Trigger */}
          <button
            onClick={() => setIsShareModalOpen(true)}
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl shadow-xs transition-all active:scale-95"
          >
            <Share2 className="w-4 h-4 text-sky-600" />
            <span>Share</span>
          </button>

          {/* Collaborators Trigger */}
          <button
            onClick={() => setIsInviteModalOpen(true)}
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 text-xs font-bold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl shadow-xs transition-all active:scale-95"
          >
            <Users className="w-4 h-4 text-indigo-600" />
            <span>Collaborators ({trip.collaborators?.length || 1})</span>
          </button>

          {/* Delete Trip (Owner Only) */}
          {isOwner && (
            <button
              onClick={() => setIsDeleteModalOpen(true)}
              className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
              title="Delete Trip"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Hero Trip Card */}
      <div className="relative rounded-3xl overflow-hidden shadow-xl border border-slate-200/80 bg-slate-900 text-white">
        <div className="h-64 sm:h-72 w-full relative">
          <img
            src={
              trip.coverUrl ||
              'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1600&q=80'
            }
            alt={trip.title}
            className="w-full h-full object-cover opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

          {/* Floating Role & Status Badges */}
          <div className="absolute top-4 left-4 flex items-center space-x-2">
            <span
              className={`px-3 py-1 text-xs font-bold rounded-full uppercase tracking-wider shadow-sm backdrop-blur-md ${
                userRole === 'owner'
                  ? 'bg-amber-500 text-white'
                  : userRole === 'editor'
                  ? 'bg-brand-500 text-white'
                  : 'bg-slate-700 text-white'
              }`}
            >
              {userRole} access
            </span>

            {trip.isPublic && (
              <span className="px-3 py-1 bg-emerald-500/90 text-white text-xs font-bold rounded-full backdrop-blur-md flex items-center space-x-1 shadow-sm">
                <Globe className="w-3.5 h-3.5" />
                <span>Public</span>
              </span>
            )}
          </div>

          {/* Trip Details on Banner */}
          <div className="absolute bottom-5 left-5 right-5 sm:bottom-6 sm:left-8 sm:right-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center space-x-1.5 text-sky-300 text-sm font-semibold">
                <MapPin className="w-4 h-4 text-sky-400" />
                <span>{trip.destination}</span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
                {trip.title}
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 flex items-center space-x-2">
                <Calendar className="w-4 h-4 text-slate-400" />
                <span>
                  {start.toLocaleDateString(undefined, {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                  })}{' '}
                  –{' '}
                  {end.toLocaleDateString(undefined, {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </span>
                <span>•</span>
                <span className="font-semibold text-white">{durationDays} Days</span>
              </p>
            </div>

            {/* Quick Budget Pill */}
            <div className="px-4 py-2.5 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl flex items-center space-x-4 text-xs">
              <div>
                <p className="text-slate-300 font-medium">Estimated Expenses</p>
                <p className="text-base font-bold text-white">
                  {trip.currency} {(trip.totalSpent || 0).toLocaleString()}
                </p>
              </div>
              {trip.budget > 0 && (
                <div className="pl-4 border-l border-white/20">
                  <p className="text-slate-300 font-medium">Trip Budget</p>
                  <p className="text-base font-bold text-emerald-400">
                    {trip.currency} {trip.budget.toLocaleString()}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs (Itinerary, Map, Budget, Packing) */}
      <div className="flex items-center justify-between border-b border-slate-200">
        <div className="flex space-x-2 sm:space-x-4 overflow-x-auto pb-1 text-sm font-bold">
          <button
            onClick={() => setActiveTab('itinerary')}
            className={`flex items-center space-x-2 py-3 px-3 border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'itinerary'
                ? 'border-brand-600 text-brand-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>Itinerary Schedule</span>
            <span className="px-2 py-0.5 text-xs bg-slate-100 rounded-full text-slate-600">
              {activities.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('map')}
            className={`flex items-center space-x-2 py-3 px-3 border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'map'
                ? 'border-brand-600 text-brand-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <MapIcon className="w-4 h-4" />
            <span>Interactive Map</span>
          </button>

          <button
            onClick={() => setActiveTab('budget')}
            className={`flex items-center space-x-2 py-3 px-3 border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'budget'
                ? 'border-brand-600 text-brand-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <ChartIcon className="w-4 h-4" />
            <span>Budget Tracker</span>
          </button>

          <button
            onClick={() => setActiveTab('packing')}
            className={`flex items-center space-x-2 py-3 px-3 border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'packing'
                ? 'border-brand-600 text-brand-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Luggage className="w-4 h-4" />
            <span>Packing Checklist</span>
            <span className="px-2 py-0.5 text-xs bg-slate-100 rounded-full text-slate-600">
              {packingItems.length}
            </span>
          </button>
        </div>

        {canEdit && activeTab === 'itinerary' && (
          <button
            onClick={handleOpenAddActivity}
            className="hidden sm:inline-flex items-center space-x-1.5 px-4 py-2 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 active:scale-95 rounded-xl shadow-xs transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add Activity</span>
          </button>
        )}
      </div>

      {/* Tab 1: Itinerary Day-by-Day */}
      {activeTab === 'itinerary' && (
        <div className="space-y-6">
          {/* Day Selector Pills */}
          <div className="flex items-center space-x-2 overflow-x-auto pb-2">
            <button
              onClick={() => setSelectedDay('all')}
              className={`px-4 py-2 text-xs font-bold rounded-xl transition-all whitespace-nowrap ${
                selectedDay === 'all'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              All Days ({activities.length})
            </button>

            {Array.from({ length: durationDays }, (_, i) => i + 1).map((dayNum) => {
              const dayDate = new Date(trip.startDate);
              dayDate.setDate(dayDate.getDate() + (dayNum - 1));
              const count = activities.filter((a) => a.dayNumber === dayNum).length;
              const isSelected = selectedDay === dayNum;

              return (
                <button
                  key={dayNum}
                  onClick={() => setSelectedDay(dayNum)}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDropOnDay(e, dayNum)}
                  className={`flex flex-col items-center px-4 py-1.5 rounded-xl transition-all whitespace-nowrap border ${
                    isSelected
                      ? 'bg-brand-600 text-white border-brand-600 shadow-xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <span className="text-xs font-extrabold">Day {dayNum}</span>
                  <span className={`text-[10px] ${isSelected ? 'text-sky-100' : 'text-slate-400'}`}>
                    {dayDate.toLocaleDateString(undefined, { weekday: 'short', month: 'numeric', day: 'numeric' })}
                    {count > 0 && ` • ${count}`}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Activities List */}
          {filteredActivities.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
              <div className="p-4 bg-brand-50 text-brand-600 rounded-full w-max mx-auto">
                <Clock className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  {selectedDay === 'all'
                    ? 'No activities planned yet'
                    : `No activities scheduled for Day ${selectedDay}`}
                </h3>
                <p className="text-sm text-slate-500 max-w-sm mx-auto mt-1">
                  Add places to visit, reservations, transport tickets, or food spots.
                </p>
              </div>
              {canEdit && (
                <button
                  onClick={handleOpenAddActivity}
                  className="inline-flex items-center space-x-1.5 px-5 py-2.5 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-xl shadow-xs transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add First Activity</span>
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredActivities.map((act, index) => (
                <ActivityCard
                  key={act._id}
                  activity={act}
                  index={index}
                  currency={trip.currency}
                  canEdit={canEdit}
                  onEdit={handleOpenEditActivity}
                  onDelete={handleDeleteActivity}
                  onDragStart={handleDragStart}
                  onDragOver={handleDragOver}
                  onDrop={handleDrop}
                  isDragging={draggedActivity?._id === act._id}
                />
              ))}

              {canEdit && (
                <button
                  onClick={handleOpenAddActivity}
                  className="w-full py-3 border-2 border-dashed border-slate-200 hover:border-brand-400 rounded-2xl text-xs font-bold text-slate-500 hover:text-brand-600 flex items-center justify-center space-x-1.5 transition-colors bg-white/50 hover:bg-brand-50/30"
                >
                  <Plus className="w-4 h-4" />
                  <span>
                    Add Activity to {selectedDay === 'all' ? 'Itinerary' : `Day ${selectedDay}`}
                  </span>
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Map View */}
      {activeTab === 'map' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">Interactive Activity Map</h3>
              <p className="text-xs text-slate-500">
                Explore numbered locations across your itinerary powered by Leaflet & OpenStreetMap.
              </p>
            </div>

            {/* Filter map by day */}
            <select
              value={selectedDay}
              onChange={(e) => setSelectedDay(e.target.value === 'all' ? 'all' : Number(e.target.value))}
              className="px-3 py-1.5 text-xs bg-white border border-slate-200 rounded-xl font-medium focus:ring-2 focus:ring-brand-500"
            >
              <option value="all">All Days</option>
              {Array.from({ length: durationDays }, (_, i) => i + 1).map((d) => (
                <option key={d} value={d}>
                  Day {d}
                </option>
              ))}
            </select>
          </div>

          <TripMap
            activities={activities}
            destination={trip.destination}
            selectedDay={selectedDay === 'all' ? null : Number(selectedDay)}
            currency={trip.currency}
          />
        </div>
      )}

      {/* Tab 3: Budget Tracker */}
      {activeTab === 'budget' && (
        <BudgetTracker budgetData={budgetData} currency={trip.currency} />
      )}

      {/* Tab 4: Packing Checklist */}
      {activeTab === 'packing' && (
        <PackingList
          items={packingItems}
          canEdit={canEdit}
          onAddItem={handleAddPackingItem}
          onToggleItem={handleTogglePackingItem}
          onDeleteItem={handleDeletePackingItem}
        />
      )}

      {/* Modals */}
      <ActivityModal
        isOpen={isActivityModalOpen}
        onClose={() => setIsActivityModalOpen(false)}
        onSubmit={handleSaveActivity}
        initialData={editingActivity}
        durationDays={durationDays}
        selectedDay={selectedDay === 'all' ? 1 : Number(selectedDay)}
        currency={trip.currency}
      />

      <InviteModal
        isOpen={isInviteModalOpen}
        onClose={() => setIsInviteModalOpen(false)}
        trip={trip}
        onInviteSent={loadTripData}
      />

      <ShareModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        trip={trip}
        onTripUpdated={loadTripData}
      />

      <ConfirmModal
        isOpen={isDeleteModalOpen}
        title="Delete Travel Itinerary"
        message="Are you sure you want to permanently delete this trip? All scheduled activities, notes, and checklist items will be removed."
        confirmText="Delete Itinerary"
        onConfirm={handleDeleteTrip}
        onCancel={() => setIsDeleteModalOpen(false)}
      />
    </div>
  );
};

export default TripDetailsPage;
