import React, { useMemo, useState } from 'react';
import { Bell, CalendarPlus, CheckCircle2, Clock, UserCheck, UserX } from 'lucide-react';
import type {
  Appointment,
  AppointmentStatus,
  BranchId,
  OpdSession,
} from '../types/clinic';
import { BRANCHES, DOCTORS, getOffsetDateStr } from '../data/seedData';
import { formatTime12h, getSessionLabel } from '../utils/clinicSchedule';

interface ScheduleViewProps {
  todayDate: string;
  selectedBranch: BranchId | 'all';
  appointments: Appointment[];
  onUpdateStatus: (id: string, status: AppointmentStatus) => void;
  onSendReminder: (id: string) => void;
  onOpenNewAppointment: () => void;
}

const SESSIONS_ORDER: OpdSession[] = ['morning', 'evening', 'sunday'];

export function ScheduleView({
  todayDate,
  selectedBranch,
  appointments,
  onUpdateStatus,
  onSendReminder,
  onOpenNewAppointment,
}: ScheduleViewProps) {
  const tomorrowDate = getOffsetDateStr(1);
  const [dateFilter, setDateFilter] = useState<string>(todayDate);
  const [doctorFilter, setDoctorFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<AppointmentStatus | 'all'>('all');

  const filtered = useMemo(() => {
    return appointments
      .filter((a) => {
        if (dateFilter !== 'all' && a.date !== dateFilter) return false;
        if (selectedBranch !== 'all' && a.branchId !== selectedBranch) return false;
        if (doctorFilter !== 'all' && a.doctorId !== doctorFilter) return false;
        if (statusFilter !== 'all' && a.status !== statusFilter) return false;
        return true;
      })
      .sort((a, b) => a.date.localeCompare(b.date) || a.time24h.localeCompare(b.time24h));
  }, [appointments, dateFilter, selectedBranch, doctorFilter, statusFilter]);

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <section className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setDateFilter(todayDate)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                dateFilter === todayDate
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Today ({todayDate})
            </button>
            <button
              type="button"
              onClick={() => setDateFilter(tomorrowDate)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                dateFilter === tomorrowDate
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Tomorrow
            </button>
            <button
              type="button"
              onClick={() => setDateFilter('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                dateFilter === 'all'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Dates
            </button>
          </div>

          <select
            aria-label="Filter by specialist doctor"
            value={doctorFilter}
            onChange={(e) => setDoctorFilter(e.target.value)}
            className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0E9AA7]/30"
          >
            <option value="all">All Specialists</option>
            {DOCTORS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by appointment status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as AppointmentStatus | 'all')}
            className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0E9AA7]/30"
          >
            <option value="all">All Statuses</option>
            <option value="scheduled">Scheduled</option>
            <option value="checked-in">Checked-In</option>
            <option value="in-chair">In Chair</option>
            <option value="completed">Completed</option>
            <option value="no-show">No-Show</option>
          </select>
        </div>

        <button
          type="button"
          onClick={onOpenNewAppointment}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0E9AA7] rounded-lg hover:bg-[#0B7E89] transition-colors whitespace-nowrap self-start lg:self-auto"
        >
          <CalendarPlus className="w-3.5 h-3.5" />
          <span>Book OPD Slot</span>
        </button>
      </section>

      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <p className="text-sm font-semibold text-slate-800">
            No appointments match your selected OPD filters
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Adjust the date, branch, or doctor filter, or book a new slot.
          </p>
          <button
            type="button"
            onClick={onOpenNewAppointment}
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0E9AA7] rounded-lg hover:bg-[#0B7E89] transition-colors"
          >
            <CalendarPlus className="w-3.5 h-3.5" />
            <span>Schedule Appointment</span>
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {SESSIONS_ORDER.map((sessionKey) => {
            const sessionItems = filtered.filter((a) => a.session === sessionKey);
            if (sessionItems.length === 0) return null;

            return (
              <section
                key={sessionKey}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden"
              >
                <div className="px-6 py-3.5 border-b border-slate-200 bg-[#FAFCFD] flex items-center justify-between">
                  <h2 className="font-display text-sm font-semibold text-slate-900">
                    {getSessionLabel(sessionKey)}
                  </h2>
                  <span className="text-xs font-mono text-slate-500 tabular-nums">
                    {sessionItems.length} patient{sessionItems.length === 1 ? '' : 's'}
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 text-[11px] font-semibold text-slate-500">
                        <th className="py-2.5 px-6 whitespace-nowrap">Slot Time</th>
                        <th className="py-2.5 px-4 whitespace-nowrap">Patient</th>
                        <th className="py-2.5 px-4 whitespace-nowrap">Treatment</th>
                        <th className="py-2.5 px-4 whitespace-nowrap">Specialist</th>
                        <th className="py-2.5 px-4 whitespace-nowrap">Branch / Chair</th>
                        <th className="py-2.5 px-4 whitespace-nowrap">Status</th>
                        <th className="py-2.5 px-6 text-right whitespace-nowrap">
                          Chair &amp; Automation Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {sessionItems.map((appt) => {
                        const doc = DOCTORS.find((d) => d.id === appt.doctorId);
                        const branch = BRANCHES.find((b) => b.id === appt.branchId);

                        return (
                          <tr
                            key={appt.id}
                            className="hover:bg-slate-50/80 transition-colors"
                          >
                            <td className="py-3.5 px-6 font-mono font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                              <div>{formatTime12h(appt.time24h)}</div>
                              {dateFilter === 'all' && (
                                <div className="text-[11px] font-normal text-slate-500">
                                  {appt.date}
                                </div>
                              )}
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="font-semibold text-slate-900 text-sm">
                                {appt.patientName}
                              </div>
                              <div className="font-mono text-slate-500 tabular-nums">
                                {appt.patientPhone}
                              </div>
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="font-medium text-slate-800">
                                {appt.treatment}
                              </div>
                              {appt.notes && (
                                <div className="text-slate-500 max-w-[220px] truncate">
                                  {appt.notes}
                                </div>
                              )}
                            </td>
                            <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">
                              {doc?.name}
                            </td>
                            <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap tabular-nums">
                              {branch?.shortLabel} · Chair {appt.chairNumber}
                            </td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <span
                                className={`font-medium ${
                                  appt.status === 'checked-in'
                                    ? 'text-[#0B7A85]'
                                    : appt.status === 'in-chair'
                                    ? 'text-[#EA7317]'
                                    : appt.status === 'completed'
                                    ? 'text-emerald-700'
                                    : appt.status === 'no-show'
                                    ? 'text-red-600'
                                    : 'text-slate-600'
                                }`}
                              >
                                {appt.status === 'checked-in'
                                  ? 'Checked-In'
                                  : appt.status === 'in-chair'
                                  ? 'In Chair'
                                  : appt.status === 'completed'
                                  ? 'Completed'
                                  : appt.status === 'no-show'
                                  ? 'No-Show'
                                  : 'Scheduled'}
                              </span>
                            </td>
                            <td className="py-3.5 px-6 text-right whitespace-nowrap">
                              <div className="inline-flex items-center justify-end gap-2">
                                {appt.status === 'scheduled' && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => onSendReminder(appt.id)}
                                      aria-label={`Send reminder to ${appt.patientName}`}
                                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50"
                                    >
                                      <Bell className="w-3 h-3 text-[#0E9AA7]" />
                                      <span>Remind</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => onUpdateStatus(appt.id, 'checked-in')}
                                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-white bg-[#0E9AA7] rounded-md hover:bg-[#0B7E89]"
                                    >
                                      <UserCheck className="w-3 h-3" />
                                      <span>Check In</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => onUpdateStatus(appt.id, 'no-show')}
                                      aria-label={`Mark ${appt.patientName} as no-show`}
                                      className="p-1.5 text-slate-400 hover:text-red-600 rounded-md hover:bg-red-50"
                                      title="Mark No-Show"
                                    >
                                      <UserX className="w-3.5 h-3.5" />
                                    </button>
                                  </>
                                )}
                                {appt.status === 'checked-in' && (
                                  <button
                                    type="button"
                                    onClick={() => onUpdateStatus(appt.id, 'in-chair')}
                                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-[#EA7317] rounded-md hover:bg-[#D1630F]"
                                  >
                                    <Clock className="w-3 h-3" />
                                    <span>In Chair</span>
                                  </button>
                                )}
                                {appt.status === 'in-chair' && (
                                  <button
                                    type="button"
                                    onClick={() => onUpdateStatus(appt.id, 'completed')}
                                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-emerald-600 rounded-md hover:bg-emerald-700"
                                  >
                                    <CheckCircle2 className="w-3 h-3" />
                                    <span>Complete Visit</span>
                                  </button>
                                )}
                                {(appt.status === 'completed' || appt.status === 'no-show') && (
                                  <span className="text-slate-400 font-mono">
                                    {appt.status === 'completed' ? 'Review triggered' : 'Follow-up ready'}
                                  </span>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
