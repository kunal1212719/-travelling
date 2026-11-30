import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  PlusCircle,
  Calendar,
  MapPin,
  Wallet,
  Clock,
  Users,
  Search,
  Filter,
  ArrowRight,
  Sparkles,
  Plane,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';
import api from '../api/axios';
import LoadingSpinner from '../components/LoadingSpinner';

export const DashboardPage = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [trips, setTrips] = useState([]);
  const [pendingInvites, setPendingInvites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRole, setFilterRole] = useState('all'); // 'all', 'owner', 'collaborator'
  const [acceptingToken, setAcceptingToken] = useState(null);
  const [notification, setNotification] = useState('');

  // Check URL for invite token (e.g. ?acceptInvite=<token>)
  useEffect(() => {
    const query = new URLSearchParams(location.search);
    const token = query.get('acceptInvite');
    if (token) {
      handleAcceptInvite(token);
    }
  }, [location.search]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [tripsRes, invitesRes] = await Promise.all([
        api.get('/trips'),
        api.get('/invites/my-pending').catch(() => ({ data: { data: [] } })),
      ]);

      if (tripsRes.data.success) {
        setTrips(tripsRes.data.data || []);
      }
      if (invitesRes.data?.success) {
        setPendingInvites(invitesRes.data.data || []);
      }
    } catch (err) {
      setError('Failed to load trips. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptInvite = async (token) => {
    setAcceptingToken(token);
    try {
      const res = await api.post(`/invites/${token}/accept`);
      if (res.data.success) {
        setNotification(res.data.message || 'Invitation accepted successfully!');
        loadDashboardData();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Could not accept invitation');
    } finally {
      setAcceptingToken(null);
    }
  };

  // Calculate high level dashboard metrics
  const now = new Date();
  const totalTrips = trips.length;
  const upcomingTrips = trips.filter((t) => new Date(t.startDate) >= now).length;
  const completedTrips = trips.filter((t) => new Date(t.endDate) < now).length;
  const totalBudgetPlanned = trips.reduce((sum, t) => sum + (Number(t.budget) || 0), 0);

  // Filter trips based on search query & selected tab
  const filteredTrips = trips.filter((trip) => {
    const matchesSearch =
      trip.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      trip.destination.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (filterRole === 'owner') return trip.role === 'owner';
    if (filterRole === 'collaborator') return trip.role !== 'owner';
    return true;
  });

  if (loading) {
    return <LoadingSpinner message="Loading your travel dashboard..." />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 sm:p-8 bg-gradient-to-r from-brand-600 via-sky-600 to-indigo-700 rounded-3xl text-white shadow-xl">
        <div className="space-y-1">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Welcome back, {user?.name?.split(' ')[0]}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Your Travel Dashboard
          </h1>
          <p className="text-sky-100 text-sm max-w-lg">
            Manage upcoming adventures, track expenses, and coordinate itineraries with friends.
          </p>
        </div>

        <Link
          to="/trips/new"
          className="self-start md:self-center px-5 py-3 text-sm font-bold text-slate-900 bg-white hover:bg-sky-50 active:scale-95 rounded-2xl shadow-lg transition-all flex items-center space-x-2"
        >
          <PlusCircle className="w-4 h-4 text-brand-600" />
          <span>Create New Trip</span>
        </Link>
      </div>

      {/* Notifications / Pending Invites */}
      {notification && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm rounded-2xl flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            <span>{notification}</span>
          </div>
          <button
            onClick={() => setNotification('')}
            className="text-xs font-semibold text-emerald-700 hover:text-emerald-900"
          >
            Dismiss
          </button>
        </div>
      )}

      {pendingInvites.length > 0 && (
        <div className="p-5 bg-amber-50/80 border border-amber-200 rounded-2xl space-y-3">
          <div className="flex items-center space-x-2 text-amber-900 font-bold text-sm">
            <AlertCircle className="w-4 h-4 text-amber-600" />
            <span>You have {pendingInvites.length} pending trip invitation(s)!</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {pendingInvites.map((inv) => (
              <div
                key={inv._id}
                className="flex items-center justify-between p-3.5 bg-white rounded-xl border border-amber-200 shadow-xs text-xs"
              >
                <div>
                  <p className="font-bold text-slate-800">
                    {inv.tripId?.title || 'Shared Itinerary'}
                  </p>
                  <p className="text-slate-500">
                    Role: <span className="font-semibold text-brand-600 uppercase">{inv.role}</span>
                  </p>
                </div>
                <button
                  onClick={() => handleAcceptInvite(inv.token)}
                  disabled={acceptingToken === inv.token}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg shadow-xs transition-colors"
                >
                  {acceptingToken === inv.token ? 'Joining...' : 'Accept & Join'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Statistics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Trips */}
        <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="p-2.5 bg-brand-50 text-brand-600 rounded-xl w-max mb-3">
            <Plane className="w-5 h-5" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Trips</p>
          <h3 className="text-2xl font-extrabold text-slate-900 mt-1">{totalTrips}</h3>
        </div>

        {/* Upcoming Trips */}
        <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="p-2.5 bg-sky-50 text-sky-600 rounded-xl w-max mb-3">
            <Calendar className="w-5 h-5" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Upcoming</p>
          <h3 className="text-2xl font-extrabold text-slate-900 mt-1">{upcomingTrips}</h3>
        </div>

        {/* Completed Trips */}
        <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl w-max mb-3">
            <Clock className="w-5 h-5" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Completed</p>
          <h3 className="text-2xl font-extrabold text-slate-900 mt-1">{completedTrips}</h3>
        </div>

        {/* Total Planned Budget */}
        <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
          <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl w-max mb-3">
            <Wallet className="w-5 h-5" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Planned Budget
          </p>
          <h3 className="text-2xl font-extrabold text-slate-900 mt-1">
            ${totalBudgetPlanned.toLocaleString()}
          </h3>
        </div>
      </div>

      {/* Trips Section Header & Filter Controls */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-slate-900">Your Trips & Itineraries</h2>

          <div className="flex flex-wrap items-center gap-2">
            {/* Search Input */}
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search destination or trip..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center bg-slate-100 p-1 rounded-xl text-xs">
              <button
                onClick={() => setFilterRole('all')}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
                  filterRole === 'all'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setFilterRole('owner')}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
                  filterRole === 'owner'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                My Trips
              </button>
              <button
                onClick={() => setFilterRole('collaborator')}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
                  filterRole === 'collaborator'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Shared with Me
              </button>
            </div>
          </div>
        </div>

        {/* Trips Grid */}
        {filteredTrips.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
            <div className="p-4 bg-brand-50 text-brand-600 rounded-full w-max mx-auto">
              <Plane className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">No trips found</h3>
              <p className="text-sm text-slate-500 max-w-sm mx-auto mt-1">
                {searchQuery
                  ? 'No itineraries match your search term. Try resetting your filter.'
                  : 'Get ready for your next adventure by creating your first trip!'}
              </p>
            </div>
            <Link
              to="/trips/new"
              className="inline-flex items-center space-x-2 px-5 py-2.5 text-sm font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-xl shadow-sm transition-all"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Create Itinerary</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTrips.map((trip) => {
              const start = new Date(trip.startDate);
              const end = new Date(trip.endDate);
              const budgetPercent =
                trip.budget > 0
                  ? Math.min(100, Math.round(((trip.totalSpent || 0) / trip.budget) * 100))
                  : 0;

              return (
                <Link
                  key={trip._id}
                  to={`/trips/${trip._id}`}
                  className="group flex flex-col bg-white rounded-3xl border border-slate-200/80 shadow-xs hover:shadow-xl transition-all duration-300 overflow-hidden"
                >
                  {/* Cover Header */}
                  <div className="relative h-44 overflow-hidden bg-slate-100">
                    <img
                      src={
                        trip.coverUrl ||
                        'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=80'
                      }
                      alt={trip.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />

                    {/* Role Badge */}
                    <div className="absolute top-3 left-3">
                      <span
                        className={`px-2.5 py-1 text-[11px] font-bold rounded-full shadow-sm backdrop-blur-md uppercase tracking-wider ${
                          trip.role === 'owner'
                            ? 'bg-amber-500/90 text-white'
                            : trip.role === 'editor'
                            ? 'bg-brand-600/90 text-white'
                            : 'bg-slate-800/90 text-white'
                        }`}
                      >
                        {trip.role}
                      </span>
                    </div>

                    {/* Duration badge */}
                    <div className="absolute top-3 right-3 px-2.5 py-1 bg-slate-900/80 backdrop-blur-md text-white rounded-full text-xs font-semibold">
                      {trip.durationDays || 1} Days
                    </div>

                    {/* Public Pill */}
                    {trip.isPublic && (
                      <div className="absolute bottom-3 left-3 px-2 py-0.5 bg-emerald-500/90 text-white rounded-md text-[10px] font-bold uppercase tracking-wider shadow-xs">
                        Public Link Active
                      </div>
                    )}
                  </div>

                  {/* Body Content */}
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <div className="flex items-center space-x-1 text-xs text-brand-600 font-semibold mb-1">
                        <MapPin className="w-3.5 h-3.5" />
                        <span>{trip.destination}</span>
                      </div>
                      <h3 className="text-base font-bold text-slate-900 group-hover:text-brand-600 transition-colors line-clamp-1">
                        {trip.title}
                      </h3>
                      <p className="text-xs text-slate-500 mt-1 flex items-center space-x-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>
                          {start.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} –{' '}
                          {end.toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </span>
                      </p>
                    </div>

                    {/* Budget & Progress */}
                    <div className="space-y-1.5 pt-2 border-t border-slate-100">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-400 font-medium">Budget:</span>
                        <span className="font-bold text-slate-800">
                          {trip.currency}{' '}
                          {(trip.totalSpent || 0).toLocaleString()} /{' '}
                          {trip.budget > 0 ? (trip.budget || 0).toLocaleString() : 'No limit'}
                        </span>
                      </div>
                      {trip.budget > 0 && (
                        <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                          <div
                            className={`h-1.5 rounded-full ${
                              budgetPercent > 100 ? 'bg-rose-500' : 'bg-brand-500'
                            }`}
                            style={{ width: `${Math.min(100, budgetPercent)}%` }}
                          />
                        </div>
                      )}
                    </div>

                    {/* Footer: Collaborators & View Arrow */}
                    <div className="pt-2 flex items-center justify-between text-xs">
                      <div className="flex items-center -space-x-1.5 overflow-hidden">
                        {(trip.collaborators || []).slice(0, 4).map((c, idx) => (
                          <img
                            key={idx}
                            src={
                              c.user?.avatarUrl ||
                              `https://api.dicebear.com/7.x/bottts/svg?seed=${c.user?.name || idx}`
                            }
                            alt={c.user?.name}
                            title={c.user?.name}
                            className="w-6 h-6 rounded-full border-2 border-white bg-slate-200 object-cover"
                          />
                        ))}
                      </div>

                      <span className="font-bold text-brand-600 flex items-center space-x-1 group-hover:translate-x-1 transition-transform">
                        <span>View Trip</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
