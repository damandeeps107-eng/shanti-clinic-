import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatTime12h,
  getAvailableSlots,
  getSessionForTime,
  isValidIndianPhone,
  normalizeIndianPhone,
  validateAppointmentInput,
} from './clinicSchedule';
import type { Appointment } from '../types/clinic';

test('getSessionForTime enforces Shanti Dental Mon-Sat split OPD and Sunday hours', () => {
  // 2026-12-05 is Saturday
  assert.equal(getSessionForTime('2026-12-05', '09:00'), 'morning');
  assert.equal(getSessionForTime('2026-12-05', '13:30'), 'morning');
  assert.equal(getSessionForTime('2026-12-05', '15:00'), null); // afternoon break
  assert.equal(getSessionForTime('2026-12-05', '17:00'), 'evening');
  assert.equal(getSessionForTime('2026-12-05', '20:30'), 'evening');
  assert.equal(getSessionForTime('2026-12-05', '21:30'), null);

  // 2026-12-06 is Sunday (10 AM - 1 PM only)
  assert.equal(getSessionForTime('2026-12-06', '09:00'), null);
  assert.equal(getSessionForTime('2026-12-06', '10:00'), 'sunday');
  assert.equal(getSessionForTime('2026-12-06', '12:30'), 'sunday');
  assert.equal(getSessionForTime('2026-12-06', '18:00'), null);
});

test('getAvailableSlots flags occupied slots per doctor and branch without false conflicts', () => {
  const existing: Appointment[] = [
    {
      id: 'a1',
      patientName: 'Rohan Patel',
      patientPhone: '+91 98250 11223',
      branchId: 'bapunagar',
      doctorId: 'dr-shravan',
      treatment: 'Dental Implants',
      date: '2026-12-05',
      time24h: '10:30',
      session: 'morning',
      chairNumber: 1,
      status: 'scheduled',
      reminderSent: true,
      createdAt: '2026-12-05T08:00:00.000Z',
    },
  ];

  const bapunagarSlots = getAvailableSlots('2026-12-05', 'bapunagar', 'dr-shravan', existing);
  const slot1030 = bapunagarSlots.find((s) => s.time24h === '10:30');
  const slot1100 = bapunagarSlots.find((s) => s.time24h === '11:00');
  assert.equal(slot1030?.occupied, true);
  assert.equal(slot1030?.occupiedBy, 'Rohan Patel');
  assert.equal(slot1100?.occupied, false);

  const nikolSlots = getAvailableSlots('2026-12-05', 'nikol', 'dr-shravan', existing);
  assert.equal(nikolSlots.find((s) => s.time24h === '10:30')?.occupied, false);
});

test('validateAppointmentInput rejects invalid phones, afternoon closed hours, and double bookings', () => {
  const existing: Appointment[] = [
    {
      id: 'a1',
      patientName: 'Rohan Patel',
      patientPhone: '+91 98250 11223',
      branchId: 'bapunagar',
      doctorId: 'dr-shravan',
      treatment: 'Dental Implants',
      date: '2026-12-05',
      time24h: '10:30',
      session: 'morning',
      chairNumber: 1,
      status: 'scheduled',
      reminderSent: true,
      createdAt: '2026-12-05T08:00:00.000Z',
    },
  ];

  const badResult = validateAppointmentInput(
    {
      patientName: 'A',
      patientPhone: '12345',
      branchId: 'bapunagar',
      doctorId: 'dr-shravan',
      treatment: '',
      date: '2026-12-05',
      time24h: '15:00',
    },
    existing
  );
  assert.equal(badResult.valid, false);
  assert.ok(badResult.errors.patientName);
  assert.ok(badResult.errors.patientPhone);
  assert.ok(badResult.errors.treatment);
  assert.ok(badResult.errors.time24h);

  const conflictResult = validateAppointmentInput(
    {
      patientName: 'Meena Shah',
      patientPhone: '9825099887',
      branchId: 'bapunagar',
      doctorId: 'dr-shravan',
      treatment: 'OPG X-Ray',
      date: '2026-12-05',
      time24h: '10:30',
    },
    existing
  );
  assert.equal(conflictResult.valid, false);
  assert.match(conflictResult.errors.time24h, /already booked/i);

  const validResult = validateAppointmentInput(
    {
      patientName: 'Meena Shah',
      patientPhone: '9825099887',
      branchId: 'bapunagar',
      doctorId: 'dr-shravan',
      treatment: 'OPG X-Ray',
      date: '2026-12-05',
      time24h: '11:00',
    },
    existing
  );
  assert.equal(validResult.valid, true);
  assert.equal(validResult.session, 'morning');
});

test('phone normalization and 12h formatting produce clean readable strings', () => {
  assert.equal(isValidIndianPhone('9825011223'), true);
  assert.equal(isValidIndianPhone('+91 98250 11223'), true);
  assert.equal(isValidIndianPhone('1234567890'), false);
  assert.equal(normalizeIndianPhone('9825011223'), '+91 98250 11223');
  assert.equal(formatTime12h('17:30'), '5:30 PM');
  assert.equal(formatTime12h('09:00'), '9:00 AM');
});
