import { useEffect } from "react";
import { useLocation } from "wouter";
import { XCircle, ArrowLeft, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function PaymentCancelled() {
  const [, setLocation] = useLocation();
  const orderId = new URLSearchParams(window.location.search).get("orderId");

  return (
    <div className="min-h-screen bg-granite-50 py-16">
      <div className="container mx-auto px-4 max-w-2xl">
        <div className="text-center mb-8">
          <div className="text-orange-500 mb-4">
            <XCircle size={64} className="mx-auto" />
          </div>
          <h1 className="text-3xl font-bold text-foreground font-serif mb-2" data-testid="text-payment-cancelled-title">
            Payment Cancelled
          </h1>
          <p className="text-muted-foreground text-lg" data-testid="text-payment-cancelled-description">
            Your payment was cancelled. Your order has been saved and you can complete the payment at any time.
          </p>
        </div>

        <Card className="bg-card shadow-lg mb-8">
          <CardContent className="p-6">
            <h2 className="text-xl font-semibold text-foreground mb-4">What happened?</h2>
            <div className="space-y-3 text-muted-foreground">
              <p>You chose to cancel the payment process before completing the transaction.</p>
              <p>Don't worry - your order information has been saved and no payment was processed.</p>
            </div>

            {orderId && (
              <div className="mt-6 p-4 bg-muted rounded-lg">
                <p className="text-sm font-medium text-foreground mb-1">Order Reference:</p>
                <p className="text-sm text-muted-foreground font-mono" data-testid="text-cancelled-order-id">#{orderId}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="bg-blue-50 border-blue-200 mb-8">
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold text-blue-800 mb-4">Your Options</h3>
            <div className="space-y-3 text-blue-700">
              <div className="flex items-start space-x-3">
                <ArrowLeft className="mt-0.5 text-blue-600" size={16} />
                <div>
                  <p className="font-medium">Try payment again</p>
                  <p className="text-sm text-blue-600">Return to your order summary and complete the payment</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <Home className="mt-0.5 text-blue-600" size={16} />
                <div>
                  <p className="font-medium">Start a new order</p>
                  <p className="text-sm text-blue-600">Browse our designs and create a new memorial order</p>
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
              <ArrowLeft className="mr-2" size={16} />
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
          
          <p className="text-sm text-muted-foreground">
            Need help? Contact us at <a href="mailto:info@elitememorials.co.za" className="text-primary hover:underline">info@elitememorials.co.za</a> or call us at <a href="tel:+27123456789" className="text-primary hover:underline">+27 12 345 6789</a>
          </p>
        </div>
      </div>
    </div>
  );
}