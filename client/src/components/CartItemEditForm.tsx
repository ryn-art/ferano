import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useCart } from "@/contexts/CartContext";
import { useToast } from "@/hooks/use-toast";
import type { CartItem } from "@/lib/cart-types";
import type { CustomizationPricing } from "@shared/schema";
import { formatPrice } from "@/lib/pricing";

const formSchema = z.object({
  deceasedName: z.string().min(1, "Name of deceased is required"),
  birthDate: z.string().min(1, "Birth date is required"),
  deathDate: z.string().min(1, "Death date is required"),
  inscription: z.string().optional(),
  baseblockText: z.string().optional(),
  uploadedImage: z.string().optional(),
  engravedName: z.boolean(),
  engravingColor: z.enum(["white", "gold", "silver"]).optional(),
  engravedPillars: z.boolean(),
  polishedBack: z.boolean(),
  deliveryMethod: z.enum(["factory-pickup", "delivery", "installation"]),
  address: z.string().optional(),
  city: z.string().optional(),
  province: z.string().optional(),
  postalCode: z.string().optional(),
  deliveryNotes: z.string().optional(),
  graveNumber: z.string().optional(),
  contactPersonName: z.string().optional(),
  contactPersonPhone: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

interface CartItemEditFormProps {
  item: CartItem;
}

export default function CartItemEditForm({ item }: CartItemEditFormProps) {
  const { updateItem } = useCart();
  const { toast } = useToast();

  const { data: pricingArray } = useQuery<CustomizationPricing[]>({
    queryKey: ["/api/pricing"],
  });

  // Transform pricing array into a lookup object
  const pricingLookup = pricingArray?.reduce((acc, item) => {
    acc[item.itemType] = item.price;
    return acc;
  }, {} as Record<string, number>) || {};

  const hasPrice = Object.keys(pricingLookup).length > 0;

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      deceasedName: item.memorialDetails.deceasedName || "",
      birthDate: item.memorialDetails.birthDate || "",
      deathDate: item.memorialDetails.deathDate || "",
      inscription: item.memorialDetails.inscription || "",
      baseblockText: item.memorialDetails.baseblockText || "",
      uploadedImage: item.memorialDetails.uploadedImage || "",
      engravedName: item.customizations.engravedName || false,
      engravingColor: item.customizations.engravingColor || undefined,
      engravedPillars: item.customizations.engravedPillars || false,
      polishedBack: item.customizations.polishedBack || false,
      deliveryMethod: item.deliveryDetails.deliveryMethod || "factory-pickup",
      address: item.deliveryDetails.address || "",
      city: item.deliveryDetails.city || "",
      province: item.deliveryDetails.province || "",
      postalCode: item.deliveryDetails.postalCode || "",
      deliveryNotes: item.deliveryDetails.deliveryNotes || "",
      graveNumber: item.deliveryDetails.graveNumber || "",
      contactPersonName: item.deliveryDetails.contactPersonName || "",
      contactPersonPhone: item.deliveryDetails.contactPersonPhone || "",
    },
  });

  const watchEngravedName = form.watch("engravedName");
  const watchDeliveryMethod = form.watch("deliveryMethod");

  const calculatePricing = (data: FormData) => {
    const engravedNamePrice = data.engravedName ? (pricingLookup["engraved_name"] || 0) : 0;
    const engravedPillarsPrice = data.engravedPillars ? (pricingLookup["engraved_pillars"] || 0) : 0;
    const polishedBackPrice = data.polishedBack ? (pricingLookup["polished_back"] || 0) : 0;
    
    let deliveryPrice = 0;
    if (data.deliveryMethod === "delivery") {
      deliveryPrice = pricingLookup["delivery"] || 0;
    } else if (data.deliveryMethod === "installation") {
      deliveryPrice = pricingLookup["installation"] || 0;
    }

    const totalPrice = 
      item.pricing.basePrice + 
      engravedNamePrice + 
      engravedPillarsPrice + 
      polishedBackPrice + 
      deliveryPrice - 
      item.pricing.couponDiscount;

    return {
      basePrice: item.pricing.basePrice,
      engravedNamePrice,
      engravedPillarsPrice,
      polishedBackPrice,
      deliveryPrice,
      couponDiscount: item.pricing.couponDiscount,
      totalPrice,
    };
  };

  const onSubmit = (data: FormData) => {
    const updatedItem: CartItem = {
      ...item,
      memorialDetails: {
        deceasedName: data.deceasedName,
        birthDate: data.birthDate,
        deathDate: data.deathDate,
        inscription: data.inscription || "",
        baseblockText: data.baseblockText || "",
        uploadedImage: data.uploadedImage || "",
      },
      customizations: {
        engravedName: data.engravedName,
        engravingColor: data.engravingColor,
        engravedPillars: data.engravedPillars,
        polishedBack: data.polishedBack,
        deliveryMethod: data.deliveryMethod,
      },
      deliveryDetails: {
        deliveryMethod: data.deliveryMethod,
        address: data.address || "",
        city: data.city || "",
        province: data.province || "",
        postalCode: data.postalCode || "",
        deliveryNotes: data.deliveryNotes || "",
        graveNumber: data.graveNumber || "",
        contactPersonName: data.contactPersonName || "",
        contactPersonPhone: data.contactPersonPhone || "",
      },
      pricing: calculatePricing(data),
    };

    updateItem(item.id, updatedItem);
    
    toast({
      title: "Cart item updated",
      description: "Your changes have been saved.",
    });
  };

  const currentPricing = calculatePricing(form.getValues());

  return (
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
                  <Input placeholder="Full name as it should appear" {...field} data-testid="input-deceased-name" />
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
                    <Input placeholder="DD/MM/YYYY" {...field} data-testid="input-birth-date" />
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
                    <Input placeholder="DD/MM/YYYY" {...field} data-testid="input-death-date" />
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
                <FormLabel>Epitaph/Inscription (Optional)</FormLabel>
                <FormControl>
                  <Textarea 
                    placeholder="A loving message or verse" 
                    className="min-h-[100px]"
                    {...field} 
                    data-testid="input-inscription"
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
              <FormItem className="flex items-center justify-between space-y-0 rounded-lg border p-4">
                <div className="space-y-0.5">
                  <FormLabel className="text-base">Engraved Name on Base</FormLabel>
                  <div className="text-sm text-muted-foreground">
                    {hasPrice && `+${formatPrice(pricingLookup["engraved_name"] || 0)}`}
                  </div>
                </div>
                <FormControl>
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    data-testid="switch-engraved-name"
                  />
                </FormControl>
              </FormItem>
            )}
          />

          {watchEngravedName && (
            <FormField
              control={form.control}
              name="engravingColor"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Engraving Color *</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-engraving-color">
                        <SelectValue placeholder="Select color" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="white">White</SelectItem>
                      <SelectItem value="gold">Gold</SelectItem>
                      <SelectItem value="silver">Silver</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

          {watchEngravedName && (
            <FormField
              control={form.control}
              name="baseblockText"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Baseblock Engraving Text *</FormLabel>
                  <FormControl>
                    <Input placeholder="Text to engrave on base" {...field} data-testid="input-baseblock-text" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}

          <FormField
            control={form.control}
            name="engravedPillars"
            render={({ field }) => (
              <FormItem className="flex items-center justify-between space-y-0 rounded-lg border p-4">
                <div className="space-y-0.5">
                  <FormLabel className="text-base">Engraved Pillars</FormLabel>
                  <div className="text-sm text-muted-foreground">
                    {hasPrice && `+${formatPrice(pricingLookup["engraved_pillars"] || 0)}`}
                  </div>
                </div>
                <FormControl>
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    data-testid="switch-engraved-pillars"
                  />
                </FormControl>
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="polishedBack"
            render={({ field }) => (
              <FormItem className="flex items-center justify-between space-y-0 rounded-lg border p-4">
                <div className="space-y-0.5">
                  <FormLabel className="text-base">Polished Back</FormLabel>
                  <div className="text-sm text-muted-foreground">
                    {hasPrice && `+${formatPrice(pricingLookup["polished_back"] || 0)}`}
                  </div>
                </div>
                <FormControl>
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    data-testid="switch-polished-back"
                  />
                </FormControl>
              </FormItem>
            )}
          />
        </div>

        {/* Delivery Section */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Delivery Options</h3>

          <FormField
            control={form.control}
            name="deliveryMethod"
            render={({ field }) => (
              <FormItem className="space-y-3">
                <FormLabel>Delivery Method</FormLabel>
                <FormControl>
                  <RadioGroup
                    onValueChange={field.onChange}
                    value={field.value}
                    className="space-y-2"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="factory-pickup" id="factory-pickup" data-testid="radio-factory-pickup" />
                      <Label htmlFor="factory-pickup" className="font-normal cursor-pointer">
                        Factory Pickup - FREE
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="delivery" id="delivery" data-testid="radio-delivery" />
                      <Label htmlFor="delivery" className="font-normal cursor-pointer">
                        Delivery - {hasPrice && formatPrice(pricingLookup["delivery"] || 0)}
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="installation" id="installation" data-testid="radio-installation" />
                      <Label htmlFor="installation" className="font-normal cursor-pointer">
                        Installation - {hasPrice && formatPrice(pricingLookup["installation"] || 0)}
                      </Label>
                    </div>
                  </RadioGroup>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {(watchDeliveryMethod === "delivery" || watchDeliveryMethod === "installation") && (
            <div className="space-y-4 pl-6 border-l-2 border-muted">
              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Street Address *</FormLabel>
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
                      <FormLabel>City *</FormLabel>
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
                      <FormLabel>Province *</FormLabel>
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
                    <FormLabel>Postal Code *</FormLabel>
                    <FormControl>
                      <Input placeholder="8001" {...field} data-testid="input-postal-code" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          )}

          {watchDeliveryMethod === "installation" && (
            <div className="space-y-4 pl-6 border-l-2 border-muted">
              <FormField
                control={form.control}
                name="graveNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Grave/Plot Number *</FormLabel>
                    <FormControl>
                      <Input placeholder="Plot A-123" {...field} data-testid="input-grave-number" />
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
                    <FormLabel>Contact Person Name *</FormLabel>
                    <FormControl>
                      <Input placeholder="Full name" {...field} data-testid="input-contact-name" />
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
                    <FormLabel>Contact Person Phone *</FormLabel>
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

        {/* Price Summary */}
        <div className="bg-muted rounded-lg p-4">
          <h4 className="font-semibold mb-2">Updated Price</h4>
          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span>Base Price:</span>
              <span>{formatPrice(currentPricing.basePrice)}</span>
            </div>
            {currentPricing.engravedNamePrice > 0 && (
              <div className="flex justify-between text-primary">
                <span>Engraved Name:</span>
                <span>+{formatPrice(currentPricing.engravedNamePrice)}</span>
              </div>
            )}
            {currentPricing.engravedPillarsPrice > 0 && (
              <div className="flex justify-between text-primary">
                <span>Engraved Pillars:</span>
                <span>+{formatPrice(currentPricing.engravedPillarsPrice)}</span>
              </div>
            )}
            {currentPricing.polishedBackPrice > 0 && (
              <div className="flex justify-between text-primary">
                <span>Polished Back:</span>
                <span>+{formatPrice(currentPricing.polishedBackPrice)}</span>
              </div>
            )}
            {currentPricing.deliveryPrice > 0 && (
              <div className="flex justify-between text-primary">
                <span>Delivery/Installation:</span>
                <span>+{formatPrice(currentPricing.deliveryPrice)}</span>
              </div>
            )}
            <div className="border-t border-border pt-1 mt-2 flex justify-between font-bold text-base">
              <span>Total:</span>
              <span className="text-primary">{formatPrice(currentPricing.totalPrice)}</span>
            </div>
          </div>
        </div>

        <Button type="submit" className="w-full" size="lg" data-testid="button-save-changes">
          Save Changes
        </Button>
      </form>
    </Form>
  );
}
