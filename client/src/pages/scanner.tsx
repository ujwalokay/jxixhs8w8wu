import { useState, useRef, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  QrCode,
  Camera,
  CameraOff,
  Check,
  X,
  User,
  Mail,
  Ticket,
  RefreshCw,
} from "lucide-react";
import { useEvent } from "@/lib/event-context";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Ticket as TicketType } from "@shared/schema";

interface ScanResult {
  success: boolean;
  ticket?: TicketType;
  message: string;
}

export default function Scanner() {
  const { currentEvent } = useEvent();
  const { toast } = useToast();
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [manualCode, setManualCode] = useState("");
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [recentScans, setRecentScans] = useState<ScanResult[]>([]);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const checkInMutation = useMutation({
    mutationFn: async (ticketCode: string) => {
      const response = await apiRequest("POST", "/api/tickets/check-in", {
        ticketCode,
        eventId: currentEvent?.id,
      });
      return response as ScanResult;
    },
    onSuccess: (result) => {
      setScanResult(result);
      setRecentScans((prev) => [result, ...prev.slice(0, 9)]);
      queryClient.invalidateQueries({ queryKey: ["/api/tickets", currentEvent?.id] });
      
      if (result.success) {
        toast({
          title: "Check-in successful",
          description: `${result.ticket?.attendeeName} has been checked in.`,
        });
      } else {
        toast({
          title: "Check-in failed",
          description: result.message,
          variant: "destructive",
        });
      }
    },
    onError: () => {
      setScanResult({
        success: false,
        message: "Failed to process ticket. Please try again.",
      });
      toast({
        title: "Error",
        description: "Failed to process ticket.",
        variant: "destructive",
      });
    },
  });

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setIsCameraActive(true);
      }
    } catch (error) {
      toast({
        title: "Camera access denied",
        description: "Please enable camera access to scan QR codes.",
        variant: "destructive",
      });
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualCode.trim()) {
      checkInMutation.mutate(manualCode.trim());
      setManualCode("");
    }
  };

  const handleReset = () => {
    setScanResult(null);
  };

  if (!currentEvent) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <Card className="max-w-md w-full">
          <CardContent className="flex flex-col items-center py-12">
            <QrCode className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No Event Selected</h3>
            <p className="text-muted-foreground text-center">
              Please select or create an event from the dashboard to use the scanner.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-auto p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-2xl font-semibold">QR Scanner</h1>
          <p className="text-muted-foreground">
            Scan tickets to check in attendees for {currentEvent.name}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Camera className="h-5 w-5" />
                  Camera Scanner
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="relative aspect-square bg-muted rounded-lg overflow-hidden mb-4">
                  {isCameraActive ? (
                    <>
                      <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <div className="w-64 h-64 border-2 border-white rounded-lg relative">
                          <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-primary rounded-tl" />
                          <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-primary rounded-tr" />
                          <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-primary rounded-bl" />
                          <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-primary rounded-br" />
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <CameraOff className="h-12 w-12 text-muted-foreground mb-4" />
                      <p className="text-sm text-muted-foreground">Camera is off</p>
                    </div>
                  )}
                </div>
                <Button
                  className="w-full"
                  onClick={isCameraActive ? stopCamera : startCamera}
                  variant={isCameraActive ? "outline" : "default"}
                  data-testid="button-toggle-camera"
                >
                  {isCameraActive ? (
                    <>
                      <CameraOff className="h-4 w-4 mr-2" />
                      Stop Camera
                    </>
                  ) : (
                    <>
                      <Camera className="h-4 w-4 mr-2" />
                      Start Camera
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Ticket className="h-5 w-5" />
                  Manual Entry
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleManualSubmit} className="flex gap-2">
                  <Input
                    placeholder="Enter ticket code..."
                    value={manualCode}
                    onChange={(e) => setManualCode(e.target.value)}
                    className="flex-1"
                    data-testid="input-manual-code"
                  />
                  <Button
                    type="submit"
                    disabled={!manualCode.trim() || checkInMutation.isPending}
                    data-testid="button-submit-code"
                  >
                    {checkInMutation.isPending ? "Checking..." : "Check In"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            {scanResult && (
              <Alert
                variant={scanResult.success ? "default" : "destructive"}
                className={scanResult.success ? "border-green-500 bg-green-50 dark:bg-green-950" : ""}
              >
                <div className="flex items-start gap-4">
                  {scanResult.success ? (
                    <Check className="h-5 w-5 text-green-600" />
                  ) : (
                    <X className="h-5 w-5" />
                  )}
                  <div className="flex-1">
                    <AlertTitle className="flex items-center gap-2">
                      {scanResult.success ? "Check-in Successful" : "Check-in Failed"}
                    </AlertTitle>
                    <AlertDescription>
                      {scanResult.success && scanResult.ticket ? (
                        <div className="mt-2 space-y-1">
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4" />
                            <span>{scanResult.ticket.attendeeName}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Mail className="h-4 w-4" />
                            <span>{scanResult.ticket.attendeeEmail}</span>
                          </div>
                        </div>
                      ) : (
                        scanResult.message
                      )}
                    </AlertDescription>
                  </div>
                  <Button size="icon" variant="ghost" onClick={handleReset}>
                    <RefreshCw className="h-4 w-4" />
                  </Button>
                </div>
              </Alert>
            )}

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Recent Scans</CardTitle>
              </CardHeader>
              <CardContent>
                {recentScans.length > 0 ? (
                  <div className="space-y-2">
                    {recentScans.map((scan, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-3 bg-muted rounded-md"
                        data-testid={`scan-result-${index}`}
                      >
                        <div className="flex items-center gap-3">
                          {scan.success ? (
                            <div className="h-8 w-8 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center">
                              <Check className="h-4 w-4 text-green-600 dark:text-green-400" />
                            </div>
                          ) : (
                            <div className="h-8 w-8 rounded-full bg-red-100 dark:bg-red-900 flex items-center justify-center">
                              <X className="h-4 w-4 text-red-600 dark:text-red-400" />
                            </div>
                          )}
                          <div>
                            <p className="text-sm font-medium">
                              {scan.ticket?.attendeeName || "Unknown"}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {scan.success ? "Checked in" : scan.message}
                            </p>
                          </div>
                        </div>
                        <Badge variant={scan.success ? "default" : "destructive"} className="text-xs">
                          {scan.success ? "Success" : "Failed"}
                        </Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <QrCode className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No scans yet</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
