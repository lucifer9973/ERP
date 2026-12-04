'use client';

import * as React from 'react';
import { useSearchParams } from 'next/navigation';
import { cn } from '@/design/utils';
import { StudentLayout } from '@/components/layout';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  Badge,
  Button,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/design/components';
import { formatCurrency } from '@/design/utils/currency';
import {
  BookOpen,
  Calendar,
  CreditCard,
  AlertCircle,
  CheckCircle2,
  Clock,
  Building2,
  QrCode,
  Download,
  Send,
  Check,
  MapPin,
  FileText,
  User,
  ShieldCheck,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAuth } from '@/lib/auth/authStore';
import { useGatePasses, useStudents } from '@/lib/api/useCampusData';

interface GatePassApplication {
  id: string;
  passCode: string;
  departureTime: string;
  expectedReturn: string;
  purpose: string;
  parentApproval: 'APPROVED' | 'PENDING' | 'REJECTED';
  wardenApproval: 'APPROVED' | 'PENDING' | 'REJECTED';
  status: 'ACTIVE' | 'PENDING' | 'COMPLETED';
}

function StudentDashboardContent() {
  const searchParams = useSearchParams();
  const { session } = useAuth();
  const { data: campusGatePasses } = useGatePasses();
  const { data: studentResult } = useStudents({
    search: session?.enrollmentNo ?? '__unlinked_student__',
    page: 1,
    pageSize: 1,
  });
  const student = studentResult?.data?.[0];
  const tabFromUrl = searchParams.get('tab') as
    'overview' | 'attendance' | 'academics' | 'fees' | 'gatepass' | null;
  const STUDENT_TABS = ['overview', 'attendance', 'academics', 'fees', 'gatepass'] as const;
  const [activeTab, setActiveTab] = React.useState<
    'overview' | 'attendance' | 'academics' | 'fees' | 'gatepass'
  >(tabFromUrl && STUDENT_TABS.includes(tabFromUrl) ? tabFromUrl : 'overview');

  React.useEffect(() => {
    if (tabFromUrl && STUDENT_TABS.includes(tabFromUrl)) setActiveTab(tabFromUrl);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tabFromUrl]);
  const [gatePasses, setGatePasses] = React.useState<GatePassApplication[]>([]);
  const [isApplyModalOpen, setIsApplyModalOpen] = React.useState(false);

  React.useEffect(() => {
    if (!campusGatePasses || !session?.enrollmentNo) return;
    setGatePasses(
      campusGatePasses
        .filter((pass) => pass.enrollmentNo === session.enrollmentNo)
        .map((pass) => ({
          id: pass.id,
          passCode: pass.passCode,
          departureTime: pass.departureTime,
          expectedReturn: pass.expectedReturn,
          purpose: pass.purpose,
          parentApproval: pass.parentStatus,
          wardenApproval: pass.wardenStatus,
          status:
            pass.gateStatus === 'RETURNED'
              ? 'COMPLETED'
              : pass.gateStatus === 'NOT_DEPARTED' || pass.gateStatus === 'OUTSIDE'
                ? 'ACTIVE'
                : 'PENDING',
        }))
    );
  }, [campusGatePasses, session?.enrollmentNo]);

  // New Gate Pass Form
  const [departure, setDeparture] = React.useState('Tomorrow, 04:00 PM');
  const [expectedReturn, setExpectedReturn] = React.useState('Tomorrow, 08:30 PM');
  const [purpose, setPurpose] = React.useState('');

  const activePass = gatePasses.find((p) => p.status === 'ACTIVE');

  const handleApplyPass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!purpose.trim()) {
      toast.error('Please specify purpose of gate pass');
      return;
    }

    const newPass: GatePassApplication = {
      id: `gp_${Date.now()}`,
      passCode: `GP-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      departureTime: departure,
      expectedReturn,
      purpose,
      parentApproval: 'PENDING',
      wardenApproval: 'PENDING',
      status: 'PENDING',
    };

    setGatePasses([newPass, ...gatePasses]);
    setIsApplyModalOpen(false);
    setPurpose('');
    toast.success('Gate pass submitted! Notified parent for step-1 approval.');
  };

  return (
    <StudentLayout>
      <div className="space-y-6 max-w-7xl mx-auto">
        {/* Profile Banner */}
        <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div
              className="h-16 w-16 rounded-2xl flex items-center justify-center text-white text-2xl font-bold shadow-md shrink-0"
              style={{ backgroundColor: '#8963F4' }}
              >
              {(student?.name ?? session?.name ?? 'Student').slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold text-neutral-900 dark:text-white">
                  {student?.name ?? session?.name ?? 'Student'}
                </h1>
                <span
                  className="px-2 py-0.5 rounded text-[11px] font-semibold"
                  style={{ backgroundColor: 'rgba(137, 99, 244, 0.1)', color: '#8963F4' }}
                >
                  {student ? `${student.course} — Year ${student.year}` : 'Student profile'}
                </span>
              </div>
              <p className="text-xs text-neutral-500 font-mono mt-0.5">
                {student
                  ? `Enrollment: ${student.enrollmentNo} • Roll No: ${student.rollNo} • Section ${student.section}`
                  : 'Enrollment details unavailable'}
              </p>
              <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-600 dark:text-neutral-400 mt-2 font-medium">
                <span className="flex items-center gap-1">
                  <Building2 className="h-3.5 w-3.5 text-neutral-400" />
                  {student?.hostelResident
                    ? `${student.hostelBlock ?? 'Hostel'} (Room ${student.roomNo ?? '—'}, ${student.bedNo ?? 'Bed unassigned'})`
                    : student
                      ? 'Day scholar'
                      : 'Hostel details unavailable'}
                </span>
                <span>•</span>
                <span>CGPA: {student ? `${student.cgpa.toFixed(2)} / 10.0` : 'Not available'}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button
              size="sm"
              onClick={() => setIsApplyModalOpen(true)}
              className="text-white gap-1.5"
              style={{ backgroundColor: '#8963F4' }}
            >
              <Send className="h-4 w-4" />
              <span>Request Gate Pass</span>
            </Button>
          </div>
        </div>

        {/* Active Approved Gate Pass Banner */}
        {activePass && (
          <div
            className="rounded-xl border p-4 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
            style={{
              backgroundColor: 'rgba(137, 99, 244, 0.05)',
              borderColor: 'rgba(137, 99, 244, 0.3)',
            }}
          >
            <div className="flex items-center gap-3">
              <div
                className="h-10 w-10 rounded-lg flex items-center justify-center text-white shrink-0"
                style={{ backgroundColor: '#8963F4' }}
              >
                <QrCode className="h-6 w-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-sm text-neutral-900 dark:text-white">
                    {activePass.passCode}
                  </span>
                  <Badge variant="success" size="sm">
                    Gate Security Approved
                  </Badge>
                </div>
                <p className="text-xs text-neutral-500">
                  {activePass.purpose} • Leave: {activePass.departureTime} • Return:{' '}
                  {activePass.expectedReturn}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-neutral-500">
                Parent: <strong className="text-success-600">✓ Approved</strong> | Warden:{' '}
                <strong className="text-success-600">✓ Approved</strong>
              </span>
            </div>
          </div>
        )}

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-5">
                  <p className="text-xs font-medium text-neutral-500">Overall attendance</p>
                  <p className="text-2xl font-bold text-success-600 mt-1 tabular-nums">
                    {student ? `${student.attendancePercentage.toFixed(1)}%` : 'Not available'}
                  </p>
                  <p className="text-xs text-neutral-400 mt-1">
                    {student
                      ? `${student.attendedClasses} of ${student.totalClasses} lectures attended`
                      : 'Attendance record unavailable'}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-5">
                  <p className="text-xs font-medium text-neutral-500">Current CGPA</p>
                  <p className="text-2xl font-bold text-neutral-900 dark:text-white mt-1 tabular-nums">
                    {student ? student.cgpa.toFixed(2) : 'Not available'}
                  </p>
                  <p className="text-xs text-neutral-400 mt-1">
                    {student ? `${student.department} · ${student.course}` : 'Academic record unavailable'}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-5">
                  <p className="text-xs font-medium text-neutral-500">Outstanding fees</p>
                  <p className="text-2xl font-bold text-success-600 mt-1 tabular-nums">
                    {student ? formatCurrency(student.feesPending) : 'Not available'}
                  </p>
                  <p className="text-xs text-neutral-400 mt-1">
                    {student ? (student.feesPending > 0 ? 'Payment pending' : 'Fee balance cleared') : 'Fee record unavailable'}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-5">
                  <p className="text-xs font-medium text-neutral-500">Hostel status</p>
                  <p className="text-2xl font-bold text-neutral-900 dark:text-white mt-1">
                    {student ? (student.hostelResident ? 'Inside' : 'Day scholar') : 'Not available'}
                  </p>
                  <p className="text-xs text-neutral-400 mt-1">
                    {student?.hostelResident
                      ? `${student.hostelBlock ?? 'Hostel'} · Room ${student.roomNo ?? '—'}`
                      : student
                        ? 'No hostel allocation'
                        : 'Hostel record unavailable'}
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Today's Classes */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base font-semibold">Today's timetable</CardTitle>
                <CardDescription>Scheduled lectures and clinical practicals</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="divide-y divide-neutral-100 dark:divide-neutral-800 text-xs">
                  {[
                    {
                      time: '09:30 AM – 10:30 AM',
                      subject: 'Medical Surgical Nursing II (NUR301)',
                      teacher: 'Dr. Anita Desai',
                      room: 'Nursing LH-204',
                      status: 'ATTENDED',
                    },
                    {
                      time: '11:00 AM – 12:00 PM',
                      subject: 'Child Health & Pediatric Nursing (NUR302)',
                      teacher: 'Dr. Rajeshwari Pillai',
                      room: 'Clinical Lab 3',
                      status: 'ONGOING',
                    },
                    {
                      time: '02:00 PM – 04:00 PM',
                      subject: 'Clinical Practicum (NUR305-P)',
                      teacher: 'Dr. Anita Desai',
                      room: 'Hospital Skills Lab 1',
                      status: 'UPCOMING',
                    },
                  ].map((cls, i) => (
                    <div key={i} className="py-3 flex items-center justify-between">
                      <div className="space-y-0.5">
                        <p className="font-semibold text-neutral-900 dark:text-white">
                          {cls.subject}
                        </p>
                        <p className="text-neutral-500">
                          {cls.teacher} • {cls.room}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-neutral-500">{cls.time}</span>
                        <Badge
                          variant={
                            cls.status === 'ATTENDED'
                              ? 'success'
                              : cls.status === 'ONGOING'
                                ? 'warning'
                                : 'outline'
                          }
                          size="sm"
                        >
                          {cls.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* TAB 2: SUBJECT ATTENDANCE */}
        {activeTab === 'attendance' && (
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base font-semibold">Subject-wise attendance</CardTitle>
                <CardDescription>Minimum 75% attendance required per course</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 text-xs">
                  {[
                    {
                      code: 'NUR301',
                      name: 'Medical Surgical Nursing II',
                      total: 32,
                      attended: 29,
                      pct: 90.6,
                    },
                    {
                      code: 'NUR302',
                      name: 'Child Health & Pediatric Nursing',
                      total: 30,
                      attended: 27,
                      pct: 90.0,
                    },
                    {
                      code: 'NUR303',
                      name: 'Mental Health Nursing',
                      total: 28,
                      attended: 24,
                      pct: 85.7,
                    },
                    {
                      code: 'NUR304',
                      name: 'Nursing Research & Clinical Statistics',
                      total: 30,
                      attended: 26,
                      pct: 86.6,
                    },
                    {
                      code: 'NUR305-P',
                      name: 'Clinical Practicum (Hospital Lab)',
                      total: 24,
                      attended: 21,
                      pct: 87.5,
                    },
                  ].map((sub) => (
                    <div
                      key={sub.code}
                      className="p-3.5 rounded-lg border border-neutral-100 dark:border-neutral-800 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="font-mono font-bold text-neutral-500">{sub.code}</span>
                          <span className="font-semibold text-neutral-900 dark:text-white ml-2">
                            {sub.name}
                          </span>
                        </div>
                        <span className="font-bold tabular-nums text-success-600">{sub.pct}%</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-neutral-100 dark:bg-neutral-800 overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${sub.pct}%`, backgroundColor: '#8963F4' }}
                        />
                      </div>
                      <p className="text-[11px] text-neutral-500">
                        {sub.attended} attended out of {sub.total} held lectures
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* TAB 3: ACADEMICS & MARKS */}
        {activeTab === 'academics' && (
          <Card>
            <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <CardTitle className="text-base font-semibold">
                  Semester 6 examination results
                </CardTitle>
                <CardDescription>
                  B.Sc Nursing • Published marks and university grade card
                </CardDescription>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => toast.success('Official grade card downloaded (.pdf)')}
                className="gap-1.5 self-start sm:self-auto"
              >
                <Download className="h-4 w-4" />
                <span>Download marksheet</span>
              </Button>
            </CardHeader>
            <CardContent>
              <div className="border rounded-lg overflow-x-auto text-xs">
                <table className="w-full text-left min-w-[560px]">
                  <thead className="bg-neutral-50 dark:bg-neutral-800 border-b font-medium text-neutral-500">
                    <tr>
                      <th className="py-2.5 px-4 font-medium">Subject</th>
                      <th className="py-2.5 px-4 font-medium">Internal (30)</th>
                      <th className="py-2.5 px-4 font-medium">Mid-Sem (20)</th>
                      <th className="py-2.5 px-4 font-medium">Total (50)</th>
                      <th className="py-2.5 px-4 font-medium">Grade</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                    {[
                      { sub: 'Medical Surgical Nursing II', int: 28, pr: 18, fin: 44, gr: 'A+' },
                      {
                        sub: 'Child Health & Pediatric Nursing',
                        int: 26,
                        pr: 19,
                        fin: 42,
                        gr: 'A',
                      },
                      { sub: 'Mental Health Nursing', int: 27, pr: 17, fin: 40, gr: 'A' },
                      {
                        sub: 'Nursing Research & Clinical Statistics',
                        int: 25,
                        pr: 18,
                        fin: 41,
                        gr: 'A',
                      },
                    ].map((row, i) => (
                      <tr
                        key={i}
                        className="hover:bg-neutral-50/60 dark:hover:bg-neutral-800/40 transition-colors"
                      >
                        <td className="py-3 px-4 font-semibold text-neutral-900 dark:text-white">
                          {row.sub}
                        </td>
                        <td className="py-3 px-4 font-mono tabular-nums">{row.int}</td>
                        <td className="py-3 px-4 font-mono tabular-nums">{row.pr}</td>
                        <td className="py-3 px-4 font-mono tabular-nums font-bold">{row.fin}</td>
                        <td className="py-3 px-4">
                          <span
                            className="font-bold px-2 py-0.5 rounded text-[11px]"
                            style={{ backgroundColor: 'rgba(137, 99, 244, 0.1)', color: '#8963F4' }}
                          >
                            {row.gr}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}

        {/* TAB 4: FEES */}
        {activeTab === 'fees' && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base font-bold">Fee Ledger & Payment Receipts</CardTitle>
                <CardDescription>Academic year 2026–27 fee breakdown</CardDescription>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => toast.success('Official payment receipt downloaded (.pdf)')}
                className="gap-1.5"
              >
                <Download className="h-4 w-4" />
                <span>Download Receipt</span>
              </Button>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs mb-4">
                <div className="p-3.5 rounded-lg border border-neutral-100 dark:border-neutral-800">
                  <p className="text-neutral-500">TOTAL APPLICABLE FEES</p>
                  <p className="text-lg font-bold text-neutral-900 dark:text-white mt-1 tabular-nums">
                    {formatCurrency(120000)}
                  </p>
                </div>
                <div className="p-3.5 rounded-lg border border-success-200 dark:border-success-900 bg-success-50/20">
                  <p className="text-success-700">FEES PAID</p>
                  <p className="text-lg font-bold text-success-700 mt-1 tabular-nums">
                    {formatCurrency(120000)}
                  </p>
                </div>
                <div className="p-3.5 rounded-lg border border-neutral-100 dark:border-neutral-800">
                  <p className="text-neutral-500">OUTSTANDING BALANCE</p>
                  <p className="text-lg font-bold text-neutral-900 dark:text-white mt-1 tabular-nums">
                    {formatCurrency(0)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* TAB 5: GATE PASSES */}
        {activeTab === 'gatepass' && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base font-bold">Hostel Gate Pass History</CardTitle>
                <CardDescription>
                  Multi-step approval sequence: Parent &rarr; Warden &rarr; Gate Scanner
                </CardDescription>
              </div>
              <Button
                size="sm"
                onClick={() => setIsApplyModalOpen(true)}
                className="text-white gap-1.5"
                style={{ backgroundColor: '#8963F4' }}
              >
                <Send className="h-4 w-4" />
                <span>New Gate Pass</span>
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-xs">
                {gatePasses.map((pass) => (
                  <div
                    key={pass.id}
                    className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-sm text-neutral-900 dark:text-white">
                        {pass.passCode}
                      </span>
                      <Badge variant={pass.status === 'ACTIVE' ? 'success' : 'secondary'} size="sm">
                        {pass.status}
                      </Badge>
                    </div>

                    <p className="font-medium text-neutral-700 dark:text-neutral-300">
                      {pass.purpose}
                    </p>

                    <div className="flex flex-wrap items-center gap-4 text-neutral-500 pt-1">
                      <span>Leave: {pass.departureTime}</span>
                      <span>•</span>
                      <span>Return: {pass.expectedReturn}</span>
                    </div>

                    <div className="pt-2 border-t border-neutral-100 dark:border-neutral-800 flex items-center gap-4 text-[11px]">
                      <span>
                        Parent Approval:{' '}
                        <strong
                          className={
                            pass.parentApproval === 'APPROVED'
                              ? 'text-success-600'
                              : 'text-warning-600'
                          }
                        >
                          {pass.parentApproval}
                        </strong>
                      </span>
                      <span>•</span>
                      <span>
                        Warden Approval:{' '}
                        <strong
                          className={
                            pass.wardenApproval === 'APPROVED'
                              ? 'text-success-600'
                              : 'text-warning-600'
                          }
                        >
                          {pass.wardenApproval}
                        </strong>
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* APPLY FOR GATE PASS MODAL */}
        <Dialog open={isApplyModalOpen} onOpenChange={setIsApplyModalOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="text-base font-bold">Apply for Hostel Gate Pass</DialogTitle>
              <DialogDescription>
                Approval sequence: 1. Parent review &rarr; 2. Warden authorization &rarr; 3. Gate QR
                generated
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleApplyPass} className="space-y-4 text-xs mt-2">
              <div>
                <label className="block font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                  Expected Departure
                </label>
                <input
                  type="text"
                  value={departure}
                  onChange={(e) => setDeparture(e.target.value)}
                  className="w-full h-9 rounded-md border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 px-3 font-medium"
                  required
                />
              </div>

              <div>
                <label className="block font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                  Expected Return
                </label>
                <input
                  type="text"
                  value={expectedReturn}
                  onChange={(e) => setExpectedReturn(e.target.value)}
                  className="w-full h-9 rounded-md border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 px-3 font-medium"
                  required
                />
              </div>

              <div>
                <label className="block font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                  Purpose of Leaving Campus
                </label>
                <textarea
                  rows={3}
                  placeholder="e.g. Medical clinic visit, academic books purchase..."
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  className="w-full rounded-md border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 p-2.5 font-normal"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  type="button"
                  onClick={() => setIsApplyModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  size="sm"
                  type="submit"
                  className="text-white"
                  style={{ backgroundColor: '#8963F4' }}
                >
                  Submit Request
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </StudentLayout>
  );
}

export default function StudentDashboardPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 flex items-center justify-center p-8 text-neutral-400 text-sm">
          Loading student portal...
        </div>
      }
    >
      <StudentDashboardContent />
    </React.Suspense>
  );
}
