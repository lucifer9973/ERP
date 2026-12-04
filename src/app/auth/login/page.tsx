'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  Button,
  Input,
} from '@/design/components';
import { FormField } from '@/design/composed';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { cn } from '@/design/utils';
import {
  Mail,
  Lock,
  Smartphone,
  Eye,
  EyeOff,
  GraduationCap,
  Shield,
  BookOpen,
  User,
  Home,
  Users,
  ScanLine,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { DEMO_PERSONAS, UserRole } from '@/lib/auth/types';
import { setStoredSession } from '@/lib/auth/authStore';

const loginSchema = z
  .object({
    loginType: z.enum(['password', 'otp']),
    email: z.string().email('Invalid email address').optional(),
    phone: z.string().min(10, 'Phone number must be at least 10 digits').optional(),
    password: z.string().min(6, 'Password must be at least 6 characters').optional(),
    otp: z.string().length(6, 'OTP must be 6 digits').optional(),
  })
  .refine(
    (data) => {
      if (data.loginType === 'password') {
        return !!(data.email && data.password);
      }
      return !!(data.phone && data.otp);
    },
    {
      message: 'Please fill in all required fields',
      path: ['email'],
    }
  );

type LoginFormData = z.infer<typeof loginSchema>;

const PERSONA_CONFIG: Array<{
  role: UserRole;
  title: string;
  name: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    role: 'admin',
    title: 'Admin',
    name: DEMO_PERSONAS.admin.name,
    subtitle: 'Institutional Overview',
    icon: Shield,
  },
  {
    role: 'teacher',
    title: 'Teacher',
    name: DEMO_PERSONAS.teacher.name,
    subtitle: 'Attendance & Marks',
    icon: BookOpen,
  },
  {
    role: 'student',
    title: 'Student',
    name: DEMO_PERSONAS.student.name,
    subtitle: 'Academics & Hostel',
    icon: User,
  },
  {
    role: 'warden',
    title: 'Warden',
    name: DEMO_PERSONAS.warden.name,
    subtitle: 'Hostel & Movements',
    icon: Home,
  },
  {
    role: 'parent',
    title: 'Parent',
    name: DEMO_PERSONAS.parent.name,
    subtitle: 'Monitoring & Gate Pass',
    icon: Users,
  },
  {
    role: 'gate',
    title: 'Security',
    name: DEMO_PERSONAS.gate.name,
    subtitle: 'Gate Pass QR Scanner',
    icon: ScanLine,
  },
];

export default function LoginPage() {
  const router = useRouter();
  const [loginType, setLoginType] = React.useState<'password' | 'otp'>('password');
  const [showPassword, setShowPassword] = React.useState(false);
  const [otpSent, setOtpSent] = React.useState(false);
  const [otpTimer, setOtpTimer] = React.useState(60);
  const [switchingRole, setSwitchingRole] = React.useState<UserRole | null>(null);

  const {
    control,
    handleSubmit,
    setValue,
    formState: { isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { loginType: 'password', email: 'admin@campus.edu', password: 'password123' },
  });

  React.useEffect(() => {
    if (otpSent && otpTimer > 0) {
      const timer = setInterval(() => setOtpTimer((t) => t - 1), 1000);
      return () => clearInterval(timer);
    }
  }, [otpSent, otpTimer]);

  const handleLoginTypeChange = (type: 'password' | 'otp') => {
    setLoginType(type);
    setValue('loginType', type);
    setOtpSent(false);
    setOtpTimer(60);
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setOtpSent(true);
    setOtpTimer(60);
    toast.success('OTP 123456 sent to registered mobile number');
    setValue('otp', '123456');
  };

  const handleDirectPersonaLogin = (role: UserRole) => {
    setSwitchingRole(role);
    const persona = DEMO_PERSONAS[role];
    setStoredSession(persona);
    toast.success(`Logged in as ${persona.name} (${persona.roleLabel})`);
    setTimeout(() => {
      router.push(persona.redirectUrl);
    }, 200);
  };

  const onSubmit = async (data: LoginFormData) => {
    try {
      const matched = Object.values(DEMO_PERSONAS).find(
        (p) => p.email.toLowerCase() === (data.email ?? '').toLowerCase()
      );
      const persona = matched ?? DEMO_PERSONAS.admin;
      setStoredSession(persona);
      toast.success(`Signed in as ${persona.name} (${persona.roleLabel})`);
      router.push(persona.redirectUrl);
    } catch {
      toast.error('Invalid credentials. Please try again.');
    }
  };

  return (
<div className="auth-login min-h-screen bg-neutral-50 dark:bg-neutral-950 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl w-full mx-auto space-y-8">
        {/* Brand Header */}
        <div className="text-center">
          <div className="inline-flex items-center justify-center h-20 w-20 rounded-2xl bg-neutral-900 dark:bg-neutral-100 mb-4 border border-neutral-200 dark:border-neutral-800">
            <GraduationCap className="h-10 w-10 text-white" />
          </div>
          <div className="flex items-center justify-center gap-2 mb-2.5">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-800 dark:text-neutral-200 text-xs font-bold shadow-sm">
              <Sparkles className="h-3.5 w-3.5 text-neutral-500" />
              <span>Amarjeet Education Society</span>
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-neutral-900 dark:text-neutral-50">
            Campus Management ERP
          </h1>
          <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400 max-w-xl mx-auto">
            Unified governance across 5 constituent professional institutions
          </p>
          <div className="flex items-center justify-center flex-wrap gap-2 mt-4 text-xs">
            <span className="px-3 py-1 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-700 font-medium">
              BDM (Ayurveda)
            </span>
            <span className="px-3 py-1 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-700 font-medium">
              Nursing College
            </span>
            <span className="px-3 py-1 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-700 font-medium">
              Pharmacy College
            </span>
            <span className="px-3 py-1 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-700 font-medium">
              Veterinary College
            </span>
            <span className="px-3 py-1 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-700 font-medium">
              Law College
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Quick Demo Personas (One-Click Testing) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="border border-neutral-200/90 dark:border-neutral-800 rounded-2xl bg-white/95 dark:bg-neutral-900/95 backdrop-blur-sm p-5 shadow-sm">
              <div className="flex items-center justify-between pb-3 border-b border-neutral-100 dark:border-neutral-800 mb-3">
                <span className="text-xs font-bold text-neutral-800 dark:text-neutral-200">
                  Quick Persona Access
                </span>
                <span className="text-[11px] text-neutral-700 dark:text-neutral-300 font-bold bg-neutral-100 dark:bg-neutral-800 px-2.5 py-0.5 rounded-full border border-neutral-200/70">
                  1-Click Sign In
                </span>
              </div>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mb-3.5">
                Select any stakeholder role to preview their dedicated portal and workflows instantly:
              </p>

              <div className="grid grid-cols-1 gap-2.5">
                {PERSONA_CONFIG.map((p) => {
                  const Icon = p.icon;
                  const isPending = switchingRole === p.role;
                  return (
                    <button
                      key={p.role}
                      type="button"
                      id={`demo-login-${p.role}-btn`}
                      data-testid={`demo-login-${p.role}`}
                      disabled={isPending}
                      onClick={() => handleDirectPersonaLogin(p.role)}
                      className={cn(
                        'w-full flex items-center justify-between p-3 rounded-xl border text-left transition-all duration-150 cursor-pointer group',
                        'hover:border-neutral-400 dark:hover:border-neutral-600 hover:shadow-xs hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-neutral-900 dark:focus:ring-neutral-100',
                        'bg-white dark:bg-neutral-900 border-neutral-200/80 dark:border-neutral-800'
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform"
                          style={{ backgroundColor: 'hsl(220 14% 96%)', color: 'hsl(220 14% 20%)' }}
                        >
                          <Icon className="h-5 w-5 text-neutral-700 dark:text-neutral-300" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-neutral-900 dark:text-neutral-100 group-hover:text-neutral-900 dark:group-hover:text-neutral-100 transition-colors">
                              {p.title}
                            </span>
                            <span
                              className="text-[10px] font-bold px-1.5 py-0.5 rounded capitalize bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300"
                            >
                              {p.role}
                            </span>
                          </div>
                          <p className="text-xs text-neutral-500 dark:text-neutral-400">
                            {p.name} • {p.subtitle}
                          </p>
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 text-neutral-400 group-hover:text-neutral-700 dark:group-hover:text-neutral-200 group-hover:translate-x-1 transition-all shrink-0" />
                    </button>
                  );
                })}
              </div>

              <div className="pt-3.5 mt-3 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between text-[11px] text-neutral-500 font-semibold">
                <span>5 Autonomous Institutions</span>
                <span className="text-neutral-700 dark:text-neutral-300">2,100 Scholars</span>
              </div>
            </div>
          </div>

          {/* Regular Login Form */}
          <div className="lg:col-span-7">
            <Card className="shadow-sm border-neutral-200/90 dark:border-neutral-800 rounded-2xl bg-white/95 dark:bg-neutral-900/95 backdrop-blur-sm">
              <CardHeader className="space-y-1">
                <CardTitle className="text-xl">Sign In to Account</CardTitle>
                <CardDescription>
                  Enter institutional credentials or OTP to authenticate
                </CardDescription>
              </CardHeader>
              <CardContent>
                {/* Method Tabs */}
                <div
                  className="flex rounded-lg bg-neutral-100 dark:bg-neutral-800 p-1 mb-6"
                  role="tablist"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={loginType === 'password'}
                    onClick={() => handleLoginTypeChange('password')}
                    className={cn(
                      'flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors',
                      loginType === 'password'
                        ? 'bg-white dark:bg-neutral-900 shadow-sm text-neutral-900 dark:text-white'
                        : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-900'
                    )}
                  >
                    Password Login
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={loginType === 'otp'}
                    onClick={() => handleLoginTypeChange('otp')}
                    className={cn(
                      'flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors',
                      loginType === 'otp'
                        ? 'bg-white dark:bg-neutral-900 shadow-sm text-neutral-900 dark:text-white'
                        : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-900'
                    )}
                  >
                    Mobile OTP Login
                  </button>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  {loginType === 'password' ? (
                    <>
                      <FormField
                        control={control}
                        name="email"
                        label="Email Address or Staff/Student ID"
                        type="email"
                        placeholder="e.g. admin@campus.edu"
                        leadingIcon={<Mail className="h-5 w-5" aria-hidden="true" />}
                        required
                      />
                      <div>
                        <FormField
                          control={control}
                          name="password"
                          label="Password"
                          type={showPassword ? 'text' : 'password'}
                          placeholder="••••••••"
                          leadingIcon={<Lock className="h-5 w-5" aria-hidden="true" />}
                          trailingIcon={
                            <button
                              type="button"
                              onClick={() => setShowPassword(!showPassword)}
                              className="text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300"
                              aria-label={showPassword ? 'Hide password' : 'Show password'}
                            >
                              {showPassword ? (
                                <EyeOff className="h-5 w-5" />
                              ) : (
                                <Eye className="h-5 w-5" />
                              )}
                            </button>
                          }
                          required
                        />
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <label className="flex items-center gap-2 text-neutral-600 dark:text-neutral-400 cursor-pointer">
                          <input
                            type="checkbox"
                            defaultChecked
                            className="rounded border-neutral-300 text-neutral-900 focus:ring-neutral-900"
                          />
                          <span>Keep me signed in</span>
                        </label>
                        <button
                          type="button"
                          onClick={() => toast('Password recovery is managed by your institution administrator.')}
                          className="text-neutral-700 dark:text-neutral-300 hover:underline focus-visible:underline"
                        >
                          Forgot password?
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      {!otpSent ? (
                        <div className="space-y-4">
                          <FormField
                            control={control}
                            name="phone"
                            label="Registered Mobile Number"
                            type="tel"
                            placeholder="e.g. 9876543210"
                            leadingIcon={<Smartphone className="h-5 w-5" aria-hidden="true" />}
                            required
                          />
                          <Button
                            type="button"
                            onClick={handleSendOtp}
                            className="w-full"
                            size="lg"
                          >
                            Send OTP via SMS
                          </Button>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <FormField
                            control={control}
                            name="otp"
                            label="Enter 6-Digit OTP"
                            type="text"
                            placeholder="123456"
                            inputClassName="text-center tracking-widest text-xl font-mono"
                            required
                            maxLength={6}
                          />
                          <div className="flex justify-between items-center text-xs text-neutral-500">
                            <span>Test OTP: 123456</span>
                            <button
                              type="button"
                              onClick={() => {
                                setOtpSent(false);
                                setOtpTimer(60);
                              }}
                              disabled={otpTimer > 0}
                              className="text-neutral-700 dark:text-neutral-300 disabled:text-neutral-400 hover:underline"
                            >
                              {otpTimer > 0 ? `Resend OTP in ${otpTimer}s` : 'Resend OTP'}
                            </button>
                          </div>
                        </div>
                      )}
                    </>
                  )}

                  <Button
                    type="submit"
                    id="login-submit-btn"
                    data-testid="login-submit-btn"
                    className="w-full mt-4 h-11 bg-neutral-900 dark:bg-neutral-100 hover:bg-neutral-800 dark:hover:bg-neutral-200 text-white dark:text-neutral-900 font-semibold text-sm shadow-sm"
                    size="lg"
                    loading={isSubmitting}
                  >
                    {loginType === 'password'
                      ? 'Sign In'
                      : otpSent
                        ? 'Verify & Sign In'
                        : 'Continue'}
                  </Button>
                </form>

                <div className="mt-6 pt-4 border-t border-neutral-100 dark:border-neutral-800 text-center">
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    Having trouble logging in? Contact the Campus ERP Helpdesk at{' '}
                    <span className="font-mono text-neutral-700 dark:text-neutral-300">
                      support@campus.edu
                    </span>
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
