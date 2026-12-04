'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { campusStore } from './client';
import { StudentRecord, CollegeId } from './seedData';

export function useInstitutionalMetrics(collegeId?: CollegeId | 'ALL') {
  return useQuery({
    queryKey: ['campus', 'metrics', collegeId || 'ALL'],
    queryFn: async () => {
      return campusStore.getMetrics(collegeId);
    },
    staleTime: 1000 * 60 * 5,
  });
}

export function useStudents(params: {
  search?: string;
  collegeId?: CollegeId | 'ALL';
  course?: string;
  department?: string;
  year?: number;
  section?: string;
  feeStatus?: string;
  lowAttendanceOnly?: boolean;
  page?: number;
  pageSize?: number;
}) {
  return useQuery({
    queryKey: ['campus', 'students', params],
    queryFn: async () => {
      return campusStore.getStudents(params);
    },
  });
}

export function useBatches(collegeId?: CollegeId | 'ALL') {
  return useQuery({
    queryKey: ['campus', 'batches', collegeId || 'ALL'],
    queryFn: async () => {
      return campusStore.getBatches(collegeId);
    },
    staleTime: 1000 * 60 * 5,
  });
}

export function useFaculty(collegeId?: CollegeId | 'ALL') {
  return useQuery({
    queryKey: ['campus', 'faculty', collegeId || 'ALL'],
    queryFn: async () => {
      return campusStore.getFaculty(collegeId);
    },
    staleTime: 1000 * 60 * 5,
  });
}

export function useGatePasses() {
  return useQuery({
    queryKey: ['campus', 'gatePasses'],
    queryFn: async () => {
      return campusStore.getGatePasses();
    },
  });
}

export function useGateMovementMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ passCode, action }: { passCode: string; action: 'EXIT' | 'ENTRY' }) => {
      const res = campusStore.recordGateMovement(passCode, action);
      if (!res.success) throw new Error(res.error);
      return res.pass;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campus', 'gatePasses'] });
      queryClient.invalidateQueries({ queryKey: ['campus', 'metrics'] });
    },
  });
}

export function useAddStudentMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (studentData: Omit<StudentRecord, 'id'>) => {
      return campusStore.addStudent(studentData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campus', 'students'] });
      queryClient.invalidateQueries({ queryKey: ['campus', 'metrics'] });
      queryClient.invalidateQueries({ queryKey: ['campus', 'batches'] });
    },
  });
}

export function useUpdateStudentMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      studentId,
      updates,
    }: {
      studentId: string;
      updates: Partial<StudentRecord>;
    }) => {
      const updated = campusStore.updateStudent(studentId, updates);
      if (!updated) throw new Error('Student not found');
      return updated;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campus', 'students'] });
      queryClient.invalidateQueries({ queryKey: ['campus', 'metrics'] });
      queryClient.invalidateQueries({ queryKey: ['campus', 'batches'] });
    },
  });
}
