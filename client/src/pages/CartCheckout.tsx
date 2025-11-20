import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { ArrowLeft, CreditCard, Building2 } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useCart } from "@/contexts/CartContext";
import { formatPrice } from "@/lib/pricing";

const checkoutSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Valid email is required"),
  phone: z.string().min(10, "Valid phone number is required"),
  paymentMethod: z.enum(["payfast-card", "payfast-eft", "bank-transfer"]),
  referralSource: z.string().optional(),
});

type CheckoutFormData = z.infer<typeof checkoutSchema>;

export default function CartCheckout() {
  const [, setLocation] = useLocation();
  const { items, totals, itemCount, clearCart } = useCart();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      paymentMethod: "payfast-card",
      referralSource: "",
    },
  });

  const createOrderGroupMutation = useMutation({
    mutationFn: async (checkoutData: CheckoutFormData) => {
      const response = await apiRequest("POST", "/api/order-groups", {
        customerDetails: {
          firstName: checkoutData.firstName,
          lastName: checkoutData.lastName,
          email: checkoutData.email,
          phone: checkoutData.phone,
        },
        cartItems: items,
        paymentMethod: checkoutData.paymentMethod,
        referralSource: checkoutData.referralSource || null,
      });
      return await response.json();
    },
  });

  const onSubmit = async (data: CheckoutFormData) => {
    setIsSubmitting(true);
    
    try {
      const result = await createOrderGroupMutation.mutateAsync(data);
      
      console.log("Order group created:", result);
      
      // Clear cart after successful order creation
      clearCart();
      
      // Handle payment redirect
      if (data.paymentMethod === "payfast-card" || data.paymentMethod === "payfast-eft") {
        // Redirect to PayFast payment
        if (result.paymentData && result.paymentData.payment_url) {
          // Create form and submit to PayFast
          const form = document.createElement('form');
          form.method = 'POST';
          form.action = result.paymentData.payment_url;
          
          // Add all payment data as hidden fields
          Object.entries(result.paymentData).forEach(([key, value]) => {
            if (key !== 'payment_url' && value) {
              const input = document.createElement('input');
              input.type = 'hidden';
              input.name = key;
              input.value = String(value);
              form.appendChild(input);
            }
          });
          
          document.body.appendChild(form);
          form.submit();
        }
      } else {
        // Bank transfer - redirect to success page
        setLocation(`/payment/success?orderGroupId=${result.orderGroup.id}`);
      }
    } catch (error) {
      console.error("Order group creation failed:", error);
      alert("Failed to create order. Please try again.");
      setIsSubmitting(false);
    }
  };

  // Redirect if cart is empty
  if (itemCount === 0) {
    setLocation("/cart");
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="flex items-center gap-4 mb-8">
            <Button
              variant="ghost"
              onClick={() => setLocation("/cart")}
              data-testid="button-back-to-cart"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Cart
            </Button>
            <h1 className="text-3xl font-bold text-foreground" data-testid="text-checkout-title">
              Checkout
            </h1>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Checkout Form */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Customer Information</CardTitle>
                </CardHeader>
                <CardContent>
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                      {/* Customer Details */}
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="firstName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>First Name *</FormLabel>
                              <FormControl>
                                <Input placeholder="John" {...field} data-testid="input-first-name" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="lastName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Last Name *</FormLabel>
                              <FormControl>
                                <Input placeholder="Smith" {...field} data-testid="input-last-name" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Email Address *</FormLabel>
                            <FormControl>
                              <Input
                                type="email"
                                placeholder="john.smith@example.com"
                                {...field}
                                data-testid="input-email"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="phone"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Phone Number *</FormLabel>
                            <FormControl>
                              <Input
                                type="tel"
                                placeholder="+27 12 345 6789"
                                {...field}
                                data-testid="input-phone"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <Separator />

                      {/* Payment Method */}
                      <FormField
                        control={form.control}
                        name="paymentMethod"
                        render={({ field }) => (
                          <FormItem className="space-y-3">
                            <FormLabel>Payment Method *</FormLabel>
                            <FormControl>
                              <RadioGroup
                                onValueChange={field.onChange}
                                value={field.value}
                                className="space-y-3"
                              >
                                <div className="flex items-center space-x-3 rounded-lg border p-4 cursor-pointer hover:bg-accent">
                                  <RadioGroupItem value="payfast-card" id="payfast-card" data-testid="radio-card" />
                                  <Label htmlFor="payfast-card" className="flex-1 cursor-pointer">
                                    <div className="flex items-center gap-2">
                                      <CreditCard className="h-5 w-5" />
                                      <div>
                                        <div className="font-medium">Credit/Debit Card</div>
                                        <div className="text-sm text-muted-foreground">
                                          Secure payment via PayFast
                                        </div>
                                      </div>
                                    </div>
                                  </Label>
                                </div>

                                <div className="flex items-center space-x-3 rounded-lg border p-4 cursor-pointer hover:bg-accent">
                                  <RadioGroupItem value="payfast-eft" id="payfast-eft" data-testid="radio-eft" />
                                  <Label htmlFor="payfast-eft" className="flex-1 cursor-pointer">
                                    <div className="flex items-center gap-2">
                                      <Building2 className="h-5 w-5" />
                                      <div>
                                        <div className="font-medium">Instant EFT</div>
                                        <div className="text-sm text-muted-foreground">
                                          Direct bank transfer via PayFast
                                        </div>
                                      </div>
                                    </div>
                                  </Label>
                                </div>

                                <div className="flex items-center space-x-3 rounded-lg border p-4 cursor-pointer hover:bg-accent">
                                  <RadioGroupItem value="bank-transfer" id="bank-transfer" data-testid="radio-bank" />
                                  <Label htmlFor="bank-transfer" className="flex-1 cursor-pointer">
                                    <div className="flex items-center gap-2">
                                      <Building2 className="h-5 w-5" />
                                      <div>
                                        <div className="font-medium">Manual Bank Transfer</div>
                                        <div className="text-sm text-muted-foreground">
                                          Pay via direct deposit (requires proof of payment)
                                        </div>
                                      </div>
                                    </div>
                                  </Label>
                                </div>
                              </RadioGroup>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <Separator />

                      {/* Referral Source */}
                      <FormField
                        control={form.control}
                        name="referralSource"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>How did you hear about us? (Optional)</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="e.g., Google, Facebook, Friend"
                                {...field}
                                data-testid="input-referral"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <Button
                        type="submit"
                        className="w-full bg-primary hover:bg-green-700 text-primary-foreground"
                        size="lg"
                        disabled={isSubmitting}
                        data-testid="button-place-order"
                      >
                        {isSubmitting ? "Processing..." : `Place Order - ${formatPrice(totals.grandTotal)}`}
                      </Button>
                    </form>
                  </Form>
                </CardContent>
              </Card>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <Card className="sticky top-4">
                <CardHeader>
                  <CardTitle>Order Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="text-sm font-medium">
                      {itemCount} {itemCount === 1 ? "Memorial" : "Memorials"}
                    </div>
                    {items.map((item) => (
                      <div key={item.id} className="flex justify-between text-sm py-2 border-b">
                        <div className="flex-1">
                          <div className="font-medium">{item.designName}</div>
                          <div className="text-xs text-muted-foreground">
                            Design {item.designId}
                          </div>
                        </div>
                        <div className="text-right font-medium">
                          {formatPrice(item.basePrice)}
                        </div>
                      </div>
                    ))}
                    <div className="text-xs text-muted-foreground mt-2">
                      * Memorial details will be collected after payment
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span className="font-medium">{formatPrice(totals.subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Delivery Fees</span>
                      <span className="font-medium">{formatPrice(totals.totalDeliveryFees)}</span>
                    </div>
                    {totals.totalDiscount > 0 && (
                      <div className="flex justify-between text-sm text-green-600">
                        <span>Discount</span>
                        <span className="font-medium">-{formatPrice(totals.totalDiscount)}</span>
                      </div>
                    )}
                  </div>

                  <Separator />

                  <div className="flex justify-between text-lg font-bold">
                    <span>Total</span>
                    <span className="text-primary">{formatPrice(totals.grandTotal)}</span>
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
