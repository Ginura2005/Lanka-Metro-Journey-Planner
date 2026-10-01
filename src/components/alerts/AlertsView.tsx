/**
 * Service Alerts View
 * Displays active traffic notices, weather delays, and frequency adjustments.
 */

import React from 'react';
import { Bell, AlertTriangle, Info, Clock, ExternalLink } from 'lucide-react';
import { ServiceAlert } from '../../types/transit';

interface AlertsViewProps {
  alerts: ServiceAlert[];
}

export const AlertsView: React.FC<AlertsViewProps> = ({ alerts }) => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <span className="p-2 rounded-xl bg-amber-100 text-amber-700">
            <Bell className="w-5 h-5" />
          </span>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Service Bulletins & Transit Alerts
          </h1>
        </div>
        <p className="text-xs text-slate-500 mt-1">
          Operational announcements, road maintenance diversions, and rush-hour dispatch advisories
        </p>
      </div>

      <div className="space-y-4">
        {alerts.map((alt) => (
          <div
            key={alt.id}
            className={`p-5 rounded-2xl border transition-all ${
              alt.severity === 'WARNING'
                ? 'bg-amber-50/60 border-amber-200'
                : 'bg-blue-50/60 border-blue-200'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <div className="mt-0.5">
                  {alt.severity === 'WARNING' ? (
                    <AlertTriangle className="w-5 h-5 text-amber-600" />
                  ) : (
                    <Info className="w-5 h-5 text-blue-600" />
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    {alt.routeCode && (
                      <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-slate-900 text-white">
                        {alt.routeCode}
                      </span>
                    )}
                    <h3 className="font-bold text-slate-900 text-sm">{alt.title}</h3>
                  </div>
                  <p className="text-xs text-slate-700 mt-2 leading-relaxed">
                    {alt.description}
                  </p>
                </div>
              </div>

              <span
                className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full shrink-0 ${
                  alt.severity === 'WARNING'
                    ? 'bg-amber-200 text-amber-900'
                    : 'bg-blue-200 text-blue-900'
                }`}
              >
                {alt.severity}
              </span>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-200/60 flex items-center justify-between text-[11px] text-slate-500">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span>Effective: {new Date(alt.startTime).toLocaleDateString()}</span>
              </span>
              <span>Source: {alt.source}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
