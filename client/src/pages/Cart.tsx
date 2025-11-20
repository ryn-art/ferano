import { useLocation } from "wouter";
import { ShoppingCart, Trash2, ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useCart } from "@/contexts/CartContext";
import { formatPrice } from "@/lib/pricing";

export default function Cart() {
  const [, setLocation] = useLocation();
  const { items, totals, removeItem, itemCount } = useCart();

  const handleCheckout = () => {
    if (items.length === 0) return;
    setLocation("/cart/checkout");
  };

  if (itemCount === 0) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-2xl mx-auto text-center">
            <ShoppingCart className="mx-auto h-24 w-24 text-muted-foreground mb-6" />
            <h1 className="text-3xl font-bold text-foreground mb-4">Your Cart is Empty</h1>
            <p className="text-muted-foreground mb-8">
              Browse our collection of premium tombstone designs and add items to your cart.
            </p>
            <Button 
              onClick={() => setLocation("/designs")}
              className="bg-primary hover:bg-green-700 text-primary-foreground"
              data-testid="button-browse-designs"
            >
              Browse Designs
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              onClick={() => setLocation("/designs")}
              className="text-muted-foreground hover:text-foreground"
              data-testid="button-back-to-designs"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Continue Shopping
            </Button>
          </div>
          <h1 className="text-3xl font-bold text-foreground" data-testid="text-cart-title">
            Shopping Cart ({itemCount} {itemCount === 1 ? "memorial" : "memorials"})
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-4">
              <p className="text-sm text-blue-800 dark:text-blue-200">
                <span className="font-semibold">Next Steps:</span> After payment, you'll provide memorial details for each design individually.
              </p>
            </div>
            
            {items.map((item) => (
              <Card key={item.id} className="overflow-hidden" data-testid={`cart-item-${item.id}`}>
                <CardContent className="p-6">
                  <div className="flex gap-6">
                    {/* Item Image */}
                    <div className="flex-shrink-0">
                      <img
                        src={item.frontImageUrl}
                        alt={item.designName}
                        className="w-32 h-32 object-cover rounded-lg border border-border"
                        data-testid={`img-cart-item-${item.id}`}
                      />
                    </div>

                    {/* Item Details */}
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="text-xl font-semibold text-foreground mb-1" data-testid={`text-item-name-${item.id}`}>
                            {item.designName}
                          </h3>
                          <Badge variant="outline" data-testid={`badge-design-id-${item.id}`}>
                            {item.designId}
                          </Badge>
                        </div>
                        <div className="text-right">
                          <div className="text-sm text-muted-foreground mb-1">Base Price</div>
                          <div className="text-2xl font-bold text-primary" data-testid={`text-item-price-${item.id}`}>
                            {formatPrice(item.basePrice)}
                          </div>
                        </div>
                      </div>

                      {/* Info Message */}
                      <div className="bg-muted/50 rounded-lg p-3 mb-4">
                        <p className="text-sm text-muted-foreground">
                          Memorial details, customizations, and delivery options will be collected after payment.
                        </p>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-2">
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => removeItem(item.id)}
                          data-testid={`button-remove-${item.id}`}
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Remove
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle data-testid="text-order-summary">Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal ({itemCount} {itemCount === 1 ? "memorial" : "memorials"})</span>
                    <span className="font-medium" data-testid="text-subtotal">
                      {formatPrice(totals.subtotal)}
                    </span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    * Additional costs for customizations and delivery will be calculated after you provide details for each memorial.
                  </div>
                </div>

                <Separator />

                <div className="flex justify-between text-lg font-bold">
                  <span>Estimated Total</span>
                  <span className="text-primary" data-testid="text-grand-total">
                    {formatPrice(totals.grandTotal)}
                  </span>
                </div>

                <Button
                  onClick={handleCheckout}
                  className="w-full bg-primary hover:bg-green-700 text-primary-foreground"
                  size="lg"
                  data-testid="button-proceed-checkout"
                >
                  Proceed to Payment
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>

                <div className="text-xs text-muted-foreground text-center">
                  Secure checkout • Safe payment processing
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
