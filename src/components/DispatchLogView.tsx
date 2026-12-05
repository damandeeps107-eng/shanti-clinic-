import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import type { BranchId, DispatchLog, MessageChannel } from '../types/clinic';
import { BRANCHES } from '../data/seedData';

interface DispatchLogViewProps {
  selectedBranch: BranchId | 'all';
  logs: DispatchLog[];
}

export function DispatchLogView({ selectedBranch, logs }: DispatchLogViewProps) {
  const [channelFilter, setChannelFilter] = useState<MessageChannel | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredLogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return logs.filter((log) => {
      if (selectedBranch !== 'all' && log.branchId !== selectedBranch) return false;
      if (channelFilter !== 'all' && log.channel !== channelFilter) return false;
      if (
        q &&
        !log.patientName.toLowerCase().includes(q) &&
        !log.ruleName.toLowerCase().includes(q) &&
        !log.renderedMessage.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [logs, selectedBranch, channelFilter, searchQuery]);

  const formatTimestamp = (iso: string) => {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return iso;
    return date.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(['all', 'WhatsApp', 'SMS', 'Email'] as const).map((ch) => (
              <button
                key={ch}
                type="button"
                onClick={() => setChannelFilter(ch)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  channelFilter === ch
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {ch === 'all' ? 'All Channels' : ch}
              </button>
            ))}
          </div>

          <div className="relative min-w-[220px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search patient or message text..."
              aria-label="Search dispatch logs"
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0E9AA7]/30"
            />
          </div>
        </div>

        <span className="text-xs font-mono text-slate-500 tabular-nums">
          {filteredLogs.length} message{filteredLogs.length === 1 ? '' : 's'}
        </span>
      </section>

      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {filteredLogs.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-slate-800">
              No outgoing automation dispatches match this filter
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Trigger a check-in, booking confirmation, or workflow test run to populate this log.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-[#FAFCFD] text-[11px] font-semibold text-slate-500">
                  <th className="py-3 px-6 whitespace-nowrap">Time</th>
                  <th className="py-3 px-4 whitespace-nowrap">Patient</th>
                  <th className="py-3 px-4 whitespace-nowrap">Channel · Rule</th>
                  <th className="py-3 px-4 whitespace-nowrap">Branch</th>
                  <th className="py-3 px-4">Rendered Message</th>
                  <th className="py-3 px-6 text-right whitespace-nowrap">Delivery</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredLogs.map((log) => {
                  const branch = BRANCHES.find((b) => b.id === log.branchId);
                  return (
                    <tr key={log.id} className="hover:bg-slate-50/70 align-top">
                      <td className="py-3.5 px-6 font-mono text-slate-600 tabular-nums whitespace-nowrap">
                        {formatTimestamp(log.timestamp)}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="font-semibold text-slate-900">{log.patientName}</div>
                        <div className="font-mono text-slate-500 tabular-nums">{log.phone}</div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="font-medium text-[#0B7A85]">{log.channel}</div>
                        <div className="text-slate-600">{log.ruleName}</div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                        {branch?.shortLabel}
                      </td>
                      <td className="py-3.5 px-4 text-slate-700 max-w-md leading-relaxed">
                        {log.renderedMessage}
                      </td>
                      <td className="py-3.5 px-6 text-right whitespace-nowrap font-mono">
                        <span
                          className={
                            log.status === 'Delivered'
                              ? 'text-emerald-700 font-medium'
                              : 'text-[#0B7A85]'
                          }
                        >
                          {log.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
