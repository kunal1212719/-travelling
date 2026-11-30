import React from 'react';
import { Compass, Heart, Github, Shield, MapPin, Globe } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-400 text-sm mt-auto border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand info */}
          <div className="space-y-4 md:col-span-2">
            <div className="flex items-center space-x-2.5">
              <div className="p-2 bg-brand-500 text-white rounded-xl">
                <Compass className="w-5 h-5" />
              </div>
              <span className="font-extrabold text-xl text-white tracking-tight">WanderPlan</span>
            </div>
            <p className="text-slate-400 max-w-sm text-sm leading-relaxed">
              Collaborative travel itinerary planner, day-by-day scheduler, budget tracker, and interactive map exploration platform.
            </p>
            <div className="flex items-center space-x-4 text-xs text-slate-500">
              <span className="flex items-center space-x-1">
                <Shield className="w-3.5 h-3.5 text-emerald-400" />
                <span>JWT Protected</span>
              </span>
              <span>•</span>
              <span className="flex items-center space-x-1">
                <Globe className="w-3.5 h-3.5 text-sky-400" />
                <span>OpenStreetMap & Leaflet</span>
              </span>
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="font-semibold text-white mb-3 text-xs uppercase tracking-wider">Features</h4>
            <ul className="space-y-2 text-sm">
              <li><span className="hover:text-white transition-colors cursor-pointer">Day-by-Day Scheduling</span></li>
              <li><span className="hover:text-white transition-colors cursor-pointer">Live Budget Breakdown</span></li>
              <li><span className="hover:text-white transition-colors cursor-pointer">Interactive Leaflet Maps</span></li>
              <li><span className="hover:text-white transition-colors cursor-pointer">Real-time Friend Invites</span></li>
              <li><span className="hover:text-white transition-colors cursor-pointer">Instant PDF Generation</span></li>
            </ul>
          </div>

          {/* Tech Stack */}
          <div>
            <h4 className="font-semibold text-white mb-3 text-xs uppercase tracking-wider">Architecture</h4>
            <div className="flex flex-wrap gap-1.5">
              <span className="px-2 py-1 bg-slate-800 text-slate-300 rounded text-[11px] font-mono">React 18</span>
              <span className="px-2 py-1 bg-slate-800 text-slate-300 rounded text-[11px] font-mono">Tailwind CSS</span>
              <span className="px-2 py-1 bg-slate-800 text-slate-300 rounded text-[11px] font-mono">Node.js</span>
              <span className="px-2 py-1 bg-slate-800 text-slate-300 rounded text-[11px] font-mono">Express</span>
              <span className="px-2 py-1 bg-slate-800 text-slate-300 rounded text-[11px] font-mono">MongoDB</span>
              <span className="px-2 py-1 bg-slate-800 text-slate-300 rounded text-[11px] font-mono">PDFKit</span>
              <span className="px-2 py-1 bg-slate-800 text-slate-300 rounded text-[11px] font-mono">Leaflet</span>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
          <p>© {new Date().getFullYear()} WanderPlan – Travel Itinerary Planner. All rights reserved.</p>
          <p className="mt-2 sm:mt-0 flex items-center space-x-1">
            <span>Built with clean code and modern full-stack practices.</span>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
