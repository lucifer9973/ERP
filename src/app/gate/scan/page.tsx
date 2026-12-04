'use client';

import * as React from 'react';
import { useSearchParams } from 'next/navigation';
import { cn } from '@/design/utils';
import { GateSecurityLayout } from '@/components/layout';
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
  ScanLine,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  User,
  Building2,
  History,
  QrCode,
  ArrowRight,
  ArrowLeft,
  Check,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useGatePasses, useGateMovementMutation } from '@/lib/api/useCampusData';
import { GatePassRecord } from '@/lib/api/seedData';

function GateScanContent() {
  const searchParams = useSearchParams();
  const tabFromUrl = searchParams.get('tab') as 'scan' | 'log' | null;
  const [activeTab, setActiveTab] = React.useState<'scan' | 'log'>(
    tabFromUrl === 'log' ? 'log' : 'scan'
  );

  React.useEffect(() => {
    if (tabFromUrl === 'log') setActiveTab('log');
    else setActiveTab('scan');
  }, [tabFromUrl]);

  const { data: passes, refetch } = useGatePasses();
  const movementMutation = useGateMovementMutation();
  const [passInput, setPassInput] = React.useState('GP-2026-8812');
  const [verifiedPass, setVerifiedPass] = React.useState<GatePassRecord | null>(null);

  const handleVerifyPass = (codeToVerify?: string) => {
    const targetCode = (codeToVerify || passInput).trim();
    const found = passes?.find((p) => p.passCode.toLowerCase() === targetCode.toLowerCase());

    if (!found) {
      toast.error(`No pass found matching ${targetCode}`);
      setVerifiedPass(null);
      return;
    }

    if (found.parentStatus !== 'APPROVED' || found.wardenStatus !== 'APPROVED') {
      toast.error('Pass is not fully authorized! Requires both Parent and Warden approvals.');
      setVerifiedPass(found);
      return;
    }

    setVerifiedPass(found);
    toast.success(`Pass ${found.passCode} verified for ${found.studentName}`);
  };

  const handleRecordMovement = async (action: 'EXIT' | 'ENTRY') => {
    if (!verifiedPass) return;
    try {
      await movementMutation.mutateAsync({ passCode: verifiedPass.passCode, action });
      await refetch();
      toast.success(
        action === 'EXIT'
          ? `Recorded DEPARTURE for ${verifiedPass.studentName}`
          : `Recorded RETURN for ${verifiedPass.studentName}`
      );
      // Refresh verified pass
      const updated = passes?.find((p) => p.passCode === verifiedPass.passCode);
      if (updated) setVerifiedPass({ ...updated });
    } catch {
      toast.error('Failed to record movement');
    }
  };

  return (
    <GateSecurityLayout>
      <div className="space-y-6 max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-neutral-200 dark:border-neutral-800">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-50">
              Campus Gate Security Checkpoint
            </h1>
            <p className="text-sm text-neutral-500 dark:text-neutral-400">
              Officer Om Prakash • Campus Main Gate 1 • Scan or enter approved gate passes
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="font-mono">
              Live Checkpoint Active
            </Badge>
          </div>
        </div>

        {/* Quick Passcode Entry & Scanner */}
        {activeTab === 'scan' && (
          <Card className="border-red-200 dark:border-red-900/50 bg-red-50/10 shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ScanLine className="h-5 w-5" style={{ color: '#DC2626' }} />
                  <CardTitle className="text-base font-bold">Scan or Enter Gate Pass</CardTitle>
                </div>
                <Badge variant="destructive" size="sm">
                  Gate 1 Camera Ready
                </Badge>
              </div>
              <CardDescription>
                Scan the student's mobile QR code or enter their pass number to verify identity and
                record movement
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Enter Pass Code (e.g. GP-2026-8812)"
                  value={passInput}
                  onChange={(e) => setPassInput(e.target.value)}
                  className="flex-1 h-10 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 px-3 font-mono text-sm font-semibold text-neutral-900 dark:text-white uppercase tracking-wider focus:outline-none focus:ring-2 focus:ring-red-500"
                />
                <Button
                  onClick={() => handleVerifyPass()}
                  className="text-white h-10 px-5 gap-1.5"
                  style={{ backgroundColor: '#DC2626' }}
                >
                  <ScanLine className="h-4 w-4" />
                  <span>Verify Pass</span>
                </Button>
              </div>

              {/* Quick Demo Pre-filled buttons */}
              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                <span className="text-neutral-500">Test Gate Passes:</span>
                {passes?.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setPassInput(p.passCode);
                      handleVerifyPass(p.passCode);
                    }}
                    className="px-2.5 py-1 rounded border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 font-mono text-[11px] font-semibold"
                  >
                    {p.passCode} ({p.studentName.split(' ')[0]})
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Verification Result Card */}
        {activeTab === 'scan' && verifiedPass && (
          <Card
            className={cn(
              'border-2 shadow-sm transition-all',
              verifiedPass.parentStatus === 'APPROVED' && verifiedPass.wardenStatus === 'APPROVED'
                ? 'border-success-500 bg-success-50/10'
                : 'border-error-500 bg-error-50/10'
            )}
          >
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-success-600" />
                  <CardTitle className="text-base font-bold text-success-700 dark:text-success-400">
                    Gate Pass Authorized & Valid
                  </CardTitle>
                </div>
                <Badge
                  variant={verifiedPass.gateStatus === 'OUTSIDE' ? 'warning' : 'success'}
                  size="sm"
                >
                  Current Status: {verifiedPass.gateStatus}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-xs">
                <div className="space-y-1">
                  <p className="text-neutral-400 text-[10px] font-medium">Student identification</p>
                  <p className="text-sm font-bold text-neutral-900 dark:text-white">
                    {verifiedPass.studentName}
                  </p>
                  <p className="font-mono text-neutral-500">{verifiedPass.enrollmentNo}</p>
                  <p className="text-neutral-600 dark:text-neutral-400">
                    {verifiedPass.hostelBlock} • Room {verifiedPass.roomNo}
                  </p>
                </div>

                <div className="space-y-1">
                  <p className="text-neutral-400 text-[10px] font-medium">Movement schedule</p>
                  <p className="font-semibold text-neutral-800 dark:text-neutral-200">
                    Purpose: {verifiedPass.purpose}
                  </p>
                  <p className="text-neutral-500">Departure: {verifiedPass.departureTime}</p>
                  <p className="text-neutral-500">Expected return: {verifiedPass.expectedReturn}</p>
                </div>

                <div className="space-y-1">
                  <p className="text-neutral-400 text-[10px] font-medium">Approval hierarchy</p>
                  <p className="text-success-600 font-semibold">
                    1. Parent: ✓ {verifiedPass.parentStatus}
                  </p>
                  <p className="text-success-600 font-semibold">
                    2. Warden: ✓ {verifiedPass.wardenStatus}
                  </p>
                  <p className="text-neutral-500 font-mono">
                    Exit: {verifiedPass.actualDeparture || 'Pending'}
                  </p>
                </div>
              </div>

              {/* Action Buttons to Record Movement */}
              <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                <Button
                  onClick={() => handleRecordMovement('EXIT')}
                  className="bg-brand-600 hover:bg-brand-700 text-white gap-1.5 h-10 px-5"
                >
                  <ArrowRight className="h-4 w-4" />
                  <span>Record Departure (Exit Campus)</span>
                </Button>
                <Button
                  onClick={() => handleRecordMovement('ENTRY')}
                  className="bg-success-600 hover:bg-success-700 text-white gap-1.5 h-10 px-5"
                >
                  <Check className="h-4 w-4" />
                  <span>Record Return (Enter Campus)</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Recent Gate Activity Log */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-bold">Recent Checkpoint Activity</CardTitle>
            <CardDescription>Movement history recorded at Main Gate 1</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="border rounded-lg overflow-hidden text-xs">
              <table className="w-full text-left">
                <thead className="bg-neutral-50 dark:bg-neutral-800 border-b font-medium text-neutral-500">
                  <tr>
                    <th className="py-2.5 px-4 font-medium">Pass code</th>
                    <th className="py-2.5 px-4 font-medium">Student</th>
                    <th className="py-2.5 px-4 font-medium">Hostel / room</th>
                    <th className="py-2.5 px-4 font-medium">Departure time</th>
                    <th className="py-2.5 px-4 font-medium">Return expected</th>
                    <th className="py-2.5 px-4 font-medium text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                  {passes?.map((p) => (
                    <tr key={p.id}>
                      <td className="py-3 px-4 font-mono font-bold text-neutral-900 dark:text-white">
                        {p.passCode}
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-semibold text-neutral-900 dark:text-white">
                          {p.studentName}
                        </p>
                        <p className="text-[10px] text-neutral-500 font-mono">{p.enrollmentNo}</p>
                      </td>
                      <td className="py-3 px-4 text-neutral-500">
                        {p.hostelBlock} {p.roomNo}
                      </td>
                      <td className="py-3 px-4 font-mono">{p.actualDeparture || '—'}</td>
                      <td className="py-3 px-4 font-mono">{p.expectedReturn}</td>
                      <td className="py-3 px-4 text-right">
                        <Badge
                          variant={
                            p.gateStatus === 'OUTSIDE'
                              ? 'warning'
                              : p.gateStatus === 'OVERDUE'
                                ? 'destructive'
                                : 'success'
                          }
                          size="sm"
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
    </GateSecurityLayout>
  );
}

export default function GateScanPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 flex items-center justify-center p-8 text-neutral-400 text-sm">
          Loading gate scanner...
        </div>
      }
    >
      <GateScanContent />
    </React.Suspense>
  );
}
