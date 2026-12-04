'use client';

import * as React from 'react';
import { cn } from '@/design/utils';
import { Button } from '@/design/components';
import { Camera, Image, Loader2, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';

export interface QRScannerProps {
  onScan: (data: string) => void;
  onError?: (error: string) => void;
  className?: string;
  showGalleryOption?: boolean;
  showManualEntry?: boolean;
  onManualEntry?: (data: string) => void;
}

export function QRScanner({
  onScan,
  onError,
  className,
  showGalleryOption = true,
  showManualEntry = true,
  onManualEntry,
}: QRScannerProps) {
  const [stream, setStream] = React.useState<MediaStream | null>(null);
  const [scanning, setScanning] = React.useState(false);
  const [result, setResult] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [permissionDenied, setPermissionDenied] = React.useState(false);
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const scanIntervalRef = React.useRef<NodeJS.Timeout | null>(null);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        await videoRef.current.play();
      }
      setPermissionDenied(false);
      setError(null);
    } catch (err) {
      setPermissionDenied(true);
      setError('Camera access denied. Please enable camera permissions or use manual entry.');
      onError?.('Camera access denied');
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
    if (scanIntervalRef.current) {
      clearInterval(scanIntervalRef.current);
      scanIntervalRef.current = null;
    }
    setScanning(false);
  };

  const scanFrame = () => {
    if (!videoRef.current || !canvasRef.current || !scanning) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');

    if (video.readyState === video.HAVE_ENOUGH_DATA && context) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      context.drawImage(video, 0, 0, canvas.width, canvas.height);

      const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
      const code = detectQRCode(imageData);

      if (code) {
        stopCamera();
        setResult(code);
        onScan(code);
        return;
      }
    }

    scanIntervalRef.current = setTimeout(scanFrame, 100);
  };

  const detectQRCode = (imageData: ImageData): string | null => {
    // Simple QR code detection - in production, use a proper library like @zxing/library
    // This is a placeholder for the mock UI
    return null;
  };

  const handleStartScan = () => {
    if (!stream) {
      startCamera().then(() => {
        setScanning(true);
        scanFrame();
      });
    } else {
      setScanning(true);
      scanFrame();
    }
  };

  const handleStopScan = () => {
    stopCamera();
  };

  const handleManualSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const code = formData.get('manualCode') as string;
    if (code?.trim()) {
      setResult(code.trim());
      onManualEntry?.(code.trim());
      onScan(code.trim());
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new window.Image();
        img.onload = () => {
          if (canvasRef.current) {
            const canvas = canvasRef.current;
            const context = canvas.getContext('2d');
            if (context) {
              canvas.width = img.width;
              canvas.height = img.height;
              context.drawImage(img, 0, 0);
              // In production, decode QR from canvas
              // For mock, we'll simulate
            }
          }
        };
        if (event.target) {
          img.src = event.target.result as string;
        }
      };
      reader.readAsDataURL(file);
    }
  };

  React.useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  return (
    <div className={cn('w-full max-w-md mx-auto', className)}>
      <div className="relative aspect-video bg-neutral-900 rounded-lg overflow-hidden border border-neutral-700">
        {stream && scanning && (
          <>
            <video ref={videoRef} className="w-full h-full object-cover" playsInline muted />
            <canvas ref={canvasRef} className="hidden" />
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="relative w-64 h-64">
                <div className="absolute inset-0 border-2 border-brand-500/50 rounded-lg" />
                <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-2 h-2 bg-brand-500 rounded-full" />
                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-2 h-2 bg-brand-500 rounded-full" />
                <div className="absolute -left-2 top-1/2 -translate-y-1/2 w-2 h-2 bg-brand-500 rounded-full" />
                <div className="absolute -right-2 top-1/2 -translate-y-1/2 w-2 h-2 bg-brand-500 rounded-full" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-full h-0.5 bg-brand-500/50 animate-scan-line" />
                </div>
              </div>
            </div>
          </>
        )}

        {!stream || !scanning ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center text-white">
            <Camera className="h-16 w-16 text-neutral-500" aria-hidden="true" />
            <div>
              <h3 className="text-lg font-medium">QR Code Scanner</h3>
              <p className="text-neutral-400 text-sm mt-1">Point camera at a gate pass QR code</p>
            </div>
            <Button
              variant="default"
              size="lg"
              onClick={handleStartScan}
              disabled={permissionDenied && !showManualEntry}
              className="w-full max-w-xs"
            >
              {permissionDenied ? 'Enable Camera Permission' : 'Start Scanning'}
            </Button>
            {permissionDenied && (
              <p className="text-xs text-error-300 max-w-xs">
                Camera access denied. Please allow camera permissions in browser settings.
              </p>
            )}
          </div>
        ) : (
          <div className="absolute bottom-4 left-4 right-4 flex justify-center">
            <Button variant="secondary" size="sm" onClick={handleStopScan}>
              Stop Scanning
            </Button>
          </div>
        )}

        {result && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/90 z-10 p-4">
            <div className="w-full max-w-md bg-white dark:bg-neutral-900 rounded-lg p-6 text-center">
              <CheckCircle2
                className="h-12 w-12 text-success-500 mx-auto mb-4"
                aria-hidden="true"
              />
              <h3 className="text-lg font-semibold text-neutral-900 dark:text-neutral-50 mb-2">
                Gate Pass Scanned
              </h3>
              <p className="text-neutral-600 dark:text-neutral-400 mb-4 font-mono text-sm">
                {result}
              </p>
              <div className="flex gap-3 justify-center">
                <Button variant="default" onClick={() => setResult(null)}>
                  Scan Another
                </Button>
                <Button variant="ghost" onClick={() => handleStartScan()}>
                  Rescan
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      {(showGalleryOption || showManualEntry) && (
        <div className="mt-6 space-y-4">
          {showGalleryOption && (
            <div className="border-t border-neutral-200 dark:border-neutral-700 pt-4">
              <label className="flex items-center justify-center gap-2 p-4 border-2 border-dashed border-neutral-300 dark:border-neutral-600 rounded-lg cursor-pointer hover:border-brand-500 dark:hover:border-brand-500 transition-colors">
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleFileSelect}
                  className="sr-only"
                />
                <Image className="h-8 w-8 text-neutral-400" aria-hidden="true" />
                <span className="text-neutral-600 dark:text-neutral-400">Upload QR Code Image</span>
              </label>
            </div>
          )}

          {showManualEntry && (
            <form onSubmit={handleManualSubmit} className="space-y-3">
              <h4 className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
                Or Enter Manually
              </h4>
              <div className="flex gap-2">
                <input
                  name="manualCode"
                  type="text"
                  placeholder="Enter gate pass code"
                  className="flex-1 h-10 px-3 rounded-md border border-neutral-300 bg-white text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 dark:border-neutral-600 dark:bg-neutral-800 dark:text-neutral-100"
                  required
                  autoComplete="off"
                />
                <Button type="submit" variant="default">
                  Verify
                </Button>
              </div>
            </form>
          )}
        </div>
      )}

      {error && (
        <div className="mt-4 p-3 bg-error-50 dark:bg-error-900/30 border border-error-200 dark:border-error-800 rounded-lg flex items-center gap-3 text-error-700 dark:text-error-400">
          <AlertTriangle className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
          <p className="text-sm">{error}</p>
        </div>
      )}
    </div>
  );
}

// Animation is defined in globals.css
