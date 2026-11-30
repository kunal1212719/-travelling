import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Compass,
  Calendar,
  MapPin,
  Clock,
  Wallet,
  Globe,
  Map as MapIcon,
  Luggage,
  Sparkles,
  ArrowRight,
  Landmark,
  Utensils,
  Plane,
  Car,
  Bed,
  Ticket,
  ShoppingBag,
} from 'lucide-react';
import api from '../api/axios';
import LoadingSpinner from '../components/LoadingSpinner';
import TripMap from '../components/TripMap';

const CATEGORY_ICONS = {
  Sightseeing: Landmark,
  'Food & Dining': Utensils,
  Flight: Plane,
  Transport: Car,
  Lodging: Bed,
  Activity: Ticket,
  Shopping: ShoppingBag,
  Other: Compass,
};

export const PublicTripPage = () => {
  const { shareToken } = useParams();
  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('itinerary');
  const [selectedDay, setSelectedDay] = useState('all');

  useEffect(() => {
    const fetchPublicTrip = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/public/trips/${shareToken}`);
        if (res.data.success) {
          setTrip(res.data.data);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Itinerary is private or link is invalid.');
      } finally {
        setLoading(false);
      }
    };

    fetchPublicTrip();
  }, [shareToken]);

  if (loading) {
    return <LoadingSpinner message="Loading shared travel itinerary..." />;
  }

  if (error || !trip) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="p-4 bg-amber-50 text-amber-600 rounded-full w-max mx-auto">
          <Globe className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-slate-800">Itinerary Not Available</h2>
        <p className="text-sm text-slate-500">{error || 'This travel itinerary is currently private.'}</p>
        <Link
          to="/"
          className="inline-flex items-center space-x-2 px-5 py-2.5 text-sm font-bold text-white bg-brand-600 rounded-xl"
        >
          <span>Explore WanderPlan</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  const start = new Date(trip.startDate);
  const end = new Date(trip.endDate);
  const durationDays = trip.durationDays || 1;
  const activities = trip.activities || [];
  const packingItems = trip.packingItems || [];

  const filteredActivities =
    selectedDay === 'all'
      ? activities
      : activities.filter((a) => a.dayNumber === Number(selectedDay));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">
      {/* Public Banner Announcement */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-brand-50 border border-brand-200/80 rounded-2xl text-xs text-brand-900">
        <div className="flex items-center space-x-2">
          <Globe className="w-4 h-4 text-brand-600 flex-shrink-0" />
          <span>
            You are viewing a <strong>shared public read-only itinerary</strong> created on WanderPlan.
          </span>
        </div>
        <Link
          to="/register"
          className="px-3.5 py-1.5 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl transition-colors shadow-xs flex items-center space-x-1 whitespace-nowrap self-start sm:self-auto"
        >
          <span>Create Your Own Trip</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Hero Header */}
      <div className="relative rounded-3xl overflow-hidden shadow-xl border border-slate-200/80 bg-slate-900 text-white">
        <div className="h-64 sm:h-80 w-full relative">
          <img
            src={trip.coverUrl || 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1600&q=80'}
            alt={trip.title}
            className="w-full h-full object-cover opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

          <div className="absolute bottom-6 left-6 right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center space-x-1.5 text-sky-300 text-sm font-semibold">
                <MapPin className="w-4 h-4 text-sky-400" />
                <span>{trip.destination}</span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
                {trip.title}
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 flex items-center space-x-2">
                <Calendar className="w-4 h-4 text-slate-400" />
                <span>
                  {start.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} –{' '}
                  {end.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                </span>
                <span>•</span>
                <span className="font-semibold text-white">{durationDays} Days</span>
              </p>
            </div>

            {/* Overview Box */}
            <div className="px-4 py-2.5 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl flex items-center space-x-4 text-xs">
              <div>
                <p className="text-slate-300">Total Planned</p>
                <p className="text-base font-bold text-emerald-400">
                  {trip.currency} {(trip.totalSpent || 0).toLocaleString()}
                </p>
              </div>
              <div className="pl-4 border-l border-white/20">
                <p className="text-slate-300">Activities</p>
                <p className="text-base font-bold text-white">{activities.length}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-4 border-b border-slate-200 text-sm font-bold">
        <button
          onClick={() => setActiveTab('itinerary')}
          className={`flex items-center space-x-2 py-3 px-3 border-b-2 transition-all ${
            activeTab === 'itinerary'
              ? 'border-brand-600 text-brand-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Itinerary ({activities.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('map')}
          className={`flex items-center space-x-2 py-3 px-3 border-b-2 transition-all ${
            activeTab === 'map'
              ? 'border-brand-600 text-brand-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <MapIcon className="w-4 h-4" />
          <span>Interactive Map</span>
        </button>

        <button
          onClick={() => setActiveTab('packing')}
          className={`flex items-center space-x-2 py-3 px-3 border-b-2 transition-all ${
            activeTab === 'packing'
              ? 'border-brand-600 text-brand-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Luggage className="w-4 h-4" />
          <span>Packing List ({packingItems.length})</span>
        </button>
      </div>

      {/* Tab: Itinerary */}
      {activeTab === 'itinerary' && (
        <div className="space-y-6">
          {/* Day Filter Pills */}
          <div className="flex items-center space-x-2 overflow-x-auto pb-2">
            <button
              onClick={() => setSelectedDay('all')}
              className={`px-4 py-2 text-xs font-bold rounded-xl whitespace-nowrap ${
                selectedDay === 'all'
                  ? 'bg-slate-900 text-white'
                  : 'bg-white text-slate-600 border border-slate-200'
              }`}
            >
              All Days ({activities.length})
            </button>
            {Array.from({ length: durationDays }, (_, i) => i + 1).map((d) => (
              <button
                key={d}
                onClick={() => setSelectedDay(d)}
                className={`px-4 py-2 text-xs font-bold rounded-xl whitespace-nowrap border ${
                  selectedDay === d
                    ? 'bg-brand-600 text-white border-brand-600'
                    : 'bg-white text-slate-600 border-slate-200'
                }`}
              >
                Day {d}
              </button>
            ))}
          </div>

          {/* Activities Cards */}
          <div className="space-y-3">
            {filteredActivities.map((act, index) => {
              const IconComp = CATEGORY_ICONS[act.category] || Compass;

              return (
                <div
                  key={act._id || index}
                  className="flex items-start p-4 bg-white rounded-2xl border border-slate-200/80 shadow-xs"
                >
                  <div className="p-2.5 rounded-xl mr-3.5 bg-brand-50 text-brand-600 flex-shrink-0">
                    <IconComp className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 mb-1">
                      {act.time && (
                        <span className="text-xs font-semibold px-2 py-0.5 bg-slate-100 rounded-md text-slate-700">
                          {act.time}
                        </span>
                      )}
                      <span className="text-[11px] font-medium px-2 py-0.5 bg-slate-50 text-slate-600 rounded-md border border-slate-200">
                        {act.category}
                      </span>
                      {act.cost > 0 && (
                        <span className="text-xs font-bold text-emerald-600 ml-auto">
                          {trip.currency} {act.cost}
                        </span>
                      )}
                    </div>
                    <h4 className="text-base font-bold text-slate-800">{act.title}</h4>
                    {act.location && (
                      <p className="text-xs text-slate-500 mt-1 flex items-center space-x-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span>{act.location}</span>
                      </p>
                    )}
                    {act.notes && (
                      <p className="mt-2 text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100 italic">
                        "{act.notes}"
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab: Map */}
      {activeTab === 'map' && (
        <TripMap
          activities={activities}
          destination={trip.destination}
          currency={trip.currency}
        />
      )}

      {/* Tab: Packing */}
      {activeTab === 'packing' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6">
          <h3 className="text-lg font-bold text-slate-900 mb-4">Packing Checklist</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {packingItems.map((item) => (
              <div
                key={item._id}
                className="flex items-center space-x-3 p-3 rounded-xl bg-slate-50 border border-slate-200 text-sm"
              >
                <span
                  className={`w-4 h-4 rounded-full flex items-center justify-center ${
                    item.isPacked ? 'bg-emerald-500 text-white' : 'border border-slate-300'
                  }`}
                >
                  {item.isPacked && '✓'}
                </span>
                <span className={item.isPacked ? 'line-through text-slate-400' : 'text-slate-800'}>
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default PublicTripPage;
