import React, { useState } from 'react';
import { Check, Edit3, Play, X } from 'lucide-react';
import type { AutomationRule, BranchId, PatientRecord } from '../types/clinic';
import { BRANCHES, DOCTORS } from '../data/seedData';
import { MERGE_TAGS, renderMessageTemplate } from '../utils/automationEngine';

interface AutomationsViewProps {
  rules: AutomationRule[];
  patients: PatientRecord[];
  selectedBranch: BranchId | 'all';
  onToggleRule: (ruleId: string) => void;
  onUpdateRuleTemplate: (ruleId: string, template: string, branchScope: BranchId | 'all') => void;
  onTestRunRule: (ruleId: string, patientId: string) => void;
}

export function AutomationsView({
  rules,
  patients,
  selectedBranch,
  onToggleRule,
  onUpdateRuleTemplate,
  onTestRunRule,
}: AutomationsViewProps) {
  const [editingRule, setEditingRule] = useState<AutomationRule | null>(null);
  const [draftTemplate, setDraftTemplate] = useState('');
  const [draftBranchScope, setDraftBranchScope] = useState<BranchId | 'all'>('all');

  const [testingRule, setTestingRule] = useState<AutomationRule | null>(null);
  const [testPatientId, setTestPatientId] = useState(patients[0]?.id || '');

  const visibleRules = rules.filter(
    (r) =>
      selectedBranch === 'all' ||
      r.branchScope === 'all' ||
      r.branchScope === selectedBranch
  );

  const openEditor = (rule: AutomationRule) => {
    setEditingRule(rule);
    setDraftTemplate(rule.template);
    setDraftBranchScope(rule.branchScope);
  };

  const handleSaveTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRule || !draftTemplate.trim()) return;
    onUpdateRuleTemplate(editingRule.id, draftTemplate.trim(), draftBranchScope);
    setEditingRule(null);
  };

  const openTestModal = (rule: AutomationRule) => {
    setTestingRule(rule);
    setTestPatientId(patients[0]?.id || '');
  };

  const handleConfirmTestRun = (e: React.FormEvent) => {
    e.preventDefault();
    if (!testingRule || !testPatientId) return;
    onTestRunRule(testingRule.id, testPatientId);
    setTestingRule(null);
  };

  const previewRendered = renderMessageTemplate(draftTemplate, {
    patient_name: 'Rohan Patel',
    doctor_name: DOCTORS[0].name,
    branch_name:
      draftBranchScope === 'all'
        ? BRANCHES[0].name
        : BRANCHES.find((b) => b.id === draftBranchScope)?.name || BRANCHES[0].name,
    branch_address: BRANCHES[0].address,
    appointment_date: 'Tomorrow',
    appointment_time: '10:30 AM',
    treatment: 'Dental Implants',
    clinic_phone: '+91 9712961548',
  });

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900">
            Clinic Workflow Engine
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Toggle automated WhatsApp/SMS journeys, customize clinical templates, or test-run any workflow on a patient.
          </p>
        </div>
        <div className="text-xs font-mono text-slate-600 tabular-nums shrink-0">
          {visibleRules.filter((r) => r.enabled).length} of {visibleRules.length} rules active
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {visibleRules.map((rule) => {
          const scopeLabel =
            rule.branchScope === 'all'
              ? 'All 3 Branches'
              : BRANCHES.find((b) => b.id === rule.branchScope)?.shortLabel || rule.branchScope;

          return (
            <article
              key={rule.id}
              className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-medium text-[#0B7A85]">{rule.channel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{rule.delayLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{scopeLabel}</span>
                    </div>
                    <h3 className="font-display text-sm font-semibold text-slate-900 mt-1">
                      {rule.name}
                    </h3>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={rule.enabled}
                    aria-label={`Toggle ${rule.name}`}
                    onClick={() => onToggleRule(rule.id)}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0E9AA7] ${
                      rule.enabled ? 'bg-[#0E9AA7]' : 'bg-slate-200'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                        rule.enabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  {rule.description}
                </p>

                <p className="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-700 leading-relaxed">
                  {rule.template}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                <div className="text-xs text-slate-500 tabular-nums">
                  <span className="font-mono font-semibold text-slate-800">
                    {rule.executionCount}
                  </span>{' '}
                  runs · {rule.enabled ? 'Active' : 'Paused'}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEditor(rule)}
                    aria-label={`Edit template for ${rule.name}`}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap"
                  >
                    <Edit3 className="w-3 h-3" />
                    <span>Edit Template</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openTestModal(rule)}
                    aria-label={`Run ${rule.name} now`}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-[#0E9AA7] rounded-md hover:bg-[#0B7E89] transition-colors whitespace-nowrap"
                  >
                    <Play className="w-3 h-3" />
                    <span>Run Now</span>
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Edit Template Modal */}
      {editingRule && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-rule-title"
        >
          <div className="bg-white border border-slate-200 rounded-xl w-full max-w-xl shadow-lg overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <div>
                <h3 id="edit-rule-title" className="font-display text-base font-semibold text-slate-900">
                  Edit Automation Template
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">{editingRule.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setEditingRule(null)}
                aria-label="Close template editor"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveTemplate} className="p-6 space-y-4">
              <div>
                <label
                  htmlFor="rule-branch-scope"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Branch Scope
                </label>
                <select
                  id="rule-branch-scope"
                  value={draftBranchScope}
                  onChange={(e) => setDraftBranchScope(e.target.value as BranchId | 'all')}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0E9AA7]/30"
                >
                  <option value="all">All Ahmedabad Branches</option>
                  {BRANCHES.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} only
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="rule-template-input"
                    className="text-xs font-medium text-slate-700"
                  >
                    Message Template ({editingRule.channel})
                  </label>
                </div>
                <textarea
                  id="rule-template-input"
                  rows={4}
                  value={draftTemplate}
                  onChange={(e) => setDraftTemplate(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0E9AA7]/30"
                />
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {MERGE_TAGS.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setDraftTemplate((prev) => `${prev} ${tag}`.trim())}
                      className="px-2 py-1 text-[11px] font-mono text-[#0B7A85] bg-[#EAF7F8] rounded hover:bg-[#D7F0F2] transition-colors"
                    >
                      + {tag}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-medium text-slate-700 mb-1.5">
                  Live Patient Preview
                </p>
                <div className="p-3 rounded-lg bg-[#F7FAFB] border border-slate-200 text-xs text-slate-800 leading-relaxed">
                  {previewRendered}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingRule(null)}
                  className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-[#0E9AA7] rounded-lg hover:bg-[#0B7E89]"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Save Template</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Test Run Modal */}
      {testingRule && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="test-run-title"
        >
          <div className="bg-white border border-slate-200 rounded-xl w-full max-w-md shadow-lg overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <div>
                <h3 id="test-run-title" className="font-display text-base font-semibold text-slate-900">
                  Run Workflow Trigger
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">{testingRule.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setTestingRule(null)}
                aria-label="Close test run dialog"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmTestRun} className="p-6 space-y-4">
              <div>
                <label
                  htmlFor="test-patient-select"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Select Patient to Dispatch Now
                </label>
                <select
                  id="test-patient-select"
                  value={testPatientId}
                  onChange={(e) => setTestPatientId(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0E9AA7]/30"
                >
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} — {p.treatmentPlan} ({p.phone})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setTestingRule(null)}
                  className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-[#0E9AA7] rounded-lg hover:bg-[#0B7E89]"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Dispatch Message</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
