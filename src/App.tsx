import React, { useEffect, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import type {
  Appointment,
  AppointmentStatus,
  AutomationRule,
  BranchId,
  DispatchLog,
  PatientRecord,
  TreatmentType,
  WebInquiry,
  WorkspaceTab,
} from './types/clinic';
import {
  BRANCHES,
  DOCTORS,
  INITIAL_AUTOMATION_RULES,
  createInitialAppointments,
  createInitialDispatchLogs,
  createInitialInquiries,
  createInitialPatients,
  getTodayDateStr,
} from './data/seedData';
import {
  triggerAutomationForEvent,
  triggerSingleRuleById,
} from './utils/automationEngine';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { DashboardView } from './components/DashboardView';
import { ScheduleView } from './components/ScheduleView';
import { AutomationsView } from './components/AutomationsView';
import { PatientsView } from './components/PatientsView';
import { DispatchLogView } from './components/DispatchLogView';
import { AppointmentModal } from './components/AppointmentModal';
import { InquirySimulatorModal } from './components/InquirySimulatorModal';

const STORAGE_KEY = 'shanti_dental_automation_state_v1';

interface PersistedState {
  appointments: Appointment[];
  rules: AutomationRule[];
  patients: PatientRecord[];
  inquiries: WebInquiry[];
  dispatchLogs: DispatchLog[];
}

function loadInitialState(today: string): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (
        Array.isArray(parsed.appointments) &&
        Array.isArray(parsed.rules) &&
        Array.isArray(parsed.patients) &&
        Array.isArray(parsed.inquiries) &&
        Array.isArray(parsed.dispatchLogs)
      ) {
        return {
          appointments: parsed.appointments,
          rules: parsed.rules,
          patients: parsed.patients,
          inquiries: parsed.inquiries,
          dispatchLogs: parsed.dispatchLogs,
        };
      }
    }
  } catch {
    // Fallback to clean seed state if storage is unreadable
  }

  return {
    appointments: createInitialAppointments(today),
    rules: INITIAL_AUTOMATION_RULES,
    patients: createInitialPatients(),
    inquiries: createInitialInquiries(today),
    dispatchLogs: createInitialDispatchLogs(today),
  };
}

export default function App() {
  const todayDate = getTodayDateStr();
  const [state, setState] = useState<PersistedState>(() => loadInitialState(todayDate));
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('overview');
  const [selectedBranch, setSelectedBranch] = useState<BranchId | 'all'>('all');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [appointmentModalOpen, setAppointmentModalOpen] = useState(false);
  const [appointmentDraft, setAppointmentDraft] = useState<
    | {
        patientName?: string;
        patientPhone?: string;
        branchId?: BranchId;
        doctorId?: string;
        treatment?: TreatmentType;
        date?: string;
        notes?: string;
        sourceInquiryId?: string;
      }
    | undefined
  >(undefined);
  const [inquiryModalOpen, setInquiryModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues in restricted contexts
    }
  }, [state]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const showToast = (msg: string) => setToastMessage(msg);

  const handleCreateAppointment = (
    appointment: Appointment,
    options: { sendConfirmation: boolean; sourceInquiryId?: string }
  ) => {
    setState((prev) => {
      let nextRules = prev.rules;
      let nextLogs = prev.dispatchLogs;

      if (options.sendConfirmation) {
        const branch = BRANCHES.find((b) => b.id === appointment.branchId) || BRANCHES[0];
        const doctor = DOCTORS.find((d) => d.id === appointment.doctorId);
        const exec = triggerAutomationForEvent(
          'appointment_created',
          {
            patientName: appointment.patientName,
            phone: appointment.patientPhone,
            branch,
            doctor,
            appointmentDate: appointment.date,
            appointmentTime24h: appointment.time24h,
            treatment: appointment.treatment,
          },
          prev.rules
        );
        nextRules = exec.updatedRules;
        nextLogs = [...exec.logs, ...prev.dispatchLogs];
      }

      const nextInquiries = options.sourceInquiryId
        ? prev.inquiries.map((inq) =>
            inq.id === options.sourceInquiryId
              ? { ...inq, status: 'converted' as const }
              : inq
          )
        : prev.inquiries;

      const nextPatients = prev.patients.map((pat) =>
        pat.phone === appointment.patientPhone
          ? { ...pat, recallStatus: 'booked' as const }
          : pat
      );

      return {
        ...prev,
        appointments: [appointment, ...prev.appointments],
        rules: nextRules,
        dispatchLogs: nextLogs,
        inquiries: nextInquiries,
        patients: nextPatients,
      };
    });

    showToast(
      options.sendConfirmation
        ? `Booked ${appointment.patientName} & dispatched WhatsApp confirmation.`
        : `Scheduled OPD slot for ${appointment.patientName}.`
    );
  };

  const handleUpdateAppointmentStatus = (
    appointmentId: string,
    newStatus: AppointmentStatus
  ) => {
    const target = state.appointments.find((a) => a.id === appointmentId);
    if (!target) return;

    const branch = BRANCHES.find((b) => b.id === target.branchId) || BRANCHES[0];
    const doctor = DOCTORS.find((d) => d.id === target.doctorId);

    setState((prev) => {
      let nextRules = prev.rules;
      let nextLogs = prev.dispatchLogs;

      if (newStatus === 'checked-in') {
        const exec = triggerAutomationForEvent(
          'patient_checked_in',
          {
            patientName: target.patientName,
            phone: target.patientPhone,
            branch,
            doctor,
            appointmentDate: target.date,
            appointmentTime24h: target.time24h,
            treatment: target.treatment,
          },
          prev.rules
        );
        nextRules = exec.updatedRules;
        nextLogs = [...exec.logs, ...prev.dispatchLogs];
      } else if (newStatus === 'completed') {
        const execReview = triggerAutomationForEvent(
          'visit_completed_review',
          {
            patientName: target.patientName,
            phone: target.patientPhone,
            branch,
            doctor,
            appointmentDate: target.date,
            appointmentTime24h: target.time24h,
            treatment: target.treatment,
          },
          prev.rules
        );
        nextRules = execReview.updatedRules;
        nextLogs = [...execReview.logs, ...prev.dispatchLogs];

        if (target.treatment === 'Root Canal Treatment') {
          const execRct = triggerAutomationForEvent(
            'rct_crown_followup',
            {
              patientName: target.patientName,
              phone: target.patientPhone,
              branch,
              doctor,
              treatment: target.treatment,
            },
            nextRules
          );
          nextRules = execRct.updatedRules;
          nextLogs = [...execRct.logs, ...nextLogs];
        } else if (target.treatment === 'Dental Implants') {
          const execImplant = triggerAutomationForEvent(
            'implant_postop_check',
            {
              patientName: target.patientName,
              phone: target.patientPhone,
              branch,
              doctor,
              treatment: target.treatment,
            },
            nextRules
          );
          nextRules = execImplant.updatedRules;
          nextLogs = [...execImplant.logs, ...nextLogs];
        }
      }

      return {
        ...prev,
        appointments: prev.appointments.map((a) =>
          a.id === appointmentId ? { ...a, status: newStatus } : a
        ),
        rules: nextRules,
        dispatchLogs: nextLogs,
      };
    });

    if (newStatus === 'checked-in') {
      showToast(`${target.patientName} checked in — welcome SMS triggered.`);
    } else if (newStatus === 'completed') {
      showToast(`${target.patientName} visit completed — post-op & review follow-up queued.`);
    } else {
      showToast(`${target.patientName} moved to ${newStatus.replace('-', ' ')}.`);
    }
  };

  const handleSendManualReminder = (appointmentId: string) => {
    const target = state.appointments.find((a) => a.id === appointmentId);
    if (!target) return;
    const branch = BRANCHES.find((b) => b.id === target.branchId) || BRANCHES[0];
    const doctor = DOCTORS.find((d) => d.id === target.doctorId);

    setState((prev) => {
      const exec = triggerSingleRuleById(
        'rule-previsit-24h',
        {
          patientName: target.patientName,
          phone: target.patientPhone,
          branch,
          doctor,
          appointmentDate: target.date,
          appointmentTime24h: target.time24h,
          treatment: target.treatment,
        },
        prev.rules
      );

      return {
        ...prev,
        appointments: prev.appointments.map((a) =>
          a.id === appointmentId ? { ...a, reminderSent: true } : a
        ),
        rules: exec.updatedRules,
        dispatchLogs: [...exec.logs, ...prev.dispatchLogs],
      };
    });

    showToast(`WhatsApp OPD reminder dispatched to ${target.patientName}.`);
  };

  const handleToggleRule = (ruleId: string) => {
    setState((prev) => ({
      ...prev,
      rules: prev.rules.map((r) =>
        r.id === ruleId ? { ...r, enabled: !r.enabled } : r
      ),
    }));
  };

  const handleUpdateRuleTemplate = (
    ruleId: string,
    template: string,
    branchScope: BranchId | 'all'
  ) => {
    setState((prev) => ({
      ...prev,
      rules: prev.rules.map((r) =>
        r.id === ruleId ? { ...r, template, branchScope } : r
      ),
    }));
    showToast('Automation template updated.');
  };

  const handleTestRunRule = (ruleId: string, patientId: string) => {
    const patient = state.patients.find((p) => p.id === patientId);
    if (!patient) return;
    const branch = BRANCHES.find((b) => b.id === patient.branchId) || BRANCHES[0];
    const doctor = DOCTORS.find((d) => d.id === patient.primaryDoctorId);

    setState((prev) => {
      const exec = triggerSingleRuleById(
        ruleId,
        {
          patientName: patient.name,
          phone: patient.phone,
          branch,
          doctor,
          appointmentDate: patient.nextRecallDate,
          appointmentTime24h: '10:30',
          treatment: patient.treatmentPlan,
        },
        prev.rules
      );
      return {
        ...prev,
        rules: exec.updatedRules,
        dispatchLogs: [...exec.logs, ...prev.dispatchLogs],
      };
    });

    showToast(`Automation dispatched to ${patient.name} & logged.`);
  };

  const handleSendRecallMessage = (patientId: string) => {
    const patient = state.patients.find((p) => p.id === patientId);
    if (!patient) return;
    const branch = BRANCHES.find((b) => b.id === patient.branchId) || BRANCHES[0];
    const doctor = DOCTORS.find((d) => d.id === patient.primaryDoctorId);

    const ruleId =
      patient.treatmentPlan === 'Zirconia Crown' ||
      patient.treatmentPlan === 'Root Canal Treatment'
        ? 'rule-rct-crown'
        : patient.treatmentPlan === 'Dental Implants'
        ? 'rule-implant-postop'
        : 'rule-6m-recall';

    setState((prev) => {
      const exec = triggerSingleRuleById(
        ruleId,
        {
          patientName: patient.name,
          phone: patient.phone,
          branch,
          doctor,
          appointmentDate: patient.nextRecallDate,
          treatment: patient.treatmentPlan,
        },
        prev.rules
      );

      return {
        ...prev,
        patients: prev.patients.map((p) =>
          p.id === patientId ? { ...p, recallStatus: 'reminded' as const } : p
        ),
        rules: exec.updatedRules,
        dispatchLogs: [...exec.logs, ...prev.dispatchLogs],
      };
    });

    showToast(`Recall message dispatched to ${patient.name}.`);
  };

  const handleSubmitInquiry = (inquiry: WebInquiry) => {
    const branch = BRANCHES.find((b) => b.id === inquiry.branchId) || BRANCHES[0];
    setState((prev) => {
      const exec = triggerAutomationForEvent(
        'web_inquiry_received',
        {
          patientName: inquiry.patientName,
          phone: inquiry.phone,
          branch,
          treatment: inquiry.serviceInterest,
        },
        prev.rules
      );

      const enrichedInquiry: WebInquiry = {
        ...inquiry,
        status: exec.logs.length > 0 ? 'auto-replied' : 'new',
      };

      return {
        ...prev,
        inquiries: [enrichedInquiry, ...prev.inquiries],
        rules: exec.updatedRules,
        dispatchLogs: [...exec.logs, ...prev.dispatchLogs],
      };
    });

    showToast(
      `Captured website inquiry from ${inquiry.patientName} & sent instant WhatsApp auto-reply.`
    );
  };

  const openBookingFromInquiry = (inquiry: WebInquiry) => {
    setAppointmentDraft({
      patientName: inquiry.patientName,
      patientPhone: inquiry.phone,
      branchId: inquiry.branchId,
      treatment: inquiry.serviceInterest,
      date: todayDate,
      notes: `Web Inquiry: ${inquiry.message}`,
      sourceInquiryId: inquiry.id,
    });
    setAppointmentModalOpen(true);
  };

  const openBookingFromPatient = (patient: PatientRecord) => {
    setAppointmentDraft({
      patientName: patient.name,
      patientPhone: patient.phone,
      branchId: patient.branchId,
      doctorId: patient.primaryDoctorId,
      treatment: patient.treatmentPlan,
      date: todayDate,
      notes: patient.recallReason,
    });
    setAppointmentModalOpen(true);
  };

  const pendingInquiriesCount = state.inquiries.filter(
    (i) => i.status !== 'converted'
  ).length;
  const dueRecallsCount = state.patients.filter(
    (p) => p.recallStatus === 'due-soon' || p.recallStatus === 'overdue'
  ).length;

  return (
    <div className="min-h-screen flex bg-[#F7FAFB] text-slate-900">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        selectedBranch={selectedBranch}
        onSelectBranch={setSelectedBranch}
        pendingInquiriesCount={pendingInquiriesCount}
        dueRecallsCount={dueRecallsCount}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          activeTab={activeTab}
          selectedBranch={selectedBranch}
          onSelectBranch={setSelectedBranch}
          onOpenNewAppointment={() => {
            setAppointmentDraft(
              selectedBranch !== 'all' ? { branchId: selectedBranch } : undefined
            );
            setAppointmentModalOpen(true);
          }}
          onOpenInquirySimulator={() => setInquiryModalOpen(true)}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-[1320px] w-full mx-auto">
          {activeTab === 'overview' && (
            <DashboardView
              todayDate={todayDate}
              selectedBranch={selectedBranch}
              appointments={state.appointments}
              rules={state.rules}
              patients={state.patients}
              inquiries={state.inquiries}
              dispatchLogs={state.dispatchLogs}
              onNavigate={setActiveTab}
              onUpdateAppointmentStatus={handleUpdateAppointmentStatus}
              onSendManualReminder={handleSendManualReminder}
              onSendRecallMessage={handleSendRecallMessage}
              onConvertInquiry={openBookingFromInquiry}
            />
          )}

          {activeTab === 'schedule' && (
            <ScheduleView
              todayDate={todayDate}
              selectedBranch={selectedBranch}
              appointments={state.appointments}
              onUpdateStatus={handleUpdateAppointmentStatus}
              onSendReminder={handleSendManualReminder}
              onOpenNewAppointment={() => {
                setAppointmentDraft(
                  selectedBranch !== 'all' ? { branchId: selectedBranch } : undefined
                );
                setAppointmentModalOpen(true);
              }}
            />
          )}

          {activeTab === 'automations' && (
            <AutomationsView
              rules={state.rules}
              patients={state.patients}
              selectedBranch={selectedBranch}
              onToggleRule={handleToggleRule}
              onUpdateRuleTemplate={handleUpdateRuleTemplate}
              onTestRunRule={handleTestRunRule}
            />
          )}

          {activeTab === 'patients' && (
            <PatientsView
              selectedBranch={selectedBranch}
              patients={state.patients}
              inquiries={state.inquiries}
              onSendRecall={handleSendRecallMessage}
              onBookPatientFollowUp={openBookingFromPatient}
              onConvertInquiry={openBookingFromInquiry}
              onOpenInquirySimulator={() => setInquiryModalOpen(true)}
            />
          )}

          {activeTab === 'dispatch' && (
            <DispatchLogView
              selectedBranch={selectedBranch}
              logs={state.dispatchLogs}
            />
          )}
        </main>
      </div>

      <AppointmentModal
        isOpen={appointmentModalOpen}
        onClose={() => setAppointmentModalOpen(false)}
        existingAppointments={state.appointments}
        initialValues={appointmentDraft}
        onCreateAppointment={handleCreateAppointment}
      />

      <InquirySimulatorModal
        isOpen={inquiryModalOpen}
        onClose={() => setInquiryModalOpen(false)}
        onSubmitInquiry={handleSubmitInquiry}
      />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 bg-slate-900 text-white text-xs font-medium rounded-lg shadow-lg border border-slate-700 max-w-md"
        >
          <CheckCircle2 className="w-4 h-4 text-[#1CA9B3] shrink-0" />
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Dismiss notification"
            className="ml-1 text-slate-400 hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
