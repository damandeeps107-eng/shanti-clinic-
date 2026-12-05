import type {
  Appointment,
  AutomationRule,
  AutomationTriggerEvent,
  BranchId,
  BranchInfo,
  DispatchLog,
  Doctor,
  PatientRecord,
  WebInquiry,
} from '../types/clinic';
import { formatTime12h } from './clinicSchedule';

export interface TemplateVariables {
  patient_name: string;
  doctor_name?: string;
  branch_name: string;
  branch_address?: string;
  appointment_date?: string;
  appointment_time?: string;
  treatment?: string;
  clinic_phone: string;
}

export const MERGE_TAGS = [
  '{{patient_name}}',
  '{{doctor_name}}',
  '{{branch_name}}',
  '{{appointment_date}}',
  '{{appointment_time}}',
  '{{treatment}}',
  '{{clinic_phone}}',
] as const;

export function renderMessageTemplate(template: string, vars: TemplateVariables): string {
  const replacements: Record<string, string> = {
    patient_name: vars.patient_name || 'Patient',
    doctor_name: vars.doctor_name || 'our dental specialist',
    branch_name: vars.branch_name || 'Shanti Dental Clinic',
    branch_address: vars.branch_address || 'Ahmedabad',
    appointment_date: vars.appointment_date || 'Upcoming Visit',
    appointment_time: vars.appointment_time || 'Scheduled Slot',
    treatment: vars.treatment || 'Dental Consultation',
    clinic_phone: vars.clinic_phone || '+91 9712961548',
  };

  return template.replace(/\{\{\s*([a-z_]+)\s*\}\}/gi, (_, key: string) => {
    const normalized = key.toLowerCase();
    return replacements[normalized] ?? '';
  });
}

export interface TriggerContext {
  patientName: string;
  phone: string;
  branch: BranchInfo;
  doctor?: Doctor;
  appointmentDate?: string;
  appointmentTime24h?: string;
  treatment?: string;
  nowIso?: string;
}

export interface AutomationExecutionOutput {
  logs: DispatchLog[];
  updatedRules: AutomationRule[];
}

export function triggerAutomationForEvent(
  event: AutomationTriggerEvent,
  context: TriggerContext,
  rules: AutomationRule[]
): AutomationExecutionOutput {
  const nowIso = context.nowIso ?? new Date().toISOString();
  const matchingRules = rules.filter(
    (r) =>
      r.enabled &&
      r.triggerEvent === event &&
      (r.branchScope === 'all' || r.branchScope === context.branch.id)
  );

  if (matchingRules.length === 0) {
    return { logs: [], updatedRules: rules };
  }

  const newLogs: DispatchLog[] = matchingRules.map((rule, index) => {
    const rendered = renderMessageTemplate(rule.template, {
      patient_name: context.patientName,
      doctor_name: context.doctor?.name,
      branch_name: context.branch.name,
      branch_address: context.branch.address,
      appointment_date: context.appointmentDate,
      appointment_time: context.appointmentTime24h
        ? formatTime12h(context.appointmentTime24h)
        : undefined,
      treatment: context.treatment,
      clinic_phone: context.branch.phone,
    });

    return {
      id: `log-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: nowIso,
      patientName: context.patientName,
      phone: context.phone,
      branchId: context.branch.id,
      channel: rule.channel,
      ruleId: rule.id,
      ruleName: rule.name,
      renderedMessage: rendered,
      status: rule.delayLabel === 'Instant' ? 'Delivered' : 'Scheduled',
    };
  });

  const triggeredIds = new Set(matchingRules.map((r) => r.id));
  const updatedRules = rules.map((rule) =>
    triggeredIds.has(rule.id)
      ? {
          ...rule,
          executionCount: rule.executionCount + 1,
          lastTriggeredAt: nowIso,
        }
      : rule
  );

  return { logs: newLogs, updatedRules };
}

export function triggerSingleRuleById(
  ruleId: string,
  context: TriggerContext,
  rules: AutomationRule[]
): AutomationExecutionOutput {
  const nowIso = context.nowIso ?? new Date().toISOString();
  const target = rules.find((r) => r.id === ruleId);
  if (!target) return { logs: [], updatedRules: rules };

  const rendered = renderMessageTemplate(target.template, {
    patient_name: context.patientName,
    doctor_name: context.doctor?.name,
    branch_name: context.branch.name,
    branch_address: context.branch.address,
    appointment_date: context.appointmentDate,
    appointment_time: context.appointmentTime24h
      ? formatTime12h(context.appointmentTime24h)
      : undefined,
    treatment: context.treatment,
    clinic_phone: context.branch.phone,
  });

  const log: DispatchLog = {
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: nowIso,
    patientName: context.patientName,
    phone: context.phone,
    branchId: context.branch.id,
    channel: target.channel,
    ruleId: target.id,
    ruleName: target.name,
    renderedMessage: rendered,
    status: 'Delivered',
  };

  const updatedRules = rules.map((r) =>
    r.id === ruleId
      ? { ...r, executionCount: r.executionCount + 1, lastTriggeredAt: nowIso }
      : r
  );

  return { logs: [log], updatedRules };
}

export interface DashboardMetrics {
  appointmentsToday: number;
  checkedInOrChair: number;
  activeAutomations: number;
  totalAutomations: number;
  messagesDispatched: number;
  dueRecalls: number;
  pendingInquiries: number;
}

export function computeDashboardMetrics(
  todayDate: string,
  appointments: Appointment[],
  rules: AutomationRule[],
  patients: PatientRecord[],
  inquiries: WebInquiry[],
  logs: DispatchLog[],
  branchFilter: BranchId | 'all'
): DashboardMetrics {
  const matchBranch = <T extends { branchId: BranchId }>(item: T) =>
    branchFilter === 'all' || item.branchId === branchFilter;

  const todayAppts = appointments.filter(
    (a) => a.date === todayDate && matchBranch(a)
  );
  const checkedInOrChair = todayAppts.filter(
    (a) => a.status === 'checked-in' || a.status === 'in-chair'
  ).length;

  const scopedRules = rules.filter(
    (r) => branchFilter === 'all' || r.branchScope === 'all' || r.branchScope === branchFilter
  );

  const dueRecalls = patients.filter(
    (p) => matchBranch(p) && (p.recallStatus === 'due-soon' || p.recallStatus === 'overdue')
  ).length;

  const pendingInquiries = inquiries.filter(
    (i) => matchBranch(i) && i.status !== 'converted'
  ).length;

  const messagesDispatched = logs.filter(matchBranch).length;

  return {
    appointmentsToday: todayAppts.length,
    checkedInOrChair,
    activeAutomations: scopedRules.filter((r) => r.enabled).length,
    totalAutomations: scopedRules.length,
    messagesDispatched,
    dueRecalls,
    pendingInquiries,
  };
}
