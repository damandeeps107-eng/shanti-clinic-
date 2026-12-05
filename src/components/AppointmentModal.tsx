import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Check, X } from 'lucide-react';
import type { Appointment, BranchId, TreatmentType } from '../types/clinic';
import { BRANCHES, DOCTORS, TREATMENT_TYPES, getTodayDateStr } from '../data/seedData';
import {
  getAvailableSlots,
  normalizeIndianPhone,
  validateAppointmentInput,
} from '../utils/clinicSchedule';

interface AppointmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  existingAppointments: Appointment[];
  initialValues?: {
    patientName?: string;
    patientPhone?: string;
    branchId?: BranchId;
    doctorId?: string;
    treatment?: TreatmentType;
    date?: string;
    notes?: string;
    sourceInquiryId?: string;
  };
  onCreateAppointment: (
    appointment: Appointment,
    options: { sendConfirmation: boolean; sourceInquiryId?: string }
  ) => void;
}

export function AppointmentModal({
  isOpen,
  onClose,
  existingAppointments,
  initialValues,
  onCreateAppointment,
}: AppointmentModalProps) {
  const defaultDate = initialValues?.date || getTodayDateStr();
  const [patientName, setPatientName] = useState(initialValues?.patientName || '');
  const [patientPhone, setPatientPhone] = useState(initialValues?.patientPhone || '');
  const [branchId, setBranchId] = useState<BranchId>(initialValues?.branchId || 'bapunagar');
  const [doctorId, setDoctorId] = useState(initialValues?.doctorId || DOCTORS[0].id);
  const [treatment, setTreatment] = useState<TreatmentType | ''>(
    initialValues?.treatment || 'Dental Implants'
  );
  const [date, setDate] = useState(defaultDate);
  const [time24h, setTime24h] = useState('10:30');
  const [notes, setNotes] = useState(initialValues?.notes || '');
  const [sendConfirmation, setSendConfirmation] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!isOpen) return;
    setPatientName(initialValues?.patientName || '');
    setPatientPhone(initialValues?.patientPhone || '');
    setBranchId(initialValues?.branchId || 'bapunagar');
    setDoctorId(initialValues?.doctorId || DOCTORS[0].id);
    setTreatment(initialValues?.treatment || 'Dental Implants');
    setDate(initialValues?.date || getTodayDateStr());
    setNotes(initialValues?.notes || '');
    setErrors({});
  }, [isOpen, initialValues]);

  const slots = useMemo(
    () => getAvailableSlots(date, branchId, doctorId, existingAppointments),
    [date, branchId, doctorId, existingAppointments]
  );

  useEffect(() => {
    if (!isOpen) return;
    const currentStillValid = slots.find((s) => s.time24h === time24h && !s.occupied);
    if (!currentStillValid) {
      const firstFree = slots.find((s) => !s.occupied);
      if (firstFree) setTime24h(firstFree.time24h);
    }
  }, [slots, isOpen, time24h]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateAppointmentInput(
      {
        patientName,
        patientPhone,
        branchId,
        doctorId,
        treatment,
        date,
        time24h,
      },
      existingAppointments
    );

    if (!validation.valid || !validation.session || !treatment) {
      setErrors(validation.errors);
      return;
    }

    const branchInfo = BRANCHES.find((b) => b.id === branchId) || BRANCHES[0];
    const sameDayAtBranch = existingAppointments.filter(
      (a) => a.date === date && a.branchId === branchId
    );
    const chairNumber = (sameDayAtBranch.length % branchInfo.chairsCount) + 1;

    const newAppt: Appointment = {
      id: `apt-${Date.now()}`,
      patientName: patientName.trim(),
      patientPhone: normalizeIndianPhone(patientPhone),
      branchId,
      doctorId,
      treatment,
      date,
      time24h,
      session: validation.session,
      chairNumber,
      status: 'scheduled',
      notes: notes.trim() || undefined,
      reminderSent: sendConfirmation,
      createdAt: new Date().toISOString(),
    };

    onCreateAppointment(newAppt, {
      sendConfirmation,
      sourceInquiryId: initialValues?.sourceInquiryId,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="appt-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-xl max-h-[92vh] overflow-y-auto shadow-lg">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div>
            <h2 id="appt-modal-title" className="font-display text-base font-semibold text-slate-900">
              Schedule OPD Appointment
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Validates against Shanti Dental Morning, Evening & Sunday OPD shifts
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close appointment dialog"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="appt-patient-name"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Patient Full Name
              </label>
              <input
                id="appt-patient-name"
                type="text"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                placeholder="e.g. Rohan Patel"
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
                htmlFor="appt-patient-phone"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Mobile Number (WhatsApp)
              </label>
              <input
                id="appt-patient-phone"
                type="tel"
                value={patientPhone}
                onChange={(e) => setPatientPhone(e.target.value)}
                placeholder="+91 98250 11223"
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0E9AA7]/30 focus:border-[#0E9AA7]"
              />
              {errors.patientPhone && (
                <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errors.patientPhone}</span>
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="appt-branch"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Ahmedabad Branch
              </label>
              <select
                id="appt-branch"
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
                htmlFor="appt-doctor"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Specialist Doctor
              </label>
              <select
                id="appt-doctor"
                value={doctorId}
                onChange={(e) => setDoctorId(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0E9AA7]/30 focus:border-[#0E9AA7]"
              >
                {DOCTORS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.specialty.split('&')[0].trim()})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="appt-treatment"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Treatment / Procedure
              </label>
              <select
                id="appt-treatment"
                value={treatment}
                onChange={(e) => setTreatment(e.target.value as TreatmentType)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0E9AA7]/30 focus:border-[#0E9AA7]"
              >
                {TREATMENT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="appt-date"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                OPD Date
              </label>
              <input
                id="appt-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0E9AA7]/30 focus:border-[#0E9AA7]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="appt-time-slot"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Available OPD Time Slot
            </label>
            <select
              id="appt-time-slot"
              value={time24h}
              onChange={(e) => setTime24h(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0E9AA7]/30 focus:border-[#0E9AA7]"
            >
              {slots.map((slot) => (
                <option key={slot.time24h} value={slot.time24h} disabled={slot.occupied}>
                  {slot.label12h} — {slot.session === 'morning' ? 'Morning OPD' : slot.session === 'evening' ? 'Evening OPD' : 'Sunday OPD'}
                  {slot.occupied ? ` (Booked: ${slot.occupiedBy})` : ' (Open)'}
                </option>
              ))}
            </select>
            {errors.time24h && (
              <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{errors.time24h}</span>
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="appt-notes"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Clinical / Reception Notes (Optional)
            </label>
            <input
              id="appt-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Digital OPG required prior to chair time"
              className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0E9AA7]/30 focus:border-[#0E9AA7]"
            />
          </div>

          <label className="flex items-start gap-2.5 p-3 rounded-lg bg-[#F7FAFB] border border-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={sendConfirmation}
              onChange={(e) => setSendConfirmation(e.target.checked)}
              className="mt-0.5 rounded border-slate-300 text-[#0E9AA7] focus:ring-[#0E9AA7]"
            />
            <span className="text-xs text-slate-700 leading-relaxed">
              Trigger <strong className="font-semibold text-slate-900">Instant Appointment Confirmation</strong> WhatsApp automation immediately upon booking
            </span>
          </label>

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
              <Check className="w-3.5 h-3.5" />
              <span>Confirm Booking</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
