import type {
  Appointment,
  AutomationRule,
  BranchInfo,
  DispatchLog,
  Doctor,
  PatientRecord,
  TreatmentType,
  WebInquiry,
} from '../types/clinic';

export const CLINIC_OPERATORY_IMAGE =
  '/src/assets/images/clinic_operatory_banner_1796459322384.jpg';

export function getTodayDateStr(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getOffsetDateStr(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const BRANCHES: BranchInfo[] = [
  {
    id: 'bapunagar',
    name: 'Bapunagar Main',
    shortLabel: 'Bapunagar',
    address: '101, Shantam-1, Nr. D-Mart, L.B. Shastri Road, Bapunagar, Ahmedabad - 380024',
    landmark: 'Nr. D-Mart, L.B. Shastri Road',
    phone: '+91 9712961548',
    chairsCount: 3,
  },
  {
    id: 'nikol',
    name: 'Nikol Implant Center',
    shortLabel: 'Nikol',
    address: 'GF-36, Rhythm Plaza, Amar Jawan Circle, S.P. Ring Road, Nikol, Ahmedabad - 382350',
    landmark: 'Amar Jawan Circle, S.P. Ring Road',
    phone: '+91 9904809691',
    chairsCount: 2,
  },
  {
    id: 'naranpura',
    name: 'Naranpura Save Life',
    shortLabel: 'Naranpura',
    address: 'G/F, Save Life Multi-Speciality Hospital, B/s AEC Cross Road, Naranpura, Ahmedabad',
    landmark: 'Opp. Torrent Power Office',
    phone: '+91 9712961548',
    chairsCount: 2,
  },
];

export const DOCTORS: Doctor[] = [
  {
    id: 'dr-shravan',
    name: 'Dr. Shravan Joshi',
    credentials: 'BDS, Senior Implantologist',
    specialty: 'Dental Implants & Oral Surgery',
    avatarUrl: '/src/assets/images/avatar_dr_shravan_1796459318180.jpg',
    primaryBranches: ['bapunagar', 'nikol'],
  },
  {
    id: 'dr-jinali',
    name: 'Dr. Jinali Axay Langaliya',
    credentials: 'MDS, Endodontist',
    specialty: 'Root Canal & Microscopic Dentistry',
    avatarUrl: '/src/assets/images/avatar_dr_jinali_1796459318330.jpg',
    primaryBranches: ['bapunagar', 'naranpura'],
  },
  {
    id: 'dr-bhagyashri',
    name: 'Dr. Bhagyashri Desai',
    credentials: 'MDS, Orthodontist',
    specialty: 'Braces, Invisalign & Smile Design',
    avatarUrl: '/src/assets/images/avatar_dr_bhagyashri_1796459320887.jpg',
    primaryBranches: ['nikol', 'naranpura'],
  },
];

export const TREATMENT_TYPES: TreatmentType[] = [
  'Dental Implants',
  'Root Canal Treatment',
  'Zirconia Crown',
  'Orthodontics & Aligners',
  'Teeth Whitening',
  'Family & Preventive Care',
  'Laser Dentistry',
  'OPG X-Ray',
  'Oral Surgery',
];

export function createInitialAppointments(today: string): Appointment[] {
  const tomorrow = getOffsetDateStr(1);
  return [
    {
      id: 'apt-101',
      patientName: 'Yatindra Naik',
      patientPhone: '+91 98251 44810',
      branchId: 'bapunagar',
      doctorId: 'dr-shravan',
      treatment: 'Dental Implants',
      date: today,
      time24h: '09:30',
      session: 'morning',
      chairNumber: 1,
      status: 'completed',
      notes: 'Stage-2 healing abutment check',
      reminderSent: true,
      createdAt: `${today}T08:10:00.000Z`,
    },
    {
      id: 'apt-102',
      patientName: 'Bhavika Joshi',
      patientPhone: '+91 98982 31045',
      branchId: 'bapunagar',
      doctorId: 'dr-jinali',
      treatment: 'Root Canal Treatment',
      date: today,
      time24h: '10:30',
      session: 'morning',
      chairNumber: 2,
      status: 'in-chair',
      notes: '2nd sitting obturation - lower molar',
      reminderSent: true,
      createdAt: `${today}T08:25:00.000Z`,
    },
    {
      id: 'apt-103',
      patientName: 'Harshad Prajapati',
      patientPhone: '+91 99740 78231',
      branchId: 'nikol',
      doctorId: 'dr-bhagyashri',
      treatment: 'Orthodontics & Aligners',
      date: today,
      time24h: '11:30',
      session: 'morning',
      chairNumber: 1,
      status: 'checked-in',
      notes: 'Monthly Damon bracket wire tightening',
      reminderSent: true,
      createdAt: `${today}T08:40:00.000Z`,
    },
    {
      id: 'apt-104',
      patientName: 'Nisha Pankhaniya',
      patientPhone: '+91 97254 66109',
      branchId: 'naranpura',
      doctorId: 'dr-jinali',
      treatment: 'Zirconia Crown',
      date: today,
      time24h: '12:30',
      session: 'morning',
      chairNumber: 1,
      status: 'scheduled',
      notes: 'Final shade match & crown cementation',
      reminderSent: true,
      createdAt: `${today}T09:00:00.000Z`,
    },
    {
      id: 'apt-105',
      patientName: 'Kiranbhai Savaliya',
      patientPhone: '+91 98240 19832',
      branchId: 'bapunagar',
      doctorId: 'dr-shravan',
      treatment: 'OPG X-Ray',
      date: today,
      time24h: '17:30',
      session: 'evening',
      chairNumber: 1,
      status: 'scheduled',
      notes: 'Full mouth digital OPG prior to implant planning',
      reminderSent: false,
      createdAt: `${today}T09:15:00.000Z`,
    },
    {
      id: 'apt-106',
      patientName: 'Meera Rathod',
      patientPhone: '+91 99099 54217',
      branchId: 'nikol',
      doctorId: 'dr-shravan',
      treatment: 'Oral Surgery',
      date: today,
      time24h: '18:30',
      session: 'evening',
      chairNumber: 2,
      status: 'scheduled',
      notes: 'Impacted third molar consultation',
      reminderSent: true,
      createdAt: `${today}T09:30:00.000Z`,
    },
    {
      id: 'apt-107',
      patientName: 'Devanshi Thakor',
      patientPhone: '+91 97145 80214',
      branchId: 'naranpura',
      doctorId: 'dr-bhagyashri',
      treatment: 'Teeth Whitening',
      date: tomorrow,
      time24h: '10:00',
      session: 'morning',
      chairNumber: 1,
      status: 'scheduled',
      notes: 'Laser whitening session before wedding event',
      reminderSent: true,
      createdAt: `${today}T10:00:00.000Z`,
    },
  ];
}

export const INITIAL_AUTOMATION_RULES: AutomationRule[] = [
  {
    id: 'rule-booking-confirm',
    name: 'Instant Appointment Confirmation',
    description:
      'Sends clinic address, doctor name, and OPD slot confirmation as soon as an appointment is booked.',
    triggerEvent: 'appointment_created',
    triggerLabel: 'On Booking Created',
    delayLabel: 'Instant',
    channel: 'WhatsApp',
    branchScope: 'all',
    enabled: true,
    template:
      'Namaste {{patient_name}}, your appointment at Shanti Dental Clinic ({{branch_name}}) with {{doctor_name}} for {{treatment}} is confirmed on {{appointment_date}} at {{appointment_time}}. Need changes? Call {{clinic_phone}}.',
    executionCount: 428,
    lastTriggeredAt: '2026-12-05T04:15:00.000Z',
  },
  {
    id: 'rule-previsit-24h',
    name: '24h & Morning OPD Reminder',
    description:
      'Automated reminder before Morning (9 AM–2 PM) or Evening (5 PM–9 PM) OPD slot to reduce missed chairs.',
    triggerEvent: 'pre_visit_24h',
    triggerLabel: '24 Hours Before Slot',
    delayLabel: 'T-24 Hours',
    channel: 'WhatsApp',
    branchScope: 'all',
    enabled: true,
    template:
      'Reminder: {{patient_name}}, your dental visit with {{doctor_name}} at Shanti Dental Clinic ({{branch_name}}) is scheduled for {{appointment_date}} at {{appointment_time}}. Please arrive 10 mins early. Address: {{branch_address}}.',
    executionCount: 1142,
    lastTriggeredAt: '2026-12-05T03:00:00.000Z',
  },
  {
    id: 'rule-checkin-chair',
    name: 'Reception Check-In Greeting',
    description:
      'Notifies patient of digital OPG/consent readiness when front desk checks them in.',
    triggerEvent: 'patient_checked_in',
    triggerLabel: 'On Patient Check-In',
    delayLabel: 'Instant',
    channel: 'SMS',
    branchScope: 'all',
    enabled: true,
    template:
      'Welcome to Shanti Dental Clinic ({{branch_name}}), {{patient_name}}. You are checked in for {{treatment}} with {{doctor_name}}. Our assistant will call you to your operatory chair shortly.',
    executionCount: 389,
    lastTriggeredAt: '2026-12-05T05:10:00.000Z',
  },
  {
    id: 'rule-postvisit-review',
    name: 'Post-Visit Comfort & Review Request',
    description:
      'Checks post-treatment comfort and shares Shanti Dental Google Review link after completed visit.',
    triggerEvent: 'visit_completed_review',
    triggerLabel: 'On Visit Completed',
    delayLabel: '2 Hours After',
    channel: 'WhatsApp',
    branchScope: 'all',
    enabled: true,
    template:
      'Thank you for visiting Shanti Dental Clinic ({{branch_name}}), {{patient_name}}! We hope your {{treatment}} with {{doctor_name}} was comfortable. Share your feedback to help Ahmedabad families find trusted dental care. Call {{clinic_phone}} anytime.',
    executionCount: 615,
    lastTriggeredAt: '2026-12-05T04:45:00.000Z',
  },
  {
    id: 'rule-rct-crown',
    name: 'RCT to Zirconia Crown Follow-Up',
    description:
      'Follows up 7 days after Root Canal completion to schedule protective Zirconia Crown measurement.',
    triggerEvent: 'rct_crown_followup',
    triggerLabel: '7 Days Post-RCT',
    delayLabel: '+7 Days',
    channel: 'WhatsApp',
    branchScope: 'bapunagar',
    enabled: true,
    template:
      'Hi {{patient_name}}, Dr. Jinali Axay Langaliya recommends scheduling your Zirconia Crown fitting 7 days after your Root Canal at Shanti Dental ({{branch_name}}) to protect the treated tooth. Call {{clinic_phone}} to reserve your slot.',
    executionCount: 164,
  },
  {
    id: 'rule-implant-postop',
    name: 'Implant Osseointegration Check-In',
    description:
      'Sends post-op care checklist and Day-7 suture check reminder for Dr. Shravan Joshi implant cases.',
    triggerEvent: 'implant_postop_check',
    triggerLabel: 'Day 1 & Day 7 Post-Implant',
    delayLabel: '+24 Hours',
    channel: 'WhatsApp',
    branchScope: 'all',
    enabled: true,
    template:
      'Post-Implant Care from Dr. Shravan Joshi (Shanti Dental {{branch_name}}): {{patient_name}}, apply cold compress today, take prescribed meds, and avoid hot/spicy food for 48 hrs. For urgent help call {{clinic_phone}}.',
    executionCount: 93,
  },
  {
    id: 'rule-6m-recall',
    name: '6-Month Preventive Scaling Recall',
    description:
      'Re-engages family dental care patients every 180 days for routine scaling and digital oral check-up.',
    triggerEvent: 'recall_6m_scaling',
    triggerLabel: '180 Days Since Last Visit',
    delayLabel: '+180 Days',
    channel: 'SMS',
    branchScope: 'all',
    enabled: true,
    template:
      'Hello {{patient_name}}, it has been 6 months since your last dental check-up at Shanti Dental Clinic ({{branch_name}}). Book your preventive scaling slot during Morning (9-2) or Evening (5-9) OPD at {{clinic_phone}}.',
    executionCount: 277,
  },
  {
    id: 'rule-web-inquiry',
    name: 'shantidental.co.in Inquiry Auto-Reply',
    description:
      'Instant WhatsApp response when a prospective patient submits "Inquiry Now" on shantidental.co.in.',
    triggerEvent: 'web_inquiry_received',
    triggerLabel: 'On Website Inquiry',
    delayLabel: 'Instant',
    channel: 'WhatsApp',
    branchScope: 'all',
    enabled: true,
    template:
      'Namaste {{patient_name}}! Thank you for contacting Shanti Dental Clinic ({{branch_name}}). Our team received your inquiry for {{treatment}}. OPD Hours: Mon-Sat 9 AM-2 PM & 5 PM-9 PM, Sun 10 AM-1 PM. Direct desk: {{clinic_phone}}.',
    executionCount: 214,
    lastTriggeredAt: '2026-12-05T04:55:00.000Z',
  },
];

export function createInitialPatients(): PatientRecord[] {
  return [
    {
      id: 'pat-01',
      name: 'Rohit Patni',
      phone: '+91 98255 61209',
      age: 34,
      branchId: 'bapunagar',
      primaryDoctorId: 'dr-shravan',
      treatmentPlan: 'Dental Implants',
      lastVisitDate: getOffsetDateStr(-7),
      nextRecallDate: getOffsetDateStr(0),
      recallReason: 'Day-7 implant suture removal & healing check',
      recallStatus: 'due-soon',
    },
    {
      id: 'pat-02',
      name: 'Janki Soni',
      phone: '+91 98790 12398',
      age: 48,
      branchId: 'bapunagar',
      primaryDoctorId: 'dr-jinali',
      treatmentPlan: 'Zirconia Crown',
      lastVisitDate: getOffsetDateStr(-10),
      nextRecallDate: getOffsetDateStr(-2),
      recallReason: 'Post-RCT Zirconia Crown trial & cementation',
      recallStatus: 'overdue',
    },
    {
      id: 'pat-03',
      name: 'Himanshu Jeswani',
      phone: '+91 99241 88412',
      age: 26,
      branchId: 'nikol',
      primaryDoctorId: 'dr-bhagyashri',
      treatmentPlan: 'Orthodontics & Aligners',
      lastVisitDate: getOffsetDateStr(-28),
      nextRecallDate: getOffsetDateStr(0),
      recallReason: '28-day clear aligner tray progression scan',
      recallStatus: 'due-soon',
    },
    {
      id: 'pat-04',
      name: 'Nandadas Savaliya',
      phone: '+91 98253 90122',
      age: 56,
      branchId: 'naranpura',
      primaryDoctorId: 'dr-shravan',
      treatmentPlan: 'Family & Preventive Care',
      lastVisitDate: getOffsetDateStr(-184),
      nextRecallDate: getOffsetDateStr(-4),
      recallReason: '6-month preventive scaling & gum evaluation',
      recallStatus: 'overdue',
    },
    {
      id: 'pat-05',
      name: 'Bhavesh Daslaniya',
      phone: '+91 97121 33405',
      age: 39,
      branchId: 'nikol',
      primaryDoctorId: 'dr-jinali',
      treatmentPlan: 'Root Canal Treatment',
      lastVisitDate: getOffsetDateStr(-6),
      nextRecallDate: getOffsetDateStr(1),
      recallReason: 'Final obturation & core build-up sitting',
      recallStatus: 'reminded',
    },
    {
      id: 'pat-06',
      name: 'Kavita Vaghela',
      phone: '+91 98987 40219',
      age: 29,
      branchId: 'naranpura',
      primaryDoctorId: 'dr-bhagyashri',
      treatmentPlan: 'Teeth Whitening',
      lastVisitDate: getOffsetDateStr(-178),
      nextRecallDate: getOffsetDateStr(2),
      recallReason: '6-month polish & sensitivity check',
      recallStatus: 'due-soon',
    },
  ];
}

export function createInitialInquiries(today: string): WebInquiry[] {
  return [
    {
      id: 'inq-201',
      patientName: 'Siddharth Gohil',
      phone: '+91 98258 77310',
      branchId: 'bapunagar',
      serviceInterest: 'Dental Implants',
      preferredSession: 'Evening (5 PM - 9 PM)',
      message: 'Looking for single molar implant cost & CBCT/OPG scan availability this week.',
      createdAt: `${today}T04:55:00.000Z`,
      status: 'auto-replied',
    },
    {
      id: 'inq-202',
      patientName: 'Aarti Mehta',
      phone: '+91 99794 55102',
      branchId: 'nikol',
      serviceInterest: 'Orthodontics & Aligners',
      preferredSession: 'Morning (9 AM - 2 PM)',
      message: 'Interested in invisible aligners consultation with Dr. Bhagyashri Desai.',
      createdAt: `${today}T03:40:00.000Z`,
      status: 'new',
    },
    {
      id: 'inq-203',
      patientName: 'Prakash Parmar',
      phone: '+91 97261 20944',
      branchId: 'naranpura',
      serviceInterest: 'Root Canal Treatment',
      preferredSession: 'Sunday (10 AM - 1 PM)',
      message: 'Experiencing cold sensitivity in upper tooth, need Sunday morning appointment.',
      createdAt: `${today}T02:15:00.000Z`,
      status: 'auto-replied',
    },
  ];
}

export function createInitialDispatchLogs(today: string): DispatchLog[] {
  return [
    {
      id: 'log-501',
      timestamp: `${today}T05:10:00.000Z`,
      patientName: 'Harshad Prajapati',
      phone: '+91 99740 78231',
      branchId: 'nikol',
      channel: 'SMS',
      ruleId: 'rule-checkin-chair',
      ruleName: 'Reception Check-In Greeting',
      renderedMessage:
        'Welcome to Shanti Dental Clinic (Nikol Implant Center), Harshad Prajapati. You are checked in for Orthodontics & Aligners with Dr. Bhagyashri Desai. Our assistant will call you to your operatory chair shortly.',
      status: 'Delivered',
    },
    {
      id: 'log-502',
      timestamp: `${today}T04:55:00.000Z`,
      patientName: 'Siddharth Gohil',
      phone: '+91 98258 77310',
      branchId: 'bapunagar',
      channel: 'WhatsApp',
      ruleId: 'rule-web-inquiry',
      ruleName: 'shantidental.co.in Inquiry Auto-Reply',
      renderedMessage:
        'Namaste Siddharth Gohil! Thank you for contacting Shanti Dental Clinic (Bapunagar Main). Our team received your inquiry for Dental Implants. OPD Hours: Mon-Sat 9 AM-2 PM & 5 PM-9 PM, Sun 10 AM-1 PM. Direct desk: +91 9712961548.',
      status: 'Delivered',
    },
    {
      id: 'log-503',
      timestamp: `${today}T04:45:00.000Z`,
      patientName: 'Yatindra Naik',
      phone: '+91 98251 44810',
      branchId: 'bapunagar',
      channel: 'WhatsApp',
      ruleId: 'rule-postvisit-review',
      ruleName: 'Post-Visit Comfort & Review Request',
      renderedMessage:
        'Thank you for visiting Shanti Dental Clinic (Bapunagar Main), Yatindra Naik! We hope your Dental Implants with Dr. Shravan Joshi was comfortable. Share your feedback to help Ahmedabad families find trusted dental care. Call +91 9712961548 anytime.',
      status: 'Scheduled',
    },
    {
      id: 'log-504',
      timestamp: `${today}T03:00:00.000Z`,
      patientName: 'Bhavika Joshi',
      phone: '+91 98982 31045',
      branchId: 'bapunagar',
      channel: 'WhatsApp',
      ruleId: 'rule-previsit-24h',
      ruleName: '24h & Morning OPD Reminder',
      renderedMessage:
        'Reminder: Bhavika Joshi, your dental visit with Dr. Jinali Axay Langaliya at Shanti Dental Clinic (Bapunagar Main) is scheduled for today at 10:30 AM. Please arrive 10 mins early.',
      status: 'Delivered',
    },
  ];
}
