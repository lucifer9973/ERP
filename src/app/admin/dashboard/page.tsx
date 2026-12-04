'use client';

import * as React from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { cn } from '@/design/utils';
import { AdminLayout } from '@/components/layout';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  Badge,
  Button,
  Input,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/design/components';
import { formatCurrency } from '@/design/utils/currency';
import {
  Users,
  GraduationCap,
  Building2,
  CreditCard,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Search,
  Download,
  Eye,
  Phone,
  Mail,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  ArrowUpRight,
  AlertCircle,
  FileText,
  Home,
  Check,
  LayoutDashboard,
  Shield,
  Settings,
  Send,
  Landmark,
  School,
  Compass,
  ArrowRight,
  ArrowLeft,
  Layers,
} from 'lucide-react';
import {
  useInstitutionalMetrics,
  useStudents,
  useBatches,
  useFaculty,
  useGatePasses,
  useAddStudentMutation,
  useUpdateStudentMutation,
} from '@/lib/api/useCampusData';
import {
  StudentRecord,
  TeacherRecord,
  CampusCourse,
  CampusDepartment,
  CAMPUS_COURSE_CATALOG,
  CollegeId,
  COLLEGE_CATALOG,
} from '@/lib/api/seedData';
import { toast } from 'react-hot-toast';

export type AdminTab =
  | 'overview'
  | 'students'
  | 'faculty'
  | 'batches'
  | 'fees'
  | 'attendance'
  | 'exams'
  | 'hostel'
  | 'settings';

const VALID_ADMIN_TABS: AdminTab[] = [
  'overview',
  'students',
  'faculty',
  'batches',
  'fees',
  'attendance',
  'exams',
  'hostel',
  'settings',
];

function AdminDashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabFromUrl = searchParams.get('tab') as AdminTab | null;
  const collegeParam = searchParams.get('college') as CollegeId | 'ALL' | null;

  const selectedCollege: CollegeId | 'ALL' =
    collegeParam &&
    ['bdm-ayurveda', 'nursing', 'pharmacy', 'veterinary', 'law'].includes(collegeParam)
      ? collegeParam
      : 'ALL';

  const [activeTab, setActiveTab] = React.useState<AdminTab>(
    tabFromUrl && VALID_ADMIN_TABS.includes(tabFromUrl) ? tabFromUrl : 'overview'
  );

  // Sync tab when URL param changes (sidebar navigation)
  React.useEffect(() => {
    if (tabFromUrl && VALID_ADMIN_TABS.includes(tabFromUrl)) {
      setActiveTab(tabFromUrl);
    } else if (!tabFromUrl) {
      setActiveTab('overview');
    }
  }, [tabFromUrl]);

  const handleTabChange = (tabId: AdminTab, targetCollege?: CollegeId | 'ALL') => {
    setActiveTab(tabId);
    const col = targetCollege !== undefined ? targetCollege : selectedCollege;
    const params = new URLSearchParams();
    if (tabId !== 'overview') params.set('tab', tabId);
    if (col && col !== 'ALL') params.set('college', col);
    const query = params.toString();
    router.push(`/admin/dashboard${query ? `?${query}` : ''}`);
  };

  const handleSelectCollege = (col: CollegeId | 'ALL') => {
    const params = new URLSearchParams(searchParams.toString());
    if (col === 'ALL') {
      params.delete('college');
    } else {
      params.set('college', col);
    }
    const query = params.toString();
    router.push(`/admin/dashboard${query ? `?${query}` : ''}`);
  };

  // Filters for student directory
  const [search, setSearch] = React.useState('');
  const [debouncedSearch, setDebouncedSearch] = React.useState('');
  const [courseFilter, setCourseFilter] = React.useState('ALL');
  const [deptFilter, setDeptFilter] = React.useState('ALL');
  const [yearFilter, setYearFilter] = React.useState(0);
  const [feeFilter, setFeeFilter] = React.useState('ALL');
  const [lowAttendanceOnly, setLowAttendanceOnly] = React.useState(false);
  const [page, setPage] = React.useState(1);
  const pageSize = 12;

  // Debounce search input for instant, responsive typing
  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 180);
    return () => clearTimeout(timer);
  }, [search]);

  // Selected student & faculty for detail modals
  const [selectedStudent, setSelectedStudent] = React.useState<StudentRecord | null>(null);
  const [selectedTeacher, setSelectedTeacher] = React.useState<TeacherRecord | null>(null);

  // Student Mutations
  const addStudentMutation = useAddStudentMutation();
  const updateStudentMutation = useUpdateStudentMutation();

  // Registration modal state
  const [isRegisterModalOpen, setIsRegisterModalOpen] = React.useState(false);
  const [regCollegeId, setRegCollegeId] = React.useState<CollegeId>('bdm-ayurveda');
  const [regName, setRegName] = React.useState('');
  const [regEmail, setRegEmail] = React.useState('');
  const [regPhone, setRegPhone] = React.useState('');
  const [regCourse, setRegCourse] = React.useState<CampusCourse>('BAMS');
  const [regDepartment, setRegDepartment] = React.useState<CampusDepartment>('Ayurveda');
  const [regYear, setRegYear] = React.useState(1);
  const [regSemester, setRegSemester] = React.useState(1);
  const [regSection, setRegSection] = React.useState<'A' | 'B' | 'C'>('A');
  const [regRollNo, setRegRollNo] = React.useState('142');
  const [regEnrollmentNo, setRegEnrollmentNo] = React.useState('EN2026-BDM-142');
  const [regParentName, setRegParentName] = React.useState('');
  const [regParentPhone, setRegParentPhone] = React.useState('');
  const [regHostelResident, setRegHostelResident] = React.useState(true);
  const [regHostelBlock, setRegHostelBlock] = React.useState('Cauvery Block A');
  const [regRoomNo, setRegRoomNo] = React.useState('204');
  const [regBedNo, setRegBedNo] = React.useState('Bed 1');
  const [regFeesTotal, setRegFeesTotal] = React.useState(220000);
  const [regFeesPaid, setRegFeesPaid] = React.useState(220000);

  // Student modal edit state
  const [isEditingHostel, setIsEditingHostel] = React.useState(false);
  const [editHostelResident, setEditHostelResident] = React.useState(true);
  const [editHostelBlock, setEditHostelBlock] = React.useState('Cauvery Block A');
  const [editRoomNo, setEditRoomNo] = React.useState('201');
  const [editBedNo, setEditBedNo] = React.useState('Bed 1');
  const [isRecordingPayment, setIsRecordingPayment] = React.useState(false);
  const [paymentAmount, setPaymentAmount] = React.useState('');

  // Hostel tab sub-navigation & matrix filter
  const [hostelSubTab, setHostelSubTab] = React.useState<
    'overview' | 'matrix' | 'movements' | 'mess'
  >('overview');
  const [hostelMatrixBlock, setHostelMatrixBlock] = React.useState<
    'Cauvery Block A' | 'Ganga Block B'
  >('Cauvery Block A');

  const handleOpenStudentModal = (student: StudentRecord) => {
    setSelectedStudent(student);
    setIsEditingHostel(false);
    setEditHostelResident(student.hostelResident);
    setEditHostelBlock(student.hostelBlock || 'Cauvery Block A');
    setEditRoomNo(student.roomNo || '201');
    setEditBedNo(student.bedNo || 'Bed 1');
    setIsRecordingPayment(false);
    setPaymentAmount(student.feesPending > 0 ? String(student.feesPending) : '');
  };

  const handleSaveHostel = async () => {
    if (!selectedStudent) return;
    try {
      const updates: Partial<StudentRecord> = {
        hostelResident: editHostelResident,
        hostelBlock: editHostelResident ? editHostelBlock : undefined,
        roomNo: editHostelResident ? editRoomNo : undefined,
        bedNo: editHostelResident ? editBedNo : undefined,
      };
      const updated = await updateStudentMutation.mutateAsync({
        studentId: selectedStudent.id,
        updates,
      });
      setSelectedStudent(updated);
      setIsEditingHostel(false);
      toast.success(
        editHostelResident
          ? `Hostel assigned: ${editHostelBlock}, Room ${editRoomNo} (${editBedNo})`
          : `Student moved to Day Scholar`
      );
    } catch {
      toast.error('Failed to update hostel allocation');
    }
  };

  const handleVacateHostel = async () => {
    if (!selectedStudent) return;
    try {
      const updated = await updateStudentMutation.mutateAsync({
        studentId: selectedStudent.id,
        updates: {
          hostelResident: false,
          hostelBlock: undefined,
          roomNo: undefined,
          bedNo: undefined,
        },
      });
      setSelectedStudent(updated);
      setEditHostelResident(false);
      setIsEditingHostel(false);
      toast.success(`${selectedStudent.name} vacated from hostel and marked as Day Scholar`);
    } catch {
      toast.error('Failed to vacate hostel');
    }
  };

  const handleRecordPayment = async () => {
    if (!selectedStudent) return;
    const amount = Number(paymentAmount);
    if (isNaN(amount) || amount <= 0) {
      toast.error('Please enter a valid payment amount');
      return;
    }
    try {
      const newPaid = selectedStudent.feesPaid + amount;
      const updated = await updateStudentMutation.mutateAsync({
        studentId: selectedStudent.id,
        updates: {
          feesPaid: newPaid,
        },
      });
      setSelectedStudent(updated);
      setIsRecordingPayment(false);
      setPaymentAmount('');
      toast.success(`Payment of ${formatCurrency(amount)} recorded for ${selectedStudent.name}!`);
    } catch {
      toast.error('Failed to record payment');
    }
  };

  const handleChangeStudentStatus = async (status: StudentRecord['status']) => {
    if (!selectedStudent) return;
    try {
      const updated = await updateStudentMutation.mutateAsync({
        studentId: selectedStudent.id,
        updates: { status },
      });
      setSelectedStudent(updated);
      toast.success(`Academic status updated to ${status}`);
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleSubmitRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim()) {
      toast.error('Please enter student full name');
      return;
    }
    if (!regParentName.trim() || !regParentPhone.trim()) {
      toast.error('Please provide guardian contact details');
      return;
    }
    try {
      const newStudent = await addStudentMutation.mutateAsync({
        name: regName.trim(),
        email:
          regEmail.trim() ||
          `${regName.toLowerCase().replace(/\s+/g, '.')}${Date.now() % 1000}@student.campus.edu`,
        phone: regPhone.trim() || '9876543210',
        collegeId: regCollegeId,
        collegeName: COLLEGE_CATALOG[regCollegeId].name,
        course: regCourse,
        department: regDepartment,
        year: Number(regYear),
        semester: Number(regSemester),
        section: regSection,
        rollNo: regRollNo.trim() || '150',
        enrollmentNo: regEnrollmentNo.trim() || `EN2026-${regDepartment}-${regRollNo || '150'}`,
        status: 'ACTIVE',
        attendancePercentage: 88,
        totalClasses: 120,
        attendedClasses: 106,
        lowAttendance: false,
        feesTotal: Number(regFeesTotal),
        feesPaid: Number(regFeesPaid),
        feesPending: Math.max(0, Number(regFeesTotal) - Number(regFeesPaid)),
        feeStatus:
          Number(regFeesPaid) >= Number(regFeesTotal)
            ? 'PAID'
            : Number(regFeesPaid) > 0
              ? 'PARTIAL'
              : 'PENDING',
        cgpa: 8.4,
        hostelResident: regHostelResident,
        hostelBlock: regHostelResident ? regHostelBlock : undefined,
        roomNo: regHostelResident ? regRoomNo : undefined,
        bedNo: regHostelResident ? regBedNo : undefined,
        parentName: regParentName.trim(),
        parentPhone: regParentPhone.trim(),
        pendingDocuments: 0,
      });
      toast.success(
        `Student ${newStudent.name} (${newStudent.enrollmentNo}) registered successfully!`
      );
      setIsRegisterModalOpen(false);
      handleTabChange('students');
      setSearch(newStudent.name);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Registration failed');
    }
  };

  // Attendance sub-view
  const [attendanceSubTab, setAttendanceSubTab] = React.useState<'students' | 'faculty'>(
    'students'
  );

  // Faculty filtering
  const [facultySearch, setFacultySearch] = React.useState('');
  const [facultyDeptFilter, setFacultyDeptFilter] = React.useState('ALL');
  const [facultyStatusFilter, setFacultyStatusFilter] = React.useState('ALL');

  // Queries
  const { data: metrics, isLoading: metricsLoading } = useInstitutionalMetrics(selectedCollege);
  const { data: studentsResult, isLoading: studentsLoading } = useStudents({
    search: debouncedSearch,
    collegeId: selectedCollege,
    course: courseFilter,
    department: deptFilter,
    year: yearFilter,
    feeStatus: feeFilter,
    lowAttendanceOnly,
    page,
    pageSize,
  });
  const { data: batches } = useBatches(selectedCollege);
  const { data: faculty } = useFaculty(selectedCollege);
  const { data: passes } = useGatePasses();
  const { data: defaultersResult } = useStudents({
    collegeId: selectedCollege,
    feeStatus: 'PENDING',
    page: 1,
    pageSize: 8,
  });
  const { data: lowAttendanceResult } = useStudents({
    collegeId: selectedCollege,
    lowAttendanceOnly: true,
    page: 1,
    pageSize: 8,
  });

  const filteredFaculty = React.useMemo(() => {
    if (!faculty) return [];
    return faculty.filter((f) => {
      const matchesSearch =
        !facultySearch.trim() ||
        f.name.toLowerCase().includes(facultySearch.toLowerCase()) ||
        f.employeeId.toLowerCase().includes(facultySearch.toLowerCase()) ||
        f.assignedSubjects.some((s) => s.toLowerCase().includes(facultySearch.toLowerCase()));
      const matchesDept = facultyDeptFilter === 'ALL' || f.department === facultyDeptFilter;
      const matchesStatus = facultyStatusFilter === 'ALL' || f.todayStatus === facultyStatusFilter;
      return matchesSearch && matchesDept && matchesStatus;
    });
  }, [faculty, facultySearch, facultyDeptFilter, facultyStatusFilter]);

  const handleExportCSV = () => {
    toast.success('Institutional Student Report downloaded (.csv)');
  };

  const handleDrilldownBatch = (dept: string, year: number) => {
    setDeptFilter(dept);
    setYearFilter(year);
    handleTabChange('students');
    setPage(1);
    toast(`Filtered to ${dept} Year ${year} Students`);
  };

  const handleFilterLowAttendance = () => {
    setLowAttendanceOnly(true);
    handleTabChange('students');
    setPage(1);
    toast.error('Showing students below 75% attendance threshold');
  };

  const handleFilterPendingFees = () => {
    setFeeFilter('PENDING');
    handleTabChange('students');
    setPage(1);
    toast.error('Showing students with pending fees');
  };

  return (
    <AdminLayout>
      <div className="admin-dashboard space-y-6 max-w-7xl mx-auto">
        {/* Top Page Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-neutral-200/80 dark:border-neutral-800">
          <div>
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className="text-xs font-semibold text-neutral-800 dark:text-neutral-200">
                Amarjeet Education Society
              </span>
              <span className="text-neutral-300 dark:text-neutral-700">/</span>
              {selectedCollege !== 'ALL' ? (
                <>
                  <button
                    type="button"
                    onClick={() => handleSelectCollege('ALL')}
                    className="text-xs text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300 transition-colors underline"
                  >
                    All Colleges
                  </button>
                  <span className="text-neutral-300 dark:text-neutral-700">/</span>
                  <span className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                    {COLLEGE_CATALOG[selectedCollege].name}
                  </span>
                </>
              ) : (
                <span className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                  Consolidated (5 Colleges)
                </span>
              )}
              <span className="text-neutral-300 dark:text-neutral-700">/</span>
              <span className="text-xs font-medium text-neutral-500 capitalize">{activeTab}</span>
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 font-medium text-[10px] border border-neutral-200 dark:border-neutral-700 ml-1">
                <span className="h-1.5 w-1.5 rounded-full bg-neutral-400" />
                Session 2026–27
              </span>
            </div>

            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-50">
                {activeTab === 'overview'
                  ? selectedCollege === 'ALL'
                    ? 'Amarjeet Education Society — Central Governance'
                    : COLLEGE_CATALOG[selectedCollege].fullName
                  : activeTab === 'students'
                    ? 'Student Directory & Records'
                    : activeTab === 'faculty'
                      ? 'Faculty Registry & Workloads'
                      : activeTab === 'batches'
                        ? 'Academic Batches & Sections'
                        : activeTab === 'fees'
                          ? 'Institutional Fee Accounts & Ledger'
                          : activeTab === 'attendance'
                            ? 'Campus Attendance Monitoring'
                            : activeTab === 'exams'
                              ? 'Examinations & Assessments'
                              : activeTab === 'hostel'
                                ? 'Hostel Operations & Bed Allocations'
                                : 'Institutional Configuration'}
              </h1>
            </div>

            <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 mt-0.5">
              {activeTab === 'overview'
                ? selectedCollege === 'ALL'
                  ? 'Consolidated operational monitoring across 5 institutions: BDM (AYURVEDA), Nursing, Pharmacy, Veterinary & Law • 2,100 scholars'
                  : `Principal: ${COLLEGE_CATALOG[selectedCollege].principal} • ${COLLEGE_CATALOG[selectedCollege].location} • Estd. ${COLLEGE_CATALOG[selectedCollege].established}`
                : activeTab === 'students'
                  ? `Active scholar enrollment records${selectedCollege !== 'ALL' ? ` for ${COLLEGE_CATALOG[selectedCollege].name}` : ' across all 5 institutions'}`
                  : activeTab === 'faculty'
                    ? `Teaching assignments and biometric workloads${selectedCollege !== 'ALL' ? ` at ${COLLEGE_CATALOG[selectedCollege].name}` : ''}`
                    : activeTab === 'batches'
                      ? 'Curriculum progress, cohort attendance averages, assigned mentors & section capacities'
                      : activeTab === 'fees'
                        ? 'Tuition collections, pending balances, invoice receipts & parent payment reminders'
                        : activeTab === 'attendance'
                          ? 'Daily lecture attendance logs, statutory minimum compliance tracking & biometric logs'
                          : activeTab === 'exams'
                            ? 'Term evaluation schedules, internal marks verification, and university grade publications'
                            : activeTab === 'hostel'
                              ? 'Resident occupancy across 4 hostel blocks (1,600 total bed capacity) and gate pass authorizations'
                              : 'Academic calendar, department master records, grading criteria, and administrative policies'}
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            {selectedCollege !== 'ALL' && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleSelectCollege('ALL')}
                      className="gap-1.5 text-xs h-9 border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      <span>All Colleges Overview</span>
                    </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportCSV}
              className="gap-1.5 text-xs h-9"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export Reports</span>
            </Button>
              <Button
                size="sm"
                onClick={() => setIsRegisterModalOpen(true)}
                className="gap-1.5 bg-neutral-900 hover:bg-neutral-700 text-white text-xs h-9 shadow-sm"
              >
                <Users className="h-3.5 w-3.5" />
                <span>Register Student</span>
              </Button>
          </div>
        </div>

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* KPI Metric Cards (Interactive drill-down) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card
                onClick={() => handleTabChange('students')}
                className="rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-sm hover:shadow-md hover:border-neutral-400 dark:hover:border-neutral-600 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer group"
              >
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-semibold text-neutral-500 group-hover:text-neutral-700 dark:group-hover:text-neutral-300 transition-colors flex items-center gap-1">
                        <span>Total Enrolled</span>
                        <ArrowUpRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </p>
                      <h3 className="text-3xl font-extrabold text-neutral-900 dark:text-white mt-1 tabular-nums tracking-tight">
                        {metrics?.totalStudents.toLocaleString('en-IN') ?? '2,100'}
                      </h3>
                      <div className="flex items-center gap-1.5 mt-2.5 text-xs">
                        <span className="font-semibold text-neutral-700 dark:text-neutral-300 bg-neutral-100 dark:bg-neutral-800 px-2 py-0.5 rounded-full border border-neutral-200/60">
                          {metrics?.activeStudents ?? 2075} active
                        </span>
                        <span className="text-neutral-400">
                          • Across {metrics?.totalBatches ?? 37} batches
                        </span>
                      </div>
                    </div>
                    <div className="h-11 w-11 rounded-2xl bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 flex items-center justify-center shrink-0 border border-neutral-200 dark:border-neutral-700 group-hover:scale-105 shadow-sm transition-transform">
                      <GraduationCap className="h-6 w-6" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card
                onClick={() => handleTabChange('attendance')}
                className="rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-sm hover:shadow-md hover:border-neutral-400 dark:hover:border-neutral-600 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer group"
              >
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-semibold text-neutral-500 group-hover:text-neutral-700 dark:group-hover:text-neutral-300 transition-colors flex items-center gap-1">
                        <span>Academic Attendance</span>
                        <ArrowUpRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </p>
                      <h3 className="text-3xl font-extrabold text-neutral-900 dark:text-white mt-1 tabular-nums tracking-tight">
                        {metrics?.overallAttendanceRate ?? 84.8}%
                      </h3>
                      <div className="flex items-center gap-1.5 mt-2.5 text-xs">
                        <span className="font-semibold text-neutral-700 dark:text-neutral-300 bg-neutral-100 dark:bg-neutral-800 px-2 py-0.5 rounded-full border border-neutral-200/60">
                          {metrics?.todayPresentCount ?? 1815} present
                        </span>
                        <span className="text-neutral-400">
                          • {metrics?.todayAbsentCount ?? 285} absent
                        </span>
                      </div>
                    </div>
                    <div className="h-11 w-11 rounded-2xl bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 flex items-center justify-center shrink-0 border border-neutral-200 dark:border-neutral-700 group-hover:scale-105 shadow-sm transition-transform">
                      <CheckCircle2 className="h-6 w-6" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card
                onClick={() => handleTabChange('fees')}
                className="rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-sm hover:shadow-md hover:border-neutral-400 dark:hover:border-neutral-600 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer group"
              >
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-semibold text-neutral-500 group-hover:text-neutral-700 dark:group-hover:text-neutral-300 transition-colors flex items-center gap-1">
                        <span>Tuition Collected</span>
                        <ArrowUpRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </p>
                      <h3 className="text-3xl font-extrabold text-neutral-900 dark:text-white mt-1 tabular-nums tracking-tight">
                        {metrics ? formatCurrency(metrics.totalFeesCollected) : '₹17.85 Cr'}
                      </h3>
                      <div className="flex items-center gap-1.5 mt-2.5 text-xs">
                        <span className="font-semibold text-neutral-700 dark:text-neutral-300 bg-neutral-100 dark:bg-neutral-800 px-2 py-0.5 rounded-full border border-neutral-200/60">
                          {metrics ? formatCurrency(metrics.totalOutstandingFees) : '₹3.55 Cr'} due
                        </span>
                        <span className="text-neutral-400">
                          ({metrics?.feeCollectionPercentage ?? 83.4}% recovery)
                        </span>
                      </div>
                    </div>
                    <div className="h-11 w-11 rounded-2xl bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 flex items-center justify-center shrink-0 border border-neutral-200 dark:border-neutral-700 group-hover:scale-105 shadow-sm transition-transform">
                      <CreditCard className="h-6 w-6" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card
                onClick={() => handleTabChange('hostel')}
                className="rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-sm hover:shadow-md hover:border-neutral-400 dark:hover:border-neutral-600 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer group"
              >
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-semibold text-neutral-500 group-hover:text-neutral-700 dark:group-hover:text-neutral-300 transition-colors flex items-center gap-1">
                        <span>Hostel Occupancy</span>
                        <ArrowUpRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </p>
                      <h3 className="text-3xl font-extrabold text-neutral-900 dark:text-white mt-1 tabular-nums tracking-tight">
                        {metrics?.hostelOccupancyRate ?? 87.6}%
                      </h3>
                      <div className="flex items-center gap-1.5 mt-2.5 text-xs">
                        <span className="font-semibold text-neutral-700 dark:text-neutral-300 bg-neutral-100 dark:bg-neutral-800 px-2 py-0.5 rounded-full border border-neutral-200/60">
                          {metrics?.hostelOccupiedBeds ?? 1401} / {metrics?.hostelTotalBeds ?? 1600}{' '}
                          beds
                        </span>
                        <span className="text-neutral-400">
                          ({metrics?.hostelVacantBeds ?? 199} vacant)
                        </span>
                      </div>
                    </div>
                    <div className="h-11 w-11 rounded-2xl bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 flex items-center justify-center shrink-0 border border-neutral-200 dark:border-neutral-700 group-hover:scale-105 shadow-sm transition-transform">
                      <Building2 className="h-6 w-6" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* SECTION: 5 CONSTITUENT COLLEGES (When viewing Society Consolidated View) */}
            {selectedCollege === 'ALL' && (
              <div className="space-y-3 pt-1">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="h-7 w-7 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 flex items-center justify-center font-bold text-xs">
                      <Landmark className="h-4 w-4" />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-neutral-900 dark:text-neutral-50">
                        Constituent Institutions of Amarjeet Education Society
                      </h2>
                      <p className="text-xs text-neutral-500">
                        Click on any institution to drill down into its course-specific accounts,
                        student cohorts, and faculty workloads
                      </p>
                    </div>
                  </div>
                  <Badge
                    variant="outline"
                    className="text-xs font-medium self-start sm:self-auto bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border-neutral-200 dark:border-neutral-700"
                  >
                    5 Autonomous Colleges
                  </Badge>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {(metrics?.collegeBreakdowns ?? []).map((col) => {
                    const def = COLLEGE_CATALOG[col.collegeId];
                    return (
                      <Card
                        key={col.collegeId}
                        onClick={() => handleSelectCollege(col.collegeId)}
                        className="rounded-2xl border border-neutral-200/90 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-sm hover:shadow-lg hover:border-neutral-400 dark:hover:border-neutral-600 hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between cursor-pointer group overflow-hidden"
                      >
                        <CardHeader className="pb-3 pt-4">
                          <div className="flex items-start justify-between gap-2">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <Badge
                                  className="text-[11px] font-bold px-2 py-0.5 bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-700"
                                >
                                  {def.name}
                                </Badge>
                                <span className="text-[10px] text-neutral-400 font-medium">
                                  Estd. {def.established}
                                </span>
                              </div>
                              <CardTitle className="text-base font-bold text-neutral-900 dark:text-white leading-snug group-hover:text-neutral-700 dark:group-hover:text-neutral-300 transition-colors">
                                {def.fullName}
                              </CardTitle>
                              <CardDescription className="text-xs text-neutral-500 flex items-center gap-1.5">
                                <span>Principal:</span>
                                <strong className="text-neutral-700 dark:text-neutral-300 font-medium">
                                  {def.principal}
                                </strong>
                              </CardDescription>
                            </div>
                            <div className="h-10 w-10 rounded-xl bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-xl shrink-0 group-hover:scale-110 transition-transform shadow-sm">
                              <BookOpen className="h-5 w-5 text-neutral-700 dark:text-neutral-300" />
                            </div>
                          </div>
                        </CardHeader>

                        <CardContent className="space-y-3.5 pt-0">
                          {/* Course tags */}
                          <div className="flex flex-wrap gap-1.5">
                            {def.courses.map((c) => (
                              <span
                                key={c}
                                className="px-2 py-0.5 rounded-md bg-neutral-100 dark:bg-neutral-800 text-[10px] font-semibold text-neutral-700 dark:text-neutral-300 border border-neutral-200/50 dark:border-neutral-700/50"
                              >
                                {c}
                              </span>
                            ))}
                          </div>

                          {/* Stats Grid */}
                          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-neutral-100 dark:border-neutral-800 text-center">
                            <div className="p-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-100 dark:border-neutral-800">
                              <p className="text-[10px] font-medium text-neutral-400">Scholars</p>
                              <p className="text-sm font-extrabold text-neutral-900 dark:text-white tabular-nums mt-0.5">
                                {col.totalStudents}
                              </p>
                            </div>
                            <div className="p-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-100 dark:border-neutral-800">
                              <p className="text-[10px] font-medium text-neutral-400">Attendance</p>
                              <p className="text-sm font-extrabold text-neutral-900 dark:text-white tabular-nums mt-0.5">
                                {col.attendanceRate}%
                              </p>
                            </div>
                            <div className="p-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-100 dark:border-neutral-800">
                              <p className="text-[10px] font-medium text-neutral-400">
                                Fee Recovery
                              </p>
                              <p className="text-sm font-extrabold text-neutral-900 dark:text-white tabular-nums mt-0.5">
                                {col.feeCollectionPercentage}%
                              </p>
                            </div>
                          </div>

                          {/* Fee progress bar */}
                          <div className="space-y-1.5">
                            <div className="flex justify-between text-[11px] text-neutral-500">
                              <span className="font-medium">Fee Collection</span>
                              <span className="font-bold text-neutral-800 dark:text-neutral-200">
                                {formatCurrency(col.feesCollected)} /{' '}
                                {formatCurrency(col.feesExpected)}
                              </span>
                            </div>
                            <div className="h-2 w-full rounded-full bg-neutral-100 dark:bg-neutral-800 overflow-hidden">
                              <div
                                className={cn(
                                  'h-full rounded-full transition-all duration-500',
                                  def.color.accent
                                )}
                                style={{ width: `${Math.min(100, col.feeCollectionPercentage)}%` }}
                              />
                            </div>
                          </div>

                          {/* Action Button */}
                            <Button
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleSelectCollege(col.collegeId);
                              }}
                              className="w-full text-xs gap-1.5 bg-neutral-900 hover:bg-neutral-700 text-white dark:bg-neutral-800 dark:hover:bg-neutral-700 transition-colors mt-2 font-semibold shadow-sm"
                            >
                              <span>Explore {def.shortName} Dashboard</span>
                              <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
                            </Button>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>
            )}

            {/* SECTION: COLLEGE-SPECIFIC COURSES & ACCOUNTS (When viewing a single college) */}
            {selectedCollege !== 'ALL' && (
              <div className="space-y-4 pt-1">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-bold text-neutral-900 dark:text-neutral-50">
                      Academic Courses & Financial Accounts —{' '}
                      {COLLEGE_CATALOG[selectedCollege].name}
                    </h2>
                    <p className="text-xs text-neutral-500">
                      Select a course to view enrolled scholars, batch timetables, and fee
                      transactions
                    </p>
                  </div>
                  <Badge
                    variant="outline"
                    className="text-xs font-semibold bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border-neutral-200 dark:border-neutral-700"
                  >
                    {COLLEGE_CATALOG[selectedCollege].courses.length} Approved Programs
                  </Badge>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {CAMPUS_COURSE_CATALOG.filter((c) => c.collegeId === selectedCollege).map(
                    (courseItem) => {
                      const courseStudents = (studentsResult?.data ?? []).filter(
                        (s) => s.course === courseItem.course
                      );
                      const courseBatches = (batches ?? []).filter(
                        (b) => b.course === courseItem.course
                      );
                      return (
                        <Card
                          key={courseItem.course}
                          className="rounded-xl border border-neutral-200/90 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-2xs hover:shadow-xs transition-all"
                        >
                          <CardHeader className="pb-3">
                            <div className="flex items-start justify-between">
                              <div>
                                <Badge variant="secondary" className="text-[10px] font-mono mb-1">
                                  {courseItem.deptCode}
                                </Badge>
                                <CardTitle className="text-base font-bold text-neutral-900 dark:text-white">
                                  {courseItem.course}
                                </CardTitle>
                                <CardDescription className="text-xs text-neutral-500">
                                  Duration: {courseItem.durationYears} Years • Annual Fee:{' '}
                                  {formatCurrency(courseItem.annualFee)}
                                </CardDescription>
                              </div>
                            </div>
                          </CardHeader>
                          <CardContent className="space-y-3 pt-0">
                            <div className="grid grid-cols-2 gap-2 text-center text-xs">
                              <div className="p-2.5 rounded-lg bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-100 dark:border-neutral-800">
                                <p className="text-[10px] text-neutral-400">Total Batches</p>
                                <p className="text-sm font-bold text-neutral-900 dark:text-white tabular-nums mt-0.5">
                                  {courseBatches.length > 0
                                    ? courseBatches.length
                                    : courseItem.durationYears}{' '}
                                  Batches
                                </p>
                              </div>
                              <div className="p-2.5 rounded-lg bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-100 dark:border-neutral-800">
                                <p className="text-[10px] text-neutral-400">Curriculum Term</p>
                                <p className="text-sm font-bold text-neutral-900 dark:text-white mt-0.5">
                                  {courseItem.durationYears * 2} Semesters
                                </p>
                              </div>
                            </div>

                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setCourseFilter(courseItem.course);
                                handleTabChange('students');
                              }}
                              className="w-full text-xs gap-1.5 hover:bg-neutral-100 hover:text-neutral-700 hover:border-neutral-400 transition-colors"
                            >
                              <span>Filter Course Scholars & Records</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </Button>
                          </CardContent>
                        </Card>
                      );
                    }
                  )}
                </div>
              </div>
            )}

            {/* Critical Administrative Action Center */}
            <Card className="rounded-xl border border-neutral-200/80 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/40 shadow-sm">
              <CardHeader className="pb-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="h-7 w-7 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 flex items-center justify-center">
                      <AlertTriangle className="h-3.5 w-3.5" />
                    </div>
                    <div>
                      <CardTitle className="text-sm font-semibold">
                        Immediate action required
                      </CardTitle>
                      <CardDescription className="text-xs">
                        Threshold breaches and administrative tasks requiring verification or
                        intervention
                      </CardDescription>
                    </div>
                  </div>
                  <Badge
                    variant="outline"
                    className="text-xs font-normal self-start sm:self-auto bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border-neutral-200 dark:border-neutral-700"
                  >
                    {metrics
                      ? Object.values(metrics.pendingActions).reduce((a, b) => a + b, 0)
                      : 12}{' '}
                    items flagged
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <button
                    type="button"
                    onClick={handleFilterLowAttendance}
                    className="p-4 rounded-xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-left hover:border-neutral-400 dark:hover:border-neutral-600 transition-all shadow-sm hover:shadow-md group cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
                        Low attendance (&lt; 75%)
                      </span>
                      <div className="p-1 rounded-md bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
                        <AlertCircle className="h-3.5 w-3.5" />
                      </div>
                    </div>
                    <div className="mt-3 flex items-baseline gap-2">
                      <span className="text-2xl font-bold text-neutral-900 dark:text-white tabular-nums">
                        {metrics?.pendingActions.lowAttendanceCount ?? 149}
                      </span>
                      <span className="text-xs text-neutral-500">students flagged</span>
                    </div>
                    <p className="mt-2 text-xs text-neutral-700 dark:text-neutral-300 font-medium group-hover:underline flex items-center gap-1">
                      <span>View flagged students</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={handleFilterPendingFees}
                    className="p-4 rounded-xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-left hover:border-neutral-400 dark:hover:border-neutral-600 transition-all shadow-sm hover:shadow-md group cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
                        Fee defaulters
                      </span>
                      <div className="p-1 rounded-md bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
                        <CreditCard className="h-3.5 w-3.5" />
                      </div>
                    </div>
                    <div className="mt-3 flex items-baseline gap-2">
                      <span className="text-2xl font-bold text-neutral-900 dark:text-white tabular-nums">
                        {metrics?.pendingActions.feeDefaultersCount ?? 607}
                      </span>
                      <span className="text-xs text-neutral-500">pending balances</span>
                    </div>
                    <p className="mt-2 text-xs text-neutral-700 dark:text-neutral-300 font-medium group-hover:underline flex items-center gap-1">
                      <span>Filter pending fees</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </p>
                  </button>

                  <div className="p-4 rounded-xl border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-left shadow-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
                        Hostel & movements
                      </span>
                      <div className="p-1 rounded-md bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
                        <Building2 className="h-3.5 w-3.5" />
                      </div>
                    </div>
                    <div className="mt-3 flex items-baseline gap-2">
                      <span className="text-2xl font-bold text-neutral-900 dark:text-white tabular-nums">
                        {metrics?.studentsCurrentlyOutside ?? 2}
                      </span>
                      <span className="text-xs text-neutral-500">outside campus</span>
                    </div>
                    <div className="mt-2 flex items-center justify-between text-xs text-neutral-500">
                      <span>
                        Gate passes pending: {metrics?.pendingActions.pendingGatePasses ?? 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleTabChange('hostel')}
                        className="text-neutral-700 dark:text-neutral-300 hover:underline font-medium flex items-center gap-0.5 cursor-pointer"
                      >
                        <span>Review</span>
                        <span>&rarr;</span>
                      </button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Attendance & Fee Balances Overview */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="rounded-xl border border-neutral-200/80 dark:border-neutral-800 shadow-2xs">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-base font-semibold">
                        Today's academic attendance
                      </CardTitle>
                      <CardDescription className="text-xs">
                        Live submission records from morning lectures
                      </CardDescription>
                    </div>
                  <Badge
                    variant="outline"
                    className="text-xs font-medium bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border-neutral-200 dark:border-neutral-700"
                  >
                    95.8% marked
                  </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between p-3 rounded-lg bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-100 dark:border-neutral-800">
                    <div className="flex items-center gap-3">
                      <div className="h-7 w-7 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 flex items-center justify-center font-bold text-xs">
                        <CheckCircle2 className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-neutral-900 dark:text-white">
                          Classes marked
                        </p>
                        <p className="text-[11px] text-neutral-500">
                          92 out of 96 scheduled lectures submitted
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-mono font-semibold text-neutral-700 dark:text-neutral-300">
                      4 remaining
                    </span>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-neutral-600 dark:text-neutral-400">
                        Campus attendance rate
                      </span>
                      <span className="tabular-nums font-semibold text-neutral-900 dark:text-white">
                        {metrics?.todayAttendancePercent ?? 86.4}%
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-neutral-100 dark:bg-neutral-800 overflow-hidden flex">
                      <div
                        className="h-full bg-neutral-900 dark:bg-neutral-100 rounded-l-full"
                        style={{ width: `${metrics?.todayAttendancePercent ?? 86.4}%` }}
                      />
                      <div
                        className="h-full bg-neutral-200 dark:bg-neutral-700 rounded-r-full"
                        style={{ width: `${100 - (metrics?.todayAttendancePercent ?? 86.4)}%` }}
                      />
                    </div>
                  </div>

                    <div className="grid grid-cols-3 gap-2 pt-1 text-center text-xs">
                      <div className="p-3 rounded-lg border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-sm">
                        <p className="text-neutral-500 text-[11px]">Enrolled scholars</p>
                        <p className="text-lg font-bold text-neutral-900 dark:text-white tabular-nums mt-0.5">
                          {metrics?.totalStudents ?? 2100}
                        </p>
                      </div>
                      <div className="p-3 rounded-lg border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-sm">
                        <p className="text-neutral-500 text-[11px]">Present today</p>
                        <p className="text-lg font-bold text-neutral-900 dark:text-white tabular-nums mt-0.5">
                          {metrics?.todayPresentCount ?? 1815}
                        </p>
                      </div>
                      <div className="p-3 rounded-lg border border-neutral-200/80 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-sm">
                        <p className="text-neutral-500 text-[11px]">Absent today</p>
                        <p className="text-lg font-bold text-neutral-900 dark:text-white tabular-nums mt-0.5">
                          {metrics?.todayAbsentCount ?? 285}
                        </p>
                      </div>
                    </div>
                </CardContent>
              </Card>

              {/* Fee Collection Summary */}
              <Card className="rounded-xl border border-neutral-200/80 dark:border-neutral-800 shadow-2xs">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-base font-semibold">
                        Institutional fee balances
                      </CardTitle>
                      <CardDescription className="text-xs">
                        Tuition, examination, hostel, and laboratory fee tracking
                      </CardDescription>
                    </div>
                  <Badge
                    variant="outline"
                    className="text-xs font-medium bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border-neutral-200 dark:border-neutral-700"
                  >
                    {metrics?.feeCollectionPercentage ?? 83.4}% collected
                  </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-medium">
                      <span>
                        Collection progress (
                        {formatCurrency(metrics?.totalFeesCollected ?? 178500000)} of{' '}
                        {formatCurrency(metrics?.totalFeesExpected ?? 214000000)})
                      </span>
                      <span className="tabular-nums font-semibold">
                        {metrics?.feeCollectionPercentage ?? 83.4}%
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-neutral-100 dark:bg-neutral-800 overflow-hidden">
                      <div
                        className="h-full bg-neutral-900 dark:bg-neutral-100 rounded-full"
                        style={{ width: `${metrics?.feeCollectionPercentage ?? 83.4}%` }}
                      />
                    </div>
                  </div>

                  <div className="divide-y divide-neutral-100 dark:divide-neutral-800 text-xs">
                    <div className="py-2.5 flex justify-between items-center">
                      <span className="text-neutral-600 dark:text-neutral-400">
                        Tuition Fee Collections
                      </span>
                      <span className="font-semibold tabular-nums text-neutral-900 dark:text-white">
                        {formatCurrency(
                          Math.round((metrics?.totalFeesCollected ?? 178500000) * 0.8)
                        )}
                      </span>
                    </div>
                    <div className="py-2.5 flex justify-between items-center">
                      <span className="text-neutral-600 dark:text-neutral-400">
                        Hostel & Mess Collections
                      </span>
                      <span className="font-semibold tabular-nums text-neutral-900 dark:text-white">
                        {formatCurrency(
                          Math.round((metrics?.totalFeesCollected ?? 178500000) * 0.16)
                        )}
                      </span>
                    </div>
                    <div className="py-2.5 flex justify-between items-center">
                      <span className="text-neutral-600 dark:text-neutral-400">
                        Examination & Lab Fees
                      </span>
                      <span className="font-semibold tabular-nums text-neutral-900 dark:text-white">
                        {formatCurrency(
                          Math.round((metrics?.totalFeesCollected ?? 178500000) * 0.04)
                        )}
                      </span>
                    </div>
                    <div className="py-2.5 flex justify-between items-center font-semibold text-neutral-900 dark:text-white">
                      <span>Outstanding Defaulter Amount</span>
                      <span className="tabular-nums">
                        {formatCurrency(metrics?.totalOutstandingFees ?? 35500000)}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* TAB 2: STUDENT DIRECTORY */}
        {activeTab === 'students' && (
          <div className="space-y-4">
            {/* Filter Bar */}
            <Card className="p-4 shadow-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                {/* Search */}
                <div className="lg:col-span-2 relative">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-neutral-400" />
                  <Input
                    placeholder="Search name, enrollment, roll no..."
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setPage(1);
                    }}
                    className="pl-9 h-9 text-xs"
                  />
                </div>

                {/* College Filter */}
                <div>
                  <select
                    value={selectedCollege}
                    onChange={(e) => {
                      handleSelectCollege(e.target.value as CollegeId | 'ALL');
                      setCourseFilter('ALL');
                      setPage(1);
                    }}
                    className="w-full h-9 rounded-md border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 px-2 text-xs font-semibold text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-1 focus:ring-neutral-900 dark:focus:ring-neutral-100"
                  >
                    <option value="ALL">All Colleges</option>
                    <option value="bdm-ayurveda">BDM (Ayurveda)</option>
                    <option value="nursing">Nursing College</option>
                    <option value="pharmacy">Pharmacy College</option>
                    <option value="veterinary">Veterinary College</option>
                    <option value="law">Law College</option>
                  </select>
                </div>

                {/* Course Filter */}
                <div>
                  <select
                    value={courseFilter}
                    onChange={(e) => {
                      setCourseFilter(e.target.value);
                      setPage(1);
                    }}
                    className="w-full h-9 rounded-md border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 px-2 text-xs font-medium text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-1 focus:ring-brand-500"
                  >
                    <option value="ALL">All Courses</option>
                    {selectedCollege !== 'ALL'
                      ? COLLEGE_CATALOG[selectedCollege].courses.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))
                      : CAMPUS_COURSE_CATALOG.map((c) => (
                          <option key={c.course} value={c.course}>
                            {c.course} ({c.collegeName})
                          </option>
                        ))}
                  </select>
                </div>

                {/* Year Filter */}
                <div>
                  <select
                    value={yearFilter}
                    onChange={(e) => {
                      setYearFilter(Number(e.target.value));
                      setPage(1);
                    }}
                    className="w-full h-9 rounded-md border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 px-2 text-xs font-medium text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-1 focus:ring-brand-500"
                  >
                    <option value={0}>All Years</option>
                    <option value={1}>1st Year</option>
                    <option value={2}>2nd Year</option>
                    <option value={3}>3rd Year</option>
                    <option value={4}>4th Year</option>
                    <option value={5}>5th Year</option>
                  </select>
                </div>

                {/* Fee Status Filter */}
                <div>
                  <select
                    value={feeFilter}
                    onChange={(e) => {
                      setFeeFilter(e.target.value);
                      setPage(1);
                    }}
                    className="w-full h-9 rounded-md border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 px-2 text-xs font-medium text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-1 focus:ring-brand-500"
                  >
                    <option value="ALL">All Fee Status</option>
                    <option value="PAID">Fully Paid</option>
                    <option value="PARTIAL">Partial Dues</option>
                    <option value="PENDING">Full Dues</option>
                  </select>
                </div>
              </div>

              {/* Low Attendance Toggle */}
              <div className="mt-3 pt-3 border-t border-neutral-100 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={lowAttendanceOnly}
                      onChange={(e) => {
                        setLowAttendanceOnly(e.target.checked);
                        setPage(1);
                      }}
                      className="rounded border-neutral-300 text-error-600 focus:ring-error-500"
                    />
                    <span className="font-medium text-error-600 flex items-center gap-1">
                      <AlertCircle className="h-3.5 w-3.5" />
                      Show only low attendance (&lt; 75%)
                    </span>
                  </label>
                  {(deptFilter !== 'ALL' ||
                    courseFilter !== 'ALL' ||
                    yearFilter !== 0 ||
                    feeFilter !== 'ALL' ||
                    lowAttendanceOnly ||
                    search ||
                    selectedCollege !== 'ALL') && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearch('');
                        setCourseFilter('ALL');
                        setDeptFilter('ALL');
                        setYearFilter(0);
                        setFeeFilter('ALL');
                        setLowAttendanceOnly(false);
                        handleSelectCollege('ALL');
                        setPage(1);
                      }}
                      className="text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200 underline"
                    >
                      Reset filters
                    </button>
                  )}
                </div>

                <span className="text-neutral-500 font-medium tabular-nums">
                  Showing {studentsResult?.total ?? 0} students
                </span>
              </div>
            </Card>

            {/* Students Table */}
            <div className="border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-neutral-900 overflow-hidden shadow-2xs min-h-[500px] flex flex-col justify-between">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-neutral-50/80 dark:bg-neutral-800/50 border-b border-neutral-200 dark:border-neutral-800 font-medium text-neutral-500">
                    <tr>
                      <th className="py-3 px-4 font-medium">Student</th>
                      <th className="py-3 px-4 font-medium">Course & batch</th>
                      <th className="py-3 px-4 font-medium">Attendance</th>
                      <th className="py-3 px-4 font-medium">Fee status</th>
                      <th className="py-3 px-4 font-medium">Hostel / room</th>
                      <th className="py-3 px-4 font-medium">Academic CGPA</th>
                      <th className="py-3 px-4 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                    {studentsLoading ? (
                      <tr>
                        <td colSpan={7} className="py-16 text-center text-neutral-400">
                          Loading institutional student records...
                        </td>
                      </tr>
                    ) : studentsResult?.data.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-16 text-center text-neutral-500">
                          No students found matching current filters.
                        </td>
                      </tr>
                    ) : (
                      studentsResult?.data.map((student) => (
                        <tr
                          key={student.id}
                          className="hover:bg-neutral-50/70 dark:hover:bg-neutral-800/50 transition-colors"
                        >
                          {/* Student Details */}
                          <td className="py-3 px-4">
                            <div>
                              <p className="font-semibold text-neutral-900 dark:text-neutral-100">
                                {student.name}
                              </p>
                              <div className="flex items-center gap-1.5 text-[11px] text-neutral-500 font-mono">
                                <span>{student.enrollmentNo}</span>
                                <span>•</span>
                                <span>Roll {student.rollNo}</span>
                              </div>
                            </div>
                          </td>

                          {/* Course & Batch with College Badge */}
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-semibold text-neutral-800 dark:text-neutral-200">
                                {student.course}
                              </span>
                              <Badge
                                className={cn(
                                  'text-[10px] font-medium py-0 px-1.5',
                                  COLLEGE_CATALOG[student.collegeId]?.color.badge ||
                                    'bg-neutral-100 text-neutral-700'
                                )}
                              >
                                {COLLEGE_CATALOG[student.collegeId]?.shortName ||
                                  student.collegeName}
                              </Badge>
                            </div>
                            <p className="text-[11px] text-neutral-500">
                              Year {student.year} (Sem {student.semester}) • Sec {student.section}
                            </p>
                          </td>

                          {/* Attendance */}
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <span
                                className={cn(
                                  'font-bold tabular-nums',
                                  student.lowAttendance
                                    ? 'text-error-600'
                                    : 'text-success-700 dark:text-success-400'
                                )}
                              >
                                {student.attendancePercentage}%
                              </span>
                              {student.lowAttendance && (
                                <Badge
                                  variant="destructive"
                                  size="sm"
                                  className="font-medium text-[10px]"
                                >
                                  Low
                                </Badge>
                              )}
                            </div>
                            <p className="text-[10px] text-neutral-400 tabular-nums">
                              {student.attendedClasses} / {student.totalClasses} classes
                            </p>
                          </td>

                          {/* Fees */}
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-1.5">
                              <Badge
                                variant={
                                  student.feeStatus === 'PAID'
                                    ? 'success'
                                    : student.feeStatus === 'PARTIAL'
                                      ? 'warning'
                                      : 'destructive'
                                }
                                size="sm"
                              >
                                {student.feeStatus}
                              </Badge>
                            </div>
                            <p className="text-[11px] font-mono text-neutral-500 mt-0.5">
                              {student.feesPending > 0 ? (
                                <span className="text-error-600 font-semibold">
                                  Due: {formatCurrency(student.feesPending)}
                                </span>
                              ) : (
                                <span className="text-success-600">Cleared</span>
                              )}
                            </p>
                          </td>

                          {/* Hostel */}
                          <td className="py-3 px-4">
                            {student.hostelResident ? (
                              <div>
                                <p className="font-medium text-neutral-800 dark:text-neutral-200">
                                  {student.roomNo} ({student.bedNo})
                                </p>
                                <p className="text-[10px] text-neutral-500">
                                  {student.hostelBlock}
                                </p>
                              </div>
                            ) : (
                              <span className="text-neutral-400">Day Scholar</span>
                            )}
                          </td>

                          {/* CGPA */}
                          <td className="py-3 px-4">
                            <span className="font-semibold tabular-nums text-neutral-800 dark:text-neutral-200">
                              {student.cgpa}
                            </span>
                            <span className="text-[10px] text-neutral-400"> / 10.0</span>
                          </td>

                          {/* Actions */}
                          <td className="py-3 px-4 text-right">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleOpenStudentModal(student)}
                              className="h-7 text-xs px-2.5 gap-1"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              <span>Profile</span>
                            </Button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination Bar */}
              <div className="p-3 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-between text-xs text-neutral-500">
                <span>
                  Page {studentsResult?.page ?? 1} of {studentsResult?.totalPages ?? 1} (
                  {studentsResult?.total ?? 0} students)
                </span>
                <div className="flex items-center gap-1.5">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="h-8 w-8 p-0"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= (studentsResult?.totalPages ?? 1)}
                    onClick={() => setPage((p) => p + 1)}
                    className="h-8 w-8 p-0"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: BATCH MONITORING */}
        {activeTab === 'batches' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-neutral-900 dark:text-white">
                  Batch Academic Status
                </h3>
                <p className="text-xs text-neutral-500">
                  Select any batch to review student health, attendance threshold compliance, and
                  dues
                </p>
              </div>
              <Badge variant="outline">24 Active Batches</Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {batches?.map((batch) => (
                <Card
                  key={batch.batchId}
                  className="hover:border-brand-400 dark:hover:border-brand-600 transition-all cursor-pointer shadow-sm group"
                  onClick={() => handleDrilldownBatch(batch.department, batch.year)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <Badge variant="default">{batch.department}</Badge>
                      <span className="text-xs font-semibold text-neutral-500">
                        Year {batch.year}
                      </span>
                    </div>
                    <CardTitle className="text-base font-bold text-neutral-900 dark:text-white mt-1">
                      {batch.name}
                    </CardTitle>
                    <CardDescription>
                      {batch.section} • {batch.assignedFaculty}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3 pt-0">
                    <div className="grid grid-cols-2 gap-2 p-2.5 rounded-lg bg-neutral-50 dark:bg-neutral-800/60 text-xs">
                      <div>
                        <p className="text-neutral-400 text-[10px]">TOTAL STUDENTS</p>
                        <p className="font-bold text-neutral-900 dark:text-white tabular-nums">
                          {batch.totalStudents}
                        </p>
                      </div>
                      <div>
                        <p className="text-neutral-400 text-[10px]">Avg. attendance</p>
                        <p className="font-bold text-success-600 tabular-nums">
                          {batch.avgAttendance}%
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span className="text-neutral-500">Low Attendance:</span>
                      <span
                        className={cn(
                          'font-semibold tabular-nums',
                          batch.lowAttendanceCount > 0 ? 'text-error-600' : 'text-neutral-600'
                        )}
                      >
                        {batch.lowAttendanceCount} students
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span className="text-neutral-500">Fee Defaulters:</span>
                      <span
                        className={cn(
                          'font-semibold tabular-nums',
                          batch.feePendingCount > 0 ? 'text-warning-600' : 'text-neutral-600'
                        )}
                      >
                        {batch.feePendingCount} students
                      </span>
                    </div>

                    <div className="pt-2 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between text-xs text-neutral-700 dark:text-neutral-300 font-semibold group-hover:underline">
                      <span>Drill into student list</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: FACULTY & HR */}
        {activeTab === 'faculty' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-neutral-900 dark:text-white">
                  Teaching faculty records
                </h3>
                <p className="text-xs text-neutral-500">
                  Staff teaching workloads, assigned subjects, and biometric attendance records
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => toast.success('Staff attendance summary (.csv) exported')}
                >
                  <Download className="h-3.5 w-3.5 mr-1.5" />
                  <span>Export attendance</span>
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => toast.success('Staff leave report generated')}
                >
                  Leave reports
                </Button>
              </div>
            </div>

            {/* Faculty Attendance Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-4">
                  <p className="text-xs font-medium text-neutral-500">Total faculty</p>
                  <p className="text-2xl font-bold text-neutral-900 dark:text-white mt-1 tabular-nums">
                    {faculty?.length ?? 8}
                  </p>
                  <p className="text-xs text-neutral-400 mt-1">Across 6 academic departments</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <p className="text-xs font-medium text-neutral-500">Present today</p>
                  <p className="text-2xl font-bold text-success-600 mt-1 tabular-nums">
                    {faculty?.filter((f) => f.todayStatus === 'PRESENT').length ?? 7}
                  </p>
                  <p className="text-xs text-neutral-400 mt-1">
                    {Math.round(
                      ((faculty?.filter((f) => f.todayStatus === 'PRESENT').length ?? 7) /
                        (faculty?.length ?? 8)) *
                        100
                    )}
                    % biometric punch rate
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <p className="text-xs font-medium text-neutral-500">On approved leave</p>
                  <p className="text-2xl font-bold text-warning-600 mt-1 tabular-nums">
                    {faculty?.filter((f) => f.todayStatus === 'ON_LEAVE').length ?? 1}
                  </p>
                  <p className="text-xs text-neutral-400 mt-1">Casual / academic duty leave</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4">
                  <p className="text-xs font-medium text-neutral-500">Average staff attendance</p>
                  <p className="text-2xl font-bold text-neutral-900 dark:text-white mt-1 tabular-nums">
                    {metrics?.facultyMetrics?.averageAttendance ?? 95.3}%
                  </p>
                  <p className="text-xs text-neutral-400 mt-1">Institutional target &ge; 90%</p>
                </CardContent>
              </Card>
            </div>

            {/* Filter Bar */}
            <Card className="p-3 shadow-sm">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-neutral-400" />
                  <Input
                    placeholder="Search faculty name, ID, or subject..."
                    value={facultySearch}
                    onChange={(e) => setFacultySearch(e.target.value)}
                    className="pl-9 h-9 text-xs"
                  />
                </div>

                <div>
                  <select
                    value={facultyDeptFilter}
                    onChange={(e) => setFacultyDeptFilter(e.target.value)}
                    className="w-full h-9 rounded-md border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 px-3 text-xs font-medium text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-1 focus:ring-brand-500"
                  >
                    <option value="ALL">All departments</option>
                    <option value="Nursing">Nursing</option>
                    <option value="Pharmacy">Pharmacy</option>
                    <option value="Veterinary">Veterinary</option>
                    <option value="Law">Law</option>
                    <option value="Management">Management</option>
                    <option value="Computer Applications">Computer Applications</option>
                  </select>
                </div>

                <div>
                  <select
                    value={facultyStatusFilter}
                    onChange={(e) => setFacultyStatusFilter(e.target.value)}
                    className="w-full h-9 rounded-md border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 px-3 text-xs font-medium text-neutral-800 dark:text-neutral-200 focus:outline-none focus:ring-1 focus:ring-brand-500"
                  >
                    <option value="ALL">All attendance statuses</option>
                    <option value="PRESENT">Present today</option>
                    <option value="ON_LEAVE">On leave</option>
                    <option value="ABSENT">Absent</option>
                  </select>
                </div>
              </div>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredFaculty.map((teacher) => (
                <Card
                  key={teacher.id}
                  className="shadow-sm hover:border-neutral-400 dark:hover:border-neutral-700 transition-colors"
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-semibold text-neutral-500">
                        {teacher.employeeId}
                      </span>
                      <Badge
                        variant={
                          teacher.todayStatus === 'PRESENT'
                            ? 'success'
                            : teacher.todayStatus === 'ON_LEAVE'
                              ? 'warning'
                              : 'destructive'
                        }
                        size="sm"
                      >
                        {teacher.todayStatus === 'PRESENT'
                          ? `Present • ${teacher.checkInTime || '08:45 AM'}`
                          : teacher.todayStatus === 'ON_LEAVE'
                            ? 'On leave'
                            : 'Absent'}
                      </Badge>
                    </div>
                    <CardTitle className="text-base font-bold text-neutral-900 dark:text-white mt-1">
                      {teacher.name}
                    </CardTitle>
                    <CardDescription>
                      {teacher.designation} • Dept. of {teacher.department}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3 text-xs">
                    <div className="p-2.5 rounded-lg bg-neutral-50 dark:bg-neutral-800/60 space-y-1">
                      <p className="text-neutral-500 text-[10px] font-medium">Assigned subjects</p>
                      <p className="font-medium text-neutral-900 dark:text-white">
                        {teacher.assignedSubjects.join(', ')}
                      </p>
                    </div>

                    <div className="space-y-1.5 pt-1">
                      <div className="flex items-center justify-between">
                        <span className="text-neutral-500">Monthly attendance</span>
                        <span className="font-semibold tabular-nums text-success-700 dark:text-success-400">
                          {teacher.attendanceRate}% ({teacher.daysAttended} /{' '}
                          {teacher.totalWorkingDays} days)
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-neutral-100 dark:bg-neutral-800 overflow-hidden">
                        <div
                          className="h-full bg-success-600 rounded-full"
                          style={{ width: `${teacher.attendanceRate}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-neutral-500">Weekly workload</span>
                      <span className="font-semibold text-neutral-900 dark:text-white tabular-nums">
                        {teacher.workloadHours} hrs / week
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-neutral-500">
                      <span>Leave balance:</span>
                      <span className="font-mono">
                        CL: {teacher.leaveBalance?.casual ?? 8} | SL:{' '}
                        {teacher.leaveBalance?.sick ?? 5} | EL: {teacher.leaveBalance?.earned ?? 12}
                      </span>
                    </div>

                    <div className="pt-2 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between text-neutral-500 text-[11px]">
                      <span>{teacher.email}</span>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedTeacher(teacher)}
                        className="h-7 text-xs px-2.5 gap-1"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>Attendance log</span>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: FEE MANAGEMENT */}
        {activeTab === 'fees' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-neutral-900 dark:text-white">
                  Institutional Fee Management
                </h3>
                <p className="text-xs text-neutral-500">
                  Collection tracking, category ledgers, and student dues monitoring
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => toast.success('Fee collection ledger (.csv) exported')}
                >
                  <Download className="h-3.5 w-3.5 mr-1.5" />
                  <span>Export Ledger</span>
                </Button>
                <Button
                  size="sm"
                  onClick={() =>
                    toast.success(
                      'Payment reminders dispatched to all 215 defaulters via SMS & Email'
                    )
                  }
                  className="bg-neutral-900 hover:bg-neutral-700 text-white dark:bg-neutral-800 dark:hover:bg-neutral-700"
                >
                  <Send className="h-3.5 w-3.5 mr-1.5" />
                  <span>Send Reminders</span>
                </Button>
              </div>
            </div>

            {/* Fee Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-5">
                  <p className="text-xs font-medium text-neutral-500">Total expected fees</p>
                  <p className="text-2xl font-bold text-neutral-900 dark:text-white mt-1 tabular-nums">
                    {metrics ? formatCurrency(metrics.totalFeesExpected) : '₹21.40 Cr'}
                  </p>
                  <p className="text-xs text-neutral-400 mt-1">Academic Year 2026–27</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-5">
                  <p className="text-xs font-medium text-neutral-500">Total collected</p>
                  <p className="text-2xl font-bold text-success-600 mt-1 tabular-nums">
                    {metrics ? formatCurrency(metrics.totalFeesCollected) : '₹17.85 Cr'}
                  </p>
                  <p className="text-xs text-neutral-400 mt-1">
                    {metrics?.feeCollectionPercentage ?? 83.4}% collection rate
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-5">
                  <p className="text-xs font-medium text-neutral-500">Outstanding balance</p>
                  <p className="text-2xl font-bold text-error-600 mt-1 tabular-nums">
                    {metrics ? formatCurrency(metrics.totalOutstandingFees) : '₹3.55 Cr'}
                  </p>
                  <p className="text-xs text-neutral-400 mt-1">
                    {metrics?.pendingActions.feeDefaultersCount ?? 215} accounts due
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-5">
                  <p className="text-xs font-medium text-neutral-500">Hostel & mess collections</p>
                  <p className="text-2xl font-bold text-neutral-900 dark:text-white mt-1 tabular-nums">
                    ₹2.85 Cr
                  </p>
                  <p className="text-xs text-neutral-400 mt-1">84% of hostel dues cleared</p>
                </CardContent>
              </Card>
            </div>

            {/* Fee Collections by Category */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold">Collections by fee category</CardTitle>
                <CardDescription className="text-xs">
                  Category-wise collection progress and outstanding balances
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  {
                    name: 'Tuition Fees (Nursing, Pharmacy, Veterinary, Law, Management, BCA)',
                    collected: '₹14.20 Cr',
                    total: '₹16.80 Cr',
                    pct: 84.5,
                  },
                  {
                    name: 'Hostel Accommodation & Dining Charges',
                    collected: '₹2.85 Cr',
                    total: '₹3.40 Cr',
                    pct: 83.8,
                  },
                  {
                    name: 'Laboratory & Scientific Equipment Dues',
                    collected: '₹55.0 Lakh',
                    total: '₹75.0 Lakh',
                    pct: 73.3,
                  },
                  {
                    name: 'University Examination & Assessment Fees',
                    collected: '₹25.0 Lakh',
                    total: '₹45.0 Lakh',
                    pct: 55.5,
                  },
                ].map((item) => (
                  <div key={item.name} className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-neutral-700 dark:text-neutral-300">
                        {item.name}
                      </span>
                      <span className="font-semibold text-neutral-900 dark:text-white tabular-nums">
                        {item.collected} / {item.total} ({item.pct}%)
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-neutral-100 dark:bg-neutral-800 overflow-hidden">
                      <div
                        className="h-full bg-brand-600 rounded-full"
                        style={{ width: `${item.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Defaulters Watchlist Table */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <div>
                  <CardTitle className="text-sm font-semibold">
                    Student Fee Dues & Defaulter Watchlist
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Students with pending payments across academic and hostel accounts
                  </CardDescription>
                </div>
                <Badge variant="outline" className="text-xs font-normal">
                  {defaultersResult?.total ?? 215} accounts pending
                </Badge>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-neutral-200 dark:border-neutral-800 text-neutral-500">
                        <th className="pb-3 font-medium">Student Name</th>
                        <th className="pb-3 font-medium">Enrollment No.</th>
                        <th className="pb-3 font-medium">Department & Year</th>
                        <th className="pb-3 font-medium">Total Dues</th>
                        <th className="pb-3 font-medium">Paid</th>
                        <th className="pb-3 font-medium text-error-600">Balance Pending</th>
                        <th className="pb-3 font-medium text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                      {defaultersResult?.data.map((student) => (
                        <tr
                          key={student.id}
                          className="hover:bg-neutral-50/50 dark:hover:bg-neutral-800/40"
                        >
                          <td className="py-3 font-semibold text-neutral-900 dark:text-white">
                            {student.name}
                          </td>
                          <td className="py-3 font-mono text-neutral-500">
                            {student.enrollmentNo}
                          </td>
                          <td className="py-3 text-neutral-600 dark:text-neutral-400">
                            {student.course} {student.department} • Year {student.year} (
                            {student.section})
                          </td>
                          <td className="py-3 tabular-nums">{formatCurrency(student.feesTotal)}</td>
                          <td className="py-3 tabular-nums text-success-600 font-medium">
                            {formatCurrency(student.feesPaid)}
                          </td>
                          <td className="py-3 tabular-nums text-error-600 font-bold">
                            {formatCurrency(student.feesPending)}
                          </td>
                          <td className="py-3 text-right">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                toast.success(`Payment notice sent to guardian of ${student.name}`);
                              }}
                              className="h-7 text-xs px-2.5"
                            >
                              Send Notice
                            </Button>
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

        {/* TAB 6: ATTENDANCE MONITORING */}
        {activeTab === 'attendance' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-neutral-900 dark:text-white">
                  Institutional attendance monitoring
                </h3>
                <p className="text-xs text-neutral-500">
                  Campus-wide lecture attendance records and faculty biometric presence registers
                </p>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => toast.success('Campus attendance audit report downloaded')}
              >
                <Download className="h-3.5 w-3.5 mr-1.5" />
                <span>Download report</span>
              </Button>
            </div>

            {/* Sub-Navigation: Student vs Faculty Attendance */}
            <div className="flex border-b border-neutral-200 dark:border-neutral-800 gap-6">
                        <button
                      onClick={() => setAttendanceSubTab('faculty')}
                      className={cn(
                      'pb-3 text-sm font-medium border-b-2 transition-colors',
                      attendanceSubTab === 'faculty'
                        ? 'border-neutral-900 text-neutral-900 dark:border-neutral-100 dark:text-white font-semibold'
                        : 'border-transparent text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-300'
                      )}
                    >
                      Faculty biometric attendance
                    </button>
              <button
                onClick={() => setAttendanceSubTab('faculty')}
                className={cn(
                  'pb-3 text-sm font-medium border-b-2 transition-colors flex items-center gap-2',
                  attendanceSubTab === 'faculty'
                    ? 'border-neutral-900 text-neutral-900 dark:border-neutral-100 dark:text-white font-semibold'
                    : 'border-transparent text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-300'
                )}
              >
                <span>Faculty & staff attendance</span>
                <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 tabular-nums">
                  {faculty?.filter((f) => f.todayStatus === 'PRESENT').length ?? 7} /{' '}
                  {faculty?.length ?? 8} present
                </span>
              </button>
            </div>

            {/* SUB-VIEW 1: STUDENT ATTENDANCE */}
            {attendanceSubTab === 'students' && (
              <div className="space-y-6">
                {/* Attendance Metric Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <Card>
                    <CardContent className="p-5">
                      <p className="text-xs font-medium text-neutral-500">Overall attendance</p>
                      <p className="text-2xl font-bold text-neutral-900 dark:text-white mt-1 tabular-nums">
                        {metrics?.overallAttendanceRate ?? 84.8}%
                      </p>
                      <p className="text-xs text-neutral-400 mt-1">University threshold: 75%</p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-5">
                      <p className="text-xs font-medium text-neutral-500">
                        Today's lectures marked
                      </p>
                      <p className="text-2xl font-bold text-success-600 mt-1 tabular-nums">
                        92 / 96
                      </p>
                      <p className="text-xs text-neutral-400 mt-1">95.8% lecture submission rate</p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-5">
                      <p className="text-xs font-medium text-neutral-500">Students below 75%</p>
                      <p className="text-2xl font-bold text-error-600 mt-1 tabular-nums">
                        {metrics?.pendingActions.lowAttendanceCount ?? 148}
                      </p>
                      <p className="text-xs text-neutral-400 mt-1">
                        Requires academic intervention
                      </p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-5">
                      <p className="text-xs font-medium text-neutral-500">Students detained</p>
                      <p className="text-2xl font-bold text-neutral-900 dark:text-white mt-1 tabular-nums">
                        12
                      </p>
                      <p className="text-xs text-neutral-400 mt-1">
                        Ineligible for semester finals
                      </p>
                    </CardContent>
                  </Card>
                </div>

                {/* Department Comparison */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-semibold">
                      Department-wise attendance averages
                    </CardTitle>
                    <CardDescription className="text-xs">
                      Average student attendance rate across active academic faculties
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {[
                        { dept: 'Faculty of Nursing (NUR)', rate: 88.5, students: 480 },
                        { dept: 'Faculty of Pharmacy (PHARM)', rate: 86.2, students: 380 },
                        { dept: 'Faculty of Veterinary Sciences (VET)', rate: 85.1, students: 320 },
                        { dept: 'Faculty of Law (LAW)', rate: 83.4, students: 300 },
                        { dept: 'Faculty of Management (MGMT)', rate: 87.0, students: 340 },
                        {
                          dept: 'Faculty of Computer Applications (BCA)',
                          rate: 84.8,
                          students: 280,
                        },
                      ].map((d) => (
                        <div
                          key={d.dept}
                          className="p-3.5 rounded-lg border border-neutral-100 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-800/30 space-y-1.5"
                        >
                          <div className="flex justify-between text-xs font-semibold">
                            <span className="truncate">{d.dept}</span>
                            <span className="text-success-600 tabular-nums">{d.rate}%</span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-neutral-200 dark:bg-neutral-700 overflow-hidden">
                            <div
                              className="h-full bg-brand-600 rounded-full"
                              style={{ width: `${d.rate}%` }}
                            />
                          </div>
                          <span className="text-[11px] text-neutral-400">
                            {d.students} students enrolled
                          </span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Low Attendance Watchlist */}
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between pb-3">
                    <div>
                      <CardTitle className="text-sm font-semibold">
                        Low attendance threshold watchlist (&lt; 75%)
                      </CardTitle>
                      <CardDescription className="text-xs">
                        Students requiring immediate warning notices prior to semester examination
                        eligibility
                      </CardDescription>
                    </div>
                    <Badge variant="outline" className="text-xs font-normal">
                      {lowAttendanceResult?.total ?? 148} students flagged
                    </Badge>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-neutral-200 dark:border-neutral-800 text-neutral-500">
                            <th className="pb-3 font-medium">Student name</th>
                            <th className="pb-3 font-medium">Enrollment no.</th>
                            <th className="pb-3 font-medium">Department & year</th>
                            <th className="pb-3 font-medium">Attended / total</th>
                            <th className="pb-3 font-medium text-error-600">Attendance rate</th>
                            <th className="pb-3 font-medium">Guardian phone</th>
                            <th className="pb-3 font-medium text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                          {lowAttendanceResult?.data.map((student) => (
                            <tr
                              key={student.id}
                              className="hover:bg-neutral-50/50 dark:hover:bg-neutral-800/40"
                            >
                              <td className="py-3 font-semibold text-neutral-900 dark:text-white">
                                {student.name}
                              </td>
                              <td className="py-3 font-mono text-neutral-500">
                                {student.enrollmentNo}
                              </td>
                              <td className="py-3 text-neutral-600 dark:text-neutral-400">
                                {student.course} {student.department} • Year {student.year}
                              </td>
                              <td className="py-3 tabular-nums font-mono">
                                {student.attendedClasses} / {student.totalClasses}
                              </td>
                              <td className="py-3 tabular-nums font-bold text-error-600">
                                {student.attendancePercentage}%
                              </td>
                              <td className="py-3 font-mono text-neutral-500">
                                {student.parentPhone}
                              </td>
                              <td className="py-3 text-right">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() =>
                                    toast.success(
                                      `Official attendance warning dispatched for ${student.name}`
                                    )
                                  }
                                  className="h-7 text-xs px-2.5"
                                >
                                  Send warning
                                </Button>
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

            {/* SUB-VIEW 2: FACULTY & STAFF ATTENDANCE REGISTER */}
            {attendanceSubTab === 'faculty' && (
              <div className="space-y-6">
                {/* Faculty Attendance KPI Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <Card>
                    <CardContent className="p-5">
                      <p className="text-xs font-medium text-neutral-500">Staff present today</p>
                      <p className="text-2xl font-bold text-success-600 mt-1 tabular-nums">
                        {faculty?.filter((f) => f.todayStatus === 'PRESENT').length ?? 7} /{' '}
                        {faculty?.length ?? 8}
                      </p>
                      <p className="text-xs text-neutral-400 mt-1">Biometric device verified</p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-5">
                      <p className="text-xs font-medium text-neutral-500">On approved leave</p>
                      <p className="text-2xl font-bold text-warning-600 mt-1 tabular-nums">
                        {faculty?.filter((f) => f.todayStatus === 'ON_LEAVE').length ?? 1}
                      </p>
                      <p className="text-xs text-neutral-400 mt-1">Substitutions assigned</p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-5">
                      <p className="text-xs font-medium text-neutral-500">
                        Monthly staff attendance
                      </p>
                      <p className="text-2xl font-bold text-neutral-900 dark:text-white mt-1 tabular-nums">
                        {metrics?.facultyMetrics?.averageAttendance ?? 95.3}%
                      </p>
                      <p className="text-xs text-neutral-400 mt-1">
                        Institutional threshold &ge; 90%
                      </p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-5">
                      <p className="text-xs font-medium text-neutral-500">Punctual punch-ins</p>
                      <p className="text-2xl font-bold text-neutral-900 dark:text-white mt-1 tabular-nums">100%</p>
                      <p className="text-xs text-neutral-400 mt-1">
                        All checked-in before 09:15 AM
                      </p>
                    </CardContent>
                  </Card>
                </div>

                {/* Filter and Register Table */}
                <Card>
                  <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3">
                    <div>
                      <CardTitle className="text-sm font-semibold">
                        Faculty biometric attendance register
                      </CardTitle>
                      <CardDescription className="text-xs">
                        Daily clock-in logs, monthly percentage, working days attended, and
                        remaining leave quota
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <Input
                        placeholder="Search faculty name or ID..."
                        value={facultySearch}
                        onChange={(e) => setFacultySearch(e.target.value)}
                        className="h-8 w-48 text-xs"
                      />
                      <select
                        value={facultyDeptFilter}
                        onChange={(e) => setFacultyDeptFilter(e.target.value)}
                        className="h-8 rounded-md border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 px-2 text-xs font-medium text-neutral-800 dark:text-neutral-200"
                      >
                        <option value="ALL">All depts</option>
                        <option value="Nursing">Nursing</option>
                        <option value="Pharmacy">Pharmacy</option>
                        <option value="Veterinary">Veterinary</option>
                        <option value="Law">Law</option>
                        <option value="Management">Management</option>
                        <option value="Computer Applications">Computer Applications</option>
                      </select>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-neutral-200 dark:border-neutral-800 text-neutral-500">
                            <th className="pb-3 font-medium">Faculty member</th>
                            <th className="pb-3 font-medium">Department & role</th>
                            <th className="pb-3 font-medium">Today's status</th>
                            <th className="pb-3 font-medium">Punch-in time</th>
                            <th className="pb-3 font-medium">Monthly attendance</th>
                            <th className="pb-3 font-medium">Days present</th>
                            <th className="pb-3 font-medium">Leave balance</th>
                            <th className="pb-3 font-medium text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                          {filteredFaculty.map((teacher) => (
                            <tr
                              key={teacher.id}
                              className="hover:bg-neutral-50/50 dark:hover:bg-neutral-800/40"
                            >
                              <td className="py-3">
                                <div>
                                  <p className="font-semibold text-neutral-900 dark:text-white">
                                    {teacher.name}
                                  </p>
                                  <p className="font-mono text-[11px] text-neutral-500">
                                    {teacher.employeeId}
                                  </p>
                                </div>
                              </td>
                              <td className="py-3">
                                <span className="font-medium text-neutral-800 dark:text-neutral-200">
                                  Dept. of {teacher.department}
                                </span>
                                <p className="text-[11px] text-neutral-500">
                                  {teacher.designation}
                                </p>
                              </td>
                              <td className="py-3">
                                <Badge
                                  variant={
                                    teacher.todayStatus === 'PRESENT'
                                      ? 'success'
                                      : teacher.todayStatus === 'ON_LEAVE'
                                        ? 'warning'
                                        : 'destructive'
                                  }
                                  size="sm"
                                >
                                  {teacher.todayStatus === 'PRESENT'
                                    ? 'Present'
                                    : teacher.todayStatus === 'ON_LEAVE'
                                      ? 'On leave'
                                      : 'Absent'}
                                </Badge>
                              </td>
                              <td className="py-3 font-mono tabular-nums text-neutral-700 dark:text-neutral-300">
                                {teacher.checkInTime || '--'}
                              </td>
                              <td className="py-3">
                                <div className="space-y-1 w-32">
                                  <div className="flex justify-between text-[11px] font-semibold">
                                    <span className="text-success-600 tabular-nums">
                                      {teacher.attendanceRate}%
                                    </span>
                                  </div>
                                  <div className="h-1.5 w-full rounded-full bg-neutral-100 dark:bg-neutral-800 overflow-hidden">
                                    <div
                                      className="h-full bg-success-600 rounded-full"
                                      style={{ width: `${teacher.attendanceRate}%` }}
                                    />
                                  </div>
                                </div>
                              </td>
                              <td className="py-3 font-mono tabular-nums text-neutral-600 dark:text-neutral-300">
                                {teacher.daysAttended} / {teacher.totalWorkingDays} days
                              </td>
                              <td className="py-3 text-[11px] font-mono text-neutral-500">
                                CL: {teacher.leaveBalance?.casual ?? 8} | SL:{' '}
                                {teacher.leaveBalance?.sick ?? 5}
                              </td>
                              <td className="py-3 text-right">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => setSelectedTeacher(teacher)}
                                  className="h-7 text-xs px-2.5 gap-1"
                                >
                                  <Eye className="h-3.5 w-3.5" />
                                  <span>View log</span>
                                </Button>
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
          </div>
        )}

        {/* TAB 7: EXAMINATION MANAGEMENT */}
        {activeTab === 'exams' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-neutral-900 dark:text-white">
                  Semester Examinations & Results
                </h3>
                <p className="text-xs text-neutral-500">
                  Examination schedules, marks entry submission, and result publication
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => toast.success('Exam schedule timetable exported (.pdf)')}
                >
                  <Download className="h-3.5 w-3.5 mr-1.5" />
                  <span>Export Schedule</span>
                </Button>
                <Button
                  size="sm"
                  onClick={() =>
                    toast.success('Semester 6 provisional results published successfully!')
                  }
                  className="bg-neutral-900 hover:bg-neutral-700 text-white dark:bg-neutral-800 dark:hover:bg-neutral-700"
                >
                  <Check className="h-3.5 w-3.5 mr-1.5" />
                  <span>Publish Results</span>
                </Button>
              </div>
            </div>

            {/* Exam Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Card>
                <CardContent className="p-5">
                  <p className="text-xs font-medium text-neutral-500">Upcoming exam papers</p>
                  <p className="text-2xl font-bold text-neutral-900 dark:text-white mt-1 tabular-nums">
                    18 Papers
                  </p>
                  <p className="text-xs text-neutral-400 mt-1">Commencing 15 May 2026</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-5">
                  <p className="text-xs font-medium text-neutral-500">Marks submission progress</p>
                  <p className="text-2xl font-bold text-success-600 mt-1 tabular-nums">78.4%</p>
                  <p className="text-xs text-neutral-400 mt-1">
                    14 of 18 subject rosters submitted
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-5">
                  <p className="text-xs font-medium text-neutral-500">Eligible candidates</p>
                  <p className="text-2xl font-bold text-neutral-900 dark:text-white mt-1 tabular-nums">
                    1,952 / 2,100
                  </p>
                  <p className="text-xs text-neutral-400 mt-1">93.0% clear for hall tickets</p>
                </CardContent>
              </Card>
            </div>

            {/* Exam Schedule */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold">
                  Semester Examination Schedule
                </CardTitle>
                <CardDescription className="text-xs">
                  Configured papers, examination venues, and candidate capacity
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-neutral-200 dark:border-neutral-800 text-neutral-500">
                        <th className="pb-3 font-medium">Subject Code & Title</th>
                        <th className="pb-3 font-medium">Department</th>
                        <th className="pb-3 font-medium">Scheduled Date & Time</th>
                        <th className="pb-3 font-medium">Examination Hall</th>
                        <th className="pb-3 font-medium">Candidates</th>
                        <th className="pb-3 font-medium text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                      {[
                        {
                          code: 'NUR301',
                          name: 'Medical Surgical Nursing II',
                          dept: 'Nursing',
                          date: '15 May 2026, 10:00 AM',
                          hall: 'Health Sciences LH-1',
                          count: 160,
                          status: 'SCHEDULED',
                        },
                        {
                          code: 'PH202',
                          name: 'Pharmacology & Toxicology',
                          dept: 'Pharmacy',
                          date: '18 May 2026, 10:00 AM',
                          hall: 'Pharmacy Block Aud-2',
                          count: 140,
                          status: 'SCHEDULED',
                        },
                        {
                          code: 'VET304',
                          name: 'Veterinary Clinical Medicine',
                          dept: 'Veterinary',
                          date: '20 May 2026, 02:00 PM',
                          hall: 'Veterinary Complex LH-3',
                          count: 110,
                          status: 'SCHEDULED',
                        },
                        {
                          code: 'LAW205',
                          name: 'Constitutional & Administrative Law',
                          dept: 'Law',
                          date: '22 May 2026, 10:00 AM',
                          hall: 'Moot Court Block LH-1',
                          count: 120,
                          status: 'SCHEDULED',
                        },
                        {
                          code: 'BCA302',
                          name: 'Advanced Database Systems',
                          dept: 'Computer Applications',
                          date: '25 May 2026, 10:00 AM',
                          hall: 'Computing Center LH-101',
                          count: 130,
                          status: 'SCHEDULED',
                        },
                      ].map((exam) => (
                        <tr
                          key={exam.code}
                          className="hover:bg-neutral-50/50 dark:hover:bg-neutral-800/40"
                        >
                          <td className="py-3">
                            <span className="font-mono font-bold text-neutral-900 dark:text-white mr-2">
                              {exam.code}
                            </span>
                            <span className="text-neutral-700 dark:text-neutral-300">
                              {exam.name}
                            </span>
                          </td>
                          <td className="py-3 text-neutral-500">{exam.dept}</td>
                          <td className="py-3 font-medium text-neutral-900 dark:text-white">
                            {exam.date}
                          </td>
                          <td className="py-3 text-neutral-600 dark:text-neutral-400">
                            {exam.hall}
                          </td>
                          <td className="py-3 tabular-nums">{exam.count} students</td>
                          <td className="py-3 text-right">
                            <Badge variant="outline" className="text-[11px] font-normal">
                              {exam.status}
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

        {/* TAB 8: HOSTEL OPERATIONS */}
        {activeTab === 'hostel' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-neutral-900 dark:text-white">
                  Hostel Residence & Movement Tracking
                </h3>
                <p className="text-xs text-neutral-500">
                  Capacity monitoring, room allocations, and student gate pass clearances
                </p>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => toast.success('Hostel roll call report generated')}
              >
                <Download className="h-3.5 w-3.5 mr-1.5" />
                <span>Roll Call Report</span>
              </Button>
            </div>

            {/* Hostel Capacity Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-5">
                  <p className="text-xs font-medium text-neutral-500">Total hostel capacity</p>
                  <p className="text-2xl font-bold text-neutral-900 dark:text-white mt-1 tabular-nums">
                    850 Beds
                  </p>
                  <p className="text-xs text-neutral-400 mt-1">Cauvery & Ganga hostel blocks</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-5">
                  <p className="text-xs font-medium text-neutral-500">Occupied beds</p>
                  <p className="text-2xl font-bold text-neutral-900 dark:text-white mt-1 tabular-nums">
                    742 Beds
                  </p>
                  <p className="text-xs text-success-600 mt-1">87.3% occupancy rate</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-5">
                  <p className="text-xs font-medium text-neutral-500">Vacant beds</p>
                  <p className="text-2xl font-bold text-neutral-900 dark:text-white mt-1 tabular-nums">
                    108 Beds
                  </p>
                  <p className="text-xs text-neutral-400 mt-1">Available for new admissions</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-5">
                  <p className="text-xs font-medium text-neutral-500">Outside campus now</p>
                  <p className="text-2xl font-bold text-neutral-900 dark:text-white mt-1 tabular-nums">
                    {metrics?.studentsCurrentlyOutside ?? 2}
                  </p>
                  <p className="text-xs text-neutral-400 mt-1">On authorized gate passes</p>
                </CardContent>
              </Card>
            </div>

            {/* Hostel Blocks Breakdown */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-semibold">
                      Cauvery Hostel (Block A)
                    </CardTitle>
                    <Badge variant="outline">Male Residents</Badge>
                  </div>
                  <CardDescription className="text-xs">
                    Warden: Col. V. K. Rawat (Ext. 4021)
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 text-xs">
                  <div className="flex justify-between">
                    <span className="text-neutral-500">Total capacity:</span>
                    <span className="font-semibold text-neutral-900 dark:text-white">
                      450 beds (150 triple rooms)
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-500">Occupied:</span>
                    <span className="font-semibold text-success-600 tabular-nums">
                      402 beds (89.3%)
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-500">Vacant:</span>
                    <span className="font-semibold text-neutral-700 dark:text-neutral-300 tabular-nums">
                      48 beds
                    </span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-semibold">Ganga Hostel (Block B)</CardTitle>
                    <Badge variant="outline">Female Residents</Badge>
                  </div>
                  <CardDescription className="text-xs">
                    Warden: Dr. Meenakshi Sundaram (Ext. 4022)
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 text-xs">
                  <div className="flex justify-between">
                    <span className="text-neutral-500">Total capacity:</span>
                    <span className="font-semibold text-neutral-900 dark:text-white">
                      400 beds (133 triple rooms)
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-500">Occupied:</span>
                    <span className="font-semibold text-success-600 tabular-nums">
                      340 beds (85.0%)
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-500">Vacant:</span>
                    <span className="font-semibold text-neutral-700 dark:text-neutral-300 tabular-nums">
                      60 beds
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Active Gate Passes Table */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <div>
                  <CardTitle className="text-sm font-semibold">
                    Active Student Movements & Gate Clearances
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Authorized departures and gate checkpoint logs
                  </CardDescription>
                </div>
                <Badge variant="outline" className="text-xs font-normal">
                  {passes?.length ?? 4} total records
                </Badge>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-neutral-200 dark:border-neutral-800 text-neutral-500">
                        <th className="pb-3 font-medium">Pass Code</th>
                        <th className="pb-3 font-medium">Student Name</th>
                        <th className="pb-3 font-medium">Hostel Room</th>
                        <th className="pb-3 font-medium">Purpose</th>
                        <th className="pb-3 font-medium">Departure & Return</th>
                        <th className="pb-3 font-medium">Parent Approval</th>
                        <th className="pb-3 font-medium text-right">Movement Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                      {passes?.map((p) => (
                        <tr
                          key={p.id}
                          className="hover:bg-neutral-50/50 dark:hover:bg-neutral-800/40"
                        >
                          <td className="py-3 font-mono font-bold text-neutral-900 dark:text-white">
                            {p.passCode}
                          </td>
                          <td className="py-3 font-semibold text-neutral-900 dark:text-white">
                            {p.studentName}
                          </td>
                          <td className="py-3 text-neutral-500">
                            {p.hostelBlock} - {p.roomNo}
                          </td>
                          <td className="py-3 text-neutral-600 dark:text-neutral-400">
                            {p.purpose}
                          </td>
                          <td className="py-3 text-neutral-500">
                            {p.departureTime} &rarr; {p.expectedReturn}
                          </td>
                          <td className="py-3">
                            <Badge
                              variant={p.parentStatus === 'APPROVED' ? 'success' : 'warning'}
                              className="text-[10px]"
                            >
                              {p.parentStatus}
                            </Badge>
                          </td>
                          <td className="py-3 text-right">
                            <Badge
                              variant={
                                p.gateStatus === 'OUTSIDE'
                                  ? 'destructive'
                                  : p.gateStatus === 'RETURNED'
                                    ? 'success'
                                    : 'secondary'
                              }
                              className="text-[10px]"
                            >
                              {p.gateStatus}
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

        {/* TAB 9: SETTINGS */}
        {activeTab === 'settings' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-base font-semibold text-neutral-900 dark:text-white">
                Institutional Settings & Configuration
              </h3>
              <p className="text-xs text-neutral-500">
                System parameters, academic thresholds, and institutional policy rules
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-semibold">Academic Session Policy</CardTitle>
                  <CardDescription className="text-xs">
                    Current active year, term, and registration gates
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 text-xs">
                  <div className="flex justify-between items-center py-2 border-b border-neutral-100 dark:border-neutral-800">
                    <span className="text-neutral-600 dark:text-neutral-400">
                      Current Academic Year
                    </span>
                    <span className="font-semibold text-neutral-900 dark:text-white">
                      2026–2027
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-neutral-100 dark:border-neutral-800">
                    <span className="text-neutral-600 dark:text-neutral-400">Active Term</span>
                    <span className="font-semibold text-neutral-900 dark:text-white">
                      Even Semester (Terms 2, 4, 6, 8)
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-neutral-600 dark:text-neutral-400">
                      Student Admissions Gate
                    </span>
                    <Badge variant="success">OPEN</Badge>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-semibold">
                    Attendance Threshold Rules
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Minimum requirements for examination eligibility
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 text-xs">
                  <div className="flex justify-between items-center py-2 border-b border-neutral-100 dark:border-neutral-800">
                    <span className="text-neutral-600 dark:text-neutral-400">
                      Mandatory Attendance Threshold
                    </span>
                    <span className="font-semibold text-neutral-900 dark:text-white">75.0%</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-neutral-100 dark:border-neutral-800">
                    <span className="text-neutral-600 dark:text-neutral-400">
                      Medical Exemption Ceiling
                    </span>
                    <span className="font-semibold text-neutral-900 dark:text-white">
                      10.0% (down to 65%)
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-neutral-600 dark:text-neutral-400">
                      Automated Parent Warning
                    </span>
                    <span className="font-semibold text-neutral-900 dark:text-white">
                      At &lt; 75% missed lectures
                    </span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-semibold">
                    Hostel Gate Curfew & Security
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Permitted movement windows and verification checkpoints
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 text-xs">
                  <div className="flex justify-between items-center py-2 border-b border-neutral-100 dark:border-neutral-800">
                    <span className="text-neutral-600 dark:text-neutral-400">
                      Standard Evening Curfew
                    </span>
                    <span className="font-semibold text-neutral-900 dark:text-white">
                      09:00 PM IST
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-neutral-100 dark:border-neutral-800">
                    <span className="text-neutral-600 dark:text-neutral-400">
                      Gate Pass Dual-Approval Rule
                    </span>
                    <Badge variant="outline">Parent + Warden Required</Badge>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-neutral-600 dark:text-neutral-400">
                      QR Code Verification Gate
                    </span>
                    <Badge variant="success">Campus Gate 1 Active</Badge>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-semibold">
                    Institutional Backup & Data Sync
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Database audit trail and automated exports
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 text-xs">
                  <div className="flex justify-between items-center py-2 border-b border-neutral-100 dark:border-neutral-800">
                    <span className="text-neutral-600 dark:text-neutral-400">
                      Last System Snapshot
                    </span>
                    <span className="font-mono text-neutral-500">Today, 06:00 AM IST</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-neutral-100 dark:border-neutral-800">
                    <span className="text-neutral-600 dark:text-neutral-400">Database Records</span>
                    <span className="font-semibold text-neutral-900 dark:text-white">
                      2,100 Students • 24 Batches
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-neutral-600 dark:text-neutral-400">System Status</span>
                    <Badge variant="success">All Services Operational</Badge>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* STUDENT PROFILE INSPECTION DIALOG */}
        {selectedStudent && (
          <Dialog open={!!selectedStudent} onOpenChange={() => setSelectedStudent(null)}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <div className="flex items-center justify-between">
                  <Badge variant="default">
                    {selectedStudent.course} - {selectedStudent.department}
                  </Badge>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-neutral-400">Status:</span>
                    <select
                      value={selectedStudent.status}
                      onChange={(e) =>
                        handleChangeStudentStatus(e.target.value as StudentRecord['status'])
                      }
                      className={cn(
                        'h-7 rounded text-xs font-semibold px-2 border focus:outline-none',
                        selectedStudent.status === 'ACTIVE'
                          ? 'border-success-300 bg-success-50 text-success-700 dark:bg-success-950/40'
                          : selectedStudent.status === 'DETAINED'
                            ? 'border-error-300 bg-error-50 text-error-700 dark:bg-error-950/40'
                            : 'border-neutral-300 bg-neutral-100 text-neutral-700 dark:bg-neutral-800'
                      )}
                    >
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="DETAINED">DETAINED</option>
                      <option value="INACTIVE">INACTIVE</option>
                      <option value="GRADUATED">GRADUATED</option>
                    </select>
                  </div>
                </div>
                <DialogTitle className="text-xl font-bold mt-2">{selectedStudent.name}</DialogTitle>
                <DialogDescription>
                  Enrollment:{' '}
                  <span className="font-mono font-semibold">{selectedStudent.enrollmentNo}</span> •
                  Roll No: {selectedStudent.rollNo}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 text-xs mt-3">
                {/* Academic & Attendance Summary */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                  <div className="p-3 rounded-lg border border-neutral-200 dark:border-neutral-800">
                    <p className="text-neutral-400 text-[10px]">Attendance</p>
                    <p
                      className={cn(
                        'text-lg font-bold tabular-nums mt-0.5',
                        selectedStudent.lowAttendance ? 'text-error-600' : 'text-success-600'
                      )}
                    >
                      {selectedStudent.attendancePercentage}%
                    </p>
                  </div>
                  <div className="p-3 rounded-lg border border-neutral-200 dark:border-neutral-800">
                    <p className="text-neutral-400 text-[10px]">Classes attended</p>
                    <p className="text-lg font-bold text-neutral-900 dark:text-white mt-0.5 tabular-nums">
                      {selectedStudent.attendedClasses} / {selectedStudent.totalClasses}
                    </p>
                  </div>
                  <div className="p-3 rounded-lg border border-neutral-200 dark:border-neutral-800">
                    <p className="text-neutral-400 text-[10px]">Cumulative CGPA</p>
                    <p className="text-lg font-bold text-neutral-900 dark:text-white mt-0.5 tabular-nums">
                      {selectedStudent.cgpa}
                    </p>
                  </div>
                  <div className="p-3 rounded-lg border border-neutral-200 dark:border-neutral-800">
                    <p className="text-neutral-400 text-[10px]">Fee status</p>
                    <p
                      className={cn(
                        'text-lg font-bold mt-0.5',
                        selectedStudent.feeStatus === 'PAID' ? 'text-success-600' : 'text-error-600'
                      )}
                    >
                      {selectedStudent.feeStatus}
                    </p>
                  </div>
                </div>

                {/* Contact & Parent Details */}
                <div className="p-3.5 rounded-lg border border-neutral-200 dark:border-neutral-800 space-y-2">
                  <p className="font-semibold text-neutral-900 dark:text-white">
                    Student & Guardian Details
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-neutral-600 dark:text-neutral-400">
                    <div>
                      <span className="text-neutral-400">Email:</span> {selectedStudent.email}
                    </div>
                    <div>
                      <span className="text-neutral-400">Phone:</span> {selectedStudent.phone}
                    </div>
                    <div>
                      <span className="text-neutral-400">Guardian Name:</span>{' '}
                      {selectedStudent.parentName}
                    </div>
                    <div>
                      <span className="text-neutral-400">Guardian Phone:</span>{' '}
                      {selectedStudent.parentPhone}
                    </div>
                  </div>
                </div>

                {/* Hostel Details & Management Controls */}
                <div className="p-3.5 rounded-lg border border-neutral-200 dark:border-neutral-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-neutral-900 dark:text-white">
                        Hostel Accommodation
                      </p>
                      <Badge
                        variant={selectedStudent.hostelResident ? 'success' : 'secondary'}
                        size="sm"
                      >
                        {selectedStudent.hostelResident ? 'Hostelite' : 'Day Scholar'}
                      </Badge>
                    </div>
                    {!isEditingHostel && (
                      <div className="flex items-center gap-1.5">
                        {selectedStudent.hostelResident ? (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setIsEditingHostel(true)}
                              className="h-6 text-[11px] px-2"
                            >
                              Reassign Room
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={handleVacateHostel}
                              className="h-6 text-[11px] px-2 text-error-600 hover:text-error-700"
                            >
                              Vacate Bed
                            </Button>
                          </>
                        ) : (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setEditHostelResident(true);
                              setIsEditingHostel(true);
                            }}
                            className="h-6 text-[11px] px-2 text-neutral-700 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white border-neutral-300 dark:border-neutral-600 hover:border-neutral-400 dark:hover:border-neutral-500"
                          >
                            Allocate Hostel Bed
                          </Button>
                        )}
                      </div>
                    )}
                  </div>

                  {!isEditingHostel ? (
                    selectedStudent.hostelResident ? (
                      <div className="grid grid-cols-3 gap-2 p-2.5 rounded-md bg-neutral-50 dark:bg-neutral-800/60">
                        <div>
                          <span className="text-neutral-400 block text-[10px]">Hostel block</span>
                          <span className="font-semibold text-neutral-800 dark:text-neutral-200">
                            {selectedStudent.hostelBlock}
                          </span>
                        </div>
                        <div>
                          <span className="text-neutral-400 block text-[10px]">Room number</span>
                          <span className="font-semibold text-neutral-800 dark:text-neutral-200">
                            {selectedStudent.roomNo}
                          </span>
                        </div>
                        <div>
                          <span className="text-neutral-400 block text-[10px]">Bed allocation</span>
                          <span className="font-semibold text-neutral-800 dark:text-neutral-200">
                            {selectedStudent.bedNo}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="p-2.5 rounded-md bg-neutral-50 dark:bg-neutral-800/60 text-neutral-500">
                        Day Scholar — No institutional hostel bed assigned. Student commutes daily.
                      </div>
                    )
                  ) : (
                    /* Inline Hostel Edit Form */
                    <div className="p-3 rounded-md border border-brand-200 dark:border-brand-800 bg-brand-50/20 dark:bg-brand-950/20 space-y-3">
                      <div className="flex items-center gap-4">
                        <label className="flex items-center gap-2 cursor-pointer font-medium text-neutral-700 dark:text-neutral-300">
                          <input
                            type="radio"
                            name="hostelType"
                            checked={editHostelResident}
                            onChange={() => setEditHostelResident(true)}
                            className="text-neutral-900 dark:bg-neutral-800 dark:border-neutral-600"
                          />
                          <span>Hostel Resident</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer font-medium text-neutral-700 dark:text-neutral-300">
                          <input
                            type="radio"
                            name="hostelType"
                            checked={!editHostelResident}
                            onChange={() => setEditHostelResident(false)}
                            className="text-neutral-700 dark:text-neutral-300"
                          />
                          <span>Day Scholar (Off-campus)</span>
                        </label>
                      </div>

                      {editHostelResident && (
                        <div className="grid grid-cols-3 gap-2">
                          <div>
                            <label className="block text-[11px] font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                              Hostel Block
                            </label>
                            <select
                              value={editHostelBlock}
                              onChange={(e) => setEditHostelBlock(e.target.value)}
                              className="w-full h-8 rounded border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 px-2 text-xs"
                            >
                              <option value="Cauvery Block A">Cauvery Block A (Boys)</option>
                              <option value="Ganga Block B">Ganga Block B (Girls)</option>
                              <option value="Yamuna Block C">Yamuna Block C (Boys)</option>
                              <option value="Godavari Block D">Godavari Block D (Girls)</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-[11px] font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                              Room No.
                            </label>
                            <input
                              type="text"
                              value={editRoomNo}
                              onChange={(e) => setEditRoomNo(e.target.value)}
                              placeholder="e.g. 202"
                              className="w-full h-8 rounded border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 px-2 text-xs"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                              Bed No.
                            </label>
                            <select
                              value={editBedNo}
                              onChange={(e) => setEditBedNo(e.target.value)}
                              className="w-full h-8 rounded border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 px-2 text-xs"
                            >
                              <option value="Bed 1">Bed 1</option>
                              <option value="Bed 2">Bed 2</option>
                              <option value="Bed 3">Bed 3</option>
                            </select>
                          </div>
                        </div>
                      )}

                      <div className="flex justify-end gap-2 pt-1">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setIsEditingHostel(false)}
                          className="h-7 text-xs"
                        >
                          Cancel
                        </Button>
                        <Button
                          size="sm"
                          onClick={handleSaveHostel}
                          className="h-7 text-xs bg-neutral-900 hover:bg-neutral-700 text-white dark:bg-neutral-800 dark:hover:bg-neutral-700"
                        >
                          Save Allocation
                        </Button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Financial Ledger & Manual Payment */}
                <div className="p-3.5 rounded-lg border border-neutral-200 dark:border-neutral-800 space-y-2">
                  <div className="flex justify-between items-center">
                    <p className="font-semibold text-neutral-900 dark:text-white">Fee Account</p>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono">
                        Due: {formatCurrency(selectedStudent.feesPending)}
                      </span>
                      {selectedStudent.feesPending > 0 && !isRecordingPayment && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setIsRecordingPayment(true)}
                          className="h-6 text-[11px] px-2 text-success-700 dark:text-success-400 border-success-200"
                        >
                          Record Payment
                        </Button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="p-2 rounded bg-neutral-50 dark:bg-neutral-800">
                      <p className="text-neutral-400 text-[10px]">Total fees</p>
                      <p className="font-semibold tabular-nums">
                        {formatCurrency(selectedStudent.feesTotal)}
                      </p>
                    </div>
                    <div className="p-2 rounded bg-success-50 dark:bg-success-950/30 text-success-700">
                      <p className="text-[10px]">Paid amount</p>
                      <p className="font-semibold tabular-nums">
                        {formatCurrency(selectedStudent.feesPaid)}
                      </p>
                    </div>
                    <div className="p-2 rounded bg-error-50 dark:bg-error-950/30 text-error-700">
                      <p className="text-[10px]">Pending amount</p>
                      <p className="font-semibold tabular-nums">
                        {formatCurrency(selectedStudent.feesPending)}
                      </p>
                    </div>
                  </div>

                  {/* Inline Manual Payment Input */}
                  {isRecordingPayment && (
                    <div className="p-3 rounded-md border border-success-200 dark:border-success-800 bg-success-50/20 dark:bg-success-950/20 space-y-2 mt-2">
                      <p className="font-medium text-neutral-900 dark:text-white text-xs">
                        Record Fee Payment
                      </p>
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          placeholder="Payment amount in ₹"
                          value={paymentAmount}
                          onChange={(e) => setPaymentAmount(e.target.value)}
                          className="h-8 text-xs font-mono"
                        />
                        <Button
                          size="sm"
                          onClick={handleRecordPayment}
                          className="h-8 text-xs bg-success-600 hover:bg-success-700 text-white whitespace-nowrap"
                        >
                          Confirm Payment
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setIsRecordingPayment(false)}
                          className="h-8 text-xs"
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <Button variant="outline" size="sm" onClick={() => setSelectedStudent(null)}>
                    Close
                  </Button>
                    <Button
                      size="sm"
                      onClick={() => {
                        toast.success(
                          `Fee reminder notification sent to ${selectedStudent.parentName}`
                        );
                      }}
                      className="bg-neutral-900 hover:bg-neutral-700 text-white dark:bg-neutral-800 dark:hover:bg-neutral-700"
                    >
                      Send Parent Reminder
                    </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}

        {/* FACULTY ATTENDANCE & BIOMETRIC LOG DIALOG */}
        {selectedTeacher && (
          <Dialog open={!!selectedTeacher} onOpenChange={() => setSelectedTeacher(null)}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <div className="flex items-center justify-between">
                  <Badge variant="default">Dept. of {selectedTeacher.department}</Badge>
                  <Badge
                    variant={
                      selectedTeacher.todayStatus === 'PRESENT'
                        ? 'success'
                        : selectedTeacher.todayStatus === 'ON_LEAVE'
                          ? 'warning'
                          : 'destructive'
                    }
                  >
                    {selectedTeacher.todayStatus === 'PRESENT'
                      ? `Present • ${selectedTeacher.checkInTime || '08:42 AM'}`
                      : selectedTeacher.todayStatus === 'ON_LEAVE'
                        ? 'On Leave'
                        : 'Absent'}
                  </Badge>
                </div>
                <DialogTitle className="text-xl font-bold mt-2">{selectedTeacher.name}</DialogTitle>
                <DialogDescription>
                  {selectedTeacher.designation} • Employee ID:{' '}
                  <span className="font-mono font-semibold">{selectedTeacher.employeeId}</span>
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 text-xs mt-3">
                {/* Attendance Summary */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                  <div className="p-3 rounded-lg border border-neutral-200 dark:border-neutral-800">
                    <p className="text-neutral-400 text-[10px]">Monthly attendance</p>
                    <p className="text-lg font-bold text-success-600 tabular-nums mt-0.5">
                      {selectedTeacher.attendanceRate}%
                    </p>
                  </div>
                  <div className="p-3 rounded-lg border border-neutral-200 dark:border-neutral-800">
                    <p className="text-neutral-400 text-[10px]">Working days present</p>
                    <p className="text-lg font-bold text-neutral-900 dark:text-white mt-0.5 tabular-nums">
                      {selectedTeacher.daysAttended} / {selectedTeacher.totalWorkingDays}
                    </p>
                  </div>
                  <div className="p-3 rounded-lg border border-neutral-200 dark:border-neutral-800">
                    <p className="text-neutral-400 text-[10px]">Today's punch-in</p>
                    <p className="text-lg font-bold text-neutral-900 dark:text-white mt-0.5 tabular-nums">
                      {selectedTeacher.checkInTime || '--'}
                    </p>
                  </div>
                  <div className="p-3 rounded-lg border border-neutral-200 dark:border-neutral-800">
                    <p className="text-neutral-400 text-[10px]">Casual leave balance</p>
                    <p className="text-lg font-bold text-neutral-900 dark:text-white mt-0.5 tabular-nums">
                      {selectedTeacher.leaveBalance?.casual ?? 8} days
                    </p>
                  </div>
                </div>

                {/* Assigned Courses & Workload */}
                <div className="p-3.5 rounded-lg border border-neutral-200 dark:border-neutral-800 space-y-2">
                  <p className="font-semibold text-neutral-900 dark:text-white">
                    Teaching workload & allocations
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-neutral-600 dark:text-neutral-400">
                    <div>
                      <span className="text-neutral-400">Assigned subjects:</span>{' '}
                      {selectedTeacher.assignedSubjects.join(', ')}
                    </div>
                    <div>
                      <span className="text-neutral-400">Weekly workload:</span>{' '}
                      {selectedTeacher.workloadHours} hrs / week
                    </div>
                    <div>
                      <span className="text-neutral-400">Assigned batches:</span>{' '}
                      {selectedTeacher.assignedClasses.join(', ')}
                    </div>
                    <div>
                      <span className="text-neutral-400">Official email:</span>{' '}
                      {selectedTeacher.email}
                    </div>
                  </div>
                </div>

                {/* Leave Balances */}
                <div className="p-3.5 rounded-lg border border-neutral-200 dark:border-neutral-800 space-y-2">
                  <p className="font-semibold text-neutral-900 dark:text-white">
                    Annual leave quota & balances
                  </p>
                  <div className="grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="p-2 rounded bg-neutral-50 dark:bg-neutral-800">
                      <p className="text-neutral-400 text-[10px]">Casual leave</p>
                      <p className="font-semibold tabular-nums mt-0.5">
                        {selectedTeacher.leaveBalance?.casual ?? 8} / 12 days
                      </p>
                    </div>
                    <div className="p-2 rounded bg-neutral-50 dark:bg-neutral-800">
                      <p className="text-neutral-400 text-[10px]">Sick leave</p>
                      <p className="font-semibold tabular-nums mt-0.5">
                        {selectedTeacher.leaveBalance?.sick ?? 5} / 6 days
                      </p>
                    </div>
                    <div className="p-2 rounded bg-neutral-50 dark:bg-neutral-800">
                      <p className="text-neutral-400 text-[10px]">Earned leave</p>
                      <p className="font-semibold tabular-nums mt-0.5">
                        {selectedTeacher.leaveBalance?.earned ?? 14} / 18 days
                      </p>
                    </div>
                  </div>
                </div>

                {/* Recent Daily Punch Log */}
                {selectedTeacher.monthlyLog && selectedTeacher.monthlyLog.length > 0 && (
                  <div className="p-3.5 rounded-lg border border-neutral-200 dark:border-neutral-800 space-y-2">
                    <p className="font-semibold text-neutral-900 dark:text-white">
                      Biometric punch-in log (last 10 days)
                    </p>
                    <div className="max-h-40 overflow-y-auto">
                      <table className="w-full text-left text-[11px]">
                        <thead>
                          <tr className="border-b text-neutral-400">
                            <th className="pb-1.5 font-medium">Date</th>
                            <th className="pb-1.5 font-medium">Day</th>
                            <th className="pb-1.5 font-medium">Punch in</th>
                            <th className="pb-1.5 font-medium">Punch out</th>
                            <th className="pb-1.5 font-medium text-right">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                          {selectedTeacher.monthlyLog.slice(-10).map((log, idx) => (
                            <tr key={idx}>
                              <td className="py-1.5 font-mono text-neutral-600 dark:text-neutral-400">
                                {log.date}
                              </td>
                              <td className="py-1.5 text-neutral-500">{log.day}</td>
                              <td className="py-1.5 font-mono tabular-nums">
                                {log.punchIn || '--'}
                              </td>
                              <td className="py-1.5 font-mono tabular-nums">
                                {log.punchOut || '--'}
                              </td>
                              <td className="py-1.5 text-right">
                                <span
                                  className={cn(
                                    'px-1.5 py-0.5 rounded text-[10px] font-semibold',
                                    log.status === 'PRESENT'
                                      ? 'bg-success-50 text-success-700 dark:bg-success-950/40'
                                      : log.status === 'ON_LEAVE'
                                        ? 'bg-warning-50 text-warning-700 dark:bg-warning-950/40'
                                        : 'bg-neutral-100 text-neutral-500'
                                  )}
                                >
                                  {log.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-2">
                  <Button variant="outline" size="sm" onClick={() => setSelectedTeacher(null)}>
                    Close
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => {
                      toast.success(
                        `Biometric punch verification approved for ${selectedTeacher.name}`
                      );
                      setSelectedTeacher(null);
                    }}
                    className="bg-neutral-900 hover:bg-neutral-700 text-white dark:bg-neutral-800 dark:hover:bg-neutral-700"
                  >
                    Verify Biometrics
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}

        {/* STUDENT ADMISSION & REGISTRATION DIALOG */}
        {isRegisterModalOpen && (
          <Dialog open={isRegisterModalOpen} onOpenChange={setIsRegisterModalOpen}>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-xl font-bold">
                  Register New Student Admission
                </DialogTitle>
                <DialogDescription>
                  Enter institutional admission details, academic batch placement, and hostel
                  accommodation.
                </DialogDescription>
              </DialogHeader>

              <form onSubmit={handleSubmitRegister} className="space-y-4 text-xs mt-2">
                {/* Section 1: Personal Info */}
                <div className="p-3.5 rounded-lg border border-neutral-200 dark:border-neutral-800 space-y-3">
                  <p className="font-semibold text-neutral-900 dark:text-white">
                    1. Student Personal Information
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                        Full Name *
                      </label>
                      <Input
                        required
                        placeholder="e.g. Ananya Sharma"
                        value={regName}
                        onChange={(e) => {
                          setRegName(e.target.value);
                          if (!regEmail || regEmail.includes('@student.campus.edu')) {
                            setRegEmail(
                              `${e.target.value.toLowerCase().replace(/\s+/g, '.')}${Math.floor(Math.random() * 90 + 10)}@student.campus.edu`
                            );
                          }
                        }}
                        className="h-8 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                        Official Campus Email *
                      </label>
                      <Input
                        type="email"
                        required
                        placeholder="student@student.campus.edu"
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        className="h-8 text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                        Student Mobile Phone *
                      </label>
                      <Input
                        type="tel"
                        required
                        placeholder="98XXXXXXXX"
                        value={regPhone}
                        onChange={(e) => setRegPhone(e.target.value)}
                        className="h-8 text-xs font-mono"
                      />
                    </div>
                  </div>
                </div>

                {/* Section 2: Academic Placement */}
                <div className="p-3.5 rounded-lg border border-neutral-200 dark:border-neutral-800 space-y-3">
                  <p className="font-semibold text-neutral-900 dark:text-white">
                    2. Academic Program & Batch Placement
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                        Institution *
                      </label>
                      <select
                        value={regCollegeId}
                        onChange={(e) => {
                          const cid = e.target.value as CollegeId;
                          setRegCollegeId(cid);
                          const def = COLLEGE_CATALOG[cid];
                          if (def && def.courses.length > 0) {
                            const firstCourse = def.courses[0];
                            setRegCourse(firstCourse);
                            const catalog = CAMPUS_COURSE_CATALOG.find(
                              (item) => item.course === firstCourse
                            );
                            if (catalog) {
                              setRegDepartment(catalog.department);
                              setRegFeesTotal(catalog.annualFee);
                              setRegFeesPaid(catalog.annualFee);
                              setRegEnrollmentNo(
                                `EN2026-${catalog.deptCode}-${regRollNo || '142'}`
                              );
                            }
                          }
                        }}
                        className="w-full h-8 rounded border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 px-2 text-xs font-semibold text-neutral-700 dark:text-neutral-300"
                      >
                        <option value="bdm-ayurveda">BDM (Ayurveda)</option>
                        <option value="nursing">Nursing College</option>
                        <option value="pharmacy">Pharmacy College</option>
                        <option value="veterinary">Veterinary College</option>
                        <option value="law">Law College</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                        Course
                      </label>
                      <select
                        value={regCourse}
                        onChange={(e) => {
                          const c = e.target.value as CampusCourse;
                          setRegCourse(c);
                          const catalog = CAMPUS_COURSE_CATALOG.find((item) => item.course === c);
                          if (catalog) {
                            setRegDepartment(catalog.department);
                            setRegFeesTotal(catalog.annualFee);
                            setRegFeesPaid(catalog.annualFee);
                            setRegEnrollmentNo(`EN2026-${catalog.deptCode}-${regRollNo || '142'}`);
                          }
                        }}
                        className="w-full h-8 rounded border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 px-2 text-xs font-medium"
                      >
                        {COLLEGE_CATALOG[regCollegeId].courses.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                        Department
                      </label>
                      <select
                        value={regDepartment}
                        onChange={(e) => {
                          const d = e.target.value as CampusDepartment;
                          setRegDepartment(d);
                          const catalog = CAMPUS_COURSE_CATALOG.find(
                            (item) => item.department === d
                          );
                          const deptCode = catalog?.deptCode || 'GEN';
                          setRegEnrollmentNo(`EN2026-${deptCode}-${regRollNo || '142'}`);
                        }}
                        className="w-full h-8 rounded border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 px-2 text-xs font-medium"
                      >
                        <option value="Nursing">Nursing</option>
                        <option value="Pharmacy">Pharmacy</option>
                        <option value="Veterinary">Veterinary</option>
                        <option value="Law">Law</option>
                        <option value="Management">Management</option>
                        <option value="Computer Applications">Computer Applications</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                        Admission Year
                      </label>
                      <select
                        value={regYear}
                        onChange={(e) => setRegYear(Number(e.target.value))}
                        className="w-full h-8 rounded border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 px-2 text-xs"
                      >
                        <option value={1}>Year 1 (Freshman)</option>
                        <option value={2}>Year 2</option>
                        <option value={3}>Year 3</option>
                        <option value={4}>Year 4</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                        Section
                      </label>
                      <select
                        value={regSection}
                        onChange={(e) => setRegSection(e.target.value as typeof regSection)}
                        className="w-full h-8 rounded border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 px-2 text-xs"
                      >
                        <option value="A">Section A</option>
                        <option value="B">Section B</option>
                        <option value="C">Section C</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="block text-[11px] font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                        Roll Number
                      </label>
                      <Input
                        value={regRollNo}
                        onChange={(e) => {
                          setRegRollNo(e.target.value);
                          setRegEnrollmentNo(`EN2026-${regDepartment}-${e.target.value}`);
                        }}
                        placeholder="e.g. 142"
                        className="h-8 text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                        Generated Enrollment No.
                      </label>
                      <Input
                        value={regEnrollmentNo}
                        onChange={(e) => setRegEnrollmentNo(e.target.value)}
                        className="h-8 text-xs font-mono bg-neutral-50 dark:bg-neutral-800"
                      />
                    </div>
                  </div>
                </div>

                {/* Section 3: Guardian Details */}
                <div className="p-3.5 rounded-lg border border-neutral-200 dark:border-neutral-800 space-y-3">
                  <p className="font-semibold text-neutral-900 dark:text-white">
                    3. Guardian & Emergency Contact
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                        Parent / Guardian Name *
                      </label>
                      <Input
                        required
                        placeholder="e.g. Ramesh Sharma"
                        value={regParentName}
                        onChange={(e) => setRegParentName(e.target.value)}
                        className="h-8 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                        Guardian Contact Phone *
                      </label>
                      <Input
                        type="tel"
                        required
                        placeholder="98XXXXXXXX"
                        value={regParentPhone}
                        onChange={(e) => setRegParentPhone(e.target.value)}
                        className="h-8 text-xs font-mono"
                      />
                    </div>
                  </div>
                </div>

                {/* Section 4: Hostel Allocation */}
                <div className="p-3.5 rounded-lg border border-neutral-200 dark:border-neutral-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-neutral-900 dark:text-white">
                      4. Hostel Residence Allocation
                    </p>
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-neutral-700 dark:text-neutral-300">
                      <input
                        type="checkbox"
                        checked={regHostelResident}
                        onChange={(e) => setRegHostelResident(e.target.checked)}
                        className="rounded border-neutral-300 text-neutral-900 dark:bg-neutral-800 dark:border-neutral-600"
                      />
                      <span>Assign Institutional Bed</span>
                    </label>
                  </div>
                </div>

                {regHostelResident ? (
                  <>
                    <div className="grid grid-cols-3 gap-2 p-2.5 rounded bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700">
                      <div>
                        <label className="block text-[11px] font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                          Hostel Block
                        </label>
                        <select
                          value={regHostelBlock}
                          onChange={(e) => setRegHostelBlock(e.target.value)}
                          className="w-full h-8 rounded border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 px-2 text-xs"
                        >
                          <option value="Cauvery Block A">Cauvery Block A (Boys)</option>
                          <option value="Ganga Block B">Ganga Block B (Girls)</option>
                          <option value="Yamuna Block C">Yamuna Block C (Boys)</option>
                          <option value="Godavari Block D">Godavari Block D (Girls)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                          Room No.
                        </label>
                        <Input
                          value={regRoomNo}
                          onChange={(e) => setRegRoomNo(e.target.value)}
                          placeholder="e.g. 204"
                          className="h-8 text-xs font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                          Bed No.
                        </label>
                        <select
                          value={regBedNo}
                          onChange={(e) => setRegBedNo(e.target.value)}
                          className="w-full h-8 rounded border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 px-2 text-xs"
                        >
                          <option value="Bed 1">Bed 1</option>
                          <option value="Bed 2">Bed 2</option>
                          <option value="Bed 3">Bed 3</option>
                        </select>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <p className="text-neutral-400 text-xs italic">
                      Student registered as Day Scholar (no room allocated).
                    </p>
                  </>
                )}
                {/* Section 5: Tuition & Fee Ledger */}
                <div className="p-3.5 rounded-lg border border-neutral-200 dark:border-neutral-800 space-y-3">
                  <p className="font-semibold text-neutral-900 dark:text-white">
                    5. Tuition & Fee Ledger
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                        Annual Fee (₹)
                      </label>
                      <Input
                        type="number"
                        value={regFeesTotal}
                        onChange={(e) => setRegFeesTotal(Number(e.target.value))}
                        className="h-8 text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                        Initial Paid Amount (₹)
                      </label>
                      <Input
                        type="number"
                        value={regFeesPaid}
                        onChange={(e) => setRegFeesPaid(Number(e.target.value))}
                        className="h-8 text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-neutral-600 dark:text-neutral-400 mb-1">
                        Calculated Status
                      </label>
                      <div className="h-8 flex items-center px-2 rounded border bg-neutral-50 dark:bg-neutral-800 text-xs font-semibold">
                        {regFeesPaid >= regFeesTotal ? (
                          <span className="text-success-600">PAID IN FULL</span>
                        ) : regFeesPaid > 0 ? (
                          <span className="text-warning-600">
                            PARTIAL (Due: {formatCurrency(regFeesTotal - regFeesPaid)})
                          </span>
                        ) : (
                          <span className="text-error-600">
                            PENDING (Due: {formatCurrency(regFeesTotal)})
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setIsRegisterModalOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    size="sm"
                    className="bg-neutral-900 hover:bg-neutral-700 text-white dark:bg-neutral-800 dark:hover:bg-neutral-700 gap-1.5"
                    disabled={addStudentMutation.isPending}
                  >
                    <Check className="h-4 w-4" />
                    <span>
                      {addStudentMutation.isPending ? 'Registering...' : 'Complete Admission'}
                    </span>
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </AdminLayout>
  );
}

export default function AdminDashboardPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 flex items-center justify-center p-8 text-neutral-400 text-sm">
          Loading institutional administration center...
        </div>
      }
    >
      <AdminDashboardContent />
    </React.Suspense>
  );
}
