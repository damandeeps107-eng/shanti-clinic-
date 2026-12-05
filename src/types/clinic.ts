export type BranchId = 'bapunagar' | 'nikol' | 'naranpura';

export interface BranchInfo {
  id: BranchId;
  name: string;
  shortLabel: string;
  address: string;
  landmark: string;
  phone: string;
  chairsCount: number;
}

export interface Doctor {
  id: string;
  name: string;
  credentials: string;
  specialty: string;
  avatarUrl: string;
  primaryBranches: BranchId[];
}

export type TreatmentType =
  | 'Dental Implants'
  | 'Root Canal Treatment'
  | 'Zirconia Crown'
  | 'Orthodontics & Aligners'
  | 'Teeth Whitening'
  | 'Family & Preventive Care'
  | 'Laser Dentistry'
  | 'OPG X-Ray'
  | 'Oral Surgery';

export type OpdSession = 'morning' | 'evening' | 'sunday';

export type AppointmentStatus =
  | 'scheduled'
  | 'checked-in'
  | 'in-chair'
  | 'completed'
  | 'no-show';

export interface Appointment {
  id: string;
  patientName: string;
  patientPhone: string;
  branchId: BranchId;
  doctorId: string;
  treatment: TreatmentType;
  date: string; // YYYY-MM-DD
  time24h: string; // HH:MM
  session: OpdSession;
  chairNumber: number;
  status: AppointmentStatus;
  notes?: string;
  reminderSent: boolean;
  createdAt: string;
}

export type AutomationTriggerEvent =
  | 'appointment_created'
  | 'pre_visit_24h'
  | 'patient_checked_in'
  | 'visit_completed_review'
  | 'rct_crown_followup'
  | 'implant_postop_check'
  | 'recall_6m_scaling'
  | 'ortho_monthly_adjustment'
  | 'web_inquiry_received';

export type MessageChannel = 'WhatsApp' | 'SMS' | 'Email';

export interface AutomationRule {
  id: string;
  name: string;
  description: string;
  triggerEvent: AutomationTriggerEvent;
  triggerLabel: string;
  delayLabel: string;
  channel: MessageChannel;
  branchScope: BranchId | 'all';
  enabled: boolean;
  template: string;
  executionCount: number;
  lastTriggeredAt?: string;
}

export type RecallStatus = 'due-soon' | 'overdue' | 'reminded' | 'booked';

export interface PatientRecord {
  id: string;
  name: string;
  phone: string;
  age: number;
  branchId: BranchId;
  primaryDoctorId: string;
  treatmentPlan: TreatmentType;
  lastVisitDate: string; // YYYY-MM-DD
  nextRecallDate: string; // YYYY-MM-DD
  recallReason: string;
  recallStatus: RecallStatus;
}

export type InquiryStatus = 'new' | 'auto-replied' | 'converted';

export interface WebInquiry {
  id: string;
  patientName: string;
  phone: string;
  branchId: BranchId;
  serviceInterest: TreatmentType;
  preferredSession: 'Morning (9 AM - 2 PM)' | 'Evening (5 PM - 9 PM)' | 'Sunday (10 AM - 1 PM)';
  message: string;
  createdAt: string;
  status: InquiryStatus;
}

export type DeliveryStatus = 'Delivered' | 'Scheduled' | 'Queued';

export interface DispatchLog {
  id: string;
  timestamp: string;
  patientName: string;
  phone: string;
  branchId: BranchId;
  channel: MessageChannel;
  ruleId: string;
  ruleName: string;
  renderedMessage: string;
  status: DeliveryStatus;
}

export type WorkspaceTab =
  | 'overview'
  | 'schedule'
  | 'automations'
  | 'patients'
  | 'dispatch';
