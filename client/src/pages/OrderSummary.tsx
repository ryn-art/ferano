import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { formatPrice, type PricingBreakdown } from "@/lib/pricing";
import { type TombstoneDesign, type Customizations, type MemorialDetails, type DeliveryDetails, type CustomerDetails } from "@shared/schema";
import { frontImages, type DesignId } from "@/assets/newDesignImages";

export default function OrderSummary() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [paymentMethod, setPaymentMethod] = useState<"bank-transfer" | "payfast-card" | "payfast-eft">("payfast-card");
  
  // Load data from sessionStorage
  const [selectedDesign, setSelectedDesign] = useState<TombstoneDesign | null>(null);
  const [customizations, setCustomizations] = useState<Customizations | null>(null);
  const [pricing, setPricing] = useState<PricingBreakdown | null>(null);
  const [memorialDetails, setMemorialDetails] = useState<MemorialDetails | null>(null);
  const [deliveryDetails, setDeliveryDetails] = useState<DeliveryDetails | null>(null);
  const [customerDetails, setCustomerDetails] = useState<CustomerDetails | null>(null);

  useEffect(() => {
    // Load all data from sessionStorage
    const design = sessionStorage.getItem('selectedDesign');
    const custom = sessionStorage.getItem('customizations');
    const price = sessionStorage.getItem('pricing');
    const memorial = sessionStorage.getItem('memorialDetails');
    const delivery = sessionStorage.getItem('deliveryDetails');
    const customer = sessionStorage.getItem('customerDetails');

    if (design) setSelectedDesign(JSON.parse(design));
    if (custom) setCustomizations(JSON.parse(custom));
    if (price) setPricing(JSON.parse(price));
    if (memorial) setMemorialDetails(JSON.parse(memorial));
    if (delivery) setDeliveryDetails(JSON.parse(delivery));
    if (customer) setCustomerDetails(JSON.parse(customer));
  }, []);

  const createOrderMutation = useMutation({
    mutationFn: async (orderData: any) => {
      return await apiRequest("POST", "/api/orders", orderData);
    },
    onSuccess: async (response) => {
      const order = await response.json();
      
      if (paymentMethod === 'payfast-card' || paymentMethod === 'payfast-eft') {
        // For PayFast payments, initiate payment flow
        initiatePayFastPayment(order.id);
      } else {
        // For other payment methods, show success and redirect
        toast({
          title: "Order Confirmed!",
          description: `Your order #${order.id} has been submitted successfully. We'll contact you within 24 hours to confirm details.`,
        });
        
        // Clear sessionStorage
        sessionStorage.removeItem('selectedDesign');
        sessionStorage.removeItem('customizations');
        sessionStorage.removeItem('pricing');
        sessionStorage.removeItem('memorialDetails');
        sessionStorage.removeItem('deliveryDetails');
        sessionStorage.removeItem('customerDetails');
        
        // Redirect to home page
        setTimeout(() => setLocation('/'), 2000);
      }
    },
    onError: (error) => {
      toast({
        title: "Order Failed",
        description: "There was an error processing your order. Please try again.",
        variant: "destructive",
      });
      console.error("Order creation failed:", error);
    },
  });

  const initiatePayFastPayment = async (orderId: string) => {
    try {
      const response = await apiRequest("POST", `/api/payment/payfast/initiate`, {
        orderId
      });
      const paymentData = await response.json();
      
      if (paymentData.paymentUrl) {
        // Store order ID for reference when user returns
        sessionStorage.setItem('currentOrderId', orderId);
        
        // For PayFast, we need to submit a form with the payment data
        const form = document.createElement('form');
        form.method = 'POST';
        form.action = paymentData.paymentUrl;
        form.target = '_blank'; // Open in new tab to avoid blocking issues
        
        // Add all payment data as hidden form fields
        Object.entries(paymentData.paymentData).forEach(([key, value]) => {
          const input = document.createElement('input');
          input.type = 'hidden';
          input.name = key;
          input.value = value as string;
          form.appendChild(input);
        });
        
        document.body.appendChild(form);
        
        // Add error handling for local development
        try {
          form.submit();
          
          // Show user instructions for local testing
          if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
            toast({
              title: "PayFast Payment Opening",
              description: "PayFast sandbox is opening in a new tab. If it doesn't open or shows connection errors, this is normal for localhost testing. For full testing, use ngrok or deploy to a staging server.",
              duration: 8000,
            });
          }
        } catch (error) {
          console.error('PayFast form submission error:', error);
          toast({
            title: "Payment Connection Issue", 
            description: "There was an issue connecting to PayFast. For local testing, consider using ngrok or testing on a deployed server.",
            variant: "destructive",
          });
        } finally {
          // Clean up
          setTimeout(() => {
            if (form.parentNode) {
              document.body.removeChild(form);
            }
          }, 1000);
        }
      } else {
        toast({
          title: "Payment Error",
          description: "Unable to initiate payment. Please try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Payment initiation failed:', error);
      toast({
        title: "Payment Error",
        description: "Unable to initiate payment. Please try again.",
        variant: "destructive",
      });
    }
  };

  const confirmOrder = () => {
    if (!selectedDesign || !customizations || !pricing || !memorialDetails || !deliveryDetails || !customerDetails) {
      toast({
        title: "Missing Information",
        description: "Please complete all previous steps before confirming your order.",
        variant: "destructive",
      });
      return;
    }

    const orderData = {
      designId: selectedDesign.id,
      customerDetails,
      memorialDetails,
      deliveryDetails,
      customizations,
      pricing,
      paymentMethod,
      status: "pending",
    };

    createOrderMutation.mutate(orderData);
  };

  if (!selectedDesign || !customizations || !pricing || !memorialDetails || !deliveryDetails || !customerDetails) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">Order information is incomplete.</p>
          <Button onClick={() => setLocation('/')} data-testid="button-start-over">
            Start Over
          </Button>
        </div>
      </div>
    );
  }

  const selectedCustomizations = Object.entries(customizations)
    .filter(([, value]) => value)
    .map(([key]) => key);

  return (
    <div className="min-h-screen bg-granite-50 py-8 md:py-16">
      <div className="container mx-auto px-2 md:px-4">
        <div className="text-center mb-12">
          <h3 className="text-3xl font-bold text-foreground font-serif mb-4" data-testid="text-order-summary-title">
            Order Summary
          </h3>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">Please review your order details before confirming payment.</p>
        </div>

        <div className="max-w-4xl mx-auto">
          <div className="grid lg:grid-cols-3 gap-8">
            
            {/* Order Details */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Selected Design */}
              <Card className="bg-card shadow-lg">
                <CardContent className="p-6">
                  <h4 className="text-xl font-semibold text-foreground mb-4" data-testid="text-selected-design-title">
                    Selected Design
                  </h4>
                  <div className="flex gap-4">
                    <img 
                      src={frontImages[selectedDesign.frontImageUrl as DesignId]}
                      alt={`${selectedDesign.name} for order summary`}
                      className="w-24 h-24 object-contain rounded-lg bg-white"
                      data-testid="img-order-design"
                    />
                    <div className="flex-1">
                      <h5 className="font-semibold text-foreground" data-testid="text-order-design-name">
                        {selectedDesign.name}
                      </h5>
                      <p className="text-sm text-muted-foreground" data-testid="text-order-design-code">
                        Design Code: {selectedDesign.id}
                      </p>
                      <p className="text-sm text-muted-foreground mt-1" data-testid="text-order-design-description">
                        {selectedDesign.description}
                      </p>
                    </div>
                    <span className="font-semibold text-primary" data-testid="text-order-design-price">
                      {formatPrice(selectedDesign.basePrice)}
                    </span>
                  </div>
                </CardContent>
              </Card>

              {/* Customizations */}
              {selectedCustomizations.length > 0 && (
                <Card className="bg-card shadow-lg">
                  <CardContent className="p-6">
                    <h4 className="text-xl font-semibold text-foreground mb-4" data-testid="text-customizations-title">
                      Customizations
                    </h4>
                    <div className="space-y-3">
                      {customizations.engravedName && (
                        <div className="flex justify-between items-center" data-testid="customization-engraved-name">
                          <span className="text-foreground">Engraved Name on Base</span>
                          <span className="font-semibold text-primary">{formatPrice(pricing.engravedNamePrice)}</span>
                        </div>
                      )}
                      {customizations.engravedPillars && (
                        <div className="flex justify-between items-center" data-testid="customization-engraved-pillars">
                          <span className="text-foreground">Engraved Pillars</span>
                          <span className="font-semibold text-primary">{formatPrice(pricing.engravedPillarsPrice)}</span>
                        </div>
                      )}
                      {customizations.polishedBack && (
                        <div className="flex justify-between items-center" data-testid="customization-polished-back">
                          <span className="text-foreground">Polish back and sides</span>
                          <span className="font-semibold text-primary">{formatPrice(pricing.polishedBackPrice)}</span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Memorial Information */}
              <Card className="bg-card shadow-lg">
                <CardContent className="p-6">
                  <h4 className="text-xl font-semibold text-foreground mb-4" data-testid="text-memorial-info-title">
                    Memorial Information
                  </h4>
                  <div className="space-y-4">
                    <div className="text-sm space-y-2">
                      <p className="text-muted-foreground" data-testid="text-memorial-deceased-name">
                        <span className="font-medium text-foreground">Name:</span> {memorialDetails.deceasedName}
                      </p>
                      <p className="text-muted-foreground" data-testid="text-memorial-birth-date">
                        <span className="font-medium text-foreground">Birth date:</span> {memorialDetails.birthDate}
                      </p>
                      <p className="text-muted-foreground" data-testid="text-memorial-death-date">
                        <span className="font-medium text-foreground">Death date:</span> {memorialDetails.deathDate}
                      </p>
                      {memorialDetails.inscription && (
                        <p className="text-muted-foreground" data-testid="text-memorial-inscription">
                          <span className="font-medium text-foreground">Inscription:</span> "{memorialDetails.inscription}"
                        </p>
                      )}
                      {(memorialDetails as any).baseblockText && (
                        <p className="text-muted-foreground" data-testid="text-memorial-baseblock">
                          <span className="font-medium text-foreground">Baseblock Engraving:</span> "{(memorialDetails as any).baseblockText}"
                        </p>
                      )}
                    </div>
                    {(memorialDetails as any).uploadedImage && (
                      <div>
                        <p className="text-sm font-medium text-foreground mb-2">Memorial Photo:</p>
                        <img 
                          src={(memorialDetails as any).uploadedImage} 
                          alt="Memorial photo" 
                          className="w-24 h-24 object-cover rounded-lg border border-border"
                          data-testid="img-memorial-photo"
                        />
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Customer Information */}
              <Card className="bg-card shadow-lg">
                <CardContent className="p-6">
                  <h4 className="text-xl font-semibold text-foreground mb-4" data-testid="text-customer-info-title">
                    Customer Information
                  </h4>
                  <div className="space-y-4">
                    <div className="text-sm space-y-2">
                      <p className="text-muted-foreground" data-testid="text-customer-name">
                        <span className="font-medium text-foreground">Name:</span> {customerDetails.firstName} {customerDetails.lastName}
                      </p>
                      <p className="text-muted-foreground" data-testid="text-customer-email">
                        <span className="font-medium text-foreground">Email:</span> {customerDetails.email}
                      </p>
                      <p className="text-muted-foreground" data-testid="text-customer-phone">
                        <span className="font-medium text-foreground">Phone:</span> {customerDetails.phone}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Delivery Information */}
              <Card className="bg-card shadow-lg">
                <CardContent className="p-6">
                  <h4 className="text-xl font-semibold text-foreground mb-4" data-testid="text-delivery-info-title">
                    Delivery / Installation info
                  </h4>
                  <div className="text-sm space-y-2">
                    {deliveryDetails.deliveryMethod === 'factory-pickup' ? (
                      <>
                        <p className="text-foreground font-medium" data-testid="text-factory-pickup">
                          Factory Pickup
                        </p>
                        <div className="bg-accent p-4 rounded-lg">
                          <p className="text-foreground font-medium">Elite Memorials Factory</p>
                          <p className="text-muted-foreground">7 Bantjes Road, City Deep</p>
                          <p className="text-muted-foreground">Johannesburg, Gauteng 2197</p>
                          <p className="text-muted-foreground">South Africa</p>
                          <div className="mt-3 space-y-1">
                            <p className="text-muted-foreground">
                              <span className="font-medium">Collection Hours:</span> Monday - Friday, 8:00 AM - 4:30 PM
                            </p>
                            <p className="text-muted-foreground">
                              <span className="font-medium">Contact:</span> 087 806 1678
                            </p>
                          </div>
                        </div>
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                          <p className="text-blue-800 font-medium">📋 Pickup Notification</p>
                          <p className="text-blue-700 text-sm mt-1">
                            We will send you a notification when your memorial is ready for collection.
                            Timeline: Normally 5-6 working days from order confirmation.
                          </p>
                        </div>
                      </>
                    ) : (
                      <>
                        <p className="text-foreground font-medium" data-testid="text-delivery-address">
                          {deliveryDetails.address}
                        </p>
                        <p className="text-muted-foreground" data-testid="text-delivery-city-province">
                          {deliveryDetails.city}, {deliveryDetails.province} {deliveryDetails.postalCode}
                        </p>
                        <p className="text-muted-foreground">
                          <span className="font-medium">{deliveryDetails.deliveryMethod === 'installation' ? 'Installation Fee:' : 'Delivery Fee:'}</span> {formatPrice(pricing.deliveryPrice)}
                        </p>
                        <p className="text-muted-foreground">
                          <span className="font-medium">{deliveryDetails.deliveryMethod === 'installation' ? 'Estimated Installation:' : 'Estimated Delivery:'}</span> {deliveryDetails.deliveryMethod === 'installation' ? '10 to 14 days' : '7 to 10 days from order placement'}
                        </p>
                        {deliveryDetails.deliveryMethod === 'installation' && deliveryDetails.graveNumber && (
                          <div className="bg-accent p-4 rounded-lg mt-3">
                            <p className="text-foreground font-medium mb-2">Installation Details</p>
                            <p className="text-muted-foreground text-sm">
                              <span className="font-medium">Grave Number:</span> {deliveryDetails.graveNumber}
                            </p>
                            <p className="text-muted-foreground text-sm">
                              <span className="font-medium">Contact Person:</span> {deliveryDetails.contactPersonName}
                            </p>
                            <p className="text-muted-foreground text-sm">
                              <span className="font-medium">Contact Phone:</span> {deliveryDetails.contactPersonPhone}
                            </p>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Order Total & Payment */}
            <div className="lg:col-span-1">
              <Card className="bg-card shadow-lg sticky top-6">
                <CardContent className="p-6">
                  <h4 className="text-xl font-semibold text-foreground mb-6" data-testid="text-order-total-title">
                    Order Total
                  </h4>
                  
                  <div className="space-y-3 mb-6">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Design ({selectedDesign.id})</span>
                      <span className="text-foreground" data-testid="text-total-design-price">
                        {formatPrice(pricing.basePrice)}
                      </span>
                    </div>
                    {customizations.engravedName && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Engraved Name</span>
                        <span className="text-foreground" data-testid="text-total-engraved-name">
                          {formatPrice(pricing.engravedNamePrice)}
                        </span>
                      </div>
                    )}
                    {customizations.engravedPillars && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Engraved Pillars</span>
                        <span className="text-foreground" data-testid="text-total-engraved-pillars">
                          {formatPrice(pricing.engravedPillarsPrice)}
                        </span>
                      </div>
                    )}
                    {customizations.polishedBack && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Polish back and sides</span>
                        <span className="text-foreground" data-testid="text-total-polished-back">
                          {formatPrice(pricing.polishedBackPrice)}
                        </span>
                      </div>
                    )}
                    {pricing.deliveryPrice > 0 && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">{deliveryDetails.deliveryMethod === 'installation' ? 'Installation' : 'Delivery'}</span>
                        <span className="text-foreground" data-testid="text-total-delivery">
                          {formatPrice(pricing.deliveryPrice)}
                        </span>
                      </div>
                    )}
                    <hr className="border-border" />
                    <div className="flex justify-between text-lg font-semibold">
                      <span className="text-foreground">Total</span>
                      <span className="text-primary" data-testid="text-grand-total">
                        {formatPrice(pricing.totalPrice)}
                      </span>
                    </div>
                  </div>

                  {/* Payment Options */}
                  <div className="mb-6">
                    <h5 className="font-semibold text-foreground mb-3" data-testid="text-payment-method-title">
                      Payment Method
                    </h5>
                    <div className="space-y-3">
                      {/* PayFast Card Payment */}
                      <label className="flex items-start space-x-3 cursor-pointer">
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="payfast-card"
                          checked={paymentMethod === 'payfast-card'}
                          onChange={(e) => setPaymentMethod(e.target.value as any)}
                          className="mt-1"
                          data-testid="radio-payfast-card"
                        />
                        <div className="flex-1 p-4 border border-border rounded-lg hover:border-primary transition-colors">
                          <div className="font-medium text-foreground mb-2">Credit/Debit Card</div>
                          <div className="text-sm text-muted-foreground mb-2">
                            Pay securely with your Visa or Mastercard
                          </div>
                          <div className="text-xs text-muted-foreground">
                            ✓ Instant processing • ✓ 256-bit SSL encryption • ✓ 3D Secure
                          </div>
                        </div>
                      </label>
                      
                      {/* PayFast EFT Payment */}
                      <label className="flex items-start space-x-3 cursor-pointer">
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="payfast-eft"
                          checked={paymentMethod === 'payfast-eft'}
                          onChange={(e) => setPaymentMethod(e.target.value as any)}
                          className="mt-1"
                          data-testid="radio-payfast-eft"
                        />
                        <div className="flex-1 p-4 border border-border rounded-lg hover:border-primary transition-colors">
                          <div className="font-medium text-foreground mb-2">Instant EFT</div>
                          <div className="text-sm text-muted-foreground mb-2">
                            Direct bank transfer using your internet banking
                          </div>
                          <div className="text-xs text-muted-foreground">
                            ✓ All major SA banks • ✓ Instant verification • ✓ Secure authentication
                          </div>
                        </div>
                      </label>
                      
                      {/* Bank Transfer */}
                      <label className="flex items-start space-x-3 cursor-pointer">
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="bank-transfer"
                          checked={paymentMethod === 'bank-transfer'}
                          onChange={(e) => setPaymentMethod(e.target.value as any)}
                          className="mt-1"
                          data-testid="radio-bank-transfer"
                        />
                        <div className="flex-1 p-4 border border-border rounded-lg hover:border-primary transition-colors">
                          <div className="font-medium text-foreground mb-2">Manual Bank Transfer</div>
                          <div className="text-sm text-muted-foreground mb-2">
                            Transfer funds directly to our bank account
                          </div>
                          <div className="text-xs text-muted-foreground">
                            ✓ No processing fees • ✓ 1-3 business days • ✓ Bank details provided
                          </div>
                        </div>
                      </label>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="space-y-3">
                    <Button 
                      onClick={confirmOrder}
                      disabled={createOrderMutation.isPending}
                      className="w-full bg-primary hover:bg-green-700 text-primary-foreground"
                      data-testid="button-confirm-order"
                    >
                      {createOrderMutation.isPending ? "Processing..." : 
                       (paymentMethod === 'payfast-card' || paymentMethod === 'payfast-eft') ? "Proceed to Payment" : "Confirm Order"}
                    </Button>
                    <Button 
                      variant="outline"
                      className="w-full"
                      onClick={() => setLocation('/customer-details')}
                      data-testid="button-edit-order"
                    >
                      Edit Order
                    </Button>
                  </div>

                  {/* Security Notice */}
                  <div className="mt-6 p-4 bg-muted rounded-lg">
                    <div className="flex items-start space-x-2">
                      <Shield className="text-primary mt-0.5" size={16} />
                      <div className="text-sm">
                        <p className="font-medium text-foreground mb-1" data-testid="text-security-title">
                          Secure Order Processing
                        </p>
                        <p className="text-muted-foreground" data-testid="text-security-description">
                          Your order is protected by SSL encryption and our satisfaction guarantee.
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
