import type { Appointment, BranchId, OpdSession, TreatmentType } from '../types/clinic';

export interface TimeSlotOption {
  time24h: string;
  label12h: string;
  session: OpdSession;
  occupied: boolean;
  occupiedBy?: string;
}

export interface AppointmentValidationResult {
  valid: boolean;
  errors: Record<string, string>;
  session: OpdSession | null;
}

function parseMinutes(time24h: string): number | null {
  const match = /^(\d{2}):(\d{2})$/.exec(time24h.trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;
  return hours * 60 + minutes;
}

export function isSunday(dateStr: string): boolean {
  const parsed = new Date(`${dateStr}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return false;
  return parsed.getDay() === 0;
}

/**
 * Validates time against Shanti Dental Clinic's real OPD hours:
 * - Mon–Sat: Morning 09:00–14:00 (last slot 13:30) & Evening 17:00–21:00 (last slot 20:30)
 * - Sunday: 10:00–13:00 (last slot 12:30)
 */
export function getSessionForTime(dateStr: string, time24h: string): OpdSession | null {
  const mins = parseMinutes(time24h);
  if (mins === null) return null;

  if (isSunday(dateStr)) {
    // 10:00 (600) to 12:59 (779) -> last 30-min booking at 12:30
    if (mins >= 600 && mins <= 750) return 'sunday';
    return null;
  }

  // Morning OPD: 09:00 (540) to 13:30 (810)
  if (mins >= 540 && mins <= 810) return 'morning';
  // Evening OPD: 17:00 (1020) to 20:30 (1230)
  if (mins >= 1020 && mins <= 1230) return 'evening';

  return null;
}

export function formatTime12h(time24h: string): string {
  const mins = parseMinutes(time24h);
  if (mins === null) return time24h;
  const h24 = Math.floor(mins / 60);
  const m = mins % 60;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${period}`;
}

export function normalizeIndianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 10) {
    return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  }
  if (digits.length === 12 && digits.startsWith('91')) {
    const local = digits.slice(2);
    return `+91 ${local.slice(0, 5)} ${local.slice(5)}`;
  }
  return raw.trim();
}

export function isValidIndianPhone(raw: string): boolean {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 10) return /^[6-9]\d{9}$/.test(digits);
  if (digits.length === 12 && digits.startsWith('91')) {
    return /^[6-9]\d{9}$/.test(digits.slice(2));
  }
  return false;
}

export function getAvailableSlots(
  dateStr: string,
  branchId: BranchId,
  doctorId: string,
  appointments: Appointment[]
): TimeSlotOption[] {
  const sunday = isSunday(dateStr);
  const ranges: Array<{ startMin: number; endMin: number; session: OpdSession }> = sunday
    ? [{ startMin: 10 * 60, endMin: 12 * 60 + 30, session: 'sunday' }]
    : [
        { startMin: 9 * 60, endMin: 13 * 60 + 30, session: 'morning' },
        { startMin: 17 * 60, endMin: 20 * 60 + 30, session: 'evening' },
      ];

  const matching = appointments.filter(
    (appt) =>
      appt.date === dateStr &&
      appt.branchId === branchId &&
      appt.doctorId === doctorId &&
      appt.status !== 'no-show'
  );

  const slots: TimeSlotOption[] = [];
  for (const range of ranges) {
    for (let m = range.startMin; m <= range.endMin; m += 30) {
      const h = Math.floor(m / 60);
      const min = m % 60;
      const time24h = `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
      const conflict = matching.find((a) => a.time24h === time24h);
      slots.push({
        time24h,
        label12h: formatTime12h(time24h),
        session: range.session,
        occupied: Boolean(conflict),
        occupiedBy: conflict?.patientName,
      });
    }
  }
  return slots;
}

export interface NewAppointmentPayload {
  patientName: string;
  patientPhone: string;
  branchId: BranchId;
  doctorId: string;
  treatment: TreatmentType | '';
  date: string;
  time24h: string;
}

export function validateAppointmentInput(
  payload: NewAppointmentPayload,
  existingAppointments: Appointment[]
): AppointmentValidationResult {
  const errors: Record<string, string> = {};

  if (!payload.patientName.trim() || payload.patientName.trim().length < 2) {
    errors.patientName = 'Enter full patient name (at least 2 characters).';
  }

  if (!isValidIndianPhone(payload.patientPhone)) {
    errors.patientPhone = 'Enter a valid 10-digit Indian mobile number.';
  }

  if (!payload.doctorId) {
    errors.doctorId = 'Select a treating specialist.';
  }

  if (!payload.treatment) {
    errors.treatment = 'Select a dental service or procedure.';
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(payload.date)) {
    errors.date = 'Select a valid appointment date.';
  }

  const session = getSessionForTime(payload.date, payload.time24h);
  if (!session) {
    errors.time24h = isSunday(payload.date)
      ? 'Sunday OPD operates only from 10:00 AM to 1:00 PM.'
      : 'Outside clinic hours (Morning 9 AM–2 PM, Evening 5 PM–9 PM).';
  }

  if (session && payload.doctorId) {
    const conflict = existingAppointments.find(
      (a) =>
        a.date === payload.date &&
        a.branchId === payload.branchId &&
        a.doctorId === payload.doctorId &&
        a.time24h === payload.time24h &&
        a.status !== 'no-show'
    );
    if (conflict) {
      errors.time24h = `Slot already booked for ${conflict.patientName} at this branch.`;
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    session,
  };
}

export function getSessionLabel(session: OpdSession): string {
  switch (session) {
    case 'morning':
      return 'Morning OPD (9 AM – 2 PM)';
    case 'evening':
      return 'Evening OPD (5 PM – 9 PM)';
    case 'sunday':
      return 'Sunday OPD (10 AM – 1 PM)';
  }
}
