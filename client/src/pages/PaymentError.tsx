import { useEffect } from "react";
import { useLocation } from "wouter";
import { AlertCircle, RefreshCw, Home, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function PaymentError() {
  const [, setLocation] = useLocation();
  const orderId = new URLSearchParams(window.location.search).get("orderId");

  return (
    <div className="min-h-screen bg-granite-50 py-16">
      <div className="container mx-auto px-4 max-w-2xl">
        <div className="text-center mb-8">
          <div className="text-red-500 mb-4">
            <AlertCircle size={64} className="mx-auto" />
          </div>
          <h1 className="text-3xl font-bold text-foreground font-serif mb-2" data-testid="text-payment-error-title">
            Payment Error
          </h1>
          <p className="text-muted-foreground text-lg" data-testid="text-payment-error-description">
            We encountered an issue processing your payment. Don't worry - no payment was charged.
          </p>
        </div>

        <Card className="bg-card shadow-lg mb-8">
          <CardContent className="p-6">
            <h2 className="text-xl font-semibold text-foreground mb-4">What went wrong?</h2>
            <div className="space-y-3 text-muted-foreground">
              <p>There was a technical issue during the payment process. This could be due to:</p>
              <ul className="list-disc list-inside space-y-1 ml-4">
                <li>Temporary connectivity issues</li>
                <li>Bank or payment system maintenance</li>
                <li>Insufficient funds or payment method issues</li>
                <li>Session timeout</li>
              </ul>
              <p className="font-medium text-foreground">No payment has been processed, and your payment method was not charged.</p>
            </div>

            {orderId && (
              <div className="mt-6 p-4 bg-muted rounded-lg">
                <p className="text-sm font-medium text-foreground mb-1">Order Reference:</p>
                <p className="text-sm text-muted-foreground font-mono" data-testid="text-error-order-id">#{orderId}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="bg-red-50 border-red-200 mb-8">
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold text-red-800 mb-4">Next Steps</h3>
            <div className="space-y-3 text-red-700">
              <div className="flex items-start space-x-3">
                <RefreshCw className="mt-0.5 text-red-600" size={16} />
                <div>
                  <p className="font-medium">Try the payment again</p>
                  <p className="text-sm text-red-600">Most payment errors are temporary and resolve on retry</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <Phone className="mt-0.5 text-red-600" size={16} />
                <div>
                  <p className="font-medium">Contact your bank</p>
                  <p className="text-sm text-red-600">If the problem persists, check with your bank about any restrictions</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <AlertCircle className="mt-0.5 text-red-600" size={16} />
                <div>
                  <p className="font-medium">Try a different payment method</p>
                  <p className="text-sm text-red-600">You can select bank transfer or another card if available</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="text-center space-y-4">
          <div className="space-x-4">
            <Button 
              onClick={() => setLocation('/order-summary')}
              className="bg-primary hover:bg-green-700 text-primary-foreground"
              data-testid="button-retry-payment"
            >
              <RefreshCw className="mr-2" size={16} />
              Try Payment Again
            </Button>
            
            <Button 
              onClick={() => setLocation('/')}
              variant="outline"
              data-testid="button-return-home"
            >
              <Home className="mr-2" size={16} />
              Return Home
            </Button>
          </div>
          
          <Card className="bg-blue-50 border-blue-200 p-4">
            <p className="text-sm text-blue-800 font-medium mb-2">Need immediate assistance?</p>
            <div className="text-sm text-blue-700 space-y-1">
              <p>📧 Email: <a href="mailto:info@elitememorials.co.za" className="text-blue-600 hover:underline">info@elitememorials.co.za</a></p>
              <p>📞 Phone: <a href="tel:+27123456789" className="text-blue-600 hover:underline">+27 12 345 6789</a></p>
              <p>🕒 Support Hours: Monday - Friday, 8:00 AM - 5:00 PM SAST</p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}