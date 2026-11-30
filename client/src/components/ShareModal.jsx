import React, { useState } from 'react';
import { X, Globe, Lock, Copy, Check, ExternalLink } from 'lucide-react';
import api from '../api/axios';

export const ShareModal = ({
  isOpen,
  onClose,
  trip,
  onTripUpdated,
}) => {
  const [isPublic, setIsPublic] = useState(trip?.isPublic || false);
  const [shareToken, setShareToken] = useState(trip?.shareToken || '');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!isOpen || !trip) return null;

  const publicUrl = shareToken
    ? `${window.location.origin}/share/${shareToken}`
    : '';

  const handleToggleShare = async () => {
    setLoading(true);
    try {
      const res = await api.patch(`/trips/${trip._id}/share`, {
        isPublic: !isPublic,
      });

      if (res.data.success) {
        setIsPublic(res.data.data.isPublic);
        setShareToken(res.data.data.shareToken);
        if (onTripUpdated) onTripUpdated();
      }
    } catch (err) {
      console.error('Failed to toggle public share:', err);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!publicUrl) return;
    navigator.clipboard.writeText(publicUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-md p-6 bg-white rounded-2xl shadow-2xl border border-slate-100">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center space-x-2">
            <Globe className="w-5 h-5 text-brand-600" />
            <h3 className="text-lg font-bold text-slate-900">Share Public Itinerary</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-5 space-y-5">
          {/* Toggle status */}
          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-200/80">
            <div className="flex items-center space-x-3">
              <div
                className={`p-2.5 rounded-xl ${
                  isPublic ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-200 text-slate-600'
                }`}
              >
                {isPublic ? <Globe className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800">
                  {isPublic ? 'Publicly Accessible' : 'Private Itinerary'}
                </p>
                <p className="text-xs text-slate-500">
                  {isPublic
                    ? 'Anyone with this link can view read-only'
                    : 'Only invited collaborators can access'}
                </p>
              </div>
            </div>

            <button
              onClick={handleToggleShare}
              disabled={loading}
              className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                isPublic ? 'bg-emerald-500' : 'bg-slate-300'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  isPublic ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Share Link input */}
          {isPublic && (
            <div className="space-y-2 animate-fadeIn">
              <label className="block text-xs font-semibold text-slate-600">
                Shareable Link (Read-Only)
              </label>
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  readOnly
                  value={publicUrl}
                  className="flex-1 px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl font-mono text-slate-700 select-all"
                />
                <button
                  onClick={copyToClipboard}
                  className="px-3 py-2 text-xs font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-xl shadow-xs transition-all flex items-center space-x-1"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-300" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <a
                href={publicUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center space-x-1 text-xs text-brand-600 hover:text-brand-700 font-semibold mt-2"
              >
                <span>Open public preview</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ShareModal;
