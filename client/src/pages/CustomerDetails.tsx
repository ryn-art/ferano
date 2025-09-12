import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocation } from "wouter";
import { useState, useEffect } from "react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  customerDetailsSchema, 
  memorialDetailsSchema, 
  deliveryDetailsSchema 
} from "@shared/schema";
import { designImages, type DesignId } from "@/assets/designImages";
import { type TombstoneDesign } from "@shared/schema";

const fullFormSchema = z.object({
  customerDetails: customerDetailsSchema,
  memorialDetails: memorialDetailsSchema,
  deliveryDetails: deliveryDetailsSchema,
  termsAccepted: z.boolean().refine(val => val === true, {
    message: "You must accept the terms and conditions"
  }),
});

type FormData = z.infer<typeof fullFormSchema>;

const provinces = [
  { value: "gauteng", label: "Gauteng" },
  { value: "western-cape", label: "Western Cape" },
  { value: "kwazulu-natal", label: "KwaZulu-Natal" },
  { value: "eastern-cape", label: "Eastern Cape" },
  { value: "free-state", label: "Free State" },
  { value: "limpopo", label: "Limpopo" },
  { value: "mpumalanga", label: "Mpumalanga" },
  { value: "north-west", label: "North West" },
  { value: "northern-cape", label: "Northern Cape" },
];

export default function CustomerDetails() {
  const [, setLocation] = useLocation();
  const [selectedDesign, setSelectedDesign] = useState<TombstoneDesign | null>(null);

  const form = useForm<FormData>({
    resolver: zodResolver(fullFormSchema),
    defaultValues: {
      customerDetails: {
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
      },
      memorialDetails: {
        deceasedName: "",
        dates: "",
        inscription: "",
      },
      deliveryDetails: {
        address: "",
        city: "",
        province: "",
        postalCode: "",
        deliveryNotes: "",
      },
      termsAccepted: false,
    },
  });

  // Watch memorial details for real-time preview
  const memorialDetails = form.watch("memorialDetails");

  useEffect(() => {
    // Load selected design from sessionStorage
    const design = sessionStorage.getItem('selectedDesign');
    if (design) {
      setSelectedDesign(JSON.parse(design));
    }
  }, []);

  const onSubmit = (data: FormData) => {
    // Store customer details for order summary
    sessionStorage.setItem('customerDetails', JSON.stringify(data.customerDetails));
    sessionStorage.setItem('memorialDetails', JSON.stringify(data.memorialDetails));
    sessionStorage.setItem('deliveryDetails', JSON.stringify(data.deliveryDetails));
    setLocation('/order-summary');
  };

  return (
    <div className="min-h-screen bg-card py-16">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h3 className="text-3xl font-bold text-foreground font-serif mb-4" data-testid="text-customer-details-title">
            Customer Details
          </h3>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Please provide the following information to complete your order. All fields marked with * are required.
          </p>
        </div>

        <div className="max-w-3xl mx-auto">
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            
            {/* Personal Information */}
            <Card className="bg-granite-50">
              <CardContent className="p-6">
                <h4 className="text-xl font-semibold text-foreground mb-6" data-testid="text-personal-info-title">
                  Personal Information
                </h4>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="firstName" className="text-sm font-medium text-foreground mb-2">
                      First Name *
                    </Label>
                    <Input
                      id="firstName"
                      {...form.register("customerDetails.firstName")}
                      placeholder="Enter first name"
                      data-testid="input-first-name"
                    />
                    {form.formState.errors.customerDetails?.firstName && (
                      <p className="text-destructive text-sm mt-1" data-testid="error-first-name">
                        {form.formState.errors.customerDetails.firstName.message}
                      </p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="lastName" className="text-sm font-medium text-foreground mb-2">
                      Last Name *
                    </Label>
                    <Input
                      id="lastName"
                      {...form.register("customerDetails.lastName")}
                      placeholder="Enter last name"
                      data-testid="input-last-name"
                    />
                    {form.formState.errors.customerDetails?.lastName && (
                      <p className="text-destructive text-sm mt-1" data-testid="error-last-name">
                        {form.formState.errors.customerDetails.lastName.message}
                      </p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="email" className="text-sm font-medium text-foreground mb-2">
                      Email Address *
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      {...form.register("customerDetails.email")}
                      placeholder="example@email.com"
                      data-testid="input-email"
                    />
                    {form.formState.errors.customerDetails?.email && (
                      <p className="text-destructive text-sm mt-1" data-testid="error-email">
                        {form.formState.errors.customerDetails.email.message}
                      </p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="phone" className="text-sm font-medium text-foreground mb-2">
                      Phone Number *
                    </Label>
                    <Input
                      id="phone"
                      type="tel"
                      {...form.register("customerDetails.phone")}
                      placeholder="+27 XX XXX XXXX"
                      data-testid="input-phone"
                    />
                    {form.formState.errors.customerDetails?.phone && (
                      <p className="text-destructive text-sm mt-1" data-testid="error-phone">
                        {form.formState.errors.customerDetails.phone.message}
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Memorial Information & Preview */}
            <div className="grid lg:grid-cols-2 gap-8">
              {/* Memorial Information Form */}
              <Card className="bg-granite-50">
                <CardContent className="p-6">
                  <h4 className="text-xl font-semibold text-foreground mb-6" data-testid="text-memorial-info-title">
                    Memorial Information
                  </h4>
                  <div className="space-y-6">
                    <div className="grid gap-6">
                      <div>
                        <Label htmlFor="deceasedName" className="text-sm font-medium text-foreground mb-2">
                          Name of Deceased *
                        </Label>
                        <Input
                          id="deceasedName"
                          {...form.register("memorialDetails.deceasedName")}
                          placeholder="Full name for memorial"
                          data-testid="input-deceased-name"
                        />
                        {form.formState.errors.memorialDetails?.deceasedName && (
                          <p className="text-destructive text-sm mt-1" data-testid="error-deceased-name">
                            {form.formState.errors.memorialDetails.deceasedName.message}
                          </p>
                        )}
                      </div>
                      <div>
                        <Label htmlFor="dates" className="text-sm font-medium text-foreground mb-2">
                          Dates *
                        </Label>
                        <Input
                          id="dates"
                          {...form.register("memorialDetails.dates")}
                          placeholder="e.g., 1950 - 2024"
                          data-testid="input-dates"
                        />
                        {form.formState.errors.memorialDetails?.dates && (
                          <p className="text-destructive text-sm mt-1" data-testid="error-dates">
                            {form.formState.errors.memorialDetails.dates.message}
                          </p>
                        )}
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="inscription" className="text-sm font-medium text-foreground mb-2">
                        Memorial Inscription
                      </Label>
                      <Textarea
                        id="inscription"
                        rows={4}
                        {...form.register("memorialDetails.inscription")}
                        placeholder="Enter memorial text, quotes, or special messages..."
                        data-testid="textarea-inscription"
                      />
                      <p className="text-sm text-muted-foreground mt-2">
                        Maximum 200 characters recommended for optimal display
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Design Preview */}
              {selectedDesign && (
                <Card className="bg-granite-50">
                  <CardContent className="p-6">
                    <h4 className="text-xl font-semibold text-foreground mb-6" data-testid="text-preview-title">
                      Memorial Preview
                    </h4>
                    <div className="relative bg-white rounded-lg p-4 shadow-inner">
                      <div className="relative w-full h-80 flex items-center justify-center">
                        {/* Tombstone Image */}
                        <img 
                          src={designImages[selectedDesign.imageUrl as DesignId]}
                          alt={`${selectedDesign.name} preview`}
                          className="w-full h-full object-contain"
                          data-testid="img-memorial-preview"
                        />
                        
                        {/* Text Overlay */}
                        <div className="absolute inset-0 flex flex-col justify-center items-center text-center px-8">
                          {memorialDetails.deceasedName && (
                            <div 
                              className="font-serif font-bold text-gray-800 mb-2 leading-tight"
                              style={{ 
                                fontSize: Math.max(14, Math.min(24, 300 / Math.max(memorialDetails.deceasedName.length, 10))),
                                textShadow: '1px 1px 2px rgba(255,255,255,0.8)'
                              }}
                              data-testid="text-preview-name"
                            >
                              {memorialDetails.deceasedName}
                            </div>
                          )}
                          
                          {memorialDetails.dates && (
                            <div 
                              className="font-serif text-gray-700 mb-3 leading-tight"
                              style={{ 
                                fontSize: Math.max(12, Math.min(18, 200 / Math.max(memorialDetails.dates.length, 8))),
                                textShadow: '1px 1px 2px rgba(255,255,255,0.8)'
                              }}
                              data-testid="text-preview-dates"
                            >
                              {memorialDetails.dates}
                            </div>
                          )}
                          
                          {memorialDetails.inscription && (
                            <div 
                              className="font-serif text-gray-600 leading-tight"
                              style={{ 
                                fontSize: Math.max(10, Math.min(14, 150 / Math.max(memorialDetails.inscription.length, 15))),
                                textShadow: '1px 1px 2px rgba(255,255,255,0.8)'
                              }}
                              data-testid="text-preview-inscription"
                            >
                              {memorialDetails.inscription}
                            </div>
                          )}
                          
                          {!memorialDetails.deceasedName && !memorialDetails.dates && !memorialDetails.inscription && (
                            <div className="text-gray-400 text-sm italic" data-testid="text-preview-placeholder">
                              Enter memorial details to see preview
                            </div>
                          )}
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground mt-4 text-center">
                        Preview shows approximate text placement. Actual engraving may vary.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Delivery Information */}
            <Card className="bg-granite-50">
              <CardContent className="p-6">
                <h4 className="text-xl font-semibold text-foreground mb-6" data-testid="text-delivery-info-title">
                  Delivery Information
                </h4>
                <div className="space-y-6">
                  <div>
                    <Label htmlFor="address" className="text-sm font-medium text-foreground mb-2">
                      Delivery Address *
                    </Label>
                    <Textarea
                      id="address"
                      rows={3}
                      {...form.register("deliveryDetails.address")}
                      placeholder="Enter full delivery address including cemetery name if applicable"
                      data-testid="textarea-address"
                    />
                    {form.formState.errors.deliveryDetails?.address && (
                      <p className="text-destructive text-sm mt-1" data-testid="error-address">
                        {form.formState.errors.deliveryDetails.address.message}
                      </p>
                    )}
                  </div>
                  <div className="grid md:grid-cols-3 gap-6">
                    <div>
                      <Label htmlFor="city" className="text-sm font-medium text-foreground mb-2">
                        City *
                      </Label>
                      <Input
                        id="city"
                        {...form.register("deliveryDetails.city")}
                        placeholder="City"
                        data-testid="input-city"
                      />
                      {form.formState.errors.deliveryDetails?.city && (
                        <p className="text-destructive text-sm mt-1" data-testid="error-city">
                          {form.formState.errors.deliveryDetails.city.message}
                        </p>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="province" className="text-sm font-medium text-foreground mb-2">
                        Province *
                      </Label>
                      <Select onValueChange={(value) => form.setValue("deliveryDetails.province", value)}>
                        <SelectTrigger data-testid="select-province">
                          <SelectValue placeholder="Select Province" />
                        </SelectTrigger>
                        <SelectContent>
                          {provinces.map((province) => (
                            <SelectItem key={province.value} value={province.value}>
                              {province.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {form.formState.errors.deliveryDetails?.province && (
                        <p className="text-destructive text-sm mt-1" data-testid="error-province">
                          {form.formState.errors.deliveryDetails.province.message}
                        </p>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="postalCode" className="text-sm font-medium text-foreground mb-2">
                        Postal Code *
                      </Label>
                      <Input
                        id="postalCode"
                        {...form.register("deliveryDetails.postalCode")}
                        placeholder="0000"
                        data-testid="input-postal-code"
                      />
                      {form.formState.errors.deliveryDetails?.postalCode && (
                        <p className="text-destructive text-sm mt-1" data-testid="error-postal-code">
                          {form.formState.errors.deliveryDetails.postalCode.message}
                        </p>
                      )}
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="deliveryNotes" className="text-sm font-medium text-foreground mb-2">
                      Special Delivery Instructions
                    </Label>
                    <Textarea
                      id="deliveryNotes"
                      rows={3}
                      {...form.register("deliveryDetails.deliveryNotes")}
                      placeholder="Any special instructions for delivery (e.g., contact cemetery caretaker, specific access requirements)"
                      data-testid="textarea-delivery-notes"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Terms and Conditions */}
            <Card className="bg-granite-50">
              <CardContent className="p-6">
                <div className="flex items-start space-x-3">
                  <Checkbox 
                    id="terms"
                    checked={form.watch("termsAccepted")}
                    onCheckedChange={(checked) => form.setValue("termsAccepted", checked as boolean)}
                    data-testid="checkbox-terms"
                  />
                  <label htmlFor="terms" className="text-sm text-foreground">
                    I agree to the{" "}
                    <a href="#" className="text-primary hover:underline">Terms and Conditions</a>{" "}
                    and{" "}
                    <a href="#" className="text-primary hover:underline">Privacy Policy</a>. 
                    I understand that custom memorial orders are final and cannot be cancelled once production has begun. *
                  </label>
                </div>
                {form.formState.errors.termsAccepted && (
                  <p className="text-destructive text-sm mt-2" data-testid="error-terms">
                    {form.formState.errors.termsAccepted.message}
                  </p>
                )}
              </CardContent>
            </Card>

            <div className="flex flex-col sm:flex-row gap-4">
              <Button 
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => setLocation('/customize')}
                data-testid="button-back-to-customization"
              >
                Back to Customization
              </Button>
              <Button 
                type="submit"
                className="flex-1 bg-primary hover:bg-green-700 text-primary-foreground"
                data-testid="button-review-order"
              >
                Review Order
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
