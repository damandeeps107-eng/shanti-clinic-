import React, { useState } from 'react';
import { AlertCircle, Send, X } from 'lucide-react';
import type { BranchId, TreatmentType, WebInquiry } from '../types/clinic';
import { BRANCHES, TREATMENT_TYPES } from '../data/seedData';
import { isValidIndianPhone, normalizeIndianPhone } from '../utils/clinicSchedule';

interface InquirySimulatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitInquiry: (inquiry: WebInquiry) => void;
}

export function InquirySimulatorModal({
  isOpen,
  onClose,
  onSubmitInquiry,
}: InquirySimulatorModalProps) {
  const [patientName, setPatientName] = useState('');
  const [phone, setPhone] = useState('');
  const [branchId, setBranchId] = useState<BranchId>('bapunagar');
  const [serviceInterest, setServiceInterest] = useState<TreatmentType>('Dental Implants');
  const [preferredSession, setPreferredSession] = useState<WebInquiry['preferredSession']>(
    'Evening (5 PM - 9 PM)'
  );
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!patientName.trim() || patientName.trim().length < 2) {
      nextErrors.patientName = 'Enter patient name.';
    }
    if (!isValidIndianPhone(phone)) {
      nextErrors.phone = 'Enter a valid 10-digit Indian mobile number.';
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSubmitInquiry({
      id: `inq-${Date.now()}`,
      patientName: patientName.trim(),
      phone: normalizeIndianPhone(phone),
      branchId,
      serviceInterest,
      preferredSession,
      message: message.trim() || `Inquiry from shantidental.co.in for ${serviceInterest}`,
      createdAt: new Date().toISOString(),
      status: 'new',
    });

    setPatientName('');
    setPhone('');
    setMessage('');
    setErrors({});
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="inquiry-sim-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-lg shadow-lg overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h2 id="inquiry-sim-title" className="font-display text-base font-semibold text-slate-900">
              shantidental.co.in Inquiry Capture
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Test live patient lead capture & instant WhatsApp auto-responder
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close web inquiry dialog"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="inq-name"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Patient Name
              </label>
              <input
                id="inq-name"
                type="text"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                placeholder="e.g. Priya Shah"
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0E9AA7]/30 focus:border-[#0E9AA7]"
              />
              {errors.patientName && (
                <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errors.patientName}</span>
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="inq-phone"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                WhatsApp Phone
              </label>
              <input
                id="inq-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98791 44556"
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0E9AA7]/30 focus:border-[#0E9AA7]"
              />
              {errors.phone && (
                <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errors.phone}</span>
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="inq-branch"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Preferred Branch
              </label>
              <select
                id="inq-branch"
                value={branchId}
                onChange={(e) => setBranchId(e.target.value as BranchId)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0E9AA7]/30 focus:border-[#0E9AA7]"
              >
                {BRANCHES.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="inq-service"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Treatment Interest
              </label>
              <select
                id="inq-service"
                value={serviceInterest}
                onChange={(e) => setServiceInterest(e.target.value as TreatmentType)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0E9AA7]/30 focus:border-[#0E9AA7]"
              >
                {TREATMENT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="inq-session"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Preferred OPD Timing
            </label>
            <select
              id="inq-session"
              value={preferredSession}
              onChange={(e) =>
                setPreferredSession(e.target.value as WebInquiry['preferredSession'])
              }
              className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0E9AA7]/30 focus:border-[#0E9AA7]"
            >
              <option value="Morning (9 AM - 2 PM)">Morning (9 AM - 2 PM)</option>
              <option value="Evening (5 PM - 9 PM)">Evening (5 PM - 9 PM)</option>
              <option value="Sunday (10 AM - 1 PM)">Sunday (10 AM - 1 PM)</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="inq-message"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Patient Question
            </label>
            <textarea
              id="inq-message"
              rows={2}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="e.g. Need consultation for Zirconia crown pricing and same-week slot"
              className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0E9AA7]/30 focus:border-[#0E9AA7]"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-[#0E9AA7] rounded-lg hover:bg-[#0B7E89] transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Submit Inquiry & Auto-Reply</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
