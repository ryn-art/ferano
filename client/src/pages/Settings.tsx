import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Plus, Pencil, Trash2, Globe, Mail, Phone, Palette, Upload, X, Home, RotateCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import type { SupplierBranding, CustomizationPricing } from "@shared/schema";
import { ObjectUploader } from "@/components/ObjectUploader";
import type { UploadResult } from "@uppy/core";

const supplierBrandingFormSchema = z.object({
  domain: z.string().min(1, "Domain is required"),
  supplierId: z.string().min(1, "Supplier ID is required"),
  supplierName: z.string().min(1, "Supplier name is required"),
  loginEmail: z.string().email("Must be a valid email").optional().or(z.literal("")),
  password: z.string().min(6, "Password must be at least 6 characters").optional().or(z.literal("")),
  logoUrl: z.string().nullable().optional(),
  primaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Must be a valid hex color"),
  secondaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Must be a valid hex color"),
  contactEmail: z.string().email("Must be a valid email"),
  contactPhone: z.string().min(1, "Phone is required"),
  contactAddress: z.string().nullable().optional(),
  notificationEmails: z.string().min(1, "At least one notification email is required"),
  isActive: z.boolean(),
});

type SupplierBrandingFormData = z.infer<typeof supplierBrandingFormSchema>;

const customizationPricingFormSchema = z.object({
  itemType: z.string().min(1, "Item type is required"),
  name: z.string().min(1, "Name is required"),
  description: z.string().min(1, "Description is required"),
  price: z.number().min(0, "Price must be positive"),
  isActive: z.boolean(),
});

type CustomizationPricingFormData = z.infer<typeof customizationPricingFormSchema>;

export default function Settings() {
  const { toast } = useToast();
  const [editingSupplier, setEditingSupplier] = useState<SupplierBranding | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingPricing, setEditingPricing] = useState<CustomizationPricing | null>(null);
  const [isPricingDialogOpen, setIsPricingDialogOpen] = useState(false);
  const [uploadedLogoUrl, setUploadedLogoUrl] = useState<string | null>(null);

  const { data: suppliers = [], isLoading } = useQuery<SupplierBranding[]>({
    queryKey: ["/api/supplier-branding"],
  });

  const { data: pricingItems = [], isLoading: isPricingLoading } = useQuery<CustomizationPricing[]>({
    queryKey: ["/api/customization-pricing"],
  });

  const form = useForm<SupplierBrandingFormData>({
    resolver: zodResolver(supplierBrandingFormSchema),
    defaultValues: {
      domain: "",
      supplierId: "",
      supplierName: "",
      loginEmail: "",
      password: "",
      logoUrl: null,
      primaryColor: "#8B7355",
      secondaryColor: "#D4AF37",
      contactEmail: "",
      contactPhone: "",
      contactAddress: null,
      notificationEmails: "",
      isActive: true,
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: SupplierBrandingFormData) => {
      const payload = {
        ...data,
        notificationEmails: data.notificationEmails.split(",").map(e => e.trim()),
      };
      return apiRequest("POST", "/api/supplier-branding", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/supplier-branding"] });
      queryClient.invalidateQueries({ queryKey: ["/api/supplier-branding/current"] });
      toast({ title: "Supplier created successfully" });
      setIsDialogOpen(false);
      form.reset();
    },
    onError: () => {
      toast({ title: "Failed to create supplier", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: SupplierBrandingFormData }) => {
      const payload = {
        ...data,
        notificationEmails: data.notificationEmails.split(",").map(e => e.trim()),
      };
      return apiRequest("PATCH", `/api/supplier-branding/${id}`, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/supplier-branding"] });
      queryClient.invalidateQueries({ queryKey: ["/api/supplier-branding/current"] });
      toast({ title: "Supplier updated successfully" });
      setIsDialogOpen(false);
      setEditingSupplier(null);
      form.reset();
    },
    onError: () => {
      toast({ title: "Failed to update supplier", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/supplier-branding/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/supplier-branding"] });
      toast({ title: "Supplier deactivated successfully" });
    },
    onError: () => {
      toast({ title: "Failed to deactivate supplier", variant: "destructive" });
    },
  });

  const reactivateMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("PATCH", `/api/supplier-branding/${id}/reactivate`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/supplier-branding"] });
      toast({ title: "Supplier reactivated successfully" });
    },
    onError: () => {
      toast({ title: "Failed to reactivate supplier", variant: "destructive" });
    },
  });

  const pricingForm = useForm<CustomizationPricingFormData>({
    resolver: zodResolver(customizationPricingFormSchema),
    defaultValues: {
      itemType: "",
      name: "",
      description: "",
      price: 0,
      isActive: true,
    },
  });

  const createPricingMutation = useMutation({
    mutationFn: async (data: CustomizationPricingFormData) => {
      return apiRequest("POST", "/api/customization-pricing", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/customization-pricing"] });
      toast({ title: "Pricing created successfully" });
      setIsPricingDialogOpen(false);
      pricingForm.reset();
    },
    onError: () => {
      toast({ title: "Failed to create pricing", variant: "destructive" });
    },
  });

  const updatePricingMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: CustomizationPricingFormData }) => {
      return apiRequest("PATCH", `/api/customization-pricing/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/customization-pricing"] });
      toast({ title: "Pricing updated successfully" });
      setIsPricingDialogOpen(false);
      setEditingPricing(null);
      pricingForm.reset();
    },
    onError: () => {
      toast({ title: "Failed to update pricing", variant: "destructive" });
    },
  });

  const deletePricingMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/customization-pricing/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/customization-pricing"] });
      toast({ title: "Pricing deleted successfully" });
    },
    onError: () => {
      toast({ title: "Failed to delete pricing", variant: "destructive" });
    },
  });

  const handleOpenPricingDialog = (pricing?: CustomizationPricing) => {
    if (pricing) {
      setEditingPricing(pricing);
      pricingForm.reset({
        itemType: pricing.itemType,
        name: pricing.name,
        description: pricing.description,
        price: pricing.price,
        isActive: pricing.isActive,
      });
    } else {
      setEditingPricing(null);
      pricingForm.reset();
    }
    setIsPricingDialogOpen(true);
  };

  const handlePricingSubmit = (data: CustomizationPricingFormData) => {
    if (editingPricing) {
      updatePricingMutation.mutate({ id: editingPricing.id, data });
    } else {
      createPricingMutation.mutate(data);
    }
  };

  const handleOpenDialog = (supplier?: SupplierBranding) => {
    if (supplier) {
      setEditingSupplier(supplier);
      setUploadedLogoUrl(supplier.logoUrl || null);
      form.reset({
        domain: supplier.domain,
        supplierId: supplier.supplierId,
        supplierName: supplier.supplierName,
        loginEmail: supplier.loginEmail || "",
        password: "",
        logoUrl: supplier.logoUrl,
        primaryColor: supplier.primaryColor,
        secondaryColor: supplier.secondaryColor,
        contactEmail: supplier.contactEmail,
        contactPhone: supplier.contactPhone,
        contactAddress: supplier.contactAddress,
        notificationEmails: supplier.notificationEmails.join(", "),
        isActive: supplier.isActive,
      });
    } else {
      setEditingSupplier(null);
      setUploadedLogoUrl(null);
      form.reset();
    }
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingSupplier(null);
    setUploadedLogoUrl(null);
    form.reset();
  };

  const onSubmit = (data: SupplierBrandingFormData) => {
    if (editingSupplier) {
      updateMutation.mutate({ id: editingSupplier.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <Link href="/">
          <Button variant="outline" data-testid="button-back-home">
            <Home className="h-4 w-4 mr-2" />
            Back to Home
          </Button>
        </Link>
      </div>
      
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Supplier Management</CardTitle>
            <CardDescription>
              Manage supplier brandings for multi-tenant system
            </CardDescription>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => handleOpenDialog()} data-testid="button-add-supplier">
                <Plus className="h-4 w-4 mr-2" />
                Add Supplier
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingSupplier ? "Edit Supplier" : "Add New Supplier"}
                </DialogTitle>
                <DialogDescription>
                  Configure supplier branding and notification settings
                </DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="domain"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Domain</FormLabel>
                          <FormControl>
                            <div className="flex items-center gap-2">
                              <Globe className="h-4 w-4 text-muted-foreground" />
                              <Input
                                placeholder="example.com or *.replit.dev"
                                {...field}
                                data-testid="input-domain"
                              />
                            </div>
                          </FormControl>
                          <FormDescription>
                            Support wildcards like *.replit.dev
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="supplierId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Supplier ID</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="unique-supplier-id"
                              {...field}
                              data-testid="input-supplier-id"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="supplierName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Supplier Name</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Memorial Services - Your City"
                            {...field}
                            data-testid="input-supplier-name"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="space-y-4 border-t pt-4">
                    <h3 className="text-sm font-medium">Login Credentials (Optional)</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="loginEmail"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Login Email</FormLabel>
                            <FormControl>
                              <Input
                                type="email"
                                placeholder="admin@supplier.com"
                                {...field}
                                data-testid="input-login-email"
                              />
                            </FormControl>
                            <FormDescription>
                              Email for supplier dashboard access
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="password"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Password</FormLabel>
                            <FormControl>
                              <Input
                                type="password"
                                placeholder={editingSupplier ? "Leave blank to keep current" : "Min 6 characters"}
                                {...field}
                                data-testid="input-password"
                              />
                            </FormControl>
                            <FormDescription>
                              {editingSupplier ? "Only fill to change password" : "Min 6 characters"}
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>

                  <FormField
                    control={form.control}
                    name="logoUrl"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Logo (Optional)</FormLabel>
                        <FormControl>
                          <div className="space-y-2">
                            <ObjectUploader
                              maxNumberOfFiles={1}
                              maxFileSize={5242880}
                              onGetUploadParameters={async () => {
                                const response = await apiRequest("POST", "/api/objects/upload", {});
                                const data = await response.json() as { uploadURL: string };
                                return {
                                  method: "PUT" as const,
                                  url: data.uploadURL,
                                };
                              }}
                              onComplete={async (result: UploadResult<Record<string, unknown>, Record<string, unknown>>) => {
                                if (result.successful && result.successful.length > 0) {
                                  const uploadedFile = result.successful[0];
                                  const uploadURL = uploadedFile.uploadURL;
                                  
                                  try {
                                    const response = await apiRequest("PUT", "/api/supplier-logos", {
                                      logoURL: uploadURL,
                                    });
                                    const data = await response.json() as { objectPath: string };
                                    const objectPath = data.objectPath;
                                    setUploadedLogoUrl(objectPath);
                                    form.setValue("logoUrl", objectPath, { shouldDirty: true, shouldValidate: true });
                                    toast({ title: "Logo uploaded successfully" });
                                  } catch (error) {
                                    console.error("Failed to set logo ACL:", error);
                                    toast({ 
                                      title: "Failed to process logo", 
                                      variant: "destructive" 
                                    });
                                  }
                                }
                              }}
                              buttonClassName="w-full"
                            >
                              <Upload className="h-4 w-4 mr-2" />
                              Upload Logo
                            </ObjectUploader>
                            {(field.value || uploadedLogoUrl) && (
                              <div className="flex items-center gap-2 p-2 border rounded-md">
                                <img 
                                  src={field.value || uploadedLogoUrl || ""} 
                                  alt="Logo preview" 
                                  className="h-12 w-auto object-contain"
                                  onError={(e) => {
                                    e.currentTarget.style.display = 'none';
                                  }}
                                />
                                <span className="text-sm text-muted-foreground flex-1 truncate">
                                  {field.value || uploadedLogoUrl}
                                </span>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => {
                                    field.onChange(null);
                                    setUploadedLogoUrl(null);
                                  }}
                                  data-testid="button-remove-logo"
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              </div>
                            )}
                          </div>
                        </FormControl>
                        <FormDescription>
                          Upload a logo image (max 5MB)
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="primaryColor"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Primary Color</FormLabel>
                          <FormControl>
                            <div className="flex items-center gap-2">
                              <Palette className="h-4 w-4 text-muted-foreground" />
                              <Input
                                type="color"
                                {...field}
                                className="h-10"
                                data-testid="input-primary-color"
                              />
                              <Input
                                type="text"
                                value={field.value}
                                onChange={field.onChange}
                                placeholder="#8B7355"
                                className="font-mono"
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="secondaryColor"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Secondary Color</FormLabel>
                          <FormControl>
                            <div className="flex items-center gap-2">
                              <Palette className="h-4 w-4 text-muted-foreground" />
                              <Input
                                type="color"
                                {...field}
                                className="h-10"
                                data-testid="input-secondary-color"
                              />
                              <Input
                                type="text"
                                value={field.value}
                                onChange={field.onChange}
                                placeholder="#D4AF37"
                                className="font-mono"
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="contactEmail"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Contact Email</FormLabel>
                          <FormControl>
                            <div className="flex items-center gap-2">
                              <Mail className="h-4 w-4 text-muted-foreground" />
                              <Input
                                type="email"
                                placeholder="info@example.com"
                                {...field}
                                data-testid="input-contact-email"
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="contactPhone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Contact Phone</FormLabel>
                          <FormControl>
                            <div className="flex items-center gap-2">
                              <Phone className="h-4 w-4 text-muted-foreground" />
                              <Input
                                placeholder="+27 11 555 0000"
                                {...field}
                                data-testid="input-contact-phone"
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="contactAddress"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Contact Address</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="123 Main Street&#10;Johannesburg, 2000"
                            {...field}
                            value={field.value || ""}
                            data-testid="input-contact-address"
                          />
                        </FormControl>
                        <FormDescription>
                          Use line breaks for multi-line addresses
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="notificationEmails"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Notification Emails</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="orders@example.com, admin@example.com"
                            {...field}
                            data-testid="input-notification-emails"
                          />
                        </FormControl>
                        <FormDescription>
                          Comma-separated list of emails to notify on orders
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="isActive"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                        <div className="space-y-0.5">
                          <FormLabel className="text-base">Active</FormLabel>
                          <FormDescription>
                            Enable this supplier branding
                          </FormDescription>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            data-testid="switch-is-active"
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <div className="flex justify-end gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleCloseDialog}
                      data-testid="button-cancel"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={createMutation.isPending || updateMutation.isPending}
                      data-testid="button-save-supplier"
                    >
                      {editingSupplier ? "Update" : "Create"} Supplier
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading...</div>
          ) : suppliers.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No suppliers configured yet
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Domain</TableHead>
                  <TableHead>Supplier Name</TableHead>
                  <TableHead>Colors</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {suppliers.map((supplier) => (
                  <TableRow key={supplier.id} data-testid={`row-supplier-${supplier.id}`}>
                    <TableCell className="font-mono text-sm" data-testid={`text-domain-${supplier.id}`}>
                      {supplier.domain}
                    </TableCell>
                    <TableCell data-testid={`text-name-${supplier.id}`}>
                      {supplier.supplierName}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div
                          className="w-6 h-6 rounded border"
                          style={{ backgroundColor: supplier.primaryColor }}
                          title={supplier.primaryColor}
                        />
                        <div
                          className="w-6 h-6 rounded border"
                          style={{ backgroundColor: supplier.secondaryColor }}
                          title={supplier.secondaryColor}
                        />
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">
                      <div>{supplier.contactEmail}</div>
                      <div className="text-muted-foreground">{supplier.contactPhone}</div>
                    </TableCell>
                    <TableCell>
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                          supplier.isActive
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-700"
                        }`}
                        data-testid={`status-${supplier.id}`}
                      >
                        {supplier.isActive ? "Active" : "Inactive"}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleOpenDialog(supplier)}
                          data-testid={`button-edit-${supplier.id}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        {supplier.isActive ? (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => deleteMutation.mutate(supplier.id)}
                            disabled={deleteMutation.isPending}
                            data-testid={`button-deactivate-${supplier.id}`}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        ) : (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => reactivateMutation.mutate(supplier.id)}
                            disabled={reactivateMutation.isPending}
                            data-testid={`button-reactivate-${supplier.id}`}
                          >
                            <RotateCw className="h-4 w-4 text-green-600" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Customization Pricing Management */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Customization Pricing</CardTitle>
              <CardDescription>
                Manage pricing for tombstone customizations and delivery options
              </CardDescription>
            </div>
            <Dialog open={isPricingDialogOpen} onOpenChange={setIsPricingDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => handleOpenPricingDialog()} data-testid="button-add-pricing">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Pricing
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                  <DialogTitle>
                    {editingPricing ? "Edit Pricing" : "Add New Pricing"}
                  </DialogTitle>
                  <DialogDescription>
                    {editingPricing ? "Update pricing details" : "Add a new customization pricing item"}
                  </DialogDescription>
                </DialogHeader>
                <Form {...pricingForm}>
                  <form onSubmit={pricingForm.handleSubmit(handlePricingSubmit)} className="space-y-4">
                    <FormField
                      control={pricingForm.control}
                      name="itemType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Item Type</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="e.g., engraved_name" data-testid="input-itemType" />
                          </FormControl>
                          <FormDescription>
                            Unique identifier for this pricing item
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={pricingForm.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Name</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="e.g., Engraved Name on Base" data-testid="input-name" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={pricingForm.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Description</FormLabel>
                          <FormControl>
                            <Textarea {...field} placeholder="Enter description" data-testid="input-description" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={pricingForm.control}
                      name="price"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Price (in cents)</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              type="number"
                              placeholder="e.g., 125000 for R1,250"
                              onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                              data-testid="input-price"
                            />
                          </FormControl>
                          <FormDescription>
                            Enter price in cents (e.g., 125000 = R1,250)
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={pricingForm.control}
                      name="isActive"
                      render={({ field }) => (
                        <FormItem className="flex items-center justify-between rounded-lg border p-4">
                          <div className="space-y-0.5">
                            <FormLabel className="text-base">Active</FormLabel>
                            <FormDescription>
                              Enable this pricing item
                            </FormDescription>
                          </div>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              data-testid="switch-isActive"
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <div className="flex justify-end gap-4">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setIsPricingDialogOpen(false)}
                        data-testid="button-cancel-pricing"
                      >
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        disabled={createPricingMutation.isPending || updatePricingMutation.isPending}
                        data-testid="button-save-pricing"
                      >
                        {editingPricing ? "Update" : "Create"}
                      </Button>
                    </div>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          {isPricingLoading ? (
            <div className="text-center py-8 text-muted-foreground">Loading...</div>
          ) : pricingItems.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No pricing items configured yet
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Item Type</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pricingItems.map((item) => (
                  <TableRow key={item.id} data-testid={`row-pricing-${item.id}`}>
                    <TableCell className="font-mono text-sm" data-testid={`text-itemType-${item.id}`}>
                      {item.itemType}
                    </TableCell>
                    <TableCell data-testid={`text-name-${item.id}`}>
                      {item.name}
                    </TableCell>
                    <TableCell className="font-medium" data-testid={`text-price-${item.id}`}>
                      R{(item.price / 100).toLocaleString()}
                    </TableCell>
                    <TableCell>
                      <span
                        className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                          item.isActive
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-700"
                        }`}
                        data-testid={`status-${item.id}`}
                      >
                        {item.isActive ? "Active" : "Inactive"}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleOpenPricingDialog(item)}
                          data-testid={`button-edit-${item.id}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deletePricingMutation.mutate(item.id)}
                          disabled={deletePricingMutation.isPending}
                          data-testid={`button-delete-${item.id}`}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
