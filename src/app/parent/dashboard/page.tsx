'use client';

import * as React from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { cn } from '@/design/utils';
import { ParentLayout } from '@/components/layout';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  Badge,
  Button,
} from '@/design/components';
import { formatCurrency } from '@/design/utils/currency';
import {
  CheckCircle2,
  Calendar,
  CreditCard,
  Building2,
  BookOpen,
  Download,
  ShieldCheck,
  Check,
  User,
  Award,
  TrendingUp,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAuth } from '@/lib/auth/authStore';
import { useGatePasses, useStudents } from '@/lib/api/useCampusData';

type ParentTab = 'overview' | 'academics' | 'attendance' | 'fees' | 'gatepasses';

interface SubjectPerformance {
  code: string;
  name: string;
  credits: number;
  internal: number;
  midSem: number;
  total: number;
  grade: string;
  attendancePct: number;
  attended: string;
  faculty: string;
}

const NURSING_SUBJECTS: SubjectPerformance[] = [
  {
    code: 'NUR301',
    name: 'Medical Surgical Nursing II',
    credits: 4,
    internal: 28,
    midSem: 18,
    total: 46,
    grade: 'A+',
    attendancePct: 90.6,
    attended: '29 / 32',
    faculty: 'Dr. Anita Desai',
  },
  {
    code: 'NUR302',
    name: 'Child Health & Pediatric Nursing',
    credits: 4,
    internal: 27,
    midSem: 17,
    total: 44,
    grade: 'A',
    attendancePct: 90.0,
    attended: '27 / 30',
    faculty: 'Dr. Rajeshwari Pillai',
  },
  {
    code: 'NUR303',
    name: 'Mental Health Nursing',
    credits: 3,
    internal: 25,
    midSem: 16,
    total: 41,
    grade: 'A',
    attendancePct: 85.7,
    attended: '24 / 28',
    faculty: 'Prof. Vikram Sengupta',
  },
  {
    code: 'NUR304',
    name: 'Nursing Research & Clinical Statistics',
    credits: 3,
    internal: 26,
    midSem: 17,
    total: 43,
    grade: 'A',
    attendancePct: 88.0,
    attended: '22 / 25',
    faculty: 'Prof. Alok Mathur',
  },
  {
    code: 'NUR305-P',
    name: 'Clinical Practicum & Hospital Postings',
    credits: 6,
    internal: 29,
    midSem: 19,
    total: 48,
    grade: 'O (Outstanding)',
    attendancePct: 92.5,
    attended: '37 / 40',
    faculty: 'Dr. Anita Desai',
  },
];

const SEMESTER_GPA_HISTORY = [
  { sem: 'Semester 1', gpa: 8.1, credits: 22, status: 'Completed' },
  { sem: 'Semester 2', gpa: 8.25, credits: 24, status: 'Completed' },
  { sem: 'Semester 3', gpa: 8.4, credits: 22, status: 'Completed' },
  { sem: 'Semester 4', gpa: 8.52, credits: 24, status: 'Completed' },
  { sem: 'Semester 5', gpa: 8.6, credits: 20, status: 'Completed' },
  { sem: 'Semester 6', gpa: 8.8, credits: 20, status: 'In Progress (Current)' },
];

function ParentDashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { session } = useAuth();
  const linkedEnrollmentNo = session?.studentName?.match(/\(([^)]+)\)/)?.[1];
  const { data: linkedStudentResult } = useStudents({
    search: linkedEnrollmentNo ?? '__unlinked_parent__',
    page: 1,
    pageSize: 1,
  });
  const linkedStudent = linkedStudentResult?.data?.[0];
  const { data: gatePasses } = useGatePasses();
  const linkedGatePass = gatePasses?.find(
    (pass) => linkedEnrollmentNo && pass.enrollmentNo === linkedEnrollmentNo
  );
  const tabFromUrl = searchParams.get('tab') as ParentTab | null;
  const [activeTab, setActiveTab] = React.useState<ParentTab>(
    tabFromUrl && ['overview', 'gatepasses', 'attendance', 'academics', 'fees'].includes(tabFromUrl)
      ? tabFromUrl
      : 'overview'
  );

  React.useEffect(() => {
    if (
      tabFromUrl &&
      ['overview', 'gatepasses', 'attendance', 'academics', 'fees'].includes(tabFromUrl)
    ) {
      setActiveTab(tabFromUrl);
    } else if (!tabFromUrl) {
      setActiveTab('overview');
    }
  }, [tabFromUrl]);

  const handleTabChange = (tab: ParentTab) => {
    setActiveTab(tab);
    router.push(tab === 'overview' ? '/parent/dashboard' : `/parent/dashboard?tab=${tab}`);
  };

  const [gatePassStatus, setGatePassStatus] = React.useState<'PENDING' | 'APPROVED' | 'REJECTED'>('PENDING');

  React.useEffect(() => {
    if (linkedGatePass) setGatePassStatus(linkedGatePass.parentStatus);
  }, [linkedGatePass]);

  const handleApprovePass = () => {
    setGatePassStatus('APPROVED');
    toast.success('Approved gate pass for Rohan Verma. Authorization forwarded to Chief Warden.');
  };

  const handleRejectPass = () => {
    setGatePassStatus('REJECTED');
    toast.error('Rejected gate pass request.');
  };

  return (
    <ParentLayout>
      <div className="space-y-6 max-w-7xl mx-auto px-1 sm:px-2">
        {/* Ward Profile Banner */}
        <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 sm:p-6 shadow-2xs flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div
              className="h-14 w-14 sm:h-16 sm:w-16 rounded-xl flex items-center justify-center text-white text-xl sm:text-2xl font-bold shrink-0 shadow-xs"
              style={{ backgroundColor: '#4ABDAC' }}
            >
              {(linkedStudent?.name ?? 'Student').slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold text-neutral-900 dark:text-white">
                  {linkedStudent?.name ?? 'Linked student'}
                </h1>
                <span
                  className="px-2 py-0.5 rounded text-[11px] font-medium"
                  style={{ backgroundColor: 'rgba(74, 189, 172, 0.12)', color: '#4ABDAC' }}
                >
                  Ward / Son
                </span>
                <span className="text-xs px-2 py-0.5 rounded bg-success-50 dark:bg-success-950/40 text-success-700 dark:text-success-400 font-medium">
                  Active Scholar
                </span>
              </div>
              <p className="text-xs text-neutral-500 font-mono mt-1">
                {linkedStudent
                  ? `${linkedStudent.course} • Year ${linkedStudent.year} • Section ${linkedStudent.section}`
                  : 'Student academic details unavailable'}
              </p>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-neutral-600 dark:text-neutral-400 mt-2 font-medium">
                <span className="font-mono">
                  Enrollment: {linkedStudent?.enrollmentNo ?? 'Not available'}
                </span>
                <span>•</span>
                <span>
                  {linkedStudent?.hostelResident
                    ? `${linkedStudent.hostelBlock ?? 'Hostel'} (Room ${linkedStudent.roomNo ?? '—'}, ${linkedStudent.bedNo ?? 'Bed unassigned'})`
                    : linkedStudent
                      ? 'Day scholar'
                      : 'Hostel details unavailable'}
                </span>
                <span>•</span>
                <span className="tabular-nums">
                  Cumulative CGPA: {linkedStudent ? `${linkedStudent.cgpa.toFixed(2)} / 10.0` : 'Not available'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-start md:justify-end">
            <Button
              variant="outline"
              size="sm"
              onClick={() => toast.success('Term Progress & Grade Report (.pdf) downloaded')}
              className="gap-1.5 text-xs h-9"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download Report Card</span>
            </Button>
            <Badge variant="success" size="sm" className="h-9 px-3 text-xs font-medium">
              {linkedStudent
                ? `Attendance ${linkedStudent.attendancePercentage >= 75 ? 'Satisfactory' : 'Needs attention'} (${linkedStudent.attendancePercentage.toFixed(1)}%)`
                : 'Attendance unavailable'}
            </Badge>
          </div>
        </div>

        {/* Gate Pass Urgent Action Card */}
        {(activeTab === 'overview' || activeTab === 'gatepasses') && (
          <Card className="border-teal-200 dark:border-teal-900/50 bg-teal-50/20 dark:bg-teal-950/10 shadow-2xs">
            <CardHeader className="pb-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 shrink-0" style={{ color: '#4ABDAC' }} />
                  <CardTitle className="text-sm font-semibold">
                    Hostel gate pass request (Step 1 parent approval)
                  </CardTitle>
                </div>
                <Badge
                  variant={
                    gatePassStatus === 'APPROVED'
                      ? 'success'
                      : gatePassStatus === 'PENDING'
                        ? 'warning'
                        : 'destructive'
                  }
                  size="sm"
                >
                  {gatePassStatus === 'APPROVED'
                    ? 'Parent approved'
                    : gatePassStatus === 'PENDING'
                      ? 'Action required'
                      : 'Request rejected'}
                </Badge>
              </div>
              <CardDescription className="text-xs">
                Your ward has requested authorization to temporarily leave campus. Parental consent
                is mandated prior to Chief Warden clearance.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-2 text-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <span className="font-mono font-bold text-neutral-900 dark:text-white">
                    Pass reference: GP-2026-8812
                  </span>
                  <span className="text-neutral-500">
                    Departure: Today, 04:30 PM &rarr; Return: Today, 08:30 PM
                  </span>
                </div>
                <p className="font-medium text-neutral-800 dark:text-neutral-200">
                  Stated purpose: Medical consultation at City Health Clinic
                </p>
                <p className="text-neutral-500 text-[11px]">
                  Authorized contact: Rohan Verma (9810004200) • Cauvery Hostel Room 304 (Bed 1)
                </p>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs pt-1">
                <span className="text-neutral-500">
                  {gatePassStatus === 'APPROVED'
                    ? '✓ You approved this request on Today, 02:15 PM'
                    : 'Please review and confirm parental consent:'}
                </span>
                <div className="flex items-center gap-2">
                  {gatePassStatus === 'PENDING' ? (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={handleRejectPass}
                        className="text-error-600 hover:bg-error-50 h-8 text-xs"
                      >
                        Decline request
                      </Button>
                      <Button
                        size="sm"
                        onClick={handleApprovePass}
                        className="text-white h-8 text-xs gap-1.5"
                        style={{ backgroundColor: '#4ABDAC' }}
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>Authorize pass</span>
                      </Button>
                    </>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setGatePassStatus('PENDING');
                        toast('Reopened request review');
                      }}
                      className="h-8 text-xs"
                    >
                      Change decision
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Overview Top Metric Tiles */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="hover:border-neutral-300 dark:hover:border-neutral-700 transition-colors shadow-2xs">
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-neutral-500">Overall attendance</p>
                  <p className="text-2xl font-bold text-success-600 mt-1 tabular-nums">
                    {linkedStudent ? `${linkedStudent.attendancePercentage.toFixed(1)}%` : 'Not available'}
                  </p>
                  <p className="text-xs text-neutral-400 mt-1">
                    {linkedStudent
                      ? `${linkedStudent.attendedClasses} / ${linkedStudent.totalClasses} lectures attended`
                      : 'Attendance record unavailable'}
                  </p>
                </div>
                <div className="h-9 w-9 rounded-lg bg-success-50 text-success-600 dark:bg-success-950/40 flex items-center justify-center">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:border-neutral-300 dark:hover:border-neutral-700 transition-colors shadow-2xs">
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-neutral-500">Cumulative CGPA</p>
                  <p className="text-2xl font-bold text-neutral-900 dark:text-white mt-1 tabular-nums">
                    {linkedStudent ? linkedStudent.cgpa.toFixed(2) : 'Not available'}
                  </p>
                  <p className="text-xs text-neutral-400 mt-1">
                    {linkedStudent ? `${linkedStudent.course} · ${linkedStudent.department}` : 'Academic record unavailable'}
                  </p>
                </div>
                <div className="h-9 w-9 rounded-lg bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300 flex items-center justify-center">
                  <Award className="h-4 w-4" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:border-neutral-300 dark:hover:border-neutral-700 transition-colors shadow-2xs">
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-neutral-500">Fee account status</p>
                  <p className="text-2xl font-bold text-success-600 mt-1 tabular-nums">
                    {linkedStudent ? formatCurrency(linkedStudent.feesPending) : 'Not available'}
                  </p>
                  <p className="text-xs text-neutral-400 mt-1">
                    {linkedStudent
                      ? linkedStudent.feesPending > 0
                        ? 'Payment pending'
                        : 'Fee balance cleared'
                      : 'Fee record unavailable'}
                  </p>
                </div>
                <div className="h-9 w-9 rounded-lg bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300 flex items-center justify-center">
                  <CreditCard className="h-4 w-4" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:border-neutral-300 dark:hover:border-neutral-700 transition-colors shadow-2xs">
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-neutral-500">Hostel accommodation</p>
                  <p className="text-2xl font-bold text-neutral-900 dark:text-white mt-1">
                    {linkedStudent
                      ? linkedStudent.hostelResident
                        ? `Room ${linkedStudent.roomNo ?? '—'}`
                        : 'Day scholar'
                      : 'Not available'}
                  </p>
                  <p className="text-xs text-neutral-400 mt-1">
                    {linkedStudent?.hostelResident
                      ? `${linkedStudent.hostelBlock ?? 'Hostel'} · ${linkedStudent.bedNo ?? 'Bed unassigned'}`
                      : linkedStudent
                        ? 'No hostel allocation'
                        : 'Hostel record unavailable'}
                  </p>
                </div>
                <div className="h-9 w-9 rounded-lg bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300 flex items-center justify-center">
                  <Building2 className="h-4 w-4" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* TAB 1: ACADEMICS (Detailed Performance, Marks, GPA & Mentor Notes) */}
        {(activeTab === 'overview' || activeTab === 'academics') && (
          <div className="space-y-6">
            {/* Semester 6 Detailed Examination & Grade Card */}
            <Card className="shadow-2xs">
              <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 gap-3">
                <div>
                  <CardTitle className="text-base font-semibold">
                    Semester 6 academic evaluation & grades
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Current evaluation cycle • B.Sc Nursing 3rd Year • Internal assessment (30) +
                    Mid-Sem examination (20)
                  </CardDescription>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline" className="text-xs font-normal">
                    Evaluation cycle: Mid-Sem 2026
                  </Badge>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => toast.success('Term marksheet downloaded (.pdf)')}
                    className="gap-1.5 text-xs h-8"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download marksheet</span>
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="border border-neutral-200 dark:border-neutral-800 rounded-lg overflow-x-auto text-xs">
                  <table className="w-full text-left min-w-[700px]">
                    <thead className="bg-neutral-50/80 dark:bg-neutral-800/50 border-b border-neutral-200 dark:border-neutral-800 font-medium text-neutral-500">
                      <tr>
                        <th className="py-3 px-4 font-medium">Subject code & title</th>
                        <th className="py-3 px-4 font-medium">Faculty instructor</th>
                        <th className="py-3 px-4 font-medium text-center">Credits</th>
                        <th className="py-3 px-4 font-medium text-right">Internal (30)</th>
                        <th className="py-3 px-4 font-medium text-right">Mid-Sem (20)</th>
                        <th className="py-3 px-4 font-medium text-right">Total (50)</th>
                        <th className="py-3 px-4 font-medium text-center">Grade</th>
                        <th className="py-3 px-4 font-medium text-right">Attendance</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                      {NURSING_SUBJECTS.map((sub) => (
                        <tr
                          key={sub.code}
                          className="hover:bg-neutral-50/60 dark:hover:bg-neutral-800/40 transition-colors"
                        >
                          <td className="py-3 px-4">
                            <span className="font-mono font-bold text-neutral-900 dark:text-white mr-2">
                              {sub.code}
                            </span>
                            <span className="font-medium text-neutral-800 dark:text-neutral-200">
                              {sub.name}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-neutral-500">{sub.faculty}</td>
                          <td className="py-3 px-4 text-center tabular-nums">{sub.credits}</td>
                          <td className="py-3 px-4 text-right tabular-nums font-medium text-neutral-800 dark:text-neutral-200">
                            {sub.internal} / 30
                          </td>
                          <td className="py-3 px-4 text-right tabular-nums font-medium text-neutral-800 dark:text-neutral-200">
                            {sub.midSem} / 20
                          </td>
                          <td className="py-3 px-4 text-right tabular-nums font-bold text-neutral-900 dark:text-white">
                            {sub.total} / 50
                          </td>
                          <td className="py-3 px-4 text-center">
                            <Badge
                              variant={sub.total >= 45 ? 'success' : 'secondary'}
                              size="sm"
                              className="font-semibold text-[11px]"
                            >
                              {sub.grade}
                            </Badge>
                          </td>
                          <td className="py-3 px-4 text-right tabular-nums text-success-600 font-medium">
                            {sub.attendancePct}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            {/* Semester Progression & Mentor Advising */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Semester-Wise GPA Progression */}
              <Card className="shadow-2xs">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-brand-600" />
                    <CardTitle className="text-sm font-semibold">
                      Semester-wise academic GPA progression
                    </CardTitle>
                  </div>
                  <CardDescription className="text-xs">
                    Historical grade point averages across completed semesters (scale 0.0 - 10.0)
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="divide-y divide-neutral-100 dark:divide-neutral-800 text-xs">
                    {SEMESTER_GPA_HISTORY.map((item) => (
                      <div key={item.sem} className="py-2.5 flex items-center justify-between">
                        <div>
                          <p className="font-medium text-neutral-900 dark:text-white">{item.sem}</p>
                          <p className="text-[11px] text-neutral-400">
                            {item.credits} Credits • {item.status}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-neutral-900 dark:text-white tabular-nums text-sm">
                            {item.gpa.toFixed(2)}
                          </span>
                          <span className="text-[10px] text-neutral-400">/ 10.0</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Academic Faculty Mentor Advisory Note */}
              <Card className="border-brand-200/60 dark:border-brand-900/40 bg-brand-50/10 dark:bg-brand-950/10 shadow-2xs">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-brand-600" />
                    <CardTitle className="text-sm font-semibold">
                      Faculty mentor consultation note
                    </CardTitle>
                  </div>
                  <CardDescription className="text-xs">
                    Official advisory remarks from ward academic counselor
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 text-xs">
                  <div className="p-3.5 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-neutral-900 dark:text-white">
                          Dr. Anita Desai
                        </span>
                        <Badge variant="outline" size="sm" className="text-[10px]">
                          Chief Mentor
                        </Badge>
                      </div>
                      <span className="text-[11px] text-neutral-400">Reviewed 12 Nov 2026</span>
                    </div>
                    <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed">
                      "Rohan demonstrates exemplary dedication during hospital clinical rotations at
                      City Civil Hospital. His surgical nursing records and medication charts are
                      consistently accurate. He maintains above 88% attendance and is projected for
                      University Gold Medal qualification."
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3 rounded-lg border border-neutral-100 dark:border-neutral-800 bg-white dark:bg-neutral-900">
                      <span className="text-neutral-400 block text-[10px]">
                        Clinical rotation hours
                      </span>
                      <span className="font-bold text-neutral-900 dark:text-white text-sm tabular-nums">
                        240 / 250 Hrs
                      </span>
                      <span className="text-success-600 block text-[10px] mt-0.5">
                        96% Completed
                      </span>
                    </div>
                    <div className="p-3 rounded-lg border border-neutral-100 dark:border-neutral-800 bg-white dark:bg-neutral-900">
                      <span className="text-neutral-400 block text-[10px]">
                        Hospital lab logbook
                      </span>
                      <span className="font-bold text-success-600 text-sm">Verified & Signed</span>
                      <span className="text-neutral-400 block text-[10px] mt-0.5">
                        Civil Hospital Desk
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1">
                    <span className="text-neutral-500 text-[11px]">
                      Next parent-teacher meeting: 15 Dec 2026
                    </span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => toast.success('Consultation request sent to Dr. Anita Desai')}
                      className="text-xs h-8"
                    >
                      Request Faculty Meeting
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* TAB 2: ATTENDANCE */}
        {(activeTab === 'overview' || activeTab === 'attendance') && (
          <Card className="shadow-2xs">
            <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 gap-2">
              <div>
                <CardTitle className="text-base font-semibold">
                  Subject-wise lecture attendance breakdown
                </CardTitle>
                <CardDescription className="text-xs">
                  Biometric and lecture hall presence tracked daily by respective course faculty
                </CardDescription>
              </div>
              <Badge variant="outline" className="text-xs">
                Minimum requirement: 75.0%
              </Badge>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {NURSING_SUBJECTS.map((s) => (
                  <div
                    key={s.code}
                    className="p-3.5 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-800/30 space-y-2"
                  >
                    <div className="flex justify-between items-start text-xs font-semibold">
                      <div className="pr-2">
                        <span className="font-mono text-neutral-500 block text-[10px]">
                          {s.code}
                        </span>
                        <span className="text-neutral-900 dark:text-white line-clamp-1">
                          {s.name}
                        </span>
                      </div>
                      <span className="text-success-600 tabular-nums text-sm font-bold">
                        {s.attendancePct}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-neutral-200 dark:bg-neutral-700 overflow-hidden">
                      <div
                        className="h-full bg-success-600 rounded-full transition-all"
                        style={{ width: `${s.attendancePct}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[11px] text-neutral-400">
                      <span>{s.attended} lectures</span>
                      <span>Faculty: {s.faculty.split(' ')[1]}</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* TAB 3: FEES & RECEIPTS */}
        {(activeTab === 'overview' || activeTab === 'fees') && (
          <Card className="shadow-2xs">
            <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 gap-3">
              <div>
                <CardTitle className="text-base font-semibold">
                  Institutional fee ledger & payment receipts
                </CardTitle>
                <CardDescription className="text-xs">
                  Complete tuition, hostel, clinical lab, and university examination fee schedule
                </CardDescription>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  toast.success('Consolidated Fee Clearance Certificate downloaded (.pdf)')
                }
                className="gap-1.5 text-xs h-8"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download clearance certificate</span>
              </Button>
            </CardHeader>
            <CardContent>
              <div className="divide-y divide-neutral-100 dark:divide-neutral-800 text-xs">
                <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <div>
                    <span className="font-medium text-neutral-900 dark:text-white">
                      Annual Tuition Fee (B.Sc Nursing - Year 3)
                    </span>
                    <p className="text-[11px] text-neutral-400 font-mono">
                      Txn: TXN-2026-NUR-8812 • Paid via NetBanking on 15 Aug 2026
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold tabular-nums">{formatCurrency(95000)}</span>
                    <Badge variant="success" size="sm">
                      Cleared
                    </Badge>
                  </div>
                </div>

                <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <div>
                    <span className="font-medium text-neutral-900 dark:text-white">
                      Hostel Accommodation & Dining Charges (Cauvery Block A)
                    </span>
                    <p className="text-[11px] text-neutral-400 font-mono">
                      Txn: TXN-2026-HST-4419 • Paid via UPI on 16 Aug 2026
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold tabular-nums">{formatCurrency(30000)}</span>
                    <Badge variant="success" size="sm">
                      Cleared
                    </Badge>
                  </div>
                </div>

                <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <div>
                    <span className="font-medium text-neutral-900 dark:text-white">
                      Clinical Skills Laboratory & Examination Assessment Dues
                    </span>
                    <p className="text-[11px] text-neutral-400 font-mono">
                      Txn: TXN-2026-LAB-1204 • Paid via Debit Card on 18 Aug 2026
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold tabular-nums">{formatCurrency(5000)}</span>
                    <Badge variant="success" size="sm">
                      Cleared
                    </Badge>
                  </div>
                </div>

                <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-neutral-50/50 dark:bg-neutral-800/30 px-3 rounded-lg font-bold">
                  <div className="text-neutral-900 dark:text-white">
                    <span>Total Amount Settled (Academic Year 2026–27)</span>
                    <p className="text-[11px] font-normal text-success-600">
                      No overdue balances on institutional account
                    </p>
                  </div>
                  <div className="text-left sm:text-right">
                    <span className="text-success-600 text-base tabular-nums">
                      {formatCurrency(130000)}
                    </span>
                    <p className="text-[11px] font-mono font-normal text-neutral-400">
                      Balance: ₹0
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </ParentLayout>
  );
}

export default function ParentDashboardPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 flex items-center justify-center p-8 text-neutral-400 text-sm">
          Loading parent portal...
        </div>
      }
    >
      <ParentDashboardContent />
    </React.Suspense>
  );
}
