export type UserRole = 'admin' | 'teacher' | 'student' | 'warden' | 'parent' | 'gate';

export interface UserSession {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  roleLabel: string;
  avatar?: string;
  department?: string;
  designation?: string;
  enrollmentNo?: string;
  batch?: string;
  wardenBlock?: string;
  studentName?: string; // For parents
  redirectUrl: string;
}

export const DEMO_PERSONAS: Record<UserRole, UserSession> = {
  admin: {
    id: 'usr_admin_01',
    name: 'Dr. Rajesh Sharma',
    email: 'admin@campus.edu',
    phone: '9876543210',
    role: 'admin',
    roleLabel: 'Institutional Admin',
    designation: 'Director of Academic Affairs',
    department: 'Central Administration',
    redirectUrl: '/admin/dashboard',
  },
  teacher: {
    id: 'usr_teacher_01',
    name: 'Prof. Anita Desai',
    email: 'anita.desai@campus.edu',
    phone: '9876543211',
    role: 'teacher',
    roleLabel: 'Faculty / Teacher',
    designation: 'Associate Professor',
    department: 'Nursing',
    redirectUrl: '/teacher/dashboard',
  },
  student: {
    id: 'usr_student_01',
    name: 'Rohan Verma',
    email: 'rohan.v@student.campus.edu',
    phone: '9876543212',
    role: 'student',
    roleLabel: 'Student',
    enrollmentNo: 'EN2022-NUR-042',
    batch: 'B.Sc Nursing - 3rd Year (Section A)',
    department: 'Nursing',
    redirectUrl: '/student/dashboard',
  },
  warden: {
    id: 'usr_warden_01',
    name: 'Col. V. K. Rawat',
    email: 'warden.blocka@campus.edu',
    phone: '9876543213',
    role: 'warden',
    roleLabel: 'Hostel Warden',
    wardenBlock: 'Cauvery Hostel (Block A)',
    redirectUrl: '/warden/dashboard',
  },
  parent: {
    id: 'usr_parent_01',
    name: 'Mr. Ramesh Verma',
    email: 'ramesh.verma@gmail.com',
    phone: '9876543214',
    role: 'parent',
    roleLabel: 'Parent / Guardian',
    studentName: 'Rohan Verma (EN2022-NUR-042)',
    redirectUrl: '/parent/dashboard',
  },
  gate: {
    id: 'usr_gate_01',
    name: 'Officer Om Prakash',
    email: 'security.gate1@campus.edu',
    phone: '9876543215',
    role: 'gate',
    roleLabel: 'Gate Security',
    designation: 'Campus Main Gate 1',
    redirectUrl: '/gate/scan',
  },
};
