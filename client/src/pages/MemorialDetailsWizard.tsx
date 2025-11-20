import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, ArrowRight, CheckCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface Order {
  id: string;
  designId: string;
  detailsStatus: "details_pending" | "details_completed";
  memorialDetails: {
    deceasedName: string;
    birthDate: string;
    deathDate: string;
    inscription?: string;
  };
  customizations: {
    engravedName: boolean;
    engravingColor?: string;
    engravedPillars: boolean;
    polishedBack: boolean;
    deliveryMethod: string;
  };
  deliveryDetails: {
    deliveryMethod: string;
    address?: string;
    city?: string;
    province?: string;
    postalCode?: string;
    graveNumber?: string;
    contactPersonName?: string;
    contactPersonPhone?: string;
  };
}

interface OrderGroup {
  id: string;
  customerDetails: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
  };
  itemCount: number;
  paymentStatus: string;
}

const memorialDetailsSchema = z.object({
  deceasedName: z.string().min(1, "Name of deceased is required"),
  birthDate: z.string().min(1, "Birth date is required"),
  deathDate: z.string().min(1, "Death date is required"),
  inscription: z.string().optional(),
  engravedName: z.boolean().default(false),
  engravingColor: z.enum(["white", "gold", "silver"]).optional(),
  engravedPillars: z.boolean().default(false),
  polishedBack: z.boolean().default(false),
  deliveryMethod: z.enum(["factory-pickup", "delivery", "installation"]),
  address: z.string().optional(),
  city: z.string().optional(),
  province: z.string().optional(),
  postalCode: z.string().optional(),
  graveNumber: z.string().optional(),
  contactPersonName: z.string().optional(),
  contactPersonPhone: z.string().optional(),
});

type MemorialDetailsFormData = z.infer<typeof memorialDetailsSchema>;

export default function MemorialDetailsWizard() {
  const { orderGroupId } = useParams<{ orderGroupId: string }>();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [currentOrderIndex, setCurrentOrderIndex] = useState(0);

  // Fetch order group and its orders
  const { data: orderGroupData, isLoading } = useQuery<{
    orderGroup: OrderGroup;
    orders: Order[];
  }>({
    queryKey: ["/api/order-groups", orderGroupId],
  });

  const orders = orderGroupData?.orders || [];
  const orderGroup = orderGroupData?.orderGroup;
  const currentOrder = orders[currentOrderIndex];

  const form = useForm<MemorialDetailsFormData>({
    resolver: zodResolver(memorialDetailsSchema),
    defaultValues: {
      deceasedName: "",
      birthDate: "",
      deathDate: "",
      inscription: "",
      engravedName: false,
      engravedPillars: false,
      polishedBack: false,
      deliveryMethod: "factory-pickup",
    },
  });

  // Update form when current order changes
  useEffect(() => {
    if (currentOrder) {
      form.reset({
        deceasedName: currentOrder.memorialDetails.deceasedName === "PENDING" ? "" : currentOrder.memorialDetails.deceasedName,
        birthDate: currentOrder.memorialDetails.birthDate === "PENDING" ? "" : currentOrder.memorialDetails.birthDate,
        deathDate: currentOrder.memorialDetails.deathDate === "PENDING" ? "" : currentOrder.memorialDetails.deathDate,
        inscription: currentOrder.memorialDetails.inscription || "",
        engravedName: currentOrder.customizations.engravedName,
        engravingColor: currentOrder.customizations.engravingColor as "white" | "gold" | "silver" | undefined,
        engravedPillars: currentOrder.customizations.engravedPillars,
        polishedBack: currentOrder.customizations.polishedBack,
        deliveryMethod: currentOrder.deliveryDetails.deliveryMethod as "factory-pickup" | "delivery" | "installation",
        address: currentOrder.deliveryDetails.address || "",
        city: currentOrder.deliveryDetails.city || "",
        province: currentOrder.deliveryDetails.province || "",
        postalCode: currentOrder.deliveryDetails.postalCode || "",
        graveNumber: currentOrder.deliveryDetails.graveNumber || "",
        contactPersonName: currentOrder.deliveryDetails.contactPersonName || "",
        contactPersonPhone: currentOrder.deliveryDetails.contactPersonPhone || "",
      });
    }
  }, [currentOrder, form]);

  const updateOrderMutation = useMutation({
    mutationFn: async (data: MemorialDetailsFormData) => {
      const response = await apiRequest("PATCH", `/api/orders/${currentOrder.id}/details`, data);
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/order-groups", orderGroupId] });
      
      // Check if this was the last order
      if (currentOrderIndex === orders.length - 1) {
        toast({
          title: "All Memorials Completed!",
          description: "Thank you for providing the details. Your orders are being processed.",
        });
        setLocation("/");
      } else {
        toast({
          title: "Memorial Details Saved",
          description: `Moving to memorial ${currentOrderIndex + 2} of ${orders.length}`,
        });
        setCurrentOrderIndex(currentOrderIndex + 1);
      }
    },
    onError: (error) => {
      toast({
        title: "Error Saving Details",
        description: error.message || "Failed to save memorial details. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: MemorialDetailsFormData) => {
    updateOrderMutation.mutate(data);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!orderGroup || !currentOrder) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="p-8 text-center">
            <h2 className="text-xl font-semibold mb-4">Order Group Not Found</h2>
            <p className="text-muted-foreground mb-6">
              The order group you're looking for doesn't exist or has been completed.
            </p>
            <Button onClick={() => setLocation("/")}>Go Home</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const completedCount = orders.filter(o => o.detailsStatus === "details_completed").length;
  const progressPercentage = (completedCount / orders.length) * 100;

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Memorial Details Collection
          </h1>
          <p className="text-muted-foreground">
            Please provide details for each memorial design you've ordered.
          </p>
        </div>

        {/* Progress */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="text-sm font-medium">
                Memorial {currentOrderIndex + 1} of {orders.length}
              </div>
              <div className="text-sm text-muted-foreground">
                {completedCount} / {orders.length} completed
              </div>
            </div>
            <Progress value={progressPercentage} className="h-2" />
          </CardContent>
        </Card>

        {/* Memorial Form */}
        <Card>
          <CardHeader>
            <CardTitle>
              Memorial {currentOrderIndex + 1} - Design {currentOrder.designId}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                {/* Memorial Details Section */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Memorial Details</h3>
                  
                  <FormField
                    control={form.control}
                    name="deceasedName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Name of Deceased *</FormLabel>
                        <FormControl>
                          <Input placeholder="John Doe" {...field} data-testid="input-deceased-name" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="birthDate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Birth Date *</FormLabel>
                          <FormControl>
                            <Input type="date" {...field} data-testid="input-birth-date" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="deathDate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Death Date *</FormLabel>
                          <FormControl>
                            <Input type="date" {...field} data-testid="input-death-date" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="inscription"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Epitaph / Inscription (Optional)</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="In loving memory..."
                            className="min-h-[100px]"
                            {...field}
                            data-testid="textarea-inscription"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Customizations Section */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Customizations</h3>
                  
                  <FormField
                    control={form.control}
                    name="engravedName"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            data-testid="checkbox-engraved-name"
                          />
                        </FormControl>
                        <div className="space-y-1 leading-none">
                          <FormLabel>Engraved Name</FormLabel>
                        </div>
                      </FormItem>
                    )}
                  />

                  {form.watch("engravedName") && (
                    <FormField
                      control={form.control}
                      name="engravingColor"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Engraving Color</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-engraving-color">
                                <SelectValue placeholder="Select color" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="gold">Gold</SelectItem>
                              <SelectItem value="silver">Silver</SelectItem>
                              <SelectItem value="white">White</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}

                  <FormField
                    control={form.control}
                    name="engravedPillars"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            data-testid="checkbox-engraved-pillars"
                          />
                        </FormControl>
                        <div className="space-y-1 leading-none">
                          <FormLabel>Engraved Pillars</FormLabel>
                        </div>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="polishedBack"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            data-testid="checkbox-polished-back"
                          />
                        </FormControl>
                        <div className="space-y-1 leading-none">
                          <FormLabel>Polished Back</FormLabel>
                        </div>
                      </FormItem>
                    )}
                  />
                </div>

                {/* Delivery Section */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Delivery Method</h3>
                  
                  <FormField
                    control={form.control}
                    name="deliveryMethod"
                    render={({ field }) => (
                      <FormItem className="space-y-3">
                        <FormControl>
                          <RadioGroup
                            onValueChange={field.onChange}
                            value={field.value}
                            className="flex flex-col space-y-1"
                          >
                            <FormItem className="flex items-center space-x-3 space-y-0">
                              <FormControl>
                                <RadioGroupItem value="factory-pickup" data-testid="radio-factory-pickup" />
                              </FormControl>
                              <Label className="font-normal">
                                Factory Pickup - Collect from factory
                              </Label>
                            </FormItem>
                            <FormItem className="flex items-center space-x-3 space-y-0">
                              <FormControl>
                                <RadioGroupItem value="delivery" data-testid="radio-delivery" />
                              </FormControl>
                              <Label className="font-normal">
                                Delivery - We deliver to your address
                              </Label>
                            </FormItem>
                            <FormItem className="flex items-center space-x-3 space-y-0">
                              <FormControl>
                                <RadioGroupItem value="installation" data-testid="radio-installation" />
                              </FormControl>
                              <Label className="font-normal">
                                Installation - We deliver and install at cemetery
                              </Label>
                            </FormItem>
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {(form.watch("deliveryMethod") === "delivery" || form.watch("deliveryMethod") === "installation") && (
                    <div className="space-y-4 pl-6 border-l-2 border-muted">
                      <FormField
                        control={form.control}
                        name="address"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Address</FormLabel>
                            <FormControl>
                              <Input placeholder="123 Main Street" {...field} data-testid="input-address" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="city"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>City</FormLabel>
                              <FormControl>
                                <Input placeholder="Cape Town" {...field} data-testid="input-city" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="province"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Province</FormLabel>
                              <FormControl>
                                <Input placeholder="Western Cape" {...field} data-testid="input-province" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <FormField
                        control={form.control}
                        name="postalCode"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Postal Code</FormLabel>
                            <FormControl>
                              <Input placeholder="8001" {...field} data-testid="input-postal-code" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  )}

                  {form.watch("deliveryMethod") === "installation" && (
                    <div className="space-y-4 pl-6 border-l-2 border-muted">
                      <FormField
                        control={form.control}
                        name="graveNumber"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Grave Number</FormLabel>
                            <FormControl>
                              <Input placeholder="Plot 123" {...field} data-testid="input-grave-number" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="contactPersonName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>On-site Contact Person Name</FormLabel>
                            <FormControl>
                              <Input placeholder="John Smith" {...field} data-testid="input-contact-name" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="contactPersonPhone"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>On-site Contact Person Phone</FormLabel>
                            <FormControl>
                              <Input placeholder="+27 12 345 6789" {...field} data-testid="input-contact-phone" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  )}
                </div>

                {/* Form buttons */}
                <div className="flex justify-between pt-6">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      if (currentOrderIndex > 0) {
                        setCurrentOrderIndex(currentOrderIndex - 1);
                      }
                    }}
                    disabled={currentOrderIndex === 0}
                  >
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Previous
                  </Button>

                  <Button
                    type="submit"
                    disabled={updateOrderMutation.isPending}
                  >
                    {updateOrderMutation.isPending ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <>
                        {currentOrderIndex === orders.length - 1 ? (
                          <>
                            Complete
                            <CheckCircle className="ml-2 h-4 w-4" />
                          </>
                        ) : (
                          <>
                            Save & Continue
                            <ArrowRight className="ml-2 h-4 w-4" />
                          </>
                        )}
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
