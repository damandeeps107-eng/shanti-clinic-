import React, { useMemo, useState } from 'react';
import { CalendarPlus, Globe, Search, Send } from 'lucide-react';
import type {
  BranchId,
  PatientRecord,
  RecallStatus,
  WebInquiry,
} from '../types/clinic';
import { BRANCHES, DOCTORS } from '../data/seedData';

interface PatientsViewProps {
  selectedBranch: BranchId | 'all';
  patients: PatientRecord[];
  inquiries: WebInquiry[];
  onSendRecall: (patientId: string) => void;
  onBookPatientFollowUp: (patient: PatientRecord) => void;
  onConvertInquiry: (inquiry: WebInquiry) => void;
  onOpenInquirySimulator: () => void;
}

const RECALL_STATUS_STYLE: Record<RecallStatus, { label: string; cls: string }> = {
  overdue: { label: 'Overdue', cls: 'text-red-600 font-semibold' },
  'due-soon': { label: 'Due Soon', cls: 'text-[#EA7317] font-semibold' },
  reminded: { label: 'Reminded', cls: 'text-[#0B7A85] font-medium' },
  booked: { label: 'Booked', cls: 'text-emerald-700 font-medium' },
};

export function PatientsView({
  selectedBranch,
  patients,
  inquiries,
  onSendRecall,
  onBookPatientFollowUp,
  onConvertInquiry,
  onOpenInquirySimulator,
}: PatientsViewProps) {
  const [subTab, setSubTab] = useState<'recalls' | 'inquiries'>('recalls');
  const [searchQuery, setSearchQuery] = useState('');
  const [recallFilter, setRecallFilter] = useState<RecallStatus | 'all'>('all');

  const filteredPatients = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return patients.filter((p) => {
      if (selectedBranch !== 'all' && p.branchId !== selectedBranch) return false;
      if (recallFilter !== 'all' && p.recallStatus !== recallFilter) return false;
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.phone.toLowerCase().includes(q) &&
        !p.treatmentPlan.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [patients, selectedBranch, recallFilter, searchQuery]);

  const filteredInquiries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return inquiries.filter((i) => {
      if (selectedBranch !== 'all' && i.branchId !== selectedBranch) return false;
      if (
        q &&
        !i.patientName.toLowerCase().includes(q) &&
        !i.serviceInterest.toLowerCase().includes(q) &&
        !i.phone.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [inquiries, selectedBranch, searchQuery]);

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setSubTab('recalls')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                subTab === 'recalls'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Recall Pipeline ({filteredPatients.length})
            </button>
            <button
              type="button"
              onClick={() => setSubTab('inquiries')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                subTab === 'inquiries'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Website Inquiries ({filteredInquiries.length})
            </button>
          </div>

          <div className="relative min-w-[220px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search patient, phone, treatment..."
              aria-label="Search patients or inquiries"
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0E9AA7]/30"
            />
          </div>

          {subTab === 'recalls' && (
            <select
              aria-label="Filter by recall status"
              value={recallFilter}
              onChange={(e) => setRecallFilter(e.target.value as RecallStatus | 'all')}
              className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0E9AA7]/30"
            >
              <option value="all">All Recall States</option>
              <option value="overdue">Overdue</option>
              <option value="due-soon">Due Soon</option>
              <option value="reminded">Reminded</option>
              <option value="booked">Booked</option>
            </select>
          )}
        </div>

        <button
          type="button"
          onClick={onOpenInquirySimulator}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0E9AA7] rounded-lg hover:bg-[#0B7E89] transition-colors whitespace-nowrap self-start lg:self-auto"
        >
          <Globe className="w-3.5 h-3.5" />
          <span>Simulate shantidental.co.in Inquiry</span>
        </button>
      </section>

      {subTab === 'recalls' ? (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          {filteredPatients.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm font-medium text-slate-800">No patient recall records match</p>
              <p className="text-xs text-slate-500 mt-1">
                Try clearing your search or switching branch filters.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-[#FAFCFD] text-[11px] font-semibold text-slate-500">
                    <th className="py-3 px-6 whitespace-nowrap">Patient</th>
                    <th className="py-3 px-4 whitespace-nowrap">Branch &amp; Doctor</th>
                    <th className="py-3 px-4 whitespace-nowrap">Treatment &amp; Recall Reason</th>
                    <th className="py-3 px-4 whitespace-nowrap">Next Recall Date</th>
                    <th className="py-3 px-4 whitespace-nowrap">Status</th>
                    <th className="py-3 px-6 text-right whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredPatients.map((pat) => {
                    const branch = BRANCHES.find((b) => b.id === pat.branchId);
                    const doc = DOCTORS.find((d) => d.id === pat.primaryDoctorId);
                    const statusStyle = RECALL_STATUS_STYLE[pat.recallStatus];

                    return (
                      <tr key={pat.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3.5 px-6">
                          <div className="font-semibold text-slate-900 text-sm">
                            {pat.name}{' '}
                            <span className="text-xs font-normal text-slate-500 tabular-nums">
                              ({pat.age}y)
                            </span>
                          </div>
                          <div className="font-mono text-slate-500 tabular-nums">
                            {pat.phone}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="font-medium text-slate-800">{branch?.shortLabel}</div>
                          <div className="text-slate-500">{doc?.name}</div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-medium text-slate-800">{pat.treatmentPlan}</div>
                          <div className="text-slate-500 max-w-[260px] truncate">
                            {pat.recallReason}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-mono tabular-nums text-slate-700 whitespace-nowrap">
                          <div>{pat.nextRecallDate}</div>
                          <div className="text-[11px] text-slate-400">
                            Last: {pat.lastVisitDate}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className={statusStyle.cls}>{statusStyle.label}</span>
                        </td>
                        <td className="py-3.5 px-6 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => onSendRecall(pat.id)}
                              aria-label={`Send recall WhatsApp to ${pat.name}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50"
                            >
                              <Send className="w-3 h-3 text-[#0E9AA7]" />
                              <span>Send Recall</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onBookPatientFollowUp(pat)}
                              aria-label={`Book follow-up appointment for ${pat.name}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-white bg-[#0E9AA7] rounded-md hover:bg-[#0B7E89]"
                            >
                              <CalendarPlus className="w-3 h-3" />
                              <span>Book</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ) : (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          {filteredInquiries.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm font-medium text-slate-800">No website inquiries found</p>
              <p className="text-xs text-slate-500 mt-1">
                Test capturing a live patient lead from shantidental.co.in.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredInquiries.map((inq) => {
                const branch = BRANCHES.find((b) => b.id === inq.branchId);
                return (
                  <div
                    key={inq.id}
                    className="px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/70"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-slate-900">
                          {inq.patientName}
                        </span>
                        <span className="text-slate-300" aria-hidden="true">
                          ·
                        </span>
                        <span className="font-mono text-xs text-slate-600 tabular-nums">
                          {inq.phone}
                        </span>
                        <span className="text-slate-300" aria-hidden="true">
                          ·
                        </span>
                        <span
                          className={`text-xs font-medium ${
                            inq.status === 'converted'
                              ? 'text-emerald-700'
                              : inq.status === 'auto-replied'
                              ? 'text-[#0B7A85]'
                              : 'text-[#EA7317]'
                          }`}
                        >
                          {inq.status === 'converted'
                            ? 'Booked into OPD'
                            : inq.status === 'auto-replied'
                            ? 'WhatsApp Auto-Replied'
                            : 'New Lead'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-700">
                        <span className="font-medium">{inq.serviceInterest}</span> ·{' '}
                        {branch?.name} · Preferred: {inq.preferredSession}
                      </p>
                      <p className="text-xs text-slate-500">{inq.message}</p>
                    </div>

                    <div className="shrink-0">
                      {inq.status !== 'converted' ? (
                        <button
                          type="button"
                          onClick={() => onConvertInquiry(inq)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0E9AA7] rounded-lg hover:bg-[#0B7E89] whitespace-nowrap"
                        >
                          <CalendarPlus className="w-3.5 h-3.5" />
                          <span>Convert to Appointment</span>
                        </button>
                      ) : (
                        <span className="text-xs font-mono text-emerald-700">
                          Converted
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
