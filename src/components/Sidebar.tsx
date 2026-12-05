import React from 'react';
import {
  Activity,
  CalendarClock,
  LayoutDashboard,
  Menu,
  MessageSquareText,
  Users,
  Workflow,
  X,
} from 'lucide-react';
import type { BranchId, WorkspaceTab } from '../types/clinic';
import { BRANCHES } from '../data/seedData';

interface SidebarProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  selectedBranch: BranchId | 'all';
  onSelectBranch: (branch: BranchId | 'all') => void;
  pendingInquiriesCount: number;
  dueRecallsCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{
  id: WorkspaceTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'schedule', label: 'OPD Schedule', icon: CalendarClock },
  { id: 'automations', label: 'Automation Rules', icon: Workflow },
  { id: 'patients', label: 'Patients & Recalls', icon: Users },
  { id: 'dispatch', label: 'Dispatch Log', icon: MessageSquareText },
];

export function ShantiLogoMark() {
  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <circle cx="18" cy="18" r="16.5" stroke="#0E9AA7" strokeWidth="2" fill="#F0FAFB" />
      <path
        d="M11.5 14.5C11.5 11.4 13.9 9.5 16.3 10.2C17.2 10.45 17.7 10.8 18 10.8C18.3 10.8 18.8 10.45 19.7 10.2C22.1 9.5 24.5 11.4 24.5 14.5C24.5 17.8 22.9 22.8 21.1 24.5C20.2 25.3 19.4 24.4 19.1 22.4C18.9 20.9 18.4 20.3 18 20.3C17.6 20.3 17.1 20.9 16.9 22.4C16.6 24.4 15.8 25.3 14.9 24.5C13.1 22.8 11.5 17.8 11.5 14.5Z"
        fill="#0E9AA7"
      />
      <path
        d="M8.5 22.5C11.2 26.8 14.8 28.5 18 28.5C21.2 28.5 24.8 26.8 27.5 22.5"
        stroke="#EA7317"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Sidebar({
  activeTab,
  onSelectTab,
  selectedBranch,
  onSelectBranch,
  pendingInquiriesCount,
  dueRecallsCount,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white border-r border-slate-200">
      <div>
        <div className="flex items-center justify-between px-5 h-16 border-b border-slate-200">
          <div className="flex items-center gap-2.5 min-w-0">
            <ShantiLogoMark />
            <span className="font-display text-[15px] font-bold tracking-tight text-slate-900 whitespace-nowrap truncate">
              Shanti Dental
            </span>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="lg:hidden p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav aria-label="Clinic workspace sections" className="px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const badgeCount =
              item.id === 'patients' ? pendingInquiriesCount + dueRecallsCount : 0;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectTab(item.id);
                  onCloseMobile();
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-[#EAF7F8] text-[#0B7A85]'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-[#0E9AA7]' : 'text-slate-400'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {badgeCount > 0 && (
                  <span className="text-xs font-mono tabular-nums text-slate-500 ml-2">
                    {badgeCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="px-4 pt-3 pb-4 border-t border-slate-100">
          <p className="text-xs font-medium text-slate-500 px-1 mb-2">
            Ahmedabad Branches
          </p>
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => {
                onSelectBranch('all');
                onCloseMobile();
              }}
              className={`w-full text-left px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center justify-between ${
                selectedBranch === 'all'
                  ? 'bg-slate-100 text-slate-900'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <span>All 3 Clinics</span>
              <span className="font-mono tabular-nums text-slate-400">7 chairs</span>
            </button>
            {BRANCHES.map((branch) => (
              <button
                key={branch.id}
                type="button"
                onClick={() => {
                  onSelectBranch(branch.id);
                  onCloseMobile();
                }}
                className={`w-full text-left px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center justify-between ${
                  selectedBranch === branch.id
                    ? 'bg-slate-100 text-slate-900'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span className="truncate">{branch.shortLabel}</span>
                <span className="font-mono tabular-nums text-slate-400">
                  {branch.chairsCount} chairs
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="px-5 py-4 border-t border-slate-200 bg-[#FAFCFD]">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 mb-1.5">
          <Activity className="w-3.5 h-3.5 text-[#0E9AA7]" />
          <span>Clinic OPD Hours</span>
        </div>
        <div className="space-y-1 text-xs text-slate-600 tabular-nums">
          <p className="flex justify-between">
            <span>Mon–Sat AM</span>
            <span className="font-mono text-slate-800">09:00–14:00</span>
          </p>
          <p className="flex justify-between">
            <span>Mon–Sat PM</span>
            <span className="font-mono text-slate-800">17:00–21:00</span>
          </p>
          <p className="flex justify-between">
            <span>Sunday</span>
            <span className="font-mono text-slate-800">10:00–13:00</span>
          </p>
        </div>
        <p className="mt-2.5 pt-2 border-t border-slate-200 text-xs text-slate-500 font-mono tabular-nums">
          Desk · +91 9712961548
        </p>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-64 shrink-0 h-screen sticky top-0">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}

export function MobileMenuButton({ onOpen }: { onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label="Open navigation menu"
      className="lg:hidden p-2 -ml-1 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100"
    >
      <Menu className="w-5 h-5" />
    </button>
  );
}
