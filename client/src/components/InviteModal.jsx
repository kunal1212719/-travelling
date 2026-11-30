import React, { useState, useEffect } from 'react';
import { X, UserPlus, Mail, Shield, Check, Copy } from 'lucide-react';
import api from '../api/axios';

export const InviteModal = ({
  isOpen,
  onClose,
  trip,
  onInviteSent,
}) => {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('viewer');
  const [pendingInvites, setPendingInvites] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [copiedToken, setCopiedToken] = useState(null);

  useEffect(() => {
    if (isOpen && trip?._id) {
      fetchInvites();
    }
    setError('');
    setSuccessMsg('');
    setEmail('');
  }, [isOpen, trip?._id]);

  const fetchInvites = async () => {
    try {
      const res = await api.get(`/trips/${trip._id}/invites`);
      if (res.data.success) {
        setPendingInvites(res.data.data || []);
      }
    } catch (err) {
      // Ignored if user doesn't have list permission
    }
  };

  if (!isOpen || !trip) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;

    setLoading(true);
    setError('');
    setSuccessMsg('');

    try {
      const res = await api.post(`/trips/${trip._id}/invites`, {
        email: email.trim(),
        role,
      });

      if (res.data.success) {
        setSuccessMsg(`Invite created for ${email}`);
        setEmail('');
        fetchInvites();
        if (onInviteSent) onInviteSent();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send invite');
    } finally {
      setLoading(false);
    }
  };

  const copyInviteLink = (token) => {
    const inviteLink = `${window.location.origin}/dashboard?acceptInvite=${token}`;
    navigator.clipboard.writeText(inviteLink);
    setCopiedToken(token);
    setTimeout(() => setCopiedToken(null), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-lg p-6 bg-white rounded-2xl shadow-2xl border border-slate-100 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center space-x-2">
            <UserPlus className="w-5 h-5 text-brand-600" />
            <h3 className="text-lg font-bold text-slate-900">Trip Collaborators</h3>
          </div>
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

        {successMsg && (
          <div className="mt-4 p-3 text-sm text-emerald-600 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center space-x-2">
            <Check className="w-4 h-4" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Invite Form */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-3">
          <label className="block text-xs font-semibold text-slate-600">
            Invite a Friend by Email
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Mail className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
              <input
                type="email"
                required
                placeholder="friend@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-9 pr-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value="viewer">Viewer (Read-only)</option>
              <option value="editor">Editor (Can edit activities)</option>
            </select>

            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700 active:scale-95 rounded-xl shadow-xs transition-all whitespace-nowrap"
            >
              {loading ? 'Sending...' : 'Invite'}
            </button>
          </div>
          <p className="text-[11px] text-slate-400">
            Editors can add, edit, reorder activities & packing. Viewers can view the itinerary, budget, and map.
          </p>
        </form>

        {/* Current Collaborators */}
        <div className="mt-6 pt-5 border-t border-slate-100">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
            Active Members ({trip.collaborators?.length || 1})
          </h4>
          <div className="space-y-2">
            {/* Owner */}
            <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl">
              <div className="flex items-center space-x-3">
                <img
                  src={trip.ownerId?.avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${trip.ownerId?.name}`}
                  alt={trip.ownerId?.name}
                  className="w-8 h-8 rounded-full bg-slate-200 object-cover"
                />
                <div>
                  <p className="text-sm font-semibold text-slate-800">{trip.ownerId?.name || 'Trip Owner'}</p>
                  <p className="text-xs text-slate-400">{trip.ownerId?.email}</p>
                </div>
              </div>
              <span className="px-2.5 py-0.5 text-xs font-bold bg-amber-100 text-amber-800 rounded-full">
                Owner
              </span>
            </div>

            {/* Other Collaborators */}
            {trip.collaborators
              ?.filter((c) => c.user && (c.user._id || c.user) !== (trip.ownerId?._id || trip.ownerId))
              .map((c) => (
                <div
                  key={c.user?._id || Math.random()}
                  className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl"
                >
                  <div className="flex items-center space-x-3">
                    <img
                      src={c.user?.avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${c.user?.name}`}
                      alt={c.user?.name}
                      className="w-8 h-8 rounded-full bg-slate-200 object-cover"
                    />
                    <div>
                      <p className="text-sm font-semibold text-slate-800">{c.user?.name}</p>
                      <p className="text-xs text-slate-400">{c.user?.email}</p>
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 text-xs font-bold rounded-full ${
                      c.role === 'editor'
                        ? 'bg-brand-100 text-brand-800'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {c.role === 'editor' ? 'Editor' : 'Viewer'}
                  </span>
                </div>
              ))}
          </div>
        </div>

        {/* Pending Invites */}
        {pendingInvites.length > 0 && (
          <div className="mt-5 pt-4 border-t border-slate-100">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Pending Invitations ({pendingInvites.length})
            </h4>
            <div className="space-y-2">
              {pendingInvites.map((inv) => (
                <div
                  key={inv._id}
                  className="flex items-center justify-between p-2.5 bg-amber-50/60 border border-amber-100 rounded-xl text-xs"
                >
                  <div>
                    <span className="font-semibold text-slate-800">{inv.email}</span>
                    <span className="ml-2 text-slate-500 font-mono">({inv.role})</span>
                  </div>
                  <button
                    onClick={() => copyInviteLink(inv.token)}
                    className="flex items-center space-x-1 px-2 py-1 bg-white border border-slate-200 hover:bg-slate-50 rounded-md text-[11px] font-medium text-slate-700 transition-colors"
                  >
                    {copiedToken === inv.token ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-600" />
                        <span className="text-emerald-600 font-bold">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3 text-slate-400" />
                        <span>Copy Link</span>
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default InviteModal;
