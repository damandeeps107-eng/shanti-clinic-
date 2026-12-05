import React from 'react';
import { CalendarPlus, Globe } from 'lucide-react';
import type { BranchId, WorkspaceTab } from '../types/clinic';
import { BRANCHES } from '../data/seedData';
import { MobileMenuButton } from './Sidebar';

interface TopBarProps {
  activeTab: WorkspaceTab;
  selectedBranch: BranchId | 'all';
  onSelectBranch: (branch: BranchId | 'all') => void;
  onOpenNewAppointment: () => void;
  onOpenInquirySimulator: () => void;
  onOpenMobileMenu: () => void;
}

const TAB_TITLES: Record<WorkspaceTab, { title: string; subtitle: string }> = {
  overview: {
    title: 'Clinic Operations Overview',
    subtitle: 'Ahmedabad Multi-Branch Desk & Automation Summary',
  },
  schedule: {
    title: 'OPD Chair Schedule',
    subtitle: 'Morning (9 AM–2 PM) & Evening (5 PM–9 PM) Slot Control',
  },
  automations: {
    title: 'Patient Automation Workflows',
    subtitle: 'WhatsApp & SMS Rules, Triggers, and Message Templates',
  },
  patients: {
    title: 'Patients, Recalls & Inquiries',
    subtitle: 'Treatment Follow-Ups and shantidental.co.in Lead Capture',
  },
  dispatch: {
    title: 'Automation Dispatch Log',
    subtitle: 'Outgoing Patient Reminders, Confirmations & Auto-Replies',
  },
};

export function TopBar({
  activeTab,
  selectedBranch,
  onSelectBranch,
  onOpenNewAppointment,
  onOpenInquirySimulator,
  onOpenMobileMenu,
}: TopBarProps) {
  const info = TAB_TITLES[activeTab];

  return (
    <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <MobileMenuButton onOpen={onOpenMobileMenu} />
        <div className="min-w-0">
          <h1 className="font-display text-sm sm:text-lg font-semibold text-slate-900 whitespace-nowrap truncate">
            {info.title}
          </h1>
          <p className="hidden md:block text-xs text-slate-500 truncate">
            {info.subtitle}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <div
          role="group"
          aria-label="Filter clinic branch"
          className="hidden xl:flex items-center gap-1 p-1 bg-slate-100 rounded-lg"
        >
          <button
            type="button"
            onClick={() => onSelectBranch('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              selectedBranch === 'all'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Branches
          </button>
          {BRANCHES.map((branch) => (
            <button
              key={branch.id}
              type="button"
              onClick={() => onSelectBranch(branch.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                selectedBranch === branch.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {branch.shortLabel}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onOpenInquirySimulator}
          className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
        >
          <Globe className="w-3.5 h-3.5 text-[#EA7317]" />
          <span>Web Inquiry</span>
        </button>

        <button
          type="button"
          onClick={onOpenNewAppointment}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0E9AA7] rounded-lg hover:bg-[#0B7E89] transition-colors whitespace-nowrap shrink-0"
        >
          <CalendarPlus className="w-3.5 h-3.5" />
          <span>New Appointment</span>
        </button>
      </div>
    </header>
  );
}
