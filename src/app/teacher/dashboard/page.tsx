'use client';

import * as React from 'react';
import { useSearchParams } from 'next/navigation';
import { cn } from '@/design/utils';
import { TeacherLayout } from '@/components/layout';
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
import {
  Users,
  ClipboardCheck,
  Calendar,
  Clock,
  BookOpen,
  MapPin,
  Check,
  X,
  FileCheck,
  Send,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useFaculty } from '@/lib/api/useCampusData';

interface LectureItem {
  id: string;
  subjectCode: string;
  subjectName: string;
  batch: string;
  time: string;
  location: string;
  studentsCount: number;
  status: 'COMPLETED' | 'ONGOING' | 'UPCOMING';
  attendanceSubmitted: boolean;
}

const INITIAL_LECTURES: LectureItem[] = [
  {
    id: 'lec_01',
    subjectCode: 'NUR301',
    subjectName: 'Medical Surgical Nursing II',
    batch: 'B.Sc Nursing - 3rd Year (Section A)',
    time: '09:30 AM – 10:30 AM',
    location: 'Nursing Lecture Hall LH-204',
    studentsCount: 42,
    status: 'COMPLETED',
    attendanceSubmitted: true,
  },
  {
    id: 'lec_02',
    subjectCode: 'NUR401',
    subjectName: 'Advanced Nursing Practice & Leadership',
    batch: 'B.Sc Nursing - 4th Year (Section A)',
    time: '11:00 AM – 12:00 PM',
    location: 'Clinical Simulation Lab 3',
    studentsCount: 38,
    status: 'ONGOING',
    attendanceSubmitted: false,
  },
  {
    id: 'lec_03',
    subjectCode: 'NUR301-P',
    subjectName: 'Clinical Practicum (Batch A1)',
    batch: 'B.Sc Nursing - 3rd Year (Section A1)',
    time: '02:00 PM – 04:00 PM',
    location: 'Hospital Skills Lab 1',
    studentsCount: 21,
    status: 'UPCOMING',
    attendanceSubmitted: false,
  },
];

interface AttendanceStudent {
  id: string;
  rollNo: string;
  name: string;
  enrollmentNo: string;
  status: 'PRESENT' | 'ABSENT';
}

const SAMPLE_STUDENTS: AttendanceStudent[] = [
  {
    id: '1',
    rollNo: '101',
    name: 'Aarav Sharma',
    enrollmentNo: 'EN2022-NUR-101',
    status: 'PRESENT',
  },
  {
    id: '2',
    rollNo: '102',
    name: 'Vivaan Patel',
    enrollmentNo: 'EN2022-NUR-102',
    status: 'PRESENT',
  },
  {
    id: '3',
    rollNo: '103',
    name: 'Aditya Gupta',
    enrollmentNo: 'EN2022-NUR-103',
    status: 'PRESENT',
  },
  {
    id: '4',
    rollNo: '104',
    name: 'Rohan Verma',
    enrollmentNo: 'EN2022-NUR-042',
    status: 'PRESENT',
  },
  {
    id: '5',
    rollNo: '105',
    name: 'Vihaan Reddy',
    enrollmentNo: 'EN2022-NUR-105',
    status: 'ABSENT',
  },
  {
    id: '6',
    rollNo: '106',
    name: 'Arjun Singh',
    enrollmentNo: 'EN2022-NUR-106',
    status: 'PRESENT',
  },
  {
    id: '7',
    rollNo: '107',
    name: 'Ananya Mehta',
    enrollmentNo: 'EN2022-NUR-107',
    status: 'PRESENT',
  },
  {
    id: '8',
    rollNo: '108',
    name: 'Diya Chauhan',
    enrollmentNo: 'EN2022-NUR-108',
    status: 'PRESENT',
  },
  {
    id: '9',
    rollNo: '109',
    name: 'Reyansh Joshi',
    enrollmentNo: 'EN2022-NUR-109',
    status: 'ABSENT',
  },
  {
    id: '10',
    rollNo: '110',
    name: 'Krishna Bose',
    enrollmentNo: 'EN2022-NUR-110',
    status: 'PRESENT',
  },
];

function TeacherDashboardContent() {
  const searchParams = useSearchParams();
  const tabFromUrl = searchParams.get('tab') as
    'timetable' | 'attendance' | 'marks' | 'leave' | null;
  const [lectures, setLectures] = React.useState<LectureItem[]>(INITIAL_LECTURES);
  const [activeTab, setActiveTab] = React.useState<'timetable' | 'attendance' | 'marks' | 'leave'>(
    tabFromUrl && ['timetable', 'attendance', 'marks', 'leave'].includes(tabFromUrl)
      ? tabFromUrl
      : 'timetable'
  );

  React.useEffect(() => {
    if (tabFromUrl && ['timetable', 'attendance', 'marks', 'leave'].includes(tabFromUrl)) {
      setActiveTab(tabFromUrl);
    }
  }, [tabFromUrl]);
  const { data: facultyList } = useFaculty();
  const myProfile = facultyList?.find((f) => f.id === 'tch_001') || facultyList?.[0];

  const [markingLecture, setMarkingLecture] = React.useState<LectureItem | null>(null);
  const [attendanceList, setAttendanceList] = React.useState<AttendanceStudent[]>(SAMPLE_STUDENTS);
  const [attendanceSubTab, setAttendanceSubTab] = React.useState<'personal' | 'lectures'>(
    'personal'
  );

  // Leave Form State
  const [leaveType, setLeaveType] = React.useState('CASUAL');
  const [leaveDays, setLeaveDays] = React.useState('2');
  const [leaveReason, setLeaveReason] = React.useState('');

  const nextClass = lectures.find((l) => l.status === 'ONGOING' || l.status === 'UPCOMING');

  const toggleStudentAttendance = (studentId: string) => {
    setAttendanceList((prev) =>
      prev.map((s) =>
        s.id === studentId ? { ...s, status: s.status === 'PRESENT' ? 'ABSENT' : 'PRESENT' } : s
      )
    );
  };

  const handleMarkAllPresent = () => {
    setAttendanceList((prev) => prev.map((s) => ({ ...s, status: 'PRESENT' })));
    toast.success('Marked all students present');
  };

  const handleSubmitAttendance = () => {
    if (!markingLecture) return;
    setLectures((prev) =>
      prev.map((l) => (l.id === markingLecture.id ? { ...l, attendanceSubmitted: true } : l))
    );
    const presentCount = attendanceList.filter((s) => s.status === 'PRESENT').length;
    toast.success(
      `Attendance submitted: ${presentCount} / ${attendanceList.length} present for ${markingLecture.subjectCode}`
    );
    setMarkingLecture(null);
  };

  const handleApplyLeave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!leaveReason.trim()) {
      toast.error('Please enter a reason for leave');
      return;
    }
    toast.success(`Leave application for ${leaveDays} days submitted for administrative approval`);
    setLeaveReason('');
  };

  return (
    <TeacherLayout>
      <div className="space-y-6 max-w-7xl mx-auto">
        {/* Top Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-neutral-200 dark:border-neutral-800">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-50">
              Faculty academic desk
            </h1>
            <p className="text-sm text-neutral-500 dark:text-neutral-400">
              Prof. Anita Desai • Dept. of Nursing Sciences • Today&apos;s academic schedule
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              onClick={() => {
                const targetLec = lectures.find((l) => !l.attendanceSubmitted) || lectures[0];
                setMarkingLecture(targetLec);
              }}
              className="text-white gap-1.5"
              style={{ backgroundColor: '#CC6069' }}
            >
              <ClipboardCheck className="h-4 w-4" />
              <span>Mark lecture attendance</span>
            </Button>
          </div>
        </div>

        {/* Teacher Personal Attendance & Biometric Status Widget */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50/70 dark:bg-neutral-800/40 text-xs">
          <div className="flex items-center gap-2.5">
            <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <div>
              <span className="font-semibold text-neutral-900 dark:text-white">
                Today&apos;s punch-in: {myProfile?.checkInTime || '08:42 AM'}
              </span>
              <span className="text-neutral-500 ml-1.5">
                • Biometric terminal 1 verified • Status: Present
              </span>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-neutral-600 dark:text-neutral-400">
            <div>
              <span>Monthly attendance: </span>
              <span className="font-semibold text-success-600 tabular-nums">
                {myProfile?.attendanceRate ?? 98}% ({myProfile?.daysAttended ?? 22} /{' '}
                {myProfile?.totalWorkingDays ?? 23} days)
              </span>
            </div>
            <span className="text-neutral-300 dark:text-neutral-700 hidden sm:inline">|</span>
            <div>
              <span>Leave quota: </span>
              <span className="font-semibold text-neutral-900 dark:text-white tabular-nums">
                {myProfile?.leaveBalance?.casual ?? 8} CL, {myProfile?.leaveBalance?.sick ?? 5} SL,{' '}
                {myProfile?.leaveBalance?.earned ?? 14} EL
              </span>
            </div>
          </div>
        </div>

        {/* Next Class Highlight Hero */}
        {nextClass && (
          <div
            className="rounded-xl border p-5 shadow-sm transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
            style={{
              backgroundColor: 'rgba(204, 96, 105, 0.05)',
              borderColor: 'rgba(204, 96, 105, 0.3)',
            }}
          >
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span
                  className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider text-white"
                  style={{ backgroundColor: '#CC6069' }}
                >
                  {nextClass.status === 'ONGOING' ? 'LIVE NOW' : 'NEXT UPCOMING LECTURE'}
                </span>
                <span className="text-xs text-neutral-500 font-medium">Room LH-204</span>
              </div>
              <h2 className="text-xl font-bold text-neutral-900 dark:text-white">
                {nextClass.subjectCode} — {nextClass.subjectName}
              </h2>
              <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-600 dark:text-neutral-300">
                <span className="flex items-center gap-1 font-semibold">
                  <Clock className="h-3.5 w-3.5 text-neutral-400" />
                  {nextClass.time}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-neutral-400" />
                  {nextClass.location}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Users className="h-3.5 w-3.5 text-neutral-400" />
                  {nextClass.studentsCount} Students ({nextClass.batch})
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Button
                size="sm"
                variant={nextClass.attendanceSubmitted ? 'outline' : 'default'}
                onClick={() => setMarkingLecture(nextClass)}
                className="gap-1.5"
                style={
                  !nextClass.attendanceSubmitted
                    ? { backgroundColor: '#CC6069', color: '#fff' }
                    : undefined
                }
              >
                <ClipboardCheck className="h-4 w-4" />
                <span>
                  {nextClass.attendanceSubmitted ? 'Review Attendance' : 'Mark Attendance'}
                </span>
              </Button>
            </div>
          </div>
        )}

        {/* TAB 1: TIMETABLE */}
        {activeTab === 'timetable' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {lectures.map((lec) => (
                <Card
                  key={lec.id}
                  className="hover:border-neutral-400 dark:hover:border-neutral-700 transition-all shadow-sm"
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-neutral-100 dark:bg-neutral-800">
                        {lec.subjectCode}
                      </span>
                      <Badge
                        variant={
                          lec.attendanceSubmitted
                            ? 'success'
                            : lec.status === 'ONGOING'
                              ? 'warning'
                              : 'secondary'
                        }
                        size="sm"
                      >
                        {lec.attendanceSubmitted ? 'Marked' : lec.status}
                      </Badge>
                    </div>
                    <CardTitle className="text-base font-bold mt-1 text-neutral-900 dark:text-white">
                      {lec.subjectName}
                    </CardTitle>
                    <CardDescription>{lec.batch}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3 text-xs pt-0">
                    <div className="flex items-center justify-between p-2 rounded bg-neutral-50 dark:bg-neutral-800/60">
                      <div className="flex items-center gap-1.5 font-medium">
                        <Clock className="h-3.5 w-3.5 text-neutral-400" />
                        <span>{lec.time}</span>
                      </div>
                      <span className="text-neutral-500">{lec.location}</span>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-neutral-500">{lec.studentsCount} Enrolled</span>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setMarkingLecture(lec)}
                        className="h-8 text-xs px-2.5 gap-1"
                      >
                        <ClipboardCheck className="h-3.5 w-3.5" />
                        <span>{lec.attendanceSubmitted ? 'View Records' : 'Mark'}</span>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: ATTENDANCE */}
        {activeTab === 'attendance' && (
          <div className="space-y-4">
            {/* Sub-navigation */}
            <div className="flex border-b border-neutral-200 dark:border-neutral-800 gap-6">
              <button
                onClick={() => setAttendanceSubTab('personal')}
                className={cn(
                  'pb-3 text-sm font-medium border-b-2 transition-colors',
                  attendanceSubTab === 'personal'
                    ? 'border-current font-semibold'
                    : 'border-transparent text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-300'
                )}
                style={
                  attendanceSubTab === 'personal'
                    ? { color: '#CC6069', borderColor: '#CC6069' }
                    : undefined
                }
              >
                My personal attendance
              </button>
              <button
                onClick={() => setAttendanceSubTab('lectures')}
                className={cn(
                  'pb-3 text-sm font-medium border-b-2 transition-colors',
                  attendanceSubTab === 'lectures'
                    ? 'border-current font-semibold'
                    : 'border-transparent text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-300'
                )}
                style={
                  attendanceSubTab === 'lectures'
                    ? { color: '#CC6069', borderColor: '#CC6069' }
                    : undefined
                }
              >
                Lecture attendance records
              </button>
            </div>

            {/* SUB-VIEW: MY PERSONAL ATTENDANCE */}
            {attendanceSubTab === 'personal' && (
              <div className="space-y-4">
                {/* KPI Cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <Card>
                    <CardContent className="p-4">
                      <p className="text-xs font-medium text-neutral-500">Monthly attendance</p>
                      <p className="text-2xl font-bold text-success-600 mt-1 tabular-nums">
                        {myProfile?.attendanceRate ?? 98}%
                      </p>
                      <p className="text-xs text-neutral-400 mt-0.5">Target &ge; 90%</p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-4">
                      <p className="text-xs font-medium text-neutral-500">Days present</p>
                      <p className="text-2xl font-bold text-neutral-900 dark:text-white mt-1 tabular-nums">
                        {myProfile?.daysAttended ?? 22} / {myProfile?.totalWorkingDays ?? 23}
                      </p>
                      <p className="text-xs text-neutral-400 mt-0.5">Working days</p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-4">
                      <p className="text-xs font-medium text-neutral-500">Today&apos;s punch-in</p>
                      <p className="text-2xl font-bold text-neutral-900 dark:text-white mt-1 tabular-nums">
                        {myProfile?.checkInTime ?? '08:42 AM'}
                      </p>
                      <p className="text-xs text-success-600 mt-0.5 font-medium">
                        Biometric verified
                      </p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-4">
                      <p className="text-xs font-medium text-neutral-500">Today&apos;s status</p>
                      <p className="text-lg font-bold mt-1">
                        <span
                          className={cn(
                            'px-2.5 py-1 rounded-md text-sm font-semibold',
                            (myProfile?.todayStatus ?? 'PRESENT') === 'PRESENT'
                              ? 'bg-success-50 text-success-700 dark:bg-success-950/40'
                              : 'bg-warning-50 text-warning-700'
                          )}
                        >
                          {myProfile?.todayStatus === 'ON_LEAVE'
                            ? 'On Leave'
                            : (myProfile?.todayStatus ?? 'Present')}
                        </span>
                      </p>
                    </CardContent>
                  </Card>
                </div>

                {/* Leave Balance Panel */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-semibold">
                        Annual leave quota & balance
                      </CardTitle>
                      <CardDescription className="text-xs">
                        Remaining leave days for the academic year 2026–27
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3 text-xs">
                      {[
                        {
                          label: 'Casual Leave (CL)',
                          used: 12 - (myProfile?.leaveBalance?.casual ?? 8),
                          total: 12,
                          remaining: myProfile?.leaveBalance?.casual ?? 8,
                          color: 'bg-brand-500',
                        },
                        {
                          label: 'Sick Leave (SL)',
                          used: 6 - (myProfile?.leaveBalance?.sick ?? 5),
                          total: 6,
                          remaining: myProfile?.leaveBalance?.sick ?? 5,
                          color: 'bg-warning-500',
                        },
                        {
                          label: 'Earned Leave (EL)',
                          used: 18 - (myProfile?.leaveBalance?.earned ?? 14),
                          total: 18,
                          remaining: myProfile?.leaveBalance?.earned ?? 14,
                          color: 'bg-success-500',
                        },
                      ].map((leave) => (
                        <div key={leave.label} className="space-y-1">
                          <div className="flex justify-between font-medium">
                            <span className="text-neutral-700 dark:text-neutral-300">
                              {leave.label}
                            </span>
                            <span className="tabular-nums text-neutral-900 dark:text-white">
                              {leave.remaining} / {leave.total} days remaining
                            </span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-neutral-100 dark:bg-neutral-800 overflow-hidden">
                            <div
                              className={cn('h-full rounded-full', leave.color)}
                              style={{ width: `${(leave.remaining / leave.total) * 100}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </CardContent>
                  </Card>

                  {/* Monthly Calendar Heatmap */}
                  {myProfile?.monthlyLog && (
                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm font-semibold">
                          November 2026 — daily log
                        </CardTitle>
                        <CardDescription className="text-xs">
                          Biometric punch-in calendar for the current month
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-7 gap-1 text-[10px] text-center">
                          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
                            <div key={i} className="pb-0.5 font-semibold text-neutral-400">
                              {d}
                            </div>
                          ))}
                          {/* Pad to Monday start */}
                          {Array.from({ length: 6 }).map((_, i) => (
                            <div key={`pad-${i}`} />
                          ))}
                          {myProfile.monthlyLog!.map((day, idx) => (
                            <div
                              key={idx}
                              title={`${day.date}: ${day.status}${day.punchIn ? ` • In: ${day.punchIn}` : ''}`}
                              className={cn(
                                'aspect-square flex items-center justify-center rounded text-[9px] font-semibold cursor-default',
                                day.status === 'PRESENT'
                                  ? 'bg-success-100 text-success-700 dark:bg-success-950/60 dark:text-success-400'
                                  : day.status === 'ON_LEAVE'
                                    ? 'bg-warning-100 text-warning-700 dark:bg-warning-950/60'
                                    : day.status === 'ABSENT'
                                      ? 'bg-error-100 text-error-700 dark:bg-error-950/60'
                                      : 'bg-neutral-100 text-neutral-400 dark:bg-neutral-800'
                              )}
                            >
                              {new Date(day.date).getDate()}
                            </div>
                          ))}
                        </div>
                        <div className="flex items-center gap-4 mt-3 text-[10px] text-neutral-500">
                          <span className="flex items-center gap-1">
                            <span className="w-2.5 h-2.5 rounded bg-success-200 dark:bg-success-800" />
                            Present
                          </span>
                          <span className="flex items-center gap-1">
                            <span className="w-2.5 h-2.5 rounded bg-warning-200 dark:bg-warning-800" />
                            Leave
                          </span>
                          <span className="flex items-center gap-1">
                            <span className="w-2.5 h-2.5 rounded bg-neutral-200 dark:bg-neutral-700" />
                            Weekend
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>

                {/* Recent Punch Log */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-semibold">
                      Recent biometric punch log
                    </CardTitle>
                    <CardDescription className="text-xs">
                      Last 10 working-day check-in & check-out times from device terminal
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-neutral-200 dark:border-neutral-800 text-neutral-500">
                            <th className="pb-2.5 font-medium">Date</th>
                            <th className="pb-2.5 font-medium">Day</th>
                            <th className="pb-2.5 font-medium">Punch-in</th>
                            <th className="pb-2.5 font-medium">Punch-out</th>
                            <th className="pb-2.5 font-medium text-right">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                          {(myProfile?.monthlyLog ?? [])
                            .filter((d) => d.status !== 'WEEKEND')
                            .slice(-10)
                            .reverse()
                            .map((log, idx) => (
                              <tr
                                key={idx}
                                className="hover:bg-neutral-50/50 dark:hover:bg-neutral-800/40"
                              >
                                <td className="py-2.5 font-mono text-neutral-600 dark:text-neutral-400">
                                  {log.date}
                                </td>
                                <td className="py-2.5 text-neutral-500">{log.day}</td>
                                <td className="py-2.5 font-mono tabular-nums text-neutral-700 dark:text-neutral-300">
                                  {log.punchIn || '--'}
                                </td>
                                <td className="py-2.5 font-mono tabular-nums text-neutral-700 dark:text-neutral-300">
                                  {log.punchOut || '--'}
                                </td>
                                <td className="py-2.5 text-right">
                                  <Badge
                                    variant={
                                      log.status === 'PRESENT'
                                        ? 'success'
                                        : log.status === 'ON_LEAVE'
                                          ? 'warning'
                                          : 'destructive'
                                    }
                                    size="sm"
                                  >
                                    {log.status === 'ON_LEAVE' ? 'Leave' : log.status}
                                  </Badge>
                                </td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* SUB-VIEW: LECTURE ATTENDANCE RECORDS */}
            {attendanceSubTab === 'lectures' && (
              <Card className="shadow-sm">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-base font-bold">
                        Lecture attendance summary
                      </CardTitle>
                      <CardDescription>
                        Academic attendance tracked across assigned Nursing batches
                      </CardDescription>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => setMarkingLecture(lectures[0])}
                      className="text-white gap-1 text-xs"
                      style={{ backgroundColor: '#CC6069' }}
                    >
                      <ClipboardCheck className="h-3.5 w-3.5" />
                      <span>Mark session</span>
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="border rounded-lg overflow-hidden text-xs">
                    <table className="w-full text-left">
                      <thead className="bg-neutral-50 dark:bg-neutral-800 border-b font-semibold text-neutral-500">
                        <tr>
                          <th className="py-2.5 px-4">Subject</th>
                          <th className="py-2.5 px-4">Batch</th>
                          <th className="py-2.5 px-4">Time slot</th>
                          <th className="py-2.5 px-4">Status</th>
                          <th className="py-2.5 px-4 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                        {lectures.map((lec) => (
                          <tr key={lec.id} className="hover:bg-neutral-50/50">
                            <td className="py-3 px-4 font-semibold text-neutral-900 dark:text-white">
                              {lec.subjectCode} — {lec.subjectName}
                            </td>
                            <td className="py-3 px-4 text-neutral-600 dark:text-neutral-300">
                              {lec.batch}
                            </td>
                            <td className="py-3 px-4 font-mono text-neutral-500">{lec.time}</td>
                            <td className="py-3 px-4">
                              <Badge
                                variant={lec.attendanceSubmitted ? 'success' : 'warning'}
                                size="sm"
                              >
                                {lec.attendanceSubmitted ? 'Submitted' : 'Pending'}
                              </Badge>
                            </td>
                            <td className="py-3 px-4 text-right">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setMarkingLecture(lec)}
                                className="h-7 text-xs"
                              >
                                {lec.attendanceSubmitted ? 'Review' : 'Mark now'}
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* TAB 3: INTERNAL MARKS ENTRY */}
        {activeTab === 'marks' && (
          <Card className="shadow-sm">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base font-semibold">
                    Assessment & marks verification
                  </CardTitle>
                  <CardDescription>
                    Enter internal assessments, mid-sem marks, and clinical evaluations
                  </CardDescription>
                </div>
                <Badge variant="outline">Evaluation Cycle: Mid-Sem 2026</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="border rounded-lg overflow-x-auto text-xs">
                <table className="w-full text-left min-w-[560px]">
                  <thead className="bg-neutral-50 dark:bg-neutral-800 border-b font-medium text-neutral-500">
                    <tr>
                      <th className="py-2.5 px-4 font-medium">Roll</th>
                      <th className="py-2.5 px-4 font-medium">Student name</th>
                      <th className="py-2.5 px-4 font-medium">Enrollment</th>
                      <th className="py-2.5 px-4 font-medium">Internal (30)</th>
                      <th className="py-2.5 px-4 font-medium">Practical (20)</th>
                      <th className="py-2.5 px-4 font-medium">Total</th>
                      <th className="py-2.5 px-4 font-medium text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                    {SAMPLE_STUDENTS.slice(0, 6).map((st, i) => (
                      <tr key={st.id}>
                        <td className="py-2.5 px-4 font-mono">{st.rollNo}</td>
                        <td className="py-2.5 px-4 font-semibold text-neutral-900 dark:text-white">
                          {st.name}
                        </td>
                        <td className="py-2.5 px-4 font-mono text-neutral-500">
                          {st.enrollmentNo}
                        </td>
                        <td className="py-2.5 px-4 font-mono font-bold text-brand-600">
                          {24 + (i % 5)}
                        </td>
                        <td className="py-2.5 px-4 font-mono font-bold text-success-600">
                          {16 + (i % 4)}
                        </td>
                        <td className="py-2.5 px-4 font-mono font-bold text-neutral-900 dark:text-white">
                          {40 + (i % 8)} / 50
                        </td>
                        <td className="py-2.5 px-4 text-right">
                          <Badge variant="success" size="sm">
                            Verified
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => toast.success('Draft marks saved')}
                >
                  Save Draft
                </Button>
                <Button
                  size="sm"
                  onClick={() =>
                    toast.success('Marks submitted for Admin verification & publication')
                  }
                  className="text-white"
                  style={{ backgroundColor: '#CC6069' }}
                >
                  Submit for Approval
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* TAB 4: LEAVE APPLICATION */}
        {activeTab === 'leave' && (
          <Card className="max-w-2xl shadow-sm">
            <CardHeader>
              <CardTitle className="text-base font-bold">Apply for Faculty Leave</CardTitle>
              <CardDescription>
                Submit leave requests for academic approval and timetable substitution
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleApplyLeave} className="space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                      Leave Type
                    </label>
                    <select
                      value={leaveType}
                      onChange={(e) => setLeaveType(e.target.value)}
                      className="w-full h-9 rounded-md border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 px-2 font-medium"
                    >
                      <option value="CASUAL">Casual Leave (CL)</option>
                      <option value="DUTY">Academic Duty Leave (DL)</option>
                      <option value="MEDICAL">Medical Leave (ML)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                      Duration (Days)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={15}
                      value={leaveDays}
                      onChange={(e) => setLeaveDays(e.target.value)}
                      className="w-full h-9 rounded-md border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 px-3 font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-medium text-neutral-700 dark:text-neutral-300 mb-1">
                    Reason for Absence
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Provide details for leave and lecture adjustments..."
                    value={leaveReason}
                    onChange={(e) => setLeaveReason(e.target.value)}
                    className="w-full rounded-md border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 p-2.5 font-normal"
                    required
                  />
                </div>

                <div className="flex justify-end pt-2">
                  <Button
                    type="submit"
                    size="sm"
                    className="text-white gap-1.5"
                    style={{ backgroundColor: '#CC6069' }}
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>Submit Leave Application</span>
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* ATTENDANCE MARKING MODAL */}
        {markingLecture && (
          <Dialog open={!!markingLecture} onOpenChange={() => setMarkingLecture(null)}>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <div className="flex items-center justify-between">
                  <Badge variant="outline">{markingLecture.subjectCode}</Badge>
                  <span className="text-xs text-neutral-500 font-mono">{markingLecture.time}</span>
                </div>
                <DialogTitle className="text-lg font-bold mt-1">
                  Mark Attendance — {markingLecture.subjectName}
                </DialogTitle>
                <DialogDescription>
                  {markingLecture.batch} • {markingLecture.location}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 text-xs mt-2">
                <div className="flex items-center justify-between p-3 rounded-lg bg-neutral-50 dark:bg-neutral-800">
                  <div className="flex items-center gap-3">
                    <span className="font-semibold">
                      Present: {attendanceList.filter((s) => s.status === 'PRESENT').length} /{' '}
                      {attendanceList.length}
                    </span>
                    <span className="text-neutral-400">|</span>
                    <span className="text-error-600 font-medium">
                      Absent: {attendanceList.filter((s) => s.status === 'ABSENT').length}
                    </span>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleMarkAllPresent}
                    className="h-7 text-xs"
                  >
                    Mark All Present
                  </Button>
                </div>

                <div className="border rounded-lg overflow-hidden divide-y divide-neutral-100 dark:divide-neutral-800">
                  {attendanceList.map((st) => (
                    <div
                      key={st.id}
                      className="flex items-center justify-between p-2.5 hover:bg-neutral-50/60 dark:hover:bg-neutral-800/40 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-semibold text-neutral-500 w-8">
                          {st.rollNo}
                        </span>
                        <div>
                          <p className="font-semibold text-neutral-900 dark:text-white">
                            {st.name}
                          </p>
                          <p className="text-[10px] text-neutral-400 font-mono">
                            {st.enrollmentNo}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleStudentAttendance(st.id)}
                        className={cn(
                          'flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold transition-all',
                          st.status === 'PRESENT'
                            ? 'bg-success-100 text-success-800 dark:bg-success-950/60 dark:text-success-300'
                            : 'bg-error-100 text-error-800 dark:bg-error-950/60 dark:text-error-300'
                        )}
                      >
                        {st.status === 'PRESENT' ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          <X className="h-3.5 w-3.5" />
                        )}
                        <span>{st.status}</span>
                      </button>
                    </div>
                  ))}
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <Button variant="outline" size="sm" onClick={() => setMarkingLecture(null)}>
                    Cancel
                  </Button>
                  <Button
                    size="sm"
                    onClick={handleSubmitAttendance}
                    className="text-white"
                    style={{ backgroundColor: '#CC6069' }}
                  >
                    Confirm & Submit Attendance
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </TeacherLayout>
  );
}

export default function TeacherDashboardPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 flex items-center justify-center p-8 text-neutral-400 text-sm">
          Loading faculty academic desk...
        </div>
      }
    >
      <TeacherDashboardContent />
    </React.Suspense>
  );
}
