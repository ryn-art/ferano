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
import { Plus, Pencil, Trash2, Globe, Mail, Phone, Palette } from "lucide-react";
import type { SupplierBranding } from "@shared/schema";

const supplierBrandingFormSchema = z.object({
  domain: z.string().min(1, "Domain is required"),
  supplierId: z.string().min(1, "Supplier ID is required"),
  supplierName: z.string().min(1, "Supplier name is required"),
  logoUrl: z.string().nullable().optional(),
  primaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Must be a valid hex color"),
  secondaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Must be a valid hex color"),
  contactEmail: z.string().email("Must be a valid email"),
  contactPhone: z.string().min(1, "Phone is required"),
  notificationEmails: z.string().min(1, "At least one notification email is required"),
  isActive: z.boolean(),
});

type SupplierBrandingFormData = z.infer<typeof supplierBrandingFormSchema>;

export default function Settings() {
  const { toast } = useToast();
  const [editingSupplier, setEditingSupplier] = useState<SupplierBranding | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const { data: suppliers = [], isLoading } = useQuery<SupplierBranding[]>({
    queryKey: ["/api/admin/supplier-branding"],
  });

  const form = useForm<SupplierBrandingFormData>({
    resolver: zodResolver(supplierBrandingFormSchema),
    defaultValues: {
      domain: "",
      supplierId: "",
      supplierName: "",
      logoUrl: null,
      primaryColor: "#8B7355",
      secondaryColor: "#D4AF37",
      contactEmail: "",
      contactPhone: "",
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
      return apiRequest("POST", "/api/admin/supplier-branding", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/supplier-branding"] });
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
      return apiRequest("PATCH", `/api/admin/supplier-branding/${id}`, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/supplier-branding"] });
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
      return apiRequest("DELETE", `/api/admin/supplier-branding/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/supplier-branding"] });
      toast({ title: "Supplier deleted successfully" });
    },
    onError: () => {
      toast({ title: "Failed to delete supplier", variant: "destructive" });
    },
  });

  const handleOpenDialog = (supplier?: SupplierBranding) => {
    if (supplier) {
      setEditingSupplier(supplier);
      form.reset({
        domain: supplier.domain,
        supplierId: supplier.supplierId,
        supplierName: supplier.supplierName,
        logoUrl: supplier.logoUrl,
        primaryColor: supplier.primaryColor,
        secondaryColor: supplier.secondaryColor,
        contactEmail: supplier.contactEmail,
        contactPhone: supplier.contactPhone,
        notificationEmails: supplier.notificationEmails.join(", "),
        isActive: supplier.isActive,
      });
    } else {
      setEditingSupplier(null);
      form.reset();
    }
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingSupplier(null);
    form.reset();
  };

  const onSubmit = (data: SupplierBrandingFormData) => {
    console.log("Form submitted:", data);
    console.log("Form errors:", form.formState.errors);
    if (editingSupplier) {
      updateMutation.mutate({ id: editingSupplier.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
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
                            placeholder="Elite Memorials - Cape Town"
                            {...field}
                            data-testid="input-supplier-name"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="logoUrl"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Logo URL (Optional)</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="https://example.com/logo.png"
                            {...field}
                            value={field.value || ""}
                            data-testid="input-logo-url"
                          />
                        </FormControl>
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
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteMutation.mutate(supplier.id)}
                          disabled={deleteMutation.isPending}
                          data-testid={`button-delete-${supplier.id}`}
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
