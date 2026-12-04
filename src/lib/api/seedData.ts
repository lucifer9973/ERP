export type CollegeId = 'bdm-ayurveda' | 'nursing' | 'pharmacy' | 'veterinary' | 'law';

export interface CollegeDefinition {
  id: CollegeId;
  name: string;
  shortName: string;
  fullName: string;
  code: string;
  department: CampusDepartment;
  established: number;
  location: string;
  principal: string;
  phone: string;
  email: string;
  courses: CampusCourse[];
  color: {
    badge: string;
    text: string;
    border: string;
    bg: string;
    accent: string;
  };
}

export const COLLEGE_CATALOG: Record<CollegeId, CollegeDefinition> = {
  'bdm-ayurveda': {
    id: 'bdm-ayurveda',
    name: 'BDM (AYURVEDA)',
    shortName: 'BDM Ayurveda',
    fullName: 'BDM College of Ayurvedic Science & Hospital',
    code: 'BDM',
    department: 'Ayurveda',
    established: 2014,
    location: 'Main Medical Campus, Block A',
    principal: 'Dr. Devendra Shastri (MD Ayu, Ph.D)',
    phone: '+91 1262 284101',
    email: 'principal.ayurveda@amarjeet.edu.in',
    courses: ['BAMS', 'MD/MS Ayurveda', 'D.Pharma (Ayurveda)'],
    color: {
      badge:
        'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
      text: 'text-emerald-700 dark:text-emerald-400',
      border: 'border-emerald-200 dark:border-emerald-800',
      bg: 'bg-emerald-500/10',
      accent: '#059669',
    },
  },
  nursing: {
    id: 'nursing',
    name: 'Nursing',
    shortName: 'Nursing College',
    fullName: 'Amarjeet Institute of Nursing Sciences',
    code: 'NUR',
    department: 'Nursing',
    established: 2011,
    location: 'Health Sciences Wing, Block C',
    principal: 'Prof. Dr. Rajeshwari Pillai (M.Sc, Ph.D Nursing)',
    phone: '+91 1262 284102',
    email: 'principal.nursing@amarjeet.edu.in',
    courses: ['B.Sc Nursing', 'M.Sc Nursing', 'GNM', 'ANM'],
    color: {
      badge:
        'bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300 border-sky-200 dark:border-sky-800',
      text: 'text-sky-700 dark:text-sky-400',
      border: 'border-sky-200 dark:border-sky-800',
      bg: 'bg-sky-500/10',
      accent: '#0284c7',
    },
  },
  pharmacy: {
    id: 'pharmacy',
    name: 'Pharmacy',
    shortName: 'Pharmacy College',
    fullName: 'Amarjeet College of Pharmacy',
    code: 'PHARM',
    department: 'Pharmacy',
    established: 2013,
    location: 'Pharmaceutical Sciences Block, Wing B',
    principal: 'Prof. Vikram Sengupta (M.Pharm, Ph.D)',
    phone: '+91 1262 284103',
    email: 'principal.pharmacy@amarjeet.edu.in',
    courses: ['B.Pharma', 'D.Pharma'],
    color: {
      badge:
        'bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300 border-violet-200 dark:border-violet-800',
      text: 'text-violet-700 dark:text-violet-400',
      border: 'border-violet-200 dark:border-violet-800',
      bg: 'bg-violet-500/10',
      accent: '#7c3aed',
    },
  },
  veterinary: {
    id: 'veterinary',
    name: 'Veterinary',
    shortName: 'Veterinary College',
    fullName: 'Amarjeet College of Veterinary & Animal Sciences',
    code: 'VET',
    department: 'Veterinary',
    established: 2016,
    location: 'Veterinary Clinical Complex & Farm, South Campus',
    principal: 'Dr. Pradeep Narang (M.V.Sc, Ph.D)',
    phone: '+91 1262 284104',
    email: 'principal.vet@amarjeet.edu.in',
    courses: ['B.V.Sc', 'VLDD'],
    color: {
      badge:
        'bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200 dark:border-amber-800',
      text: 'text-amber-700 dark:text-amber-400',
      border: 'border-amber-200 dark:border-amber-800',
      bg: 'bg-amber-500/10',
      accent: '#d97706',
    },
  },
  law: {
    id: 'law',
    name: 'Law',
    shortName: 'Law College',
    fullName: 'Amarjeet Law College',
    code: 'LAW',
    department: 'Law',
    established: 2017,
    location: 'Faculty of Law & Moot Court Center, East Block',
    principal: 'Prof. Sunita Rao (LLM, Ph.D)',
    phone: '+91 1262 284105',
    email: 'principal.law@amarjeet.edu.in',
    courses: ['LLB', 'LLM'],
    color: {
      badge:
        'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border-rose-200 dark:border-rose-800',
      text: 'text-rose-700 dark:text-rose-400',
      border: 'border-rose-200 dark:border-rose-800',
      bg: 'bg-rose-500/10',
      accent: '#e11d48',
    },
  },
};

export type CampusCourse =
  | 'BAMS'
  | 'MD/MS Ayurveda'
  | 'D.Pharma (Ayurveda)'
  | 'B.Sc Nursing'
  | 'M.Sc Nursing'
  | 'GNM'
  | 'ANM'
  | 'B.Pharma'
  | 'D.Pharma'
  | 'B.V.Sc'
  | 'VLDD'
  | 'LLB'
  | 'LLM'
  | 'MBA'
  | 'BBA'
  | 'BCA';

export type CampusDepartment =
  | 'Ayurveda'
  | 'Nursing'
  | 'Pharmacy'
  | 'Veterinary'
  | 'Law'
  | 'Management'
  | 'Computer Applications';

export interface StudentRecord {
  id: string;
  enrollmentNo: string;
  name: string;
  email: string;
  phone: string;
  collegeId: CollegeId;
  collegeName: string;
  course: CampusCourse;
  department: CampusDepartment;
  year: number;
  semester: number;
  section: 'A' | 'B' | 'C';
  rollNo: string;
  status: 'ACTIVE' | 'INACTIVE' | 'DETAINED' | 'GRADUATED';
  attendancePercentage: number;
  totalClasses: number;
  attendedClasses: number;
  lowAttendance: boolean; // < 75%
  feesTotal: number;
  feesPaid: number;
  feesPending: number;
  feeStatus: 'PAID' | 'PARTIAL' | 'PENDING';
  cgpa: number;
  hostelResident: boolean;
  hostelBlock?: string;
  roomNo?: string;
  bedNo?: string;
  parentName: string;
  parentPhone: string;
  pendingDocuments: number;
}

export interface TeacherAttendanceDay {
  date: string;
  day: string;
  status: 'PRESENT' | 'ON_LEAVE' | 'ABSENT' | 'WEEKEND';
  punchIn?: string;
  punchOut?: string;
}

export interface TeacherRecord {
  id: string;
  employeeId: string;
  name: string;
  email: string;
  phone: string;
  collegeId: CollegeId;
  collegeName: string;
  department: CampusDepartment;
  designation: 'Professor' | 'Associate Professor' | 'Assistant Professor' | 'Lecturer';
  workloadHours: number;
  assignedClasses: string[];
  assignedSubjects: string[];
  attendanceRate: number;
  leaveStatus: 'ACTIVE' | 'ON_LEAVE';
  todayStatus: 'PRESENT' | 'ON_LEAVE' | 'ABSENT';
  checkInTime?: string;
  checkOutTime?: string;
  totalWorkingDays: number;
  daysAttended: number;
  leaveBalance: {
    casual: number;
    sick: number;
    earned: number;
  };
  monthlyLog?: TeacherAttendanceDay[];
}

export interface BatchSummary {
  batchId: string;
  name: string;
  course: string;
  department: string;
  collegeId: CollegeId;
  collegeName: string;
  year: number;
  semester: number;
  section: string;
  totalStudents: number;
  avgAttendance: number;
  lowAttendanceCount: number;
  feePendingCount: number;
  assignedFaculty: string;
  avgCgpa: number;
}

export interface GatePassRecord {
  id: string;
  passCode: string;
  studentId: string;
  studentName: string;
  enrollmentNo: string;
  hostelBlock: string;
  roomNo: string;
  departureTime: string;
  expectedReturn: string;
  actualDeparture?: string;
  actualReturn?: string;
  purpose: string;
  parentStatus: 'APPROVED' | 'PENDING' | 'REJECTED';
  wardenStatus: 'APPROVED' | 'PENDING' | 'REJECTED';
  gateStatus: 'OUTSIDE' | 'RETURNED' | 'NOT_DEPARTED' | 'OVERDUE';
}

export interface CollegeBreakdownMetric {
  collegeId: CollegeId;
  name: string;
  shortName: string;
  fullName: string;
  code: string;
  principal: string;
  totalStudents: number;
  activeStudents: number;
  attendanceRate: number;
  totalFaculty: number;
  totalCourses: number;
  totalBatches: number;
  feesExpected: number;
  feesCollected: number;
  feesPending: number;
  feeCollectionPercentage: number;
  hostelOccupancyRate: number;
  lowAttendanceCount: number;
  feeDefaultersCount: number;
}

export interface InstitutionalMetrics {
  societyName: string;
  totalStudents: number;
  activeStudents: number;
  totalTeachers: number;
  totalCourses: number;
  totalDepartments: number;
  totalBatches: number;
  overallAttendanceRate: number;
  todayPresentCount: number;
  todayAbsentCount: number;
  todayAttendancePercent: number;
  totalFeesExpected: number;
  totalFeesCollected: number;
  totalOutstandingFees: number;
  feeCollectionPercentage: number;
  hostelTotalBeds: number;
  hostelOccupiedBeds: number;
  hostelVacantBeds: number;
  hostelOccupancyRate: number;
  studentsCurrentlyOutside: number;
  facultyMetrics: {
    total: number;
    presentToday: number;
    onLeaveToday: number;
    absentToday: number;
    averageAttendance: number;
  };
  pendingActions: {
    lowAttendanceCount: number;
    feeDefaultersCount: number;
    pendingGatePasses: number;
    pendingMarksApproval: number;
    unsubmittedAttendanceClasses: number;
    pendingLeaveRequests: number;
  };
  collegeBreakdowns: CollegeBreakdownMetric[];
}

// Fixed Seed generator for consistent realistic dataset
const FIRST_NAMES = [
  'Aarav',
  'Vivaan',
  'Aditya',
  'Vihaan',
  'Arjun',
  'Sai',
  'Reyansh',
  'Ayaan',
  'Krishna',
  'Ishaan',
  'Shaurya',
  'Ananya',
  'Diya',
  'Saanvi',
  'Aadhya',
  'Pari',
  'Anushka',
  'Khushi',
  'Riya',
  'Sneha',
  'Tanvi',
  'Pooja',
  'Neha',
  'Rohan',
  'Kabir',
];
const LAST_NAMES = [
  'Sharma',
  'Verma',
  'Patel',
  'Reddy',
  'Gupta',
  'Singh',
  'Kumar',
  'Mehta',
  'Joshi',
  'Chauhan',
  'Nair',
  'Iyer',
  'Bose',
  'Das',
  'Pandey',
  'Saxena',
  'Mishra',
  'Rao',
  'Yadav',
  'Kulkarni',
];
const SECTIONS: Array<StudentRecord['section']> = ['A', 'B', 'C'];

export interface CourseCatalogItem {
  course: CampusCourse;
  department: CampusDepartment;
  collegeId: CollegeId;
  collegeName: string;
  deptCode: string;
  durationYears: number;
  annualFee: number;
}

export const CAMPUS_COURSE_CATALOG: CourseCatalogItem[] = [
  // BDM (AYURVEDA)
  {
    course: 'BAMS',
    department: 'Ayurveda',
    collegeId: 'bdm-ayurveda',
    collegeName: 'BDM (AYURVEDA)',
    deptCode: 'BDM',
    durationYears: 5,
    annualFee: 220000,
  },
  {
    course: 'MD/MS Ayurveda',
    department: 'Ayurveda',
    collegeId: 'bdm-ayurveda',
    collegeName: 'BDM (AYURVEDA)',
    deptCode: 'BDM',
    durationYears: 3,
    annualFee: 300000,
  },
  {
    course: 'D.Pharma (Ayurveda)',
    department: 'Ayurveda',
    collegeId: 'bdm-ayurveda',
    collegeName: 'BDM (AYURVEDA)',
    deptCode: 'BDM',
    durationYears: 2,
    annualFee: 85000,
  },

  // Nursing
  {
    course: 'B.Sc Nursing',
    department: 'Nursing',
    collegeId: 'nursing',
    collegeName: 'Nursing',
    deptCode: 'NUR',
    durationYears: 4,
    annualFee: 95000,
  },
  {
    course: 'M.Sc Nursing',
    department: 'Nursing',
    collegeId: 'nursing',
    collegeName: 'Nursing',
    deptCode: 'NUR',
    durationYears: 2,
    annualFee: 110000,
  },
  {
    course: 'GNM',
    department: 'Nursing',
    collegeId: 'nursing',
    collegeName: 'Nursing',
    deptCode: 'NUR',
    durationYears: 3,
    annualFee: 75000,
  },
  {
    course: 'ANM',
    department: 'Nursing',
    collegeId: 'nursing',
    collegeName: 'Nursing',
    deptCode: 'NUR',
    durationYears: 2,
    annualFee: 60000,
  },

  // Pharmacy
  {
    course: 'B.Pharma',
    department: 'Pharmacy',
    collegeId: 'pharmacy',
    collegeName: 'Pharmacy',
    deptCode: 'PHARM',
    durationYears: 4,
    annualFee: 105000,
  },
  {
    course: 'D.Pharma',
    department: 'Pharmacy',
    collegeId: 'pharmacy',
    collegeName: 'Pharmacy',
    deptCode: 'PHARM',
    durationYears: 2,
    annualFee: 80000,
  },

  // Veterinary
  {
    course: 'B.V.Sc',
    department: 'Veterinary',
    collegeId: 'veterinary',
    collegeName: 'Veterinary',
    deptCode: 'VET',
    durationYears: 5,
    annualFee: 125000,
  },
  {
    course: 'VLDD',
    department: 'Veterinary',
    collegeId: 'veterinary',
    collegeName: 'Veterinary',
    deptCode: 'VET',
    durationYears: 2,
    annualFee: 70000,
  },

  // Law
  {
    course: 'LLB',
    department: 'Law',
    collegeId: 'law',
    collegeName: 'Law',
    deptCode: 'LAW',
    durationYears: 3,
    annualFee: 95000,
  },
  {
    course: 'LLM',
    department: 'Law',
    collegeId: 'law',
    collegeName: 'Law',
    deptCode: 'LAW',
    durationYears: 2,
    annualFee: 105000,
  },

  // Management & Computer Applications
  {
    course: 'MBA',
    department: 'Management',
    collegeId: 'law',
    collegeName: 'Law',
    deptCode: 'MGMT',
    durationYears: 2,
    annualFee: 120000,
  },
  {
    course: 'BBA',
    department: 'Management',
    collegeId: 'law',
    collegeName: 'Law',
    deptCode: 'MGMT',
    durationYears: 3,
    annualFee: 85000,
  },
  {
    course: 'BCA',
    department: 'Computer Applications',
    collegeId: 'pharmacy',
    collegeName: 'Pharmacy',
    deptCode: 'BCA',
    durationYears: 3,
    annualFee: 85000,
  },
];

export function generateSeedStudents(count = 2100): StudentRecord[] {
  const students: StudentRecord[] = [];

  for (let i = 1; i <= count; i++) {
    // Student #42 is reserved for Rohan Verma (Persona demo)
    if (i === 42) {
      students.push({
        id: 'std_0042',
        enrollmentNo: 'EN2022-NUR-042',
        name: 'Rohan Verma',
        email: 'rohan.verma@student.campus.edu',
        phone: '9812345678',
        collegeId: 'nursing',
        collegeName: 'Nursing',
        course: 'B.Sc Nursing',
        department: 'Nursing',
        year: 3,
        semester: 6,
        section: 'A',
        rollNo: '104',
        status: 'ACTIVE',
        attendancePercentage: 86,
        totalClasses: 120,
        attendedClasses: 103,
        lowAttendance: false,
        feesTotal: 95000,
        feesPaid: 95000,
        feesPending: 0,
        feeStatus: 'PAID',
        cgpa: 8.8,
        hostelResident: true,
        hostelBlock: 'Cauvery Block A',
        roomNo: '304',
        bedNo: 'Bed 1',
        parentName: 'Mr. Rajesh Verma',
        parentPhone: '9811223344',
        pendingDocuments: 0,
      });
      continue;
    }

    const fn = FIRST_NAMES[i % FIRST_NAMES.length];
    const ln = LAST_NAMES[(i * 3) % LAST_NAMES.length];
    const name = `${fn} ${ln}`;
    const catalogItem = CAMPUS_COURSE_CATALOG[i % CAMPUS_COURSE_CATALOG.length];
    const course = catalogItem.course;
    const dept = catalogItem.department;
    const collegeId = catalogItem.collegeId;
    const collegeName = catalogItem.collegeName;
    const year = (i % catalogItem.durationYears) + 1;
    const semester = (year - 1) * 2 + ((i % 2) + 1);
    const section = SECTIONS[i % SECTIONS.length];
    const rollNum = String(100 + (i % 80)).padStart(3, '0');
    const enrollmentNo = `EN202${5 - year}-${catalogItem.deptCode}-${rollNum}`;

    // Attendance distribution (realistic: majority 78-95%, some below 75%)
    const isLow = i % 14 === 0; // ~7% low attendance
    const attendancePercentage = isLow ? 52 + (i % 22) : 75 + (i % 23);
    const totalClasses = 120;
    const attendedClasses = Math.round((totalClasses * attendancePercentage) / 100);

    // Fees distribution
    const feesTotal = catalogItem.annualFee;
    let feesPaid = feesTotal;
    let feeStatus: StudentRecord['feeStatus'] = 'PAID';
    if (i % 9 === 0) {
      feesPaid = 0;
      feeStatus = 'PENDING';
    } else if (i % 5 === 0) {
      feesPaid = Math.round(feesTotal * 0.5);
      feeStatus = 'PARTIAL';
    }
    const feesPending = feesTotal - feesPaid;

    const cgpa = Number((6.2 + ((i * 17) % 36) / 10).toFixed(2));
    const isHostelite = i % 3 !== 0; // ~66% in hostel
    const hostelBlock = isHostelite
      ? i % 2 === 0
        ? 'Cauvery Block A'
        : 'Ganga Block B'
      : undefined;
    const roomNo = isHostelite ? `${(i % 4) + 1}0${(i % 12) + 1}` : undefined;
    const bedNo = isHostelite ? `Bed ${(i % 3) + 1}` : undefined;

    students.push({
      id: `std_${i.toString().padStart(4, '0')}`,
      enrollmentNo,
      name,
      email: `${fn.toLowerCase()}.${ln.toLowerCase()}${i}@student.campus.edu`,
      phone: `98${String(10000000 + ((i * 3571) % 90000000)).padStart(8, '0')}`,
      collegeId,
      collegeName,
      course,
      department: dept,
      year,
      semester,
      section,
      rollNo: rollNum,
      status: i % 120 === 0 ? 'DETAINED' : i % 250 === 0 ? 'INACTIVE' : 'ACTIVE',
      attendancePercentage,
      totalClasses,
      attendedClasses,
      lowAttendance: attendancePercentage < 75,
      feesTotal,
      feesPaid,
      feesPending,
      feeStatus,
      cgpa,
      hostelResident: isHostelite,
      hostelBlock,
      roomNo,
      bedNo,
      parentName: `Mr. ${ln}`,
      parentPhone: `97${String(20000000 + ((i * 4791) % 80000000)).padStart(8, '0')}`,
      pendingDocuments: i % 18 === 0 ? 2 : i % 35 === 0 ? 1 : 0,
    });
  }

  return students;
}

export function generateSeedFaculty(): TeacherRecord[] {
  const sampleAnitaMonthlyLog: TeacherAttendanceDay[] = [
    {
      date: '2026-11-02',
      day: 'Mon',
      status: 'PRESENT',
      punchIn: '08:41 AM',
      punchOut: '05:14 PM',
    },
    {
      date: '2026-11-03',
      day: 'Tue',
      status: 'PRESENT',
      punchIn: '08:44 AM',
      punchOut: '05:22 PM',
    },
    {
      date: '2026-11-04',
      day: 'Wed',
      status: 'PRESENT',
      punchIn: '08:38 AM',
      punchOut: '05:08 PM',
    },
    {
      date: '2026-11-05',
      day: 'Thu',
      status: 'PRESENT',
      punchIn: '08:52 AM',
      punchOut: '05:30 PM',
    },
    {
      date: '2026-11-06',
      day: 'Fri',
      status: 'PRESENT',
      punchIn: '08:40 AM',
      punchOut: '05:15 PM',
    },
    { date: '2026-11-07', day: 'Sat', status: 'WEEKEND' },
    { date: '2026-11-08', day: 'Sun', status: 'WEEKEND' },
    {
      date: '2026-11-09',
      day: 'Mon',
      status: 'PRESENT',
      punchIn: '08:45 AM',
      punchOut: '05:10 PM',
    },
    {
      date: '2026-11-10',
      day: 'Tue',
      status: 'PRESENT',
      punchIn: '08:35 AM',
      punchOut: '05:18 PM',
    },
    {
      date: '2026-11-11',
      day: 'Wed',
      status: 'PRESENT',
      punchIn: '08:42 AM',
      punchOut: '05:25 PM',
    },
    { date: '2026-11-12', day: 'Thu', status: 'ON_LEAVE', punchIn: '--', punchOut: '--' },
    {
      date: '2026-11-13',
      day: 'Fri',
      status: 'PRESENT',
      punchIn: '08:48 AM',
      punchOut: '05:12 PM',
    },
    { date: '2026-11-14', day: 'Sat', status: 'WEEKEND' },
    { date: '2026-11-15', day: 'Sun', status: 'WEEKEND' },
    {
      date: '2026-11-16',
      day: 'Mon',
      status: 'PRESENT',
      punchIn: '08:39 AM',
      punchOut: '05:20 PM',
    },
    {
      date: '2026-11-17',
      day: 'Tue',
      status: 'PRESENT',
      punchIn: '08:43 AM',
      punchOut: '05:15 PM',
    },
    {
      date: '2026-11-18',
      day: 'Wed',
      status: 'PRESENT',
      punchIn: '08:46 AM',
      punchOut: '05:19 PM',
    },
    {
      date: '2026-11-19',
      day: 'Thu',
      status: 'PRESENT',
      punchIn: '08:40 AM',
      punchOut: '05:11 PM',
    },
    {
      date: '2026-11-20',
      day: 'Fri',
      status: 'PRESENT',
      punchIn: '08:44 AM',
      punchOut: '05:16 PM',
    },
    { date: '2026-11-21', day: 'Sat', status: 'WEEKEND' },
    { date: '2026-11-22', day: 'Sun', status: 'WEEKEND' },
    {
      date: '2026-11-23',
      day: 'Mon',
      status: 'PRESENT',
      punchIn: '08:38 AM',
      punchOut: '05:21 PM',
    },
    {
      date: '2026-11-24',
      day: 'Tue',
      status: 'PRESENT',
      punchIn: '08:41 AM',
      punchOut: '05:15 PM',
    },
    {
      date: '2026-11-25',
      day: 'Wed',
      status: 'PRESENT',
      punchIn: '08:45 AM',
      punchOut: '05:18 PM',
    },
    {
      date: '2026-11-26',
      day: 'Thu',
      status: 'PRESENT',
      punchIn: '08:39 AM',
      punchOut: '05:24 PM',
    },
    { date: '2026-11-27', day: 'Fri', status: 'PRESENT', punchIn: '08:42 AM', punchOut: '--' },
  ];

  const teachers: TeacherRecord[] = [
    {
      id: 'tch_000a',
      employeeId: 'EMP-AYU-101',
      name: 'Vaidya Dr. Devendra Shastri',
      email: 'devendra.shastri@campus.edu',
      phone: '9876543200',
      collegeId: 'bdm-ayurveda',
      collegeName: 'BDM (AYURVEDA)',
      department: 'Ayurveda',
      designation: 'Professor',
      workloadHours: 16,
      assignedClasses: ['BAMS - 3A', 'MD/MS Ayurveda - 1A'],
      assignedSubjects: ['Kayachikitsa (Internal Medicine)', 'Panchakarma Principles & Practice'],
      attendanceRate: 99,
      leaveStatus: 'ACTIVE',
      todayStatus: 'PRESENT',
      checkInTime: '08:30 AM',
      checkOutTime: '--',
      totalWorkingDays: 23,
      daysAttended: 23,
      leaveBalance: {
        casual: 10,
        sick: 6,
        earned: 18,
      },
    },
    {
      id: 'tch_000b',
      employeeId: 'EMP-AYU-102',
      name: 'Dr. Meenakshi Sharma',
      email: 'meenakshi.s@campus.edu',
      phone: '9876543201',
      collegeId: 'bdm-ayurveda',
      collegeName: 'BDM (AYURVEDA)',
      department: 'Ayurveda',
      designation: 'Associate Professor',
      workloadHours: 18,
      assignedClasses: ['BAMS - 2A', 'D.Pharma (Ayurveda) - 1A'],
      assignedSubjects: ['Dravyaguna Vijnana', 'Rasa Shastra & Bhaishajya Kalpana'],
      attendanceRate: 96,
      leaveStatus: 'ACTIVE',
      todayStatus: 'PRESENT',
      checkInTime: '08:40 AM',
      checkOutTime: '--',
      totalWorkingDays: 23,
      daysAttended: 22,
      leaveBalance: {
        casual: 8,
        sick: 4,
        earned: 14,
      },
    },
    {
      id: 'tch_001',
      employeeId: 'EMP-NUR-101',
      name: 'Dr. Anita Desai',
      email: 'anita.desai@campus.edu',
      phone: '9876543211',
      collegeId: 'nursing',
      collegeName: 'Nursing',
      department: 'Nursing',
      designation: 'Associate Professor',
      workloadHours: 18,
      assignedClasses: ['B.Sc Nursing - 3A', 'M.Sc Nursing - 1A'],
      assignedSubjects: ['Medical Surgical Nursing', 'Advanced Nursing Practice'],
      attendanceRate: 98,
      leaveStatus: 'ACTIVE',
      todayStatus: 'PRESENT',
      checkInTime: '08:42 AM',
      checkOutTime: '--',
      totalWorkingDays: 23,
      daysAttended: 22,
      leaveBalance: {
        casual: 8,
        sick: 5,
        earned: 14,
      },
      monthlyLog: sampleAnitaMonthlyLog,
    },
    {
      id: 'tch_002',
      employeeId: 'EMP-PHARM-102',
      name: 'Prof. Vikram Sengupta',
      email: 'vikram.s@campus.edu',
      phone: '9876543222',
      collegeId: 'pharmacy',
      collegeName: 'Pharmacy',
      department: 'Pharmacy',
      designation: 'Professor',
      workloadHours: 16,
      assignedClasses: ['B.Pharma - 2B', 'D.Pharma - 1A'],
      assignedSubjects: ['Pharmacology & Toxicology', 'Pharmaceutics'],
      attendanceRate: 95,
      leaveStatus: 'ACTIVE',
      todayStatus: 'PRESENT',
      checkInTime: '08:50 AM',
      checkOutTime: '--',
      totalWorkingDays: 23,
      daysAttended: 21,
      leaveBalance: {
        casual: 6,
        sick: 6,
        earned: 12,
      },
    },
    {
      id: 'tch_003',
      employeeId: 'EMP-VET-101',
      name: 'Dr. Pradeep Narang',
      email: 'pradeep.n@campus.edu',
      phone: '9876543233',
      collegeId: 'veterinary',
      collegeName: 'Veterinary',
      department: 'Veterinary',
      designation: 'Professor',
      workloadHours: 20,
      assignedClasses: ['B.V.Sc - 3A', 'VLDD - 1A'],
      assignedSubjects: ['Veterinary Anatomy', 'Animal Nutrition'],
      attendanceRate: 96,
      leaveStatus: 'ACTIVE',
      todayStatus: 'PRESENT',
      checkInTime: '08:35 AM',
      checkOutTime: '--',
      totalWorkingDays: 23,
      daysAttended: 22,
      leaveBalance: {
        casual: 9,
        sick: 4,
        earned: 15,
      },
    },
    {
      id: 'tch_004',
      employeeId: 'EMP-LAW-101',
      name: 'Prof. Sunita Rao',
      email: 'sunita.rao@campus.edu',
      phone: '9876543244',
      collegeId: 'law',
      collegeName: 'Law',
      department: 'Law',
      designation: 'Associate Professor',
      workloadHours: 18,
      assignedClasses: ['LLB - 2A', 'LLM - 1B'],
      assignedSubjects: ['Constitutional Law', 'Jurisprudence & Legal Theory'],
      attendanceRate: 92,
      leaveStatus: 'ON_LEAVE',
      todayStatus: 'ON_LEAVE',
      checkInTime: '--',
      checkOutTime: '--',
      totalWorkingDays: 23,
      daysAttended: 20,
      leaveBalance: {
        casual: 3,
        sick: 5,
        earned: 10,
      },
    },
    {
      id: 'tch_005',
      employeeId: 'EMP-MGMT-101',
      name: 'Dr. Harsh Vardhan',
      email: 'harsh.v@campus.edu',
      phone: '9876543255',
      collegeId: 'law',
      collegeName: 'Law',
      department: 'Management',
      designation: 'Assistant Professor',
      workloadHours: 22,
      assignedClasses: ['MBA - 1A', 'BBA - 2A'],
      assignedSubjects: ['Financial Management', 'Organizational Behavior'],
      attendanceRate: 94,
      leaveStatus: 'ACTIVE',
      todayStatus: 'PRESENT',
      checkInTime: '08:55 AM',
      checkOutTime: '--',
      totalWorkingDays: 23,
      daysAttended: 21,
      leaveBalance: {
        casual: 7,
        sick: 3,
        earned: 11,
      },
    },
    {
      id: 'tch_006',
      employeeId: 'EMP-BCA-101',
      name: 'Prof. Meenakshi Sundaram',
      email: 'm.sundaram@campus.edu',
      phone: '9876543266',
      collegeId: 'pharmacy',
      collegeName: 'Pharmacy',
      department: 'Computer Applications',
      designation: 'Associate Professor',
      workloadHours: 18,
      assignedClasses: ['BCA - 2A', 'BCA - 3A'],
      assignedSubjects: ['Database Management Systems', 'Web Application Development'],
      attendanceRate: 97,
      leaveStatus: 'ACTIVE',
      todayStatus: 'PRESENT',
      checkInTime: '08:40 AM',
      checkOutTime: '--',
      totalWorkingDays: 23,
      daysAttended: 22,
      leaveBalance: {
        casual: 10,
        sick: 6,
        earned: 16,
      },
    },
    {
      id: 'tch_007',
      employeeId: 'EMP-NUR-102',
      name: 'Dr. Rajeshwari Pillai',
      email: 'r.pillai@campus.edu',
      phone: '9876543277',
      collegeId: 'nursing',
      collegeName: 'Nursing',
      department: 'Nursing',
      designation: 'Professor',
      workloadHours: 16,
      assignedClasses: ['GNM - 2A', 'ANM - 1A'],
      assignedSubjects: ['Community Health Nursing', 'Midwifery & Obstetrical Care'],
      attendanceRate: 96,
      leaveStatus: 'ACTIVE',
      todayStatus: 'PRESENT',
      checkInTime: '08:45 AM',
      checkOutTime: '--',
      totalWorkingDays: 23,
      daysAttended: 22,
      leaveBalance: {
        casual: 8,
        sick: 4,
        earned: 13,
      },
    },
    {
      id: 'tch_008',
      employeeId: 'EMP-PHARM-103',
      name: 'Prof. Alok Mathur',
      email: 'alok.m@campus.edu',
      phone: '9876543288',
      collegeId: 'pharmacy',
      collegeName: 'Pharmacy',
      department: 'Pharmacy',
      designation: 'Assistant Professor',
      workloadHours: 20,
      assignedClasses: ['B.Pharma - 1A', 'D.Pharma - 2A'],
      assignedSubjects: ['Pharmaceutical Chemistry', 'Pharmacognosy'],
      attendanceRate: 91,
      leaveStatus: 'ACTIVE',
      todayStatus: 'PRESENT',
      checkInTime: '09:05 AM',
      checkOutTime: '--',
      totalWorkingDays: 23,
      daysAttended: 20,
      leaveBalance: {
        casual: 5,
        sick: 5,
        earned: 9,
      },
    },
  ];

  return teachers;
}

export function generateSeedGatePasses(): GatePassRecord[] {
  return [
    {
      id: 'gp_001',
      passCode: 'GP-2026-8812',
      studentId: 'std_0042',
      studentName: 'Rohan Verma',
      enrollmentNo: 'EN2022-NUR-042',
      hostelBlock: 'Cauvery Block A',
      roomNo: '304',
      departureTime: 'Today, 04:30 PM',
      expectedReturn: 'Today, 08:30 PM',
      actualDeparture: '04:35 PM',
      purpose: 'Clinical Training Round at City Medical Hospital',
      parentStatus: 'APPROVED',
      wardenStatus: 'APPROVED',
      gateStatus: 'OUTSIDE',
    },
    {
      id: 'gp_002',
      passCode: 'GP-2026-8813',
      studentId: 'std_0015',
      studentName: 'Ananya Sharma',
      enrollmentNo: 'EN2023-PHARM-015',
      hostelBlock: 'Ganga Block B',
      roomNo: '208',
      departureTime: 'Today, 05:00 PM',
      expectedReturn: 'Today, 08:00 PM',
      purpose: 'Pharmacy laboratory manual and medical supplies purchase',
      parentStatus: 'APPROVED',
      wardenStatus: 'APPROVED',
      gateStatus: 'NOT_DEPARTED',
    },
    {
      id: 'gp_003',
      passCode: 'GP-2026-8814',
      studentId: 'std_0088',
      studentName: 'Kabir Patel',
      enrollmentNo: 'EN2022-VET-088',
      hostelBlock: 'Cauvery Block A',
      roomNo: '112',
      departureTime: 'Yesterday, 06:00 PM',
      expectedReturn: 'Yesterday, 09:30 PM',
      actualDeparture: '06:05 PM',
      purpose: 'Field research at District Veterinary Clinic',
      parentStatus: 'APPROVED',
      wardenStatus: 'APPROVED',
      gateStatus: 'OVERDUE',
    },
    {
      id: 'gp_004',
      passCode: 'GP-2026-8815',
      studentId: 'std_0102',
      studentName: 'Saanvi Nair',
      enrollmentNo: 'EN2024-LAW-102',
      hostelBlock: 'Ganga Block B',
      roomNo: '401',
      departureTime: 'Tomorrow, 09:00 AM',
      expectedReturn: 'Tomorrow, 07:00 PM',
      purpose: 'High Court moot court observation visit',
      parentStatus: 'APPROVED',
      wardenStatus: 'PENDING',
      gateStatus: 'NOT_DEPARTED',
    },
  ];
}
