'use client';

import * as React from 'react';
import { useSearchParams } from 'next/navigation';
import { cn } from '@/design/utils';
import { WardenLayout } from '@/components/layout';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  Badge,
  Button,
} from '@/design/components';
import {
  Building2,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Bed,
  DoorOpen,
  ArrowRight,
  UserCheck,
  Check,
  X,
  ScanLine,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useGatePasses } from '@/lib/api/useCampusData';
import { campusStore } from '@/lib/api/client';

function WardenDashboardContent() {
  const searchParams = useSearchParams();
  const tabFromUrl = searchParams.get('tab') as
    'overview' | 'approvals' | 'movements' | 'hostels' | null;
  const WARDEN_TABS = ['overview', 'approvals', 'movements', 'hostels'] as const;
  const { data: passes, refetch } = useGatePasses();
  const [activeTab, setActiveTab] = React.useState<
    'overview' | 'approvals' | 'movements' | 'hostels'
  >(tabFromUrl && WARDEN_TABS.includes(tabFromUrl) ? tabFromUrl : 'overview');

  React.useEffect(() => {
    if (tabFromUrl && WARDEN_TABS.includes(tabFromUrl)) setActiveTab(tabFromUrl);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tabFromUrl]);

  const pendingWardenPasses = passes?.filter((p) => p.wardenStatus === 'PENDING') ?? [];
  const outsideStudents =
    passes?.filter((p) => p.gateStatus === 'OUTSIDE' || p.gateStatus === 'OVERDUE') ?? [];

  const handleApprovePass = (passId: string) => {
    campusStore.approveGatePass(passId, 'warden');
    refetch();
    toast.success('Gate pass authorized by Warden! Scannable QR code generated.');
  };

  return (
    <WardenLayout>
      <div className="space-y-6 max-w-7xl mx-auto">
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-neutral-200 dark:border-neutral-800">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-50">
              Hostel Residence & Movement Control
            </h1>
            <p className="text-sm text-neutral-500 dark:text-neutral-400">
              Col. V. K. Rawat • Chief Warden • Cauvery (Block A) & Ganga (Block B) Hostels
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              onClick={() => {
                setActiveTab('approvals');
              }}
              className="text-white gap-1.5"
              style={{ backgroundColor: '#2563EB' }}
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Review Gate Passes ({pendingWardenPasses.length})</span>
            </Button>
          </div>
        </div>

        {/* Live Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-5">
              <p className="text-xs font-medium text-neutral-500">Total bed capacity</p>
              <p className="text-2xl font-bold text-neutral-900 dark:text-white mt-1 tabular-nums">
                850 beds
              </p>
              <p className="text-xs text-neutral-400 mt-1">Cauvery (450) • Ganga (400)</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <p className="text-xs font-medium text-neutral-500">Occupied beds</p>
              <p className="text-2xl font-bold text-brand-600 mt-1 tabular-nums">742 beds</p>
              <p className="text-xs text-neutral-400 mt-1">87.3% hostel occupancy rate</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <p className="text-xs font-medium text-neutral-500">Currently outside</p>
              <p className="text-2xl font-bold text-warning-600 mt-1 tabular-nums">
                {outsideStudents.length}
              </p>
              <p className="text-xs text-neutral-400 mt-1">Authorized on approved gate passes</p>
            </CardContent>
          </Card>

          <Card className="border-error-200 dark:border-error-900/50 bg-error-50/20">
            <CardContent className="p-5">
              <p className="text-xs font-semibold text-error-700">Overdue late returns</p>
              <p className="text-2xl font-bold text-error-700 mt-1 tabular-nums">1 student</p>
              <p className="text-xs text-error-600 mt-1">Kabir Patel (Room 112) • 45m late</p>
            </CardContent>
          </Card>
        </div>

        {/* Overdue Return Alert Banner */}
        <div className="p-4 rounded-xl border border-error-200 dark:border-error-900/50 bg-error-50/40 dark:bg-error-950/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-error-600 text-white flex items-center justify-center shrink-0">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <p className="font-bold text-sm text-error-800 dark:text-error-300">
                Security Alert: Student Overdue for Return
              </p>
              <p className="text-xs text-error-700 dark:text-error-400">
                Kabir Patel (EN2022-VET-088) • Cauvery Block A Room 112 • Expected by 09:30 PM (45
                mins overdue)
              </p>
            </div>
          </div>
          <Button
            size="sm"
            variant="destructive"
            onClick={() =>
              toast.success('SMS alert and call initiated to student & registered guardian')
            }
            className="text-xs"
          >
            Contact Guardian
          </Button>
        </div>

        {/* TAB: GATE PASS APPROVALS */}
        {activeTab === 'approvals' && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-bold">Step-2 Warden Authorization</CardTitle>
              <CardDescription>
                Gate passes reviewed and approved by parents awaiting warden departure authorization
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-xs">
                {passes?.map((pass) => (
                  <div
                    key={pass.id}
                    className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-sm text-neutral-900 dark:text-white">
                          {pass.studentName}
                        </span>
                        <span className="text-neutral-400">•</span>
                        <span className="font-mono text-neutral-500">{pass.enrollmentNo}</span>
                        <Badge variant="outline">
                          {pass.hostelBlock} Rm {pass.roomNo}
                        </Badge>
                      </div>

                      <p className="text-neutral-700 dark:text-neutral-300 font-medium">
                        Purpose: {pass.purpose}
                      </p>

                      <div className="flex items-center gap-4 text-neutral-500 text-[11px]">
                        <span>Departure: {pass.departureTime}</span>
                        <span>•</span>
                        <span>Expected Return: {pass.expectedReturn}</span>
                        <span>•</span>
                        <span className="text-success-600 font-semibold">
                          Parent: ✓ {pass.parentStatus}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {pass.wardenStatus === 'PENDING' ? (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => toast.error('Pass rejected')}
                            className="h-8 text-xs text-error-600 hover:bg-error-50"
                          >
                            Reject
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => handleApprovePass(pass.id)}
                            className="h-8 text-xs text-white"
                            style={{ backgroundColor: '#2563EB' }}
                          >
                            Authorize Pass
                          </Button>
                        </>
                      ) : (
                        <Badge variant="success" size="sm">
                          Warden Authorized
                        </Badge>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* TAB: LIVE MOVEMENTS */}
        {(activeTab === 'overview' || activeTab === 'movements') && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-bold">Campus Gate Movement Records</CardTitle>
              <CardDescription>
                Live entries recorded at Campus Main Gate 1 checkpoint
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="border rounded-lg overflow-hidden text-xs">
                <table className="w-full text-left">
                  <thead className="bg-neutral-50 dark:bg-neutral-800 border-b font-medium text-neutral-500">
                    <tr>
                      <th className="py-2.5 px-4 font-medium">Pass code</th>
                      <th className="py-2.5 px-4 font-medium">Student</th>
                      <th className="py-2.5 px-4 font-medium">Hostel / room</th>
                      <th className="py-2.5 px-4 font-medium">Exit timestamp</th>
                      <th className="py-2.5 px-4 font-medium">Return expected</th>
                      <th className="py-2.5 px-4 font-medium text-right">Gate status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                    {passes?.map((pass) => (
                      <tr key={pass.id}>
                        <td className="py-3 px-4 font-mono font-bold text-neutral-900 dark:text-white">
                          {pass.passCode}
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-semibold text-neutral-900 dark:text-white">
                            {pass.studentName}
                          </p>
                          <p className="text-[10px] text-neutral-500 font-mono">
                            {pass.enrollmentNo}
                          </p>
                        </td>
                        <td className="py-3 px-4 text-neutral-600 dark:text-neutral-400">
                          {pass.hostelBlock} - {pass.roomNo}
                        </td>
                        <td className="py-3 px-4 font-mono">
                          {pass.actualDeparture || 'Not exited yet'}
                        </td>
                        <td className="py-3 px-4 font-mono">{pass.expectedReturn}</td>
                        <td className="py-3 px-4 text-right">
                          <Badge
                            variant={
                              pass.gateStatus === 'OUTSIDE'
                                ? 'warning'
                                : pass.gateStatus === 'OVERDUE'
                                  ? 'destructive'
                                  : 'success'
                            }
                            size="sm"
                          >
                            {pass.gateStatus}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}

        {/* TAB: HOSTELS */}
        {activeTab === 'hostels' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <Badge variant="outline">Block A</Badge>
                  <span className="text-xs text-success-600 font-bold">92% Occupancy</span>
                </div>
                <CardTitle className="text-base font-bold mt-1">Cauvery Boys Hostel</CardTitle>
                <CardDescription>450 Total Beds • 414 Occupied • 36 Vacant Beds</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 text-xs">
                <div className="p-3 rounded-lg bg-neutral-50 dark:bg-neutral-800 flex justify-between">
                  <span>Floor 1: 108 / 112 Beds</span>
                  <span className="text-success-600 font-semibold">4 Vacant</span>
                </div>
                <div className="p-3 rounded-lg bg-neutral-50 dark:bg-neutral-800 flex justify-between">
                  <span>Floor 2: 104 / 112 Beds</span>
                  <span className="text-success-600 font-semibold">8 Vacant</span>
                </div>
                <div className="p-3 rounded-lg bg-neutral-50 dark:bg-neutral-800 flex justify-between">
                  <span>Floor 3: 102 / 112 Beds</span>
                  <span className="text-success-600 font-semibold">10 Vacant</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <Badge variant="outline">Block B</Badge>
                  <span className="text-xs text-success-600 font-bold">82% Occupancy</span>
                </div>
                <CardTitle className="text-base font-bold mt-1">Ganga Girls Hostel</CardTitle>
                <CardDescription>400 Total Beds • 328 Occupied • 72 Vacant Beds</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 text-xs">
                <div className="p-3 rounded-lg bg-neutral-50 dark:bg-neutral-800 flex justify-between">
                  <span>Floor 1: 90 / 100 Beds</span>
                  <span className="text-success-600 font-semibold">10 Vacant</span>
                </div>
                <div className="p-3 rounded-lg bg-neutral-50 dark:bg-neutral-800 flex justify-between">
                  <span>Floor 2: 82 / 100 Beds</span>
                  <span className="text-success-600 font-semibold">18 Vacant</span>
                </div>
                <div className="p-3 rounded-lg bg-neutral-50 dark:bg-neutral-800 flex justify-between">
                  <span>Floor 3: 78 / 100 Beds</span>
                  <span className="text-success-600 font-semibold">22 Vacant</span>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </WardenLayout>
  );
}

export default function WardenDashboardPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 flex items-center justify-center p-8 text-neutral-400 text-sm">
          Loading warden dashboard...
        </div>
      }
    >
      <WardenDashboardContent />
    </React.Suspense>
  );
}
