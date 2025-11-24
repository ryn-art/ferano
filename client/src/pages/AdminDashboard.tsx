import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { 
  Shield, 
  Search, 
  Filter, 
  Eye, 
  LogOut, 
  Package, 
  DollarSign,
  Users,
  Clock,
  Settings as SettingsIcon
} from "lucide-react";
import type { Order } from "@shared/schema";

// Admin API request helper
const adminApiRequest = async (endpoint: string, options: RequestInit = {}) => {
  const adminToken = sessionStorage.getItem('adminToken');
  
  if (!adminToken) {
    throw new Error('Admin authentication required');
  }
  
  const response = await fetch(endpoint, {
    ...options,
    headers: {
      'X-Admin-Token': adminToken,
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });
  
  if (response.status === 401) {
    sessionStorage.removeItem('adminToken');
    throw new Error('Admin session expired');
  }
  
  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }
  
  return response;
};

// Format price helper
const formatPrice = (priceInCents: number): string => {
  return `R${(priceInCents / 100).toLocaleString()}`;
};

// Status badge component
const StatusBadge = ({ status }: { status: string }) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'confirmed': return 'bg-blue-100 text-blue-800';
      case 'in_production': return 'bg-purple-100 text-purple-800';
      case 'shipped': return 'bg-green-100 text-green-800';
      case 'completed': return 'bg-emerald-100 text-emerald-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Badge className={`${getStatusColor(status)} border-0`}>
      {status.replace('_', ' ').toUpperCase()}
    </Badge>
  );
};

// Payment status badge component
const PaymentStatusBadge = ({ status }: { status: string }) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-gray-100 text-gray-800';
      case 'processing': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'failed': return 'bg-red-100 text-red-800';
      case 'cancelled': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Badge className={`${getStatusColor(status)} border-0`}>
      {status.toUpperCase()}
    </Badge>
  );
};

// Manual Payment Completion Component
const ManualPaymentCompletion = ({ order }: { order: Order }) => {
  const [payfastTransactionId, setPayfastTransactionId] = useState("");
  const [isCompleting, setIsCompleting] = useState(false);
  const { toast } = useToast();
  
  const handleManualComplete = async () => {
    if (!payfastTransactionId.trim()) {
      toast({
        title: "Error",
        description: "Please enter the PayFast transaction ID",
        variant: "destructive",
      });
      return;
    }
    
    setIsCompleting(true);
    try {
      const response = await adminApiRequest(`/api/payment/payfast/manual-complete/${order.id}`, {
        method: 'POST',
        body: JSON.stringify({ payfastTransactionId }),
      });
      
      const result = await response.json();
      
      toast({
        title: "Payment Completed!",
        description: `Order ${order.id} has been marked as paid. Customer notified and GoHighLevel updated.`,
      });
      
      // Reload the page to show updated order
      setTimeout(() => window.location.reload(), 1500);
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to complete payment",
        variant: "destructive",
      });
    } finally {
      setIsCompleting(false);
    }
  };
  
  return (
    <Card className="border-2 border-yellow-200 bg-yellow-50">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <DollarSign className="h-5 w-5" />
          Manual Payment Completion
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-sm text-gray-700">
          <p className="mb-2">
            <strong>Notice:</strong> This order shows "Processing" but payment may have succeeded in PayFast.
          </p>
          <p className="mb-2">
            If you've confirmed payment in the PayFast dashboard, enter the transaction ID below to complete this order manually.
          </p>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">PayFast Transaction ID</label>
          <Input
            placeholder="Enter transaction ID from PayFast dashboard"
            value={payfastTransactionId}
            onChange={(e) => setPayfastTransactionId(e.target.value)}
            disabled={isCompleting}
            data-testid="input-payfast-transaction-id"
          />
        </div>
        <Button
          onClick={handleManualComplete}
          disabled={isCompleting || !payfastTransactionId.trim()}
          className="w-full"
          data-testid="button-manual-complete-payment"
        >
          {isCompleting ? "Completing..." : "Complete Payment"}
        </Button>
        <div className="text-xs text-gray-600">
          <p>This will:</p>
          <ul className="list-disc list-inside space-y-1 mt-1">
            <li>Mark order as "Confirmed" and payment as "Completed"</li>
            <li>Send confirmation email to customer</li>
            <li>Update GoHighLevel CRM with "Paid" status</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};

// Order detail dialog component
const OrderDetailDialog = ({ order }: { order: Order }) => {
  return (
    <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle>Order Details - #{order.id.slice(-8)}</DialogTitle>
      </DialogHeader>
      
      <div className="space-y-6">
        {/* Order Summary */}
        <div className="grid md:grid-cols-2 gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Order Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div><strong>Order ID:</strong> {order.id}</div>
              <div><strong>Design:</strong> {order.designId}</div>
              <div><strong>Status:</strong> <StatusBadge status={order.status} /></div>
              <div><strong>Payment Status:</strong> <PaymentStatusBadge status={order.paymentStatus || 'pending'} /></div>
              <div><strong>Payment Method:</strong> {order.paymentMethod}</div>
              <div><strong>Total:</strong> {formatPrice(order.pricing.totalPrice)}</div>
              <div><strong>Created:</strong> {new Date(order.createdAt).toLocaleDateString('en-ZA')}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Customer Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div><strong>Name:</strong> {order.customerDetails?.firstName || 'N/A'} {order.customerDetails?.lastName || ''}</div>
              <div><strong>Email:</strong> {order.customerDetails?.email || 'N/A'}</div>
              <div><strong>Phone:</strong> {order.customerDetails?.phone || 'N/A'}</div>
            </CardContent>
          </Card>
        </div>

        {/* Manual Payment Completion - Only show if payment is processing */}
        {order.paymentStatus === 'processing' && (
          <ManualPaymentCompletion order={order} />
        )}

        {/* Memorial Details */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Memorial Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div><strong>Deceased Name:</strong> {order.memorialDetails?.deceasedName || 'N/A'}</div>
            <div><strong>Birth Date:</strong> {order.memorialDetails?.birthDate || 'N/A'}</div>
            <div><strong>Death Date:</strong> {order.memorialDetails?.deathDate || 'N/A'}</div>
            {order.memorialDetails?.inscription && (
              <div><strong>Inscription:</strong> "{order.memorialDetails.inscription}"</div>
            )}
            {(order.memorialDetails as any)?.baseblockText && (
              <div><strong>Baseblock Text:</strong> "{(order.memorialDetails as any).baseblockText}"</div>
            )}
          </CardContent>
        </Card>

        {/* Customizations */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Customizations & Pricing</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div><strong>Base Price:</strong> {formatPrice(order.pricing.basePrice)}</div>
            {order.customizations.engravedName && (
              <>
                <div><strong>Engraved Name on Base:</strong> {formatPrice(order.pricing.engravedNamePrice)}</div>
                {order.customizations.engravingColor && (
                  <div><strong>Engraving Color:</strong> {order.customizations.engravingColor.charAt(0).toUpperCase() + order.customizations.engravingColor.slice(1)}</div>
                )}
              </>
            )}
            {order.customizations.engravedPillars && (
              <div><strong>Engraved Pillars:</strong> {formatPrice(order.pricing.engravedPillarsPrice)}</div>
            )}
            {order.customizations.polishedBack && (
              <div><strong>Polished Back:</strong> {formatPrice(order.pricing.polishedBackPrice)}</div>
            )}
            {order.pricing.deliveryPrice > 0 && (
              <div><strong>Delivery/Installation:</strong> {formatPrice(order.pricing.deliveryPrice)}</div>
            )}
            <div className="pt-2 border-t"><strong>Total:</strong> {formatPrice(order.pricing.totalPrice)}</div>
          </CardContent>
        </Card>

        {/* Delivery Information */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Delivery Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div><strong>Method:</strong> {order.deliveryDetails.deliveryMethod}</div>
            {order.deliveryDetails.deliveryMethod !== 'factory-pickup' && (
              <>
                <div><strong>Address:</strong> {order.deliveryDetails.address}</div>
                <div><strong>City:</strong> {order.deliveryDetails.city}, {order.deliveryDetails.province} {order.deliveryDetails.postalCode}</div>
                {order.deliveryDetails.graveNumber && (
                  <div><strong>Grave Number:</strong> {order.deliveryDetails.graveNumber}</div>
                )}
                {order.deliveryDetails.contactPersonName && (
                  <div><strong>Contact Person:</strong> {order.deliveryDetails.contactPersonName} ({order.deliveryDetails.contactPersonPhone})</div>
                )}
              </>
            )}
          </CardContent>
        </Card>

        {/* Supplier Tracking */}
        {(order.supplierId || order.supplierName || order.referralSource) && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Supplier Tracking</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              {order.supplierId && (
                <div><strong>Supplier ID:</strong> {order.supplierId}</div>
              )}
              {order.supplierName && (
                <div><strong>Supplier Name:</strong> {order.supplierName}</div>
              )}
              {order.referralSource && (
                <div><strong>Referral Source:</strong> {order.referralSource}</div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </DialogContent>
  );
};

export default function AdminDashboard() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [paymentFilter, setPaymentFilter] = useState<string>("all");
  const [supplierFilter, setSupplierFilter] = useState<string>("all");

  // Check admin authentication IMMEDIATELY (before any rendering)
  const adminToken = sessionStorage.getItem('adminToken');
  
  // Fetch orders with admin authentication - MUST BE BEFORE CONDITIONAL RETURN (React Rules of Hooks)
  const { data: orders, isLoading, error } = useQuery({
    queryKey: ['/api/orders'],
    queryFn: async () => {
      try {
        const response = await adminApiRequest('/api/orders');
        if (!response.ok) {
          console.error('❌ Admin orders fetch failed:', response.status, response.statusText);
          throw new Error(`Failed to fetch orders: ${response.status}`);
        }
        const data = await response.json() as Order[];
        console.log('✅ Admin Dashboard - Orders fetched successfully:', {
          count: data.length,
          firstOrderId: data[0]?.id || 'none',
          environment: import.meta.env.MODE,
          hasToken: !!sessionStorage.getItem('adminToken')
        });
        return data;
      } catch (err) {
        console.error('❌ Admin Dashboard - Error fetching orders:', err);
        throw err;
      }
    },
    enabled: !!adminToken, // Only fetch if authenticated
    retry: 1,
  });
  
  // If no token, redirect to login immediately
  useEffect(() => {
    if (!adminToken) {
      console.log('❌ No admin token found - redirecting to login');
      toast({
        title: "Access Denied",
        description: "Please log in to access the admin panel.",
        variant: "destructive",
      });
      setLocation('/admin/login');
    } else {
      console.log('✅ Admin token found - staying on dashboard');
    }
  }, [adminToken, setLocation, toast]);

  // Don't render dashboard if no token - show loading while redirecting
  if (!adminToken) {
    return (
      <div className="min-h-screen bg-granite-50 flex items-center justify-center p-4">
        <Card className="max-w-md">
          <CardContent className="p-6 text-center">
            <div className="flex flex-col items-center space-y-4">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
              <p className="text-muted-foreground">Checking authentication...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Handle logout
  const handleLogout = () => {
    sessionStorage.removeItem('adminToken');
    toast({
      title: "Logged Out",
      description: "You have been successfully logged out.",
    });
    setLocation('/admin/login');
  };

  // Filter orders based on search and filters
  const filteredOrders = orders?.filter(order => {
    const matchesSearch = searchQuery === "" || 
      order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (order.customerDetails?.firstName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (order.customerDetails?.lastName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (order.customerDetails?.email || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (order.memorialDetails?.deceasedName || '').toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || order.status === statusFilter;
    const matchesPayment = paymentFilter === "all" || order.paymentStatus === paymentFilter;
    const matchesSupplier = supplierFilter === "all" || order.supplierId === supplierFilter;
    
    return matchesSearch && matchesStatus && matchesPayment && matchesSupplier;
  }) || [];

  // Get unique suppliers for filter dropdown
  const uniqueSuppliers = Array.from(
    new Set(
      (orders ?? [])
        .filter(order => order.supplierId)
        .map(order => ({ id: order.supplierId!, name: order.supplierName || order.supplierId! }))
        .map(s => JSON.stringify(s))
    )
  ).map(s => JSON.parse(s));

  // Calculate statistics
  const stats = {
    total: orders?.length || 0,
    pending: orders?.filter(o => o.status === 'pending').length || 0,
    confirmed: orders?.filter(o => o.status === 'confirmed').length || 0,
    totalRevenue: orders?.reduce((sum, order) => sum + order.pricing.totalPrice, 0) || 0,
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-granite-50 flex items-center justify-center p-4">
        <Card className="max-w-md">
          <CardContent className="p-6 text-center">
            <div className="flex flex-col items-center space-y-4">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
              <p className="text-muted-foreground">Loading admin dashboard...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-granite-50 flex items-center justify-center p-4">
        <Card className="max-w-md">
          <CardContent className="p-6 text-center">
            <h2 className="text-xl font-semibold text-red-600 mb-2">Access Error</h2>
            <p className="text-muted-foreground mb-4">
              {error instanceof Error && error.message === 'Admin session expired' 
                ? 'Your admin session has expired. Please log in again.'
                : 'Unable to load admin data. Please try again.'}
            </p>
            <Button onClick={() => setLocation('/admin/login')}>
              Return to Login
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-granite-50">
      {/* Header */}
      <div className="bg-white border-b border-border">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Shield className="w-8 h-8 text-primary" />
              <div>
                <h1 className="text-2xl font-bold text-foreground" data-testid="text-admin-title">
                  Elite Memorials Admin
                </h1>
                <p className="text-sm text-muted-foreground">Order Management Dashboard</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="outline" onClick={() => setLocation('/admin/settings')} data-testid="button-settings">
                <SettingsIcon className="w-4 h-4 mr-2" />
                Settings
              </Button>
              <Button variant="outline" onClick={() => setLocation('/')} data-testid="button-view-website">
                View Website
              </Button>
              <Button variant="outline" onClick={handleLogout} data-testid="button-logout">
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Statistics Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Orders</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="text-total-orders">
                    {stats.total}
                  </p>
                </div>
                <Package className="w-8 h-8 text-primary" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Pending Orders</p>
                  <p className="text-2xl font-bold text-yellow-600" data-testid="text-pending-orders">
                    {stats.pending}
                  </p>
                </div>
                <Clock className="w-8 h-8 text-yellow-600" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Confirmed Orders</p>
                  <p className="text-2xl font-bold text-green-600" data-testid="text-confirmed-orders">
                    {stats.confirmed}
                  </p>
                </div>
                <Users className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Revenue</p>
                  <p className="text-2xl font-bold text-primary" data-testid="text-total-revenue">
                    {formatPrice(stats.totalRevenue)}
                  </p>
                </div>
                <DollarSign className="w-8 h-8 text-primary" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters and Search */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <Input
                    placeholder="Search orders, customers, or deceased names..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                    data-testid="input-search-orders"
                  />
                </div>
              </div>
              <div className="flex gap-4 flex-wrap">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-48" data-testid="select-status-filter">
                    <Filter className="w-4 h-4 mr-2" />
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="confirmed">Confirmed</SelectItem>
                    <SelectItem value="in_production">In Production</SelectItem>
                    <SelectItem value="shipped">Shipped</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
                
                <Select value={paymentFilter} onValueChange={setPaymentFilter}>
                  <SelectTrigger className="w-48" data-testid="select-payment-filter">
                    <SelectValue placeholder="Filter by payment" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Payments</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="processing">Processing</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="failed">Failed</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={supplierFilter} onValueChange={setSupplierFilter}>
                  <SelectTrigger className="w-48" data-testid="select-supplier-filter">
                    <SelectValue placeholder="Filter by supplier" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Suppliers</SelectItem>
                    {uniqueSuppliers.map((supplier) => (
                      <SelectItem key={supplier.id} value={supplier.id}>
                        {supplier.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Orders Table */}
        <Card>
          <CardHeader>
            <CardTitle>Orders ({filteredOrders.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">Loading orders...</p>
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="text-center py-12">
                <Package className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
                <p className="text-lg font-semibold text-foreground mb-2">
                  {searchQuery || statusFilter !== "all" || paymentFilter !== "all" || supplierFilter !== "all"
                    ? "No orders match your search criteria."
                    : "No Orders Yet"}
                </p>
                <p className="text-sm text-muted-foreground mb-4">
                  {searchQuery || statusFilter !== "all" || paymentFilter !== "all" || supplierFilter !== "all"
                    ? "Try adjusting your filters to see more results."
                    : orders?.length === 0 
                      ? "Orders will appear here once customers complete their purchases."
                      : ""}
                </p>
                {orders && orders.length > 0 && (
                  <p className="text-xs text-muted-foreground">
                    Total orders in database: {orders.length}
                  </p>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Order ID</th>
                      <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Customer</th>
                      <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Memorial For</th>
                      <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Design</th>
                      <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Supplier</th>
                      <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Status</th>
                      <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Payment</th>
                      <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Total</th>
                      <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Date</th>
                      <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.map((order) => (
                      <tr key={order.id} className="border-b border-border hover:bg-accent/50">
                        <td className="py-3 px-2 text-sm font-mono" data-testid={`text-order-id-${order.id.slice(-6)}`}>
                          #{order.id.slice(-8)}
                        </td>
                        <td className="py-3 px-2 text-sm">
                          <div>
                            <div className="font-medium">{order.customerDetails?.firstName || 'N/A'} {order.customerDetails?.lastName || ''}</div>
                            <div className="text-muted-foreground">{order.customerDetails?.email || 'N/A'}</div>
                          </div>
                        </td>
                        <td className="py-3 px-2 text-sm font-medium">
                          {order.memorialDetails?.deceasedName || 'N/A'}
                        </td>
                        <td className="py-3 px-2 text-sm">
                          {order.designId}
                        </td>
                        <td className="py-3 px-2 text-sm text-muted-foreground">
                          {order.supplierName || order.supplierId || '-'}
                        </td>
                        <td className="py-3 px-2">
                          <StatusBadge status={order.status} />
                        </td>
                        <td className="py-3 px-2">
                          <PaymentStatusBadge status={order.paymentStatus || 'pending'} />
                        </td>
                        <td className="py-3 px-2 text-sm font-medium">
                          {formatPrice(order.pricing.totalPrice)}
                        </td>
                        <td className="py-3 px-2 text-sm text-muted-foreground">
                          {new Date(order.createdAt).toLocaleDateString('en-ZA')}
                        </td>
                        <td className="py-3 px-2">
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button variant="outline" size="sm" data-testid={`button-view-order-${order.id.slice(-6)}`}>
                                <Eye className="w-4 h-4 mr-1" />
                                View
                              </Button>
                            </DialogTrigger>
                            <OrderDetailDialog order={order} />
                          </Dialog>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}