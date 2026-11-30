import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Compass,
  Calendar,
  Wallet,
  Users,
  MapPin,
  FileDown,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Luggage,
} from 'lucide-react';

export const HomePage = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-24 lg:pt-28 lg:pb-32 bg-gradient-to-b from-sky-50 via-white to-slate-50">
        {/* Background decorative blobs */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-gradient-to-r from-sky-200/40 via-brand-200/30 to-amber-100/30 blur-3xl -z-10 rounded-full" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-brand-50 border border-brand-200/60 text-brand-700 text-xs font-bold tracking-wide uppercase mb-6 shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-brand-600" />
            <span>Smart Travel Management & Collaboration</span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-slate-900 leading-[1.15]">
            Plan Your Next <br />
            <span className="bg-gradient-to-r from-brand-600 via-sky-500 to-indigo-600 bg-clip-text text-transparent">
              Adventure Together
            </span>
          </h1>

          <p className="mt-6 max-w-2xl mx-auto text-lg sm:text-xl text-slate-600 leading-relaxed">
            The all-in-one travel planning platform. Organize day-by-day itineraries, track trip budgets in real-time, collaborate seamlessly with friends, and explore activities on interactive maps.
          </p>

          {/* CTA Buttons */}
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="w-full sm:w-auto px-8 py-3.5 text-base font-bold text-white bg-brand-600 hover:bg-brand-700 active:scale-95 rounded-2xl shadow-lg shadow-brand-500/25 transition-all flex items-center justify-center space-x-2"
              >
                <span>Go to My Trips</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/register"
                  className="w-full sm:w-auto px-8 py-3.5 text-base font-bold text-white bg-brand-600 hover:bg-brand-700 active:scale-95 rounded-2xl shadow-lg shadow-brand-500/25 transition-all flex items-center justify-center space-x-2"
                >
                  <span>Get Started – Free</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/login"
                  className="w-full sm:w-auto px-8 py-3.5 text-base font-bold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-2xl shadow-xs transition-all flex items-center justify-center"
                >
                  Explore Demo Trips
                </Link>
              </>
            )}
          </div>

          {/* Hero Feature Badges */}
          <div className="mt-12 flex flex-wrap items-center justify-center gap-6 text-xs font-semibold text-slate-500">
            <span className="flex items-center space-x-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Interactive Leaflet Map</span>
            </span>
            <span className="flex items-center space-x-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Drag & Drop Day Scheduling</span>
            </span>
            <span className="flex items-center space-x-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Role-Based Collaboration</span>
            </span>
            <span className="flex items-center space-x-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Instant PDF Export</span>
            </span>
          </div>

          {/* Hero Image Showcase */}
          <div className="mt-14 relative max-w-5xl mx-auto rounded-3xl overflow-hidden shadow-2xl border border-slate-200/80 bg-white">
            <img
              src="https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1600&q=80"
              alt="Travel Planning Interface"
              className="w-full h-[380px] sm:h-[460px] object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent flex flex-col justify-end p-6 sm:p-10 text-left text-white">
              <span className="px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-bold uppercase tracking-wider w-max mb-2">
                Live Itinerary Planner
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold">
                Experience seamless multi-day group journey coordination
              </h2>
              <p className="text-slate-200 text-sm max-w-xl mt-1 hidden sm:block">
                Add flights, restaurants, museum tours, and accommodations with real-time budget forecasting.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Cards Grid */}
      <section className="py-20 bg-white border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-xs font-bold uppercase tracking-wider text-brand-600 mb-2">
              Everything You Need
            </h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Built for Modern Travelers & Groups
            </h3>
            <p className="mt-4 text-base text-slate-600">
              No more messy spreadsheets or lost chat links. Keep your travel companions in sync on one intuitive canvas.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* 1. Day-by-Day Scheduling */}
            <div className="p-7 bg-slate-50 rounded-3xl border border-slate-200/80 hover:border-brand-300 hover:shadow-lg transition-all group">
              <div className="p-3.5 bg-brand-600 text-white rounded-2xl w-max shadow-md group-hover:scale-105 transition-transform">
                <Calendar className="w-6 h-6" />
              </div>
              <h4 className="mt-5 text-lg font-bold text-slate-900">Day-by-Day Itineraries</h4>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Dates automatically populate into scheduled days. Add times, locations, activity categories, and reorder effortlessly with drag-and-drop.
              </p>
            </div>

            {/* 2. Real-Time Budget Tracking */}
            <div className="p-7 bg-slate-50 rounded-3xl border border-slate-200/80 hover:border-brand-300 hover:shadow-lg transition-all group">
              <div className="p-3.5 bg-emerald-600 text-white rounded-2xl w-max shadow-md group-hover:scale-105 transition-transform">
                <Wallet className="w-6 h-6" />
              </div>
              <h4 className="mt-5 text-lg font-bold text-slate-900">Live Budget & Analytics</h4>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Set total trip budgets, calculate costs across categories with interactive charts, and receive instant alerts when approaching caps.
              </p>
            </div>

            {/* 3. Group Collaboration */}
            <div className="p-7 bg-slate-50 rounded-3xl border border-slate-200/80 hover:border-brand-300 hover:shadow-lg transition-all group">
              <div className="p-3.5 bg-indigo-600 text-white rounded-2xl w-max shadow-md group-hover:scale-105 transition-transform">
                <Users className="w-6 h-6" />
              </div>
              <h4 className="mt-5 text-lg font-bold text-slate-900">Collaborate with Friends</h4>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Invite friends via email with Owner, Editor, or Viewer roles. Secure token-based access guarantees private trip data integrity.
              </p>
            </div>

            {/* 4. Interactive Map View */}
            <div className="p-7 bg-slate-50 rounded-3xl border border-slate-200/80 hover:border-brand-300 hover:shadow-lg transition-all group">
              <div className="p-3.5 bg-sky-600 text-white rounded-2xl w-max shadow-md group-hover:scale-105 transition-transform">
                <MapPin className="w-6 h-6" />
              </div>
              <h4 className="mt-5 text-lg font-bold text-slate-900">Interactive Leaflet Map</h4>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                View numbered location markers for each day of your itinerary. Spot geographic clusters and minimize commuting back-and-forth.
              </p>
            </div>

            {/* 5. Packing Checklist */}
            <div className="p-7 bg-slate-50 rounded-3xl border border-slate-200/80 hover:border-brand-300 hover:shadow-lg transition-all group">
              <div className="p-3.5 bg-amber-600 text-white rounded-2xl w-max shadow-md group-hover:scale-105 transition-transform">
                <Luggage className="w-6 h-6" />
              </div>
              <h4 className="mt-5 text-lg font-bold text-slate-900">Smart Packing Checklist</h4>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Categorized packing items with quick checkboxes, readiness progress indicators, and customizable luggage items.
              </p>
            </div>

            {/* 6. Instant PDF Export */}
            <div className="p-7 bg-slate-50 rounded-3xl border border-slate-200/80 hover:border-brand-300 hover:shadow-lg transition-all group">
              <div className="p-3.5 bg-rose-600 text-white rounded-2xl w-max shadow-md group-hover:scale-105 transition-transform">
                <FileDown className="w-6 h-6" />
              </div>
              <h4 className="mt-5 text-lg font-bold text-slate-900">Streamed PDF Export</h4>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Download a clean, beautifully formatted travel itinerary PDF with day breakdowns, notes, and checklist for offline travel.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Travel Inspirations */}
      <section className="py-16 bg-slate-50 border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-10">
            <div>
              <h3 className="text-2xl font-extrabold text-slate-900">Popular Itinerary Destinations</h3>
              <p className="text-sm text-slate-500 mt-1">Explore curated travel itineraries designed by our community</p>
            </div>
            {isAuthenticated ? (
              <Link
                to="/trips/new"
                className="mt-4 sm:mt-0 text-sm font-semibold text-brand-600 hover:text-brand-700 flex items-center space-x-1"
              >
                <span>Plan your custom trip</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <Link
                to="/login"
                className="mt-4 sm:mt-0 text-sm font-semibold text-brand-600 hover:text-brand-700 flex items-center space-x-1"
              >
                <span>Sign in to create your own</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="group rounded-3xl overflow-hidden bg-white border border-slate-200 shadow-xs hover:shadow-xl transition-all">
              <div className="h-48 overflow-hidden relative">
                <img
                  src="https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=800&q=80"
                  alt="Tokyo"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <span className="absolute top-3 right-3 px-3 py-1 bg-slate-900/80 backdrop-blur-md text-white text-xs font-bold rounded-full">
                  5 Days • Japan
                </span>
              </div>
              <div className="p-5">
                <h4 className="font-bold text-lg text-slate-900">Tokyo & Kyoto Cultural Odyssey</h4>
                <p className="text-xs text-slate-500 mt-1">Meiji Shrine, teamLab, Shinkansen & Senso-ji temple food crawl.</p>
                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-600">
                  <span>Budget: $3,500</span>
                  <span className="text-brand-600 font-bold">12 Activities</span>
                </div>
              </div>
            </div>

            <div className="group rounded-3xl overflow-hidden bg-white border border-slate-200 shadow-xs hover:shadow-xl transition-all">
              <div className="h-48 overflow-hidden relative">
                <img
                  src="https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=800&q=80"
                  alt="Amalfi"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <span className="absolute top-3 right-3 px-3 py-1 bg-slate-900/80 backdrop-blur-md text-white text-xs font-bold rounded-full">
                  7 Days • Italy
                </span>
              </div>
              <div className="p-5">
                <h4 className="font-bold text-lg text-slate-900">Amalfi Coast & Capri Italian Summer</h4>
                <p className="text-xs text-slate-500 mt-1">Positano clifftops, coastal scenic drive & Capri private boat tour.</p>
                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-600">
                  <span>Budget: €4,200</span>
                  <span className="text-brand-600 font-bold">8 Activities</span>
                </div>
              </div>
            </div>

            <div className="group rounded-3xl overflow-hidden bg-white border border-slate-200 shadow-xs hover:shadow-xl transition-all">
              <div className="h-48 overflow-hidden relative">
                <img
                  src="https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80"
                  alt="Swiss Alps"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <span className="absolute top-3 right-3 px-3 py-1 bg-slate-900/80 backdrop-blur-md text-white text-xs font-bold rounded-full">
                  5 Days • Switzerland
                </span>
              </div>
              <div className="p-5">
                <h4 className="font-bold text-lg text-slate-900">Swiss Alps Hiking & Zermatt</h4>
                <p className="text-xs text-slate-500 mt-1">Matterhorn vistas, cogwheel mountain trains & traditional fondue.</p>
                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-600">
                  <span>Budget: CHF 2,500</span>
                  <span className="text-brand-600 font-bold">10 Activities</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
