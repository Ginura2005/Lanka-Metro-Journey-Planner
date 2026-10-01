/**
 * Crowdsourced Transit Data Report Modal
 * Enables passengers to report incorrect halts, schedules, or fare discrepancies.
 * Follows Moovit model: reports go to the admin moderation queue without auto-overwriting.
 */

import React, { useState } from 'react';
import { X, AlertTriangle, Send, CheckCircle2 } from 'lucide-react';
import { DataReport } from '../../types/transit';

interface DataReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitReport: (report: Partial<DataReport>) => void;
  defaultRouteId?: string;
  defaultStopName?: string;
}

export const DataReportModal: React.FC<DataReportModalProps> = ({
  isOpen,
  onClose,
  onSubmitReport,
  defaultRouteId,
  defaultStopName,
}) => {
  const [reportType, setReportType] = useState<DataReport['reportType']>('WRONG_LOCATION');
  const [description, setDescription] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;

    onSubmitReport({
      reportType,
      description: `${defaultStopName ? `[Halt: ${defaultStopName}] ` : ''}${description}`,
      routeId: defaultRouteId,
      submittedAt: new Date().toISOString(),
      status: 'PENDING',
    });

    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setDescription('');
      onClose();
    }, 1800);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 relative animate-in fade-in zoom-in-95 duration-150">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100"
        >
          <X className="w-5 h-5" />
        </button>

        {submitted ? (
          <div className="py-8 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h4 className="text-lg font-bold text-slate-900">Report Received</h4>
            <p className="text-xs text-slate-500 max-w-xs mx-auto">
              Thank you for keeping Colombo’s transit data accurate. Our GIS data editors will verify your report against official sources.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-amber-100 text-amber-700">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Report Transit Discrepancy</h3>
                <p className="text-xs text-slate-500">
                  Help improve the Lanka Metro spatial dataset
                </p>
              </div>
            </div>

            {defaultStopName && (
              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-xs text-slate-700">
                Associated Stop: <strong>{defaultStopName}</strong>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                What seems incorrect?
              </label>
              <select
                value={reportType}
                onChange={(e) => setReportType(e.target.value as any)}
                className="w-full text-xs rounded-xl border border-slate-300 p-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="WRONG_LOCATION">Inaccurate Halt Location on Map</option>
                <option value="WRONG_STOP">Wrong Stop Name or Spelling</option>
                <option value="WRONG_ROUTE">Route Doesn't Serve This Halt</option>
                <option value="WRONG_FARE">Different Fare Charged</option>
                <option value="BUS_NOT_HERE">Bus Missing / Cancelled</option>
                <option value="OTHER">Other Discrepancy</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Details & Reference Landmark
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. The bus halt was shifted 100m closer to the pedestrian crossing near Cargills Food City..."
                rows={3}
                required
                className="w-full text-xs rounded-xl border border-slate-300 p-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="text-[11px] text-slate-400">
              Note: Submissions are queued for admin audit and cross-referenced with LMT dispatch before publishing.
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700 shadow-sm"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Submit to Queue</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
