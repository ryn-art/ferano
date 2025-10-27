import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { 
  Shield, 
  ArrowLeft,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Eye
} from "lucide-react";
import { format } from "date-fns";

// Admin API request helper
const adminApiRequest = async (endpoint: string, options: RequestInit = {}) => {
  const adminToken = sessionStorage.getItem('adminToken');
  
  if (!adminToken) {
    throw new Error('Admin authentication required');
  }
  
  const response = await fetch(endpoint, {
    ...options,
    headers: {
      'X-Admin-Token': adminToken,
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });
  
  if (response.status === 401) {
    sessionStorage.removeItem('adminToken');
    throw new Error('Admin session expired');
  }
  
  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }
  
  return response;
};

// Log status badge
const LogStatusBadge = ({ success }: { success: boolean }) => {
  return success ? (
    <Badge className="bg-green-100 text-green-800 border-0 flex items-center gap-1">
      <CheckCircle2 className="h-3 w-3" />
      SUCCESS
    </Badge>
  ) : (
    <Badge className="bg-red-100 text-red-800 border-0 flex items-center gap-1">
      <XCircle className="h-3 w-3" />
      FAILED
    </Badge>
  );
};

// Log details dialog
const LogDetailsDialog = ({ log }: { log: any }) => {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" data-testid={`button-view-log-${log.id}`}>
          <Eye className="h-4 w-4 mr-1" />
          View Details
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>ITN Log Details</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Basic Information</h3>
            <div className="bg-gray-50 p-3 rounded space-y-1 text-sm">
              <p><span className="font-medium">Timestamp:</span> {format(new Date(log.timestamp), "yyyy-MM-dd HH:mm:ss")}</p>
              <p><span className="font-medium">Order ID:</span> {log.orderId || "N/A"}</p>
              <p><span className="font-medium">Source IP:</span> {log.requestIp || "N/A"}</p>
              <p><span className="font-medium">Status:</span> {log.success ? "✅ Success" : "❌ Failed"}</p>
              {log.errorMessage && <p><span className="font-medium">Error:</span> {log.errorMessage}</p>}
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Request Headers</h3>
            <pre className="bg-gray-50 p-3 rounded text-xs overflow-x-auto">
              {JSON.stringify(log.requestHeaders, null, 2)}
            </pre>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Request Body</h3>
            <pre className="bg-gray-50 p-3 rounded text-xs overflow-x-auto">
              {JSON.stringify(log.requestBody, null, 2)}
            </pre>
          </div>

          {log.validationResults && Object.keys(log.validationResults).length > 0 && (
            <div>
              <h3 className="font-semibold mb-2">Validation Steps</h3>
              <div className="space-y-2">
                {log.validationResults.ipValidation && (
                  <div className="bg-gray-50 p-3 rounded">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium">1. IP Validation</span>
                      {log.validationResults.ipValidation.passed ? (
                        <Badge className="bg-green-100 text-green-800 border-0">✓ Passed</Badge>
                      ) : (
                        <Badge className="bg-red-100 text-red-800 border-0">✗ Failed</Badge>
                      )}
                    </div>
                    <div className="text-sm space-y-1">
                      <p>Client IP: <code className="bg-white px-1 rounded">{log.validationResults.ipValidation.clientIp}</code></p>
                      {log.validationResults.ipValidation.error && (
                        <p className="text-red-600">Error: {log.validationResults.ipValidation.error}</p>
                      )}
                    </div>
                  </div>
                )}
                
                {log.validationResults.signatureValidation && (
                  <div className="bg-gray-50 p-3 rounded">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium">2. Signature Validation</span>
                      {log.validationResults.signatureValidation.passed ? (
                        <Badge className="bg-green-100 text-green-800 border-0">✓ Passed</Badge>
                      ) : (
                        <Badge className="bg-red-100 text-red-800 border-0">✗ Failed</Badge>
                      )}
                    </div>
                    {log.validationResults.signatureValidation.error && (
                      <p className="text-sm text-red-600">Error: {log.validationResults.signatureValidation.error}</p>
                    )}
                  </div>
                )}
                
                {log.validationResults.dataValidation && (
                  <div className="bg-gray-50 p-3 rounded">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium">3. PayFast Server Validation</span>
                      {log.validationResults.dataValidation.passed ? (
                        <Badge className="bg-green-100 text-green-800 border-0">✓ Passed</Badge>
                      ) : (
                        <Badge className="bg-red-100 text-red-800 border-0">✗ Failed</Badge>
                      )}
                    </div>
                    {log.validationResults.dataValidation.error && (
                      <p className="text-sm text-red-600">Error: {log.validationResults.dataValidation.error}</p>
                    )}
                  </div>
                )}
                
                {log.validationResults.paymentStatusValidation && (
                  <div className="bg-gray-50 p-3 rounded">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium">4. Payment Status</span>
                      {log.validationResults.paymentStatusValidation.passed ? (
                        <Badge className="bg-green-100 text-green-800 border-0">✓ Passed</Badge>
                      ) : (
                        <Badge className="bg-red-100 text-red-800 border-0">✗ Failed</Badge>
                      )}
                    </div>
                    {log.validationResults.paymentStatusValidation.paymentStatus && (
                      <p className="text-sm">Status: <strong>{log.validationResults.paymentStatusValidation.paymentStatus}</strong></p>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default function AdminITNLogs() {
  const [, setLocation] = useLocation();

  // Check if user is authenticated
  const adminToken = sessionStorage.getItem('adminToken');
  if (!adminToken) {
    setLocation('/admin/login');
    return null;
  }

  // Fetch ITN logs
  const { data: logs, isLoading, error } = useQuery({
    queryKey: ['/api/payment/payfast/itn-logs'],
    queryFn: async () => {
      const response = await adminApiRequest('/api/payment/payfast/itn-logs');
      return response.json();
    },
    refetchInterval: 5000, // Auto-refresh every 5 seconds
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                onClick={() => setLocation('/admin')}
                data-testid="button-back-to-dashboard"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Dashboard
              </Button>
              <div className="flex items-center space-x-3">
                <div className="bg-blue-100 p-2 rounded-lg">
                  <Shield className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">PayFast ITN Logs</h1>
                  <p className="text-sm text-gray-600">View all PayFast notification attempts</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isLoading && (
          <Card>
            <CardContent className="py-8">
              <p className="text-center text-gray-600">Loading ITN logs...</p>
            </CardContent>
          </Card>
        )}

        {error && (
          <Card className="border-red-200 bg-red-50">
            <CardContent className="py-8">
              <div className="flex items-center justify-center gap-2 text-red-800">
                <AlertCircle className="h-5 w-5" />
                <p>Failed to load ITN logs: {error instanceof Error ? error.message : 'Unknown error'}</p>
              </div>
            </CardContent>
          </Card>
        )}

        {logs && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>ITN Log History</span>
                <Badge variant="outline">{logs.length} logs</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {logs.length === 0 ? (
                <div className="text-center py-8 text-gray-600">
                  <p>No ITN logs found.</p>
                  <p className="text-sm mt-2">Logs will appear here when PayFast sends payment notifications.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="border-b">
                      <tr className="text-left">
                        <th className="pb-3 font-semibold">Timestamp</th>
                        <th className="pb-3 font-semibold">Order ID</th>
                        <th className="pb-3 font-semibold">Source IP</th>
                        <th className="pb-3 font-semibold">Status</th>
                        <th className="pb-3 font-semibold">Error</th>
                        <th className="pb-3 font-semibold">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {logs.map((log: any) => (
                        <tr key={log.id} className="border-b hover:bg-gray-50" data-testid={`row-log-${log.id}`}>
                          <td className="py-3" data-testid={`text-timestamp-${log.id}`}>
                            {format(new Date(log.timestamp), "yyyy-MM-dd HH:mm:ss")}
                          </td>
                          <td className="py-3" data-testid={`text-order-${log.id}`}>
                            {log.orderId || <span className="text-gray-400">N/A</span>}
                          </td>
                          <td className="py-3 font-mono text-xs" data-testid={`text-ip-${log.id}`}>
                            {log.requestIp || <span className="text-gray-400">N/A</span>}
                          </td>
                          <td className="py-3">
                            <LogStatusBadge success={log.success} />
                          </td>
                          <td className="py-3 max-w-xs truncate" data-testid={`text-error-${log.id}`}>
                            {log.errorMessage || <span className="text-gray-400">-</span>}
                          </td>
                          <td className="py-3">
                            <LogDetailsDialog log={log} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Instructions */}
        <Card className="mt-6 border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-blue-600" />
              How to Use This Page
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-gray-700 space-y-2">
            <p><strong>What This Shows:</strong> Every PayFast ITN (Instant Transaction Notification) attempt is logged here, whether successful or failed.</p>
            <p><strong>Success:</strong> Green badge means the payment notification was received and processed successfully.</p>
            <p><strong>Failed:</strong> Red badge means validation failed (IP validation, signature mismatch, etc.). Check the error message and details.</p>
            <p><strong>Auto-Refresh:</strong> This page refreshes automatically every 5 seconds to show the latest ITN attempts.</p>
            <p><strong>Debugging:</strong> Click "View Details" to see the full request headers, body, and validation results for each ITN attempt.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
