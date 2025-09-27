import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocation } from "wouter";
import { useState, useEffect, useMemo } from "react";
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
  memorialDetailsSchema, 
  createMemorialDetailsSchema,
  deliveryDetailsSchema,
  customerDetailsSchema 
} from "@shared/schema";
import { frontImages, type DesignId } from "@/assets/newDesignImages";
import { type TombstoneDesign } from "@shared/schema";
import LocationInput from "@/components/LocationInput";
import DateInput from "@/components/DateInput";

// Create form schema dynamically based on customizations
const createFullFormSchema = (engravedNameSelected: boolean = false) => {
  return z.object({
    customerDetails: customerDetailsSchema,
    memorialDetails: createMemorialDetailsSchema(engravedNameSelected),
    deliveryDetails: deliveryDetailsSchema,
    termsAccepted: z.boolean().refine(val => val === true, {
      message: "You must accept the terms and conditions"
    }),
  });
};

// Default schema for initial setup
const fullFormSchema = createFullFormSchema(false);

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
  const [selectedCustomizations, setSelectedCustomizations] = useState<any>(null);
  const [isDeliveryValid, setIsDeliveryValid] = useState(true);
  const [deliveryValidationMessage, setDeliveryValidationMessage] = useState('');
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);

  // Create form resolver dynamically based on customizations
  const currentResolver = useMemo(() => {
    const hasEngravedName = selectedCustomizations?.engravedName || false;
    return zodResolver(createFullFormSchema(hasEngravedName));
  }, [selectedCustomizations?.engravedName]);

  const form = useForm<FormData>({
    resolver: currentResolver,
    defaultValues: {
      customerDetails: {
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
      },
      memorialDetails: {
        deceasedName: "",
        birthDate: "",
        deathDate: "",
        inscription: "",
        baseblockText: "",
      },
      deliveryDetails: {
        deliveryMethod: "factory-pickup", // This will be overridden when customizations load
        address: "",
        city: "",
        province: "",
        postalCode: "",
        deliveryNotes: "",
        graveNumber: "",
        contactPersonName: "",
        contactPersonPhone: "",
      },
      termsAccepted: false,
    },
    mode: "onChange"
  });

  // Watch memorial details for real-time preview
  const memorialDetails = form.watch("memorialDetails");

  useEffect(() => {
    // Load selected design and customizations from sessionStorage
    const design = sessionStorage.getItem('selectedDesign');
    const customizations = sessionStorage.getItem('customizations');
    const savedCustomerDetails = sessionStorage.getItem('customerDetails');
    const savedMemorialDetails = sessionStorage.getItem('memorialDetails');
    const savedDeliveryDetails = sessionStorage.getItem('deliveryDetails');
    
    if (design) {
      setSelectedDesign(JSON.parse(design));
    }
    if (customizations) {
      const parsedCustomizations = JSON.parse(customizations);
      setSelectedCustomizations(parsedCustomizations);
      
      // Update form default values based on selected delivery method
      form.setValue("deliveryDetails.deliveryMethod", parsedCustomizations.deliveryMethod);
    }
    
    // Restore previously filled customer details
    if (savedCustomerDetails) {
      try {
        const parsedCustomerDetails = JSON.parse(savedCustomerDetails);
        form.setValue("customerDetails.firstName", parsedCustomerDetails.firstName || "");
        form.setValue("customerDetails.lastName", parsedCustomerDetails.lastName || "");
        form.setValue("customerDetails.email", parsedCustomerDetails.email || "");
        form.setValue("customerDetails.phone", parsedCustomerDetails.phone || "");
      } catch (error) {
        console.log('Error loading saved customer details:', error);
      }
    }
    
    // Restore previously filled memorial details
    if (savedMemorialDetails) {
      try {
        const parsedMemorialDetails = JSON.parse(savedMemorialDetails);
        form.setValue("memorialDetails.deceasedName", parsedMemorialDetails.deceasedName || "");
        form.setValue("memorialDetails.birthDate", parsedMemorialDetails.birthDate || "");
        form.setValue("memorialDetails.deathDate", parsedMemorialDetails.deathDate || "");
        form.setValue("memorialDetails.inscription", parsedMemorialDetails.inscription || "");
        form.setValue("memorialDetails.baseblockText", parsedMemorialDetails.baseblockText || "");
        // Restore uploaded image if it exists
        if (parsedMemorialDetails.uploadedImage) {
          setUploadedImage(parsedMemorialDetails.uploadedImage);
        }
      } catch (error) {
        console.log('Error loading saved memorial details:', error);
      }
    }
    
    // Restore previously filled delivery details
    if (savedDeliveryDetails) {
      try {
        const parsedDeliveryDetails = JSON.parse(savedDeliveryDetails);
        // Only restore fields that aren't already set by customizations
        if (parsedDeliveryDetails.address) form.setValue("deliveryDetails.address", parsedDeliveryDetails.address);
        if (parsedDeliveryDetails.city) form.setValue("deliveryDetails.city", parsedDeliveryDetails.city);
        if (parsedDeliveryDetails.province) form.setValue("deliveryDetails.province", parsedDeliveryDetails.province);
        if (parsedDeliveryDetails.postalCode) form.setValue("deliveryDetails.postalCode", parsedDeliveryDetails.postalCode);
        if (parsedDeliveryDetails.deliveryNotes) form.setValue("deliveryDetails.deliveryNotes", parsedDeliveryDetails.deliveryNotes);
        if (parsedDeliveryDetails.graveNumber) form.setValue("deliveryDetails.graveNumber", parsedDeliveryDetails.graveNumber);
        if (parsedDeliveryDetails.contactPersonName) form.setValue("deliveryDetails.contactPersonName", parsedDeliveryDetails.contactPersonName);
        if (parsedDeliveryDetails.contactPersonPhone) form.setValue("deliveryDetails.contactPersonPhone", parsedDeliveryDetails.contactPersonPhone);
      } catch (error) {
        console.log('Error loading saved delivery details:', error);
      }
    }
  }, [form]);

  const onSubmit = (data: FormData) => {
    // Store form details for order summary, including uploaded image
    const memorialDetailsWithImage = {
      ...data.memorialDetails,
      uploadedImage: uploadedImage
    };
    sessionStorage.setItem('customerDetails', JSON.stringify(data.customerDetails));
    sessionStorage.setItem('memorialDetails', JSON.stringify(memorialDetailsWithImage));
    sessionStorage.setItem('deliveryDetails', JSON.stringify(data.deliveryDetails));
    setLocation('/order-summary');
    
    // Scroll to top of the order summary page
    setTimeout(() => {
      window.scrollTo(0, 0);
    }, 100);
  };

  return (
    <div className="min-h-screen bg-card py-8 md:py-16">
      <div className="container mx-auto px-2 md:px-4">
        <div className="text-center mb-12">
          <h3 className="text-3xl font-bold text-foreground font-serif mb-4" data-testid="text-customer-details-title">
            Customer & Memorial Details
          </h3>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Enter your contact information, memorial details, and delivery preferences to complete your order.
          </p>
        </div>

        <div className="max-w-6xl mx-auto">
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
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
                        <Label htmlFor="birthDate" className="text-sm font-medium text-foreground mb-2">
                          Birth Date *
                        </Label>
                        <DateInput
                          id="birthDate"
                          value={form.watch("memorialDetails.birthDate") || ''}
                          onChange={(value) => form.setValue("memorialDetails.birthDate", value)}
                          data-testid="input-birth-date"
                        />
                        {form.formState.errors.memorialDetails?.birthDate && (
                          <p className="text-destructive text-sm mt-1" data-testid="error-birth-date">
                            {form.formState.errors.memorialDetails.birthDate.message}
                          </p>
                        )}
                      </div>
                      <div>
                        <Label htmlFor="deathDate" className="text-sm font-medium text-foreground mb-2">
                          Death Date *
                        </Label>
                        <DateInput
                          id="deathDate"
                          value={form.watch("memorialDetails.deathDate") || ''}
                          onChange={(value) => form.setValue("memorialDetails.deathDate", value)}
                          data-testid="input-death-date"
                        />
                        {form.formState.errors.memorialDetails?.deathDate && (
                          <p className="text-destructive text-sm mt-1" data-testid="error-death-date">
                            {form.formState.errors.memorialDetails.deathDate.message}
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
                    
                    {/* Conditional Baseblock Text Input - Only show if Engraved Name is selected */}
                    {selectedCustomizations?.engravedName && (
                      <div className="p-4 bg-accent rounded-lg border border-primary/20">
                        <Label htmlFor="baseblockText" className="text-sm font-medium text-foreground mb-2">
                          Baseblock Engraving Text *
                        </Label>
                        <Input
                          id="baseblockText"
                          {...form.register("memorialDetails.baseblockText")}
                          placeholder="Enter text to be engraved on the baseblock"
                          data-testid="input-baseblock-text"
                        />
                        <p className="text-sm text-muted-foreground mt-2">
                          This text will be professionally engraved on the memorial baseblock. Please ensure spelling is correct.
                        </p>
                        {form.formState.errors.memorialDetails?.baseblockText && (
                          <p className="text-destructive text-sm mt-1" data-testid="error-baseblock-text">
                            {form.formState.errors.memorialDetails.baseblockText.message}
                          </p>
                        )}
                      </div>
                    )}
                    <div>
                      <Label htmlFor="photo" className="text-sm font-medium text-foreground mb-2">
                        Memorial Photo
                      </Label>
                      <Input
                        id="photo"
                        type="file"
                        accept="image/*"
                        className="cursor-pointer"
                        data-testid="input-photo"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            // Check file size (10MB limit)
                            if (file.size > 10 * 1024 * 1024) {
                              alert('File size too large. Please choose a file under 10MB.');
                              return;
                            }
                            
                            const reader = new FileReader();
                            reader.onload = (event) => {
                              if (event.target?.result) {
                                setUploadedImage(event.target.result as string);
                              }
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                      {uploadedImage && (
                        <div className="mt-4">
                          <img 
                            src={uploadedImage} 
                            alt="Uploaded memorial photo preview" 
                            className="w-32 h-32 object-cover rounded-lg border border-border"
                            data-testid="img-uploaded-preview"
                          />
                        </div>
                      )}
                      <p className="text-sm text-muted-foreground mt-2">
                        Make sure it is the best quality. File size maximum 10 MB
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Design Preview */}
              {selectedDesign && (
                <Card className="bg-granite-50 hidden md:block">
                  <CardContent className="p-6">
                    <h4 className="text-xl font-semibold text-foreground mb-6" data-testid="text-preview-title">
                      Memorial Preview
                    </h4>
                    <div className="relative bg-white rounded-lg p-4 shadow-inner">
                      <div className="relative w-full h-80 flex items-center justify-center">
                        <img 
                          src={frontImages[selectedDesign.frontImageUrl as DesignId]}
                          alt={`${selectedDesign.name} preview`}
                          className="w-full h-full object-contain"
                          data-testid="img-memorial-preview"
                        />
                      </div>
                      <p className="text-xs text-muted-foreground mt-4 text-center">
                        Selected design: {selectedDesign.name}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Customer Information */}
            <Card className="bg-granite-50">
              <CardContent className="p-6">
                <h4 className="text-xl font-semibold text-foreground mb-6" data-testid="text-customer-info-title">
                  Your Contact Information
                </h4>
                <div className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="firstName" className="text-sm font-medium text-foreground mb-2">
                        First Name *
                      </Label>
                      <Input
                        id="firstName"
                        {...form.register("customerDetails.firstName")}
                        placeholder="Your first name"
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
                        placeholder="Your last name"
                        data-testid="input-last-name"
                      />
                      {form.formState.errors.customerDetails?.lastName && (
                        <p className="text-destructive text-sm mt-1" data-testid="error-last-name">
                          {form.formState.errors.customerDetails.lastName.message}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="email" className="text-sm font-medium text-foreground mb-2">
                        Email Address *
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        {...form.register("customerDetails.email")}
                        placeholder="your.email@example.com"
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
                        placeholder="+27 xx xxx xxxx"
                        data-testid="input-phone"
                      />
                      {form.formState.errors.customerDetails?.phone && (
                        <p className="text-destructive text-sm mt-1" data-testid="error-phone">
                          {form.formState.errors.customerDetails.phone.message}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Delivery Information */}
            <Card className="bg-granite-50">
              <CardContent className="p-6">
                <h4 className="text-xl font-semibold text-foreground mb-6" data-testid="text-delivery-info-title">
                  Delivery Information
                </h4>
                <div className="space-y-6">
                  {/* Selected Service Type Display */}
                  <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <h5 className="text-lg font-medium text-blue-800 mb-2" data-testid="text-selected-service">
                      Selected Service Type
                    </h5>
                    <p className="text-blue-700 font-medium">
                      {form.watch("deliveryDetails.deliveryMethod") === "factory-pickup" && "Factory Pickup"}
                      {form.watch("deliveryDetails.deliveryMethod") === "delivery" && "Delivery to Your Door"}
                      {form.watch("deliveryDetails.deliveryMethod") === "installation" && "Delivery & Installation"}
                    </p>
                    <p className="text-sm text-blue-600 mt-1">
                      Selected during customization. To change this, please go back to the customization page.
                    </p>
                    <div className="text-sm text-blue-700 mt-2 p-2 bg-blue-100 rounded border">
                      <strong>Timeline:</strong> 
                      {form.watch("deliveryDetails.deliveryMethod") === "factory-pickup" && "Normally 5-6 working days"}
                      {form.watch("deliveryDetails.deliveryMethod") === "delivery" && "Normally 7-10 days"}
                      {form.watch("deliveryDetails.deliveryMethod") === "installation" && "Normally 10-14 days"}
                      <br />
                      {form.watch("deliveryDetails.deliveryMethod") === "factory-pickup" && "We will send you a notification when your memorial is ready for collection."}
                      {form.watch("deliveryDetails.deliveryMethod") === "delivery" && "We will send you a notification when your memorial will be delivered."}
                      {form.watch("deliveryDetails.deliveryMethod") === "installation" && "We will send you a notification when your memorial will be installed."}
                    </div>
                  </div>

                  {/* Factory Address Display */}
                  {form.watch("deliveryDetails.deliveryMethod") === "factory-pickup" && (
                    <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                      <h5 className="text-lg font-medium text-green-800 mb-3" data-testid="text-factory-address">
                        Collection Address
                      </h5>
                      <div className="text-sm text-green-700">
                        <p><strong>Elite Memorials Factory</strong></p>
                        <p>7 Bantjes Road, City Deep</p>
                        <p>Johannesburg, Gauteng 2197</p>
                        <p>South Africa</p>
                        <div className="mt-3 p-2 bg-green-100 rounded">
                          <strong>Collection Hours:</strong> Monday - Friday: 8:00 AM - 4:30 PM<br />
                          <strong>Contact:</strong> 011-894-5678
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Address Fields for Delivery and Installation */}
                  {(form.watch("deliveryDetails.deliveryMethod") === "delivery" || form.watch("deliveryDetails.deliveryMethod") === "installation") && (
                    <>
                      <LocationInput
                        onAddressChange={(address) => form.setValue("deliveryDetails.address", address)}
                        onCityChange={(city) => form.setValue("deliveryDetails.city", city)}
                        onProvinceChange={(province) => form.setValue("deliveryDetails.province", province)}
                        onPostalCodeChange={(postalCode) => form.setValue("deliveryDetails.postalCode", postalCode)}
                        onValidationChange={(isValid, reason) => {
                          setIsDeliveryValid(isValid);
                          setDeliveryValidationMessage(reason || '');
                        }}
                        currentAddress={form.watch("deliveryDetails.address")}
                        currentCity={form.watch("deliveryDetails.city")}
                        currentProvince={form.watch("deliveryDetails.province")}
                        currentPostalCode={form.watch("deliveryDetails.postalCode")}
                      />
                      {form.formState.errors.deliveryDetails?.address && (
                        <p className="text-destructive text-sm mt-1" data-testid="error-address">
                          {form.formState.errors.deliveryDetails.address.message}
                        </p>
                      )}
                      <div className="grid md:grid-cols-3 gap-6">
                        <div>
                          <Label htmlFor="city" className="text-sm font-medium text-foreground mb-2">
                            City *
                          </Label>
                          <Input
                            id="city"
                            value={form.watch("deliveryDetails.city")}
                            onChange={(e) => form.setValue("deliveryDetails.city", e.target.value)}
                            placeholder="City"
                            className="bg-white"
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
                          <Select 
                            value={form.watch("deliveryDetails.province")}
                            onValueChange={(value) => form.setValue("deliveryDetails.province", value)}
                          >
                            <SelectTrigger className="bg-white" data-testid="select-province">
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
                            value={form.watch("deliveryDetails.postalCode")}
                            onChange={(e) => form.setValue("deliveryDetails.postalCode", e.target.value)}
                            placeholder="0000"
                            className="bg-white"
                            data-testid="input-postal-code"
                          />
                      {form.formState.errors.deliveryDetails?.postalCode && (
                        <p className="text-destructive text-sm mt-1" data-testid="error-postal-code">
                          {form.formState.errors.deliveryDetails.postalCode.message}
                        </p>
                      )}
                    </div>
                  </div>
                    </>
                  )}

                  {/* Installation-specific fields */}
                  {form.watch("deliveryDetails.deliveryMethod") === "installation" && (
                    <div className="space-y-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                      <h5 className="text-lg font-medium text-blue-800" data-testid="text-installation-details">
                        Installation Details Required
                      </h5>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="graveNumber" className="text-sm font-medium text-foreground mb-2">
                            Grave Number *
                          </Label>
                          <Input
                            id="graveNumber"
                            {...form.register("deliveryDetails.graveNumber")}
                            placeholder="Enter grave number"
                            className="bg-white"
                            data-testid="input-grave-number"
                          />
                          {form.formState.errors.deliveryDetails?.graveNumber && (
                            <p className="text-destructive text-sm mt-1" data-testid="error-grave-number">
                              {form.formState.errors.deliveryDetails.graveNumber.message}
                            </p>
                          )}
                        </div>
                        <div>
                          <Label htmlFor="contactPersonName" className="text-sm font-medium text-foreground mb-2">
                            Contact Person Name *
                          </Label>
                          <Input
                            id="contactPersonName"
                            {...form.register("deliveryDetails.contactPersonName")}
                            placeholder="Name of person who will be at cemetery"
                            className="bg-white"
                            data-testid="input-contact-name"
                          />
                          {form.formState.errors.deliveryDetails?.contactPersonName && (
                            <p className="text-destructive text-sm mt-1" data-testid="error-contact-name">
                              {form.formState.errors.deliveryDetails.contactPersonName.message}
                            </p>
                          )}
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="contactPersonPhone" className="text-sm font-medium text-foreground mb-2">
                          Contact Person Phone *
                        </Label>
                        <Input
                          id="contactPersonPhone"
                          {...form.register("deliveryDetails.contactPersonPhone")}
                          placeholder="Phone number of contact person"
                          className="bg-white"
                          data-testid="input-contact-phone"
                        />
                        {form.formState.errors.deliveryDetails?.contactPersonPhone && (
                          <p className="text-destructive text-sm mt-1" data-testid="error-contact-phone">
                            {form.formState.errors.deliveryDetails.contactPersonPhone.message}
                          </p>
                        )}
                      </div>
                      <div className="text-sm text-blue-700 bg-blue-100 p-3 rounded">
                        <strong>Note:</strong> The contact person must be present at the cemetery during installation to show our team the exact grave location.
                      </div>
                    </div>
                  )}

                  {/* Special Requirements - only show for delivery and installation */}
                  {(form.watch("deliveryDetails.deliveryMethod") === "delivery" || form.watch("deliveryDetails.deliveryMethod") === "installation") && (
                    <div>
                      <Label htmlFor="deliveryNotes" className="text-sm font-medium text-foreground mb-2">
                        Special Delivery / Installation Requirements
                      </Label>
                      <Textarea
                        id="deliveryNotes"
                        rows={3}
                        {...form.register("deliveryDetails.deliveryNotes")}
                        placeholder="Any special instructions for delivery (e.g., contact cemetery caretaker, specific access requirements)"
                        data-testid="textarea-delivery-notes"
                      />
                    </div>
                  )}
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
                onClick={() => setLocation(`/customize/${selectedDesign?.id}`)}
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
