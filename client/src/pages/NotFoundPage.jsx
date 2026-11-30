import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Home } from 'lucide-react';

export const NotFoundPage = () => {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center">
      <div className="p-4 bg-brand-50 text-brand-600 rounded-3xl mb-4 shadow-xs">
        <Compass className="w-12 h-12 animate-spin-slow" />
      </div>
      <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">404 - Page Not Found</h1>
      <p className="text-slate-500 text-sm mt-2 max-w-sm">
        Looks like you've wandered off the itinerary. Let's get you back on track!
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center space-x-2 px-6 py-2.5 text-sm font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-xl shadow-md transition-all"
      >
        <Home className="w-4 h-4" />
        <span>Return to Home</span>
      </Link>
    </div>
  );
};

export default NotFoundPage;
