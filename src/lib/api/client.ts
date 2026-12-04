import {
  StudentRecord,
  TeacherRecord,
  BatchSummary,
  GatePassRecord,
  InstitutionalMetrics,
  CollegeId,
  CollegeBreakdownMetric,
  COLLEGE_CATALOG,
  CAMPUS_COURSE_CATALOG,
  generateSeedStudents,
  generateSeedFaculty,
  generateSeedGatePasses,
} from './seedData';

// Single in-memory repository simulating backend database
class CampusDataStore {
  private students: StudentRecord[];
  private faculty: TeacherRecord[];
  private gatePasses: GatePassRecord[];
  private cachedMetrics: Map<string, InstitutionalMetrics> = new Map();
  private cachedBatches: BatchSummary[] | null = null;

  constructor() {
    this.students = generateSeedStudents(2100);
    this.faculty = generateSeedFaculty();
    this.gatePasses = generateSeedGatePasses();
  }

  private computeCollegeBreakdowns(): CollegeBreakdownMetric[] {
    const collegeIds: CollegeId[] = ['bdm-ayurveda', 'nursing', 'pharmacy', 'veterinary', 'law'];
    return collegeIds.map((cid) => {
      const def = COLLEGE_CATALOG[cid];
      const collegeStudents = this.students.filter((s) => s.collegeId === cid);
      const activeStudents = collegeStudents.filter((s) => s.status === 'ACTIVE').length;
      const totalStudents = collegeStudents.length;
      const lowAttendanceCount = collegeStudents.filter((s) => s.lowAttendance).length;
      const feeDefaultersCount = collegeStudents.filter((s) => s.feeStatus !== 'PAID').length;
      const totalAtt =
        collegeStudents.length > 0
          ? Math.round(
              collegeStudents.reduce((acc, s) => acc + s.attendancePercentage, 0) /
                collegeStudents.length
            )
          : 85;
      const feesExpected = collegeStudents.reduce((acc, s) => acc + s.feesTotal, 0);
      const feesCollected = collegeStudents.reduce((acc, s) => acc + s.feesPaid, 0);
      const feesPending = feesExpected - feesCollected;
      const feeCollectionPercentage =
        feesExpected > 0 ? Number(((feesCollected / feesExpected) * 100).toFixed(1)) : 85;
      const totalFaculty = this.faculty.filter((f) => f.collegeId === cid).length;
      const totalCourses = def.courses.length;
      const totalBatches = this.getBatches(cid).length;

      return {
        collegeId: cid,
        name: def.name,
        shortName: def.shortName,
        fullName: def.fullName,
        code: def.code,
        principal: def.principal,
        totalStudents,
        activeStudents,
        attendanceRate: totalAtt,
        totalFaculty,
        totalCourses,
        totalBatches,
        feesExpected,
        feesCollected,
        feesPending,
        feeCollectionPercentage,
        hostelOccupancyRate: 88.2,
        lowAttendanceCount,
        feeDefaultersCount,
      };
    });
  }

  // Institutional Overview Metrics (consolidated or scoped by college)
  getMetrics(collegeId?: CollegeId | 'ALL'): InstitutionalMetrics {
    const cacheKey = collegeId || 'ALL';
    const cached = this.cachedMetrics.get(cacheKey);
    if (cached) {
      return cached;
    }

    const scopedStudents =
      collegeId && collegeId !== 'ALL'
        ? this.students.filter((s) => s.collegeId === collegeId)
        : this.students;

    const scopedFaculty =
      collegeId && collegeId !== 'ALL'
        ? this.faculty.filter((f) => f.collegeId === collegeId)
        : this.faculty;

    const totalStudents = scopedStudents.length;
    const activeStudents = scopedStudents.filter((s) => s.status === 'ACTIVE').length;
    const lowAttendanceList = scopedStudents.filter((s) => s.lowAttendance);
    const feeDefaulters = scopedStudents.filter((s) => s.feeStatus !== 'PAID');

    const totalFeesExpected = scopedStudents.reduce((acc, s) => acc + s.feesTotal, 0);
    const totalFeesCollected = scopedStudents.reduce((acc, s) => acc + s.feesPaid, 0);
    const totalOutstandingFees = totalFeesExpected - totalFeesCollected;

    const hostelResidents = scopedStudents.filter((s) => s.hostelResident);
    const hostelTotalBeds = collegeId && collegeId !== 'ALL' ? Math.round(1600 / 5) : 1600;
    const hostelOccupiedBeds = hostelResidents.length;
    const hostelVacantBeds = Math.max(0, hostelTotalBeds - hostelOccupiedBeds);

    const outsidePasses = this.gatePasses.filter(
      (g) => g.gateStatus === 'OUTSIDE' || g.gateStatus === 'OVERDUE'
    );

    const totalTeachers = scopedFaculty.length;
    const presentTeachers = scopedFaculty.filter((f) => f.todayStatus === 'PRESENT').length;
    const onLeaveTeachers = scopedFaculty.filter((f) => f.todayStatus === 'ON_LEAVE').length;
    const absentTeachers = scopedFaculty.filter((f) => f.todayStatus === 'ABSENT').length;
    const avgFacultyAttendance =
      totalTeachers > 0
        ? Number(
            (scopedFaculty.reduce((acc, f) => acc + f.attendanceRate, 0) / totalTeachers).toFixed(1)
          )
        : 95.0;

    const overallAttendanceRate =
      totalStudents > 0
        ? Number(
            (
              scopedStudents.reduce((acc, s) => acc + s.attendancePercentage, 0) / totalStudents
            ).toFixed(1)
          )
        : 84.8;

    const todayPresentCount = Math.round((totalStudents * overallAttendanceRate) / 100);
    const todayAbsentCount = Math.max(0, totalStudents - todayPresentCount);

    const collegeBreakdowns = this.computeCollegeBreakdowns();

    const metrics: InstitutionalMetrics = {
      societyName: 'Amarjeet Education Society',
      totalStudents,
      activeStudents,
      totalTeachers: collegeId && collegeId !== 'ALL' ? totalTeachers : 112,
      totalCourses:
        collegeId && collegeId !== 'ALL' ? COLLEGE_CATALOG[collegeId].courses.length : 13,
      totalDepartments: collegeId && collegeId !== 'ALL' ? 1 : 5,
      totalBatches: this.getBatches(collegeId).length,
      overallAttendanceRate,
      todayPresentCount,
      todayAbsentCount,
      todayAttendancePercent: overallAttendanceRate,
      totalFeesExpected,
      totalFeesCollected,
      totalOutstandingFees,
      feeCollectionPercentage:
        totalFeesExpected > 0
          ? Number(((totalFeesCollected / totalFeesExpected) * 100).toFixed(1))
          : 83.4,
      hostelTotalBeds,
      hostelOccupiedBeds,
      hostelVacantBeds,
      hostelOccupancyRate: Number(((hostelOccupiedBeds / hostelTotalBeds) * 100).toFixed(1)),
      studentsCurrentlyOutside: outsidePasses.length,
      facultyMetrics: {
        total: totalTeachers,
        presentToday: presentTeachers,
        onLeaveToday: onLeaveTeachers,
        absentToday: absentTeachers,
        averageAttendance: avgFacultyAttendance,
      },
      pendingActions: {
        lowAttendanceCount: lowAttendanceList.length,
        feeDefaultersCount: feeDefaulters.length,
        pendingGatePasses: this.gatePasses.filter((g) => g.wardenStatus === 'PENDING').length,
        pendingMarksApproval: 7,
        unsubmittedAttendanceClasses: 3,
        pendingLeaveRequests: 4,
      },
      collegeBreakdowns,
    };

    this.cachedMetrics.set(cacheKey, metrics);
    return metrics;
  }

  // Student Directory with filters, pagination, and search
  addStudent(studentData: Omit<StudentRecord, 'id'>): StudentRecord {
    const id = `std_${String(this.students.length + 1).padStart(4, '0')}`;
    const feesPending = Math.max(0, studentData.feesTotal - studentData.feesPaid);
    const feeStatus = feesPending === 0 ? 'PAID' : studentData.feesPaid > 0 ? 'PARTIAL' : 'PENDING';
    const lowAttendance = studentData.attendancePercentage < 75;

    const newStudent: StudentRecord = {
      ...studentData,
      id,
      feesPending,
      feeStatus,
      lowAttendance,
    };

    // Add to beginning of array so newly registered students appear immediately
    this.students.unshift(newStudent);
    this.cachedMetrics.clear();
    this.cachedBatches = null;
    return newStudent;
  }

  updateStudent(studentId: string, updates: Partial<StudentRecord>): StudentRecord | null {
    const index = this.students.findIndex((s) => s.id === studentId);
    if (index === -1) return null;

    const existing = this.students[index];
    const updated: StudentRecord = {
      ...existing,
      ...updates,
    };

    if (updates.feesTotal !== undefined || updates.feesPaid !== undefined) {
      updated.feesPending = Math.max(0, updated.feesTotal - updated.feesPaid);
      updated.feeStatus =
        updated.feesPending === 0 ? 'PAID' : updated.feesPaid > 0 ? 'PARTIAL' : 'PENDING';
    }

    if (updates.attendancePercentage !== undefined) {
      updated.lowAttendance = updated.attendancePercentage < 75;
    }

    this.students[index] = updated;
    this.cachedMetrics.clear();
    this.cachedBatches = null;
    return updated;
  }

  getStudents(params?: {
    search?: string;
    collegeId?: CollegeId | 'ALL';
    course?: string;
    department?: string;
    year?: number;
    section?: string;
    status?: string;
    feeStatus?: string;
    lowAttendanceOnly?: boolean;
    page?: number;
    pageSize?: number;
  }): {
    data: StudentRecord[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  } {
    let filtered = [...this.students];

    if (params?.collegeId && params.collegeId !== 'ALL') {
      filtered = filtered.filter((s) => s.collegeId === params.collegeId);
    }

    if (params?.search) {
      const q = params.search.toLowerCase().trim();
      filtered = filtered.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.enrollmentNo.toLowerCase().includes(q) ||
          s.rollNo.includes(q) ||
          s.email.toLowerCase().includes(q)
      );
    }

    if (params?.course && params.course !== 'ALL') {
      filtered = filtered.filter((s) => s.course === params.course);
    }

    if (params?.department && params.department !== 'ALL') {
      filtered = filtered.filter((s) => s.department === params.department);
    }

    if (params?.year && params.year !== 0) {
      filtered = filtered.filter((s) => s.year === params.year);
    }

    if (params?.section && params.section !== 'ALL') {
      filtered = filtered.filter((s) => s.section === params.section);
    }

    if (params?.feeStatus && params.feeStatus !== 'ALL') {
      filtered = filtered.filter((s) => s.feeStatus === params.feeStatus);
    }

    if (params?.lowAttendanceOnly) {
      filtered = filtered.filter((s) => s.lowAttendance);
    }

    const total = filtered.length;
    const page = Math.max(1, params?.page || 1);
    const pageSize = Math.max(1, params?.pageSize || 10);
    const start = (page - 1) * pageSize;
    const data = filtered.slice(start, start + pageSize);

    return {
      data,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }

  // Batch-Wise Summaries
  getBatches(collegeId?: CollegeId | 'ALL'): BatchSummary[] {
    if (!this.cachedBatches) {
      const batches: BatchSummary[] = [];

      for (const item of CAMPUS_COURSE_CATALOG) {
        for (let y = 1; y <= item.durationYears; y++) {
          const batchStudents = this.students.filter(
            (s) => s.course === item.course && s.year === y
          );
          const lowAttendance = batchStudents.filter((s) => s.lowAttendance).length;
          const feePending = batchStudents.filter((s) => s.feeStatus !== 'PAID').length;
          const avgAtt =
            batchStudents.length > 0
              ? Math.round(
                  batchStudents.reduce((acc, s) => acc + s.attendancePercentage, 0) /
                    batchStudents.length
                )
              : 85;

          batches.push({
            batchId: `B-${item.deptCode}-${item.course.replace(/[^a-zA-Z0-9]/g, '')}-Y${y}`,
            name: `${item.course} (Year ${y})`,
            course: item.course,
            department: item.department,
            collegeId: item.collegeId,
            collegeName: item.collegeName,
            year: y,
            semester: (y - 1) * 2 + 1,
            section: 'Section A & B',
            totalStudents: batchStudents.length,
            avgAttendance: avgAtt,
            lowAttendanceCount: lowAttendance,
            feePendingCount: feePending,
            assignedFaculty: `Faculty of ${item.collegeName} Coordinator`,
            avgCgpa: 7.82,
          });
        }
      }
      this.cachedBatches = batches;
    }

    if (collegeId && collegeId !== 'ALL') {
      return this.cachedBatches.filter((b) => b.collegeId === collegeId);
    }
    return this.cachedBatches;
  }

  // Faculty Records
  getFaculty(collegeId?: CollegeId | 'ALL'): TeacherRecord[] {
    if (collegeId && collegeId !== 'ALL') {
      return this.faculty.filter((f) => f.collegeId === collegeId);
    }
    return this.faculty;
  }

  // Gate Passes
  getGatePasses(): GatePassRecord[] {
    return this.gatePasses;
  }

  approveGatePass(passId: string, role: 'warden' | 'parent') {
    const pass = this.gatePasses.find((p) => p.id === passId);
    if (!pass) return null;
    if (role === 'warden') pass.wardenStatus = 'APPROVED';
    if (role === 'parent') pass.parentStatus = 'APPROVED';
    this.cachedMetrics.clear(); // Invalidate
    return pass;
  }

  recordGateMovement(passCode: string, action: 'EXIT' | 'ENTRY') {
    const pass = this.gatePasses.find((p) => p.passCode === passCode);
    if (!pass) return { success: false, error: 'Invalid Pass Code' };
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    if (action === 'EXIT') {
      pass.actualDeparture = now;
      pass.gateStatus = 'OUTSIDE';
    } else {
      pass.actualReturn = now;
      pass.gateStatus = 'RETURNED';
    }
    this.cachedMetrics.clear(); // Invalidate
    return { success: true, pass };
  }
}

// Global singleton instance
export const campusStore = new CampusDataStore();
