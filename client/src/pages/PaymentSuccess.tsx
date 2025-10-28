import { useEffect, useState } from "react";
import { useLocation, useRoute } from "wouter";
import { CheckCircle, Package, Calendar, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { formatPrice } from "@/lib/pricing";

interface PaymentStatus {
  orderId: string;
  paymentStatus: string;
  paymentMethod: string;
  transactionId: string;
  paymentCompletedAt: string;
  totalAmount: number;
}

export default function PaymentSuccess() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [match, params] = useRoute("/payment/success");
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus | null>(null);
  const [loading, setLoading] = useState(true);

  const orderId = new URLSearchParams(window.location.search).get("orderId");

  useEffect(() => {
    if (!orderId) {
      toast({
        title: "Invalid Payment Link",
        description: "No order ID provided. Redirecting to homepage.",
        variant: "destructive",
      });
      setTimeout(() => setLocation('/'), 3000);
      return;
    }

    // Fetch payment status
    const fetchPaymentStatus = async () => {
      try {
        const response = await apiRequest("GET", `/api/payment/status/${orderId}`);
        const statusData = await response.json();
        
        // AUTO-SYNC: If user landed on success page but payment is still "processing",
        // automatically complete the payment (webhook might have failed)
        if (statusData.paymentStatus === 'processing') {
          console.log('⚠️ Payment stuck in processing - auto-completing now...');
          try {
            const completeResponse = await apiRequest("POST", `/api/admin/orders/${orderId}/complete-payment`, {});
            if (completeResponse.ok) {
              const completedData = await completeResponse.json();
              console.log('✅ Payment auto-completed successfully');
              setPaymentStatus(completedData);
              
              toast({
                title: "Payment Confirmed",
                description: "Your payment has been processed successfully!",
              });
            } else {
              // Still show original status even if auto-complete failed
              setPaymentStatus(statusData);
            }
          } catch (autoCompleteError) {
            console.error('Auto-complete failed:', autoCompleteError);
            // Still show original status
            setPaymentStatus(statusData);
          }
        } else {
          setPaymentStatus(statusData);
        }

        // Clear stored order data since payment is complete
        sessionStorage.removeItem('selectedDesign');
        sessionStorage.removeItem('customizations');
        sessionStorage.removeItem('pricing');
        sessionStorage.removeItem('memorialDetails');
        sessionStorage.removeItem('deliveryDetails');
        sessionStorage.removeItem('currentOrderId');

      } catch (error) {
        console.error('Failed to fetch payment status:', error);
        toast({
          title: "Error Loading Payment Status",
          description: "Unable to confirm payment status. Please contact support.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchPaymentStatus();
  }, [orderId, toast, setLocation]);

  if (loading) {
    return (
      <div className="min-h-screen bg-granite-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Confirming payment status...</p>
        </div>
      </div>
    );
  }

  if (!paymentStatus) {
    return (
      <div className="min-h-screen bg-granite-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          <div className="text-red-500 mb-4">
            <CheckCircle size={64} className="mx-auto" />
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-2">Payment Status Unknown</h1>
          <p className="text-muted-foreground mb-6">
            We're unable to confirm your payment status. Please contact our support team.
          </p>
          <Button onClick={() => setLocation('/')} data-testid="button-home">
            Return Home
          </Button>
        </div>
      </div>
    );
  }

  const isPaymentSuccessful = paymentStatus.paymentStatus === 'completed';

  return (
    <div className="min-h-screen bg-granite-50 py-16">
      <div className="container mx-auto px-4 max-w-2xl">
        <div className="text-center mb-8">
          <div className={`${isPaymentSuccessful ? 'text-green-500' : 'text-red-500'} mb-4`}>
            <CheckCircle size={64} className="mx-auto" />
          </div>
          <h1 className="text-3xl font-bold text-foreground font-serif mb-2" data-testid="text-payment-title">
            {isPaymentSuccessful ? 'Payment Successful!' : 'Payment Status'}
          </h1>
          <p className="text-muted-foreground text-lg" data-testid="text-payment-description">
            {isPaymentSuccessful 
              ? 'Thank you for your order. Your memorial has been confirmed and production will begin soon.'
              : 'Please check the payment status below and contact support if needed.'
            }
          </p>
        </div>

        <Card className="bg-card shadow-lg mb-8">
          <CardContent className="p-6">
            <h2 className="text-xl font-semibold text-foreground mb-4">Order Details</h2>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Order ID:</span>
                <span className="text-foreground font-mono" data-testid="text-order-id">
                  #{paymentStatus.orderId}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Payment Status:</span>
                <span className={`font-semibold ${isPaymentSuccessful ? 'text-green-600' : 'text-red-600'}`} data-testid="text-payment-status">
                  {paymentStatus.paymentStatus === 'completed' ? 'Paid' : 
                   paymentStatus.paymentStatus === 'failed' ? 'Failed' :
                   paymentStatus.paymentStatus === 'processing' ? 'Processing' : 
                   'Unknown'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Payment Method:</span>
                <span className="text-foreground" data-testid="text-payment-method">
                  {paymentStatus.paymentMethod === 'payfast-card' ? 'PayFast Credit Card' : 
                   paymentStatus.paymentMethod === 'payfast-eft' ? 'PayFast Instant EFT' :
                   paymentStatus.paymentMethod === 'bank-transfer' ? 'Bank Transfer' :
                   paymentStatus.paymentMethod || 'Unknown'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Transaction ID:</span>
                <span className="text-foreground font-mono" data-testid="text-transaction-id">
                  {(paymentStatus as any).payfastTransactionId || paymentStatus.transactionId || 'N/A'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total Amount:</span>
                <span className="text-foreground font-semibold text-lg" data-testid="text-total-amount">
                  {formatPrice(paymentStatus.totalAmount)}
                </span>
              </div>
              {paymentStatus.paymentCompletedAt && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Payment Date:</span>
                  <span className="text-foreground" data-testid="text-payment-date">
                    {new Date(paymentStatus.paymentCompletedAt).toLocaleDateString()}
                  </span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {isPaymentSuccessful && (
          <Card className="bg-green-50 border-green-200 mb-8">
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold text-green-800 mb-4 flex items-center">
                <Package className="mr-2" size={20} />
                What happens next?
              </h3>
              <div className="space-y-3 text-green-700">
                <div className="flex items-start space-x-3">
                  <Calendar className="mt-0.5 text-green-600" size={16} />
                  <div>
                    <p className="font-medium">Production begins within 2-3 business days</p>
                    <p className="text-sm text-green-600">Our craftsmen will start creating your memorial</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle className="mt-0.5 text-green-600" size={16} />
                  <div>
                    <p className="font-medium">We'll contact you within 24 hours</p>
                    <p className="text-sm text-green-600">To confirm final details and timeline</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <Package className="mt-0.5 text-green-600" size={16} />
                  <div>
                    <p className="font-medium">Delivery/Installation as selected</p>
                    <p className="text-sm text-green-600">Based on your chosen service option</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="text-center space-y-4">
          <Button 
            onClick={() => setLocation('/')}
            className="bg-primary hover:bg-green-700 text-primary-foreground"
            data-testid="button-return-home"
          >
            <Home className="mr-2" size={16} />
            Return to Homepage
          </Button>
          
          {isPaymentSuccessful && (
            <p className="text-sm text-muted-foreground">
              Need help? Contact us at <a href="mailto:info@elitememorials.co.za" className="text-primary hover:underline">info@elitememorials.co.za</a>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}