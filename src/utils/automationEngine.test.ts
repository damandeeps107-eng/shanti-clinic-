import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeDashboardMetrics,
  renderMessageTemplate,
  triggerAutomationForEvent,
  triggerSingleRuleById,
} from './automationEngine';
import type {
  Appointment,
  AutomationRule,
  BranchInfo,
  Doctor,
  PatientRecord,
  WebInquiry,
} from '../types/clinic';

const branchBapunagar: BranchInfo = {
  id: 'bapunagar',
  name: 'Bapunagar Main',
  shortLabel: 'Bapunagar',
  address: '101, Shantam-1, Bapunagar, Ahmedabad',
  landmark: 'Nr. D-Mart',
  phone: '+91 9712961548',
  chairsCount: 3,
};

const doctorShravan: Doctor = {
  id: 'dr-shravan',
  name: 'Dr. Shravan Joshi',
  credentials: 'BDS, Senior Implantologist',
  specialty: 'Dental Implants',
  avatarUrl: '/avatar.jpg',
  primaryBranches: ['bapunagar', 'nikol'],
};

const sampleRules: AutomationRule[] = [
  {
    id: 'r1',
    name: 'Booking Confirm',
    description: 'Instant confirm',
    triggerEvent: 'appointment_created',
    triggerLabel: 'On Booking',
    delayLabel: 'Instant',
    channel: 'WhatsApp',
    branchScope: 'all',
    enabled: true,
    template:
      'Namaste {{patient_name}}, {{treatment}} with {{doctor_name}} at {{branch_name}} on {{appointment_date}} {{appointment_time}}.',
    executionCount: 10,
  },
  {
    id: 'r2',
    name: 'Paused Rule',
    description: 'Should not fire',
    triggerEvent: 'appointment_created',
    triggerLabel: 'On Booking',
    delayLabel: 'Instant',
    channel: 'SMS',
    branchScope: 'all',
    enabled: false,
    template: 'Paused {{patient_name}}',
    executionCount: 3,
  },
  {
    id: 'r3',
    name: 'Nikol Only Rule',
    description: 'Scoped to Nikol',
    triggerEvent: 'appointment_created',
    triggerLabel: 'On Booking',
    delayLabel: 'Instant',
    channel: 'SMS',
    branchScope: 'nikol',
    enabled: true,
    template: 'Nikol only {{patient_name}}',
    executionCount: 5,
  },
];

test('renderMessageTemplate substitutes all merge tags cleanly', () => {
  const out = renderMessageTemplate(
    'Hi {{patient_name}}, visit {{doctor_name}} at {{branch_name}} ({{appointment_time}}). Call {{clinic_phone}}.',
    {
      patient_name: 'Kiran Patel',
      doctor_name: 'Dr. Shravan Joshi',
      branch_name: 'Bapunagar Main',
      appointment_time: '10:30 AM',
      clinic_phone: '+91 9712961548',
    }
  );
  assert.equal(
    out,
    'Hi Kiran Patel, visit Dr. Shravan Joshi at Bapunagar Main (10:30 AM). Call +91 9712961548.'
  );
});

test('triggerAutomationForEvent respects enabled state and branchScope and increments counts', () => {
  const result = triggerAutomationForEvent(
    'appointment_created',
    {
      patientName: 'Rohan Patel',
      phone: '+91 98250 11223',
      branch: branchBapunagar,
      doctor: doctorShravan,
      appointmentDate: '2026-12-05',
      appointmentTime24h: '10:30',
      treatment: 'Dental Implants',
      nowIso: '2026-12-05T05:00:00.000Z',
    },
    sampleRules
  );

  assert.equal(result.logs.length, 1);
  assert.equal(result.logs[0].ruleId, 'r1');
  assert.equal(result.logs[0].status, 'Delivered');
  assert.match(result.logs[0].renderedMessage, /Rohan Patel.*10:30 AM/);

  assert.equal(result.updatedRules.find((r) => r.id === 'r1')?.executionCount, 11);
  assert.equal(result.updatedRules.find((r) => r.id === 'r2')?.executionCount, 3);
  assert.equal(result.updatedRules.find((r) => r.id === 'r3')?.executionCount, 5);
});

test('triggerSingleRuleById allows manual test run even on paused or custom rules', () => {
  const result = triggerSingleRuleById(
    'r2',
    {
      patientName: 'Priya Shah',
      phone: '+91 98791 44556',
      branch: branchBapunagar,
      nowIso: '2026-12-05T06:00:00.000Z',
    },
    sampleRules
  );
  assert.equal(result.logs.length, 1);
  assert.equal(result.logs[0].renderedMessage, 'Paused Priya Shah');
  assert.equal(result.updatedRules.find((r) => r.id === 'r2')?.executionCount, 4);
});

test('computeDashboardMetrics aggregates branch-filtered KPIs accurately', () => {
  const appointments: Appointment[] = [
    {
      id: '1',
      patientName: 'A',
      patientPhone: '+91 98250 11111',
      branchId: 'bapunagar',
      doctorId: 'dr-shravan',
      treatment: 'Dental Implants',
      date: '2026-12-05',
      time24h: '10:00',
      session: 'morning',
      chairNumber: 1,
      status: 'checked-in',
      reminderSent: true,
      createdAt: '2026-12-05T04:00:00.000Z',
    },
    {
      id: '2',
      patientName: 'B',
      patientPhone: '+91 98250 22222',
      branchId: 'nikol',
      doctorId: 'dr-bhagyashri',
      treatment: 'Orthodontics & Aligners',
      date: '2026-12-05',
      time24h: '11:00',
      session: 'morning',
      chairNumber: 1,
      status: 'scheduled',
      reminderSent: true,
      createdAt: '2026-12-05T04:00:00.000Z',
    },
  ];
  const patients: PatientRecord[] = [
    {
      id: 'p1',
      name: 'P1',
      phone: '+91 98250 33333',
      age: 30,
      branchId: 'bapunagar',
      primaryDoctorId: 'dr-shravan',
      treatmentPlan: 'Dental Implants',
      lastVisitDate: '2026-06-01',
      nextRecallDate: '2026-12-01',
      recallReason: 'Check',
      recallStatus: 'overdue',
    },
  ];
  const inquiries: WebInquiry[] = [
    {
      id: 'i1',
      patientName: 'I1',
      phone: '+91 98250 44444',
      branchId: 'bapunagar',
      serviceInterest: 'Zirconia Crown',
      preferredSession: 'Morning (9 AM - 2 PM)',
      message: 'Need quote',
      createdAt: '2026-12-05T04:00:00.000Z',
      status: 'auto-replied',
    },
  ];

  const allMetrics = computeDashboardMetrics(
    '2026-12-05',
    appointments,
    sampleRules,
    patients,
    inquiries,
    [],
    'all'
  );
  assert.equal(allMetrics.appointmentsToday, 2);
  assert.equal(allMetrics.checkedInOrChair, 1);
  assert.equal(allMetrics.dueRecalls, 1);
  assert.equal(allMetrics.pendingInquiries, 1);

  const nikolMetrics = computeDashboardMetrics(
    '2026-12-05',
    appointments,
    sampleRules,
    patients,
    inquiries,
    [],
    'nikol'
  );
  assert.equal(nikolMetrics.appointmentsToday, 1);
  assert.equal(nikolMetrics.dueRecalls, 0);
  assert.equal(nikolMetrics.pendingInquiries, 0);
});
