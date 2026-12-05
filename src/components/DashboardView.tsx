import React, { useState } from 'react';
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Clock,
  MessageSquare,
  Send,
  UserCheck,
} from 'lucide-react';
import type {
  Appointment,
  AppointmentStatus,
  AutomationRule,
  BranchId,
  DispatchLog,
  PatientRecord,
  WebInquiry,
  WorkspaceTab,
} from '../types/clinic';
import { BRANCHES, CLINIC_OPERATORY_IMAGE, DOCTORS } from '../data/seedData';
import { computeDashboardMetrics } from '../utils/automationEngine';
import { formatTime12h } from '../utils/clinicSchedule';

interface DashboardViewProps {
  todayDate: string;
  selectedBranch: BranchId | 'all';
  appointments: Appointment[];
  rules: AutomationRule[];
  patients: PatientRecord[];
  inquiries: WebInquiry[];
  dispatchLogs: DispatchLog[];
  onNavigate: (tab: WorkspaceTab) => void;
  onUpdateAppointmentStatus: (appointmentId: string, status: AppointmentStatus) => void;
  onSendManualReminder: (appointmentId: string) => void;
  onSendRecallMessage: (patientId: string) => void;
  onConvertInquiry: (inquiry: WebInquiry) => void;
}

const STATUS_LABEL: Record<AppointmentStatus, { text: string; colorClass: string }> = {
  scheduled: { text: 'Scheduled', colorClass: 'text-slate-600' },
  'checked-in': { text: 'Checked-In', colorClass: 'text-[#0B7A85] font-semibold' },
  'in-chair': { text: 'In Chair', colorClass: 'text-[#EA7317] font-semibold' },
  completed: { text: 'Completed', colorClass: 'text-emerald-700 font-medium' },
  'no-show': { text: 'No-Show', colorClass: 'text-red-600 font-medium' },
};

export function DoctorAvatar({
  src,
  name,
  sizeClass = 'w-10 h-10',
}: {
  src: string;
  name: string;
  sizeClass?: string;
}) {
  const [failed, setFailed] = useState(false);
  const initials = name
    .replace(/^Dr\.\s*/i, '')
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0])
    .join('');

  if (failed) {
    return (
      <div
        className={`${sizeClass} rounded-full bg-[#EAF7F8] text-[#0B7A85] flex items-center justify-center text-xs font-semibold shrink-0 border border-slate-200`}
        aria-label={name}
      >
        {initials}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${sizeClass} rounded-full object-cover object-top shrink-0 border border-slate-200 bg-slate-100`}
    />
  );
}

export function DashboardView({
  todayDate,
  selectedBranch,
  appointments,
  rules,
  patients,
  inquiries,
  dispatchLogs,
  onNavigate,
  onUpdateAppointmentStatus,
  onSendManualReminder,
  onSendRecallMessage,
  onConvertInquiry,
}: DashboardViewProps) {
  const [bannerError, setBannerError] = useState(false);

  const metrics = computeDashboardMetrics(
    todayDate,
    appointments,
    rules,
    patients,
    inquiries,
    dispatchLogs,
    selectedBranch
  );

  const branchFilteredAppointments = appointments
    .filter(
      (a) =>
        a.date === todayDate &&
        (selectedBranch === 'all' || a.branchId === selectedBranch)
    )
    .sort((a, b) => a.time24h.localeCompare(b.time24h));

  const dueRecalls = patients
    .filter(
      (p) =>
        (selectedBranch === 'all' || p.branchId === selectedBranch) &&
        (p.recallStatus === 'due-soon' || p.recallStatus === 'overdue')
    )
    .slice(0, 4);

  const activeInquiries = inquiries
    .filter(
      (i) =>
        (selectedBranch === 'all' || i.branchId === selectedBranch) &&
        i.status !== 'converted'
    )
    .slice(0, 3);

  const recentLogs = dispatchLogs
    .filter((l) => selectedBranch === 'all' || l.branchId === selectedBranch)
    .slice(0, 4);

  const activeBranchInfo =
    selectedBranch === 'all'
      ? null
      : BRANCHES.find((b) => b.id === selectedBranch) ?? null;

  return (
    <div className="space-y-6">
      {/* Clinic Hero Strip + 4-Column Operational KPI Bar */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-8 p-6 flex flex-col justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#0B7A85]">
                Shanti Dental Clinic &amp; Implant Center ·{' '}
                {activeBranchInfo ? activeBranchInfo.name : 'Ahmedabad Network (3 Branches)'}
              </p>
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-slate-900 mt-1 text-balance">
                Automated OPD Scheduling, WhatsApp Recalls &amp; Patient Follow-Up
              </h2>
              <p className="text-sm text-slate-600 mt-1.5 max-w-2xl">
                {activeBranchInfo
                  ? `${activeBranchInfo.address} · Desk: ${activeBranchInfo.phone}`
                  : '18 years of clinical care across Bapunagar, Nikol, and Naranpura. Every booking, check-in, and post-treatment recall runs automatically.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('schedule')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0E9AA7] rounded-lg hover:bg-[#0B7E89] transition-colors whitespace-nowrap"
              >
                <CalendarCheck className="w-3.5 h-3.5" />
                <span>Open Today&apos;s OPD Queue</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('automations')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
              >
                <span>Manage {metrics.activeAutomations} Active Rules</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 relative min-h-[180px] bg-slate-100 border-t lg:border-t-0 lg:border-l border-slate-200 overflow-hidden">
            {!bannerError ? (
              <img
                src={CLINIC_OPERATORY_IMAGE}
                alt="Shanti Dental Clinic operatory suite"
                referrerPolicy="no-referrer"
                onError={() => setBannerError(true)}
                className="w-full h-full object-cover object-right scale-125 origin-right lg:absolute lg:inset-0"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center p-6 bg-gradient-to-br from-[#EAF7F8] to-slate-100 text-xs font-medium text-slate-600">
                Shanti Dental Operatory Suite
              </div>
            )}
          </div>
        </div>

        {/* 4-column KPI Strip separated by hairlines */}
        <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-slate-200 divide-y lg:divide-y-0 divide-x divide-slate-200 bg-[#FAFCFD]">
          <div className="p-5">
            <p className="text-xs font-medium text-slate-500">Today&apos;s OPD Slots</p>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                {metrics.appointmentsToday}
              </span>
              <span className="text-xs text-slate-500 tabular-nums">
                {metrics.checkedInOrChair} active in clinic
              </span>
            </div>
          </div>

          <div className="p-5">
            <p className="text-xs font-medium text-slate-500">Active Automations</p>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                {metrics.activeAutomations}/{metrics.totalAutomations}
              </span>
              <span className="text-xs text-[#0B7A85] font-medium">WhatsApp &amp; SMS</span>
            </div>
          </div>

          <div className="p-5">
            <p className="text-xs font-medium text-slate-500">Dispatches Logged</p>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                {metrics.messagesDispatched}
              </span>
              <span className="text-xs text-slate-500">Auto-reminders sent</span>
            </div>
          </div>

          <div className="p-5">
            <p className="text-xs font-medium text-slate-500">Recalls &amp; Web Leads</p>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                {metrics.dueRecalls + metrics.pendingInquiries}
              </span>
              <span className="text-xs text-[#EA7317] font-medium tabular-nums">
                {metrics.dueRecalls} recalls · {metrics.pendingInquiries} leads
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Split: Today's Chair Queue + Specialist Load / Recalls */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Today's OPD Chair Queue */}
        <section className="xl:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-sm font-semibold text-slate-900">
                Today&apos;s Chair Queue
              </h3>
              <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                Date: {todayDate} · Check-in and completion trigger instant patient automations
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('schedule')}
              className="text-xs font-medium text-[#0B7A85] hover:underline whitespace-nowrap shrink-0"
            >
              Full Schedule
            </button>
          </div>

          {branchFilteredAppointments.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm font-medium text-slate-700">
                No OPD appointments scheduled for this branch today.
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Switch to All Branches or schedule a new patient visit.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {branchFilteredAppointments.map((appt) => {
                const doctor = DOCTORS.find((d) => d.id === appt.doctorId);
                const branch = BRANCHES.find((b) => b.id === appt.branchId);
                const statusMeta = STATUS_LABEL[appt.status];

                return (
                  <div
                    key={appt.id}
                    className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors"
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div className="font-mono text-xs font-semibold text-slate-900 tabular-nums pt-0.5 w-16 shrink-0">
                        {formatTime12h(appt.time24h)}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-semibold text-slate-900">
                            {appt.patientName}
                          </span>
                          <span className="text-slate-300" aria-hidden="true">
                            ·
                          </span>
                          <span className={`text-xs ${statusMeta.colorClass}`}>
                            {statusMeta.text}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                          {appt.treatment} · {doctor?.name} · {branch?.shortLabel} Chair{' '}
                          <span className="font-mono tabular-nums">{appt.chairNumber}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {appt.status === 'scheduled' && (
                        <>
                          <button
                            type="button"
                            onClick={() => onSendManualReminder(appt.id)}
                            aria-label={`Send WhatsApp reminder to ${appt.patientName}`}
                            className="px-2.5 py-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-md hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap"
                          >
                            Remind
                          </button>
                          <button
                            type="button"
                            onClick={() => onUpdateAppointmentStatus(appt.id, 'checked-in')}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-[#0E9AA7] rounded-md hover:bg-[#0B7E89] transition-colors whitespace-nowrap"
                          >
                            <UserCheck className="w-3.5 h-3.5" />
                            <span>Check In</span>
                          </button>
                        </>
                      )}
                      {appt.status === 'checked-in' && (
                        <button
                          type="button"
                          onClick={() => onUpdateAppointmentStatus(appt.id, 'in-chair')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-[#EA7317] rounded-md hover:bg-[#D1630F] transition-colors whitespace-nowrap"
                        >
                          <Clock className="w-3.5 h-3.5" />
                          <span>Move to Chair</span>
                        </button>
                      )}
                      {appt.status === 'in-chair' && (
                        <button
                          type="button"
                          onClick={() => onUpdateAppointmentStatus(appt.id, 'completed')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-emerald-600 rounded-md hover:bg-emerald-700 transition-colors whitespace-nowrap"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Complete Visit</span>
                        </button>
                      )}
                      {appt.status === 'completed' && (
                        <span className="text-xs text-slate-400 font-mono whitespace-nowrap">
                          Post-op queued
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Right Column: Specialists Roster + Pending Inquiries */}
        <div className="xl:col-span-5 space-y-6">
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200">
              <h3 className="font-display text-sm font-semibold text-slate-900">
                Specialist Doctors on OPD Roster
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Live patient count per consultant today
              </p>
            </div>
            <div className="divide-y divide-slate-100">
              {DOCTORS.map((doc) => {
                const count = branchFilteredAppointments.filter(
                  (a) => a.doctorId === doc.id
                ).length;
                return (
                  <div
                    key={doc.id}
                    className="px-6 py-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <DoctorAvatar src={doc.avatarUrl} name={doc.name} />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">
                          {doc.name}
                        </p>
                        <p className="text-xs text-slate-500 truncate">
                          {doc.credentials} · {doc.specialty}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                        {count}
                      </span>
                      <p className="text-[11px] text-slate-500">today</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="font-display text-sm font-semibold text-slate-900">
                  Website Inquiries &amp; Due Recalls
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Immediate follow-up queue from shantidental.co.in
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('patients')}
                className="text-xs font-medium text-[#0B7A85] hover:underline whitespace-nowrap"
              >
                View All
              </button>
            </div>

            <div className="divide-y divide-slate-100">
              {activeInquiries.map((inq) => {
                const branch = BRANCHES.find((b) => b.id === inq.branchId);
                return (
                  <div
                    key={inq.id}
                    className="px-6 py-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">
                        {inq.patientName}{' '}
                        <span className="text-xs font-normal text-slate-500">
                          · Web Inquiry
                        </span>
                      </p>
                      <p className="text-xs text-slate-500 truncate mt-0.5">
                        {inq.serviceInterest} · {branch?.shortLabel} · {inq.preferredSession}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onConvertInquiry(inq)}
                      className="px-3 py-1.5 text-xs font-medium text-[#0B7A85] bg-[#EAF7F8] rounded-md hover:bg-[#D7F0F2] transition-colors whitespace-nowrap shrink-0"
                    >
                      Book Slot
                    </button>
                  </div>
                );
              })}

              {dueRecalls.map((pat) => {
                const branch = BRANCHES.find((b) => b.id === pat.branchId);
                return (
                  <div
                    key={pat.id}
                    className="px-6 py-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">
                        {pat.name}{' '}
                        <span
                          className={`text-xs font-medium ${
                            pat.recallStatus === 'overdue'
                              ? 'text-red-600'
                              : 'text-[#EA7317]'
                          }`}
                        >
                          · {pat.recallStatus === 'overdue' ? 'Recall Overdue' : 'Recall Due'}
                        </span>
                      </p>
                      <p className="text-xs text-slate-500 truncate mt-0.5">
                        {pat.recallReason} · {branch?.shortLabel}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSendRecallMessage(pat.id)}
                      aria-label={`Send recall reminder to ${pat.name}`}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                    >
                      <Send className="w-3 h-3 text-[#0E9AA7]" />
                      <span>Send Recall</span>
                    </button>
                  </div>
                );
              })}

              {activeInquiries.length === 0 && dueRecalls.length === 0 && (
                <div className="px-6 py-6 text-center text-xs text-slate-500">
                  All inquiries and due recalls for this branch are up to date.
                </div>
              )}
            </div>
          </section>
        </div>
      </div>

      {/* Recent Dispatch Activity Strip */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-[#0E9AA7]" />
            <h3 className="font-display text-sm font-semibold text-slate-900">
              Latest Automated Dispatches
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('dispatch')}
            className="text-xs font-medium text-[#0B7A85] hover:underline whitespace-nowrap"
          >
            Open Full Log
          </button>
        </div>
        <div className="divide-y divide-slate-100">
          {recentLogs.map((log) => {
            const branch = BRANCHES.find((b) => b.id === log.branchId);
            return (
              <div
                key={log.id}
                className="px-6 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-900">
                    {log.patientName}{' '}
                    <span className="font-normal text-slate-500">
                      · {log.channel} · {log.ruleName} · {branch?.shortLabel}
                    </span>
                  </p>
                  <p className="text-xs text-slate-600 truncate mt-0.5">
                    {log.renderedMessage}
                  </p>
                </div>
                <span className="text-xs font-mono text-emerald-700 shrink-0 whitespace-nowrap">
                  {log.status}
                </span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
