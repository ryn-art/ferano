import { useQuery, useMutation } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { LogOut, Package, DollarSign, Clock, CheckCircle } from 'lucide-react';
import type { Order, SupplierBranding } from '@shared/schema';
import { useEffect } from 'react';

export default function SupplierDashboard() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  // Get current supplier
  const { data: supplier, isLoading: supplierLoading } = useQuery<SupplierBranding>({
    queryKey: ['/api/auth/supplier/me'],
  });

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!supplierLoading && !supplier) {
      setLocation('/supplier/login');
    }
  }, [supplier, supplierLoading, setLocation]);

  // Get orders for this supplier
  const { data: supplierOrders = [], isLoading: ordersLoading, error: ordersError } = useQuery<Order[]>({
    queryKey: ['/api/supplier/orders'],
    queryFn: async () => {
      try {
        const response = await fetch('/api/supplier/orders', { credentials: 'include' });
        if (!response.ok) {
          console.error('❌ Supplier orders fetch failed:', response.status);
          throw new Error(`Failed to fetch orders: ${response.status}`);
        }
        const data = await response.json();
        console.log('✅ Supplier Dashboard - Orders fetched:', {
          count: data.length,
          supplierId: supplier?.supplierId,
          supplierName: supplier?.supplierName
        });
        return data;
      } catch (err) {
        console.error('❌ Supplier Dashboard - Error:', err);
        return [];
      }
    },
    enabled: !!supplier,
    retry: 1,
  });

  // Logout mutation
  const logoutMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest('POST', '/api/auth/supplier/logout');
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/auth/supplier/me'] });
      toast({
        title: 'Logged out',
        description: 'You have been logged out successfully',
      });
      setLocation('/supplier/login');
    },
  });

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  if (supplierLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-7xl mx-auto space-y-8">
          <Skeleton className="h-12 w-64" />
          <Skeleton className="h-96 w-full" />
        </div>
      </div>
    );
  }

  if (!supplier) {
    return null;
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'processing':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const totalRevenue = supplierOrders
    .filter(order => order.paymentStatus === 'completed')
    .reduce((sum, order) => sum + (order.pricing?.totalPrice || 0), 0);

  const pendingOrders = supplierOrders.filter(order => order.paymentStatus === 'pending').length;
  const completedOrders = supplierOrders.filter(order => order.paymentStatus === 'completed').length;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900" data-testid="text-supplier-name">
                {supplier.supplierName}
              </h1>
              <p className="text-sm text-gray-500">{supplier.contactEmail}</p>
            </div>
            <Button
              variant="outline"
              onClick={handleLogout}
              disabled={logoutMutation.isPending}
              data-testid="button-logout"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-total-orders">
                {supplierOrders.length}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Orders</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-pending-orders">
                {pendingOrders}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-total-revenue">
                R {(totalRevenue / 100).toFixed(2)}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Orders</CardTitle>
            <CardDescription>View and manage your orders</CardDescription>
          </CardHeader>
          <CardContent>
            {ordersLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            ) : supplierOrders.length === 0 ? (
              <div className="text-center py-12">
                <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No orders yet</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order ID</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Design</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Payment Status</TableHead>
                      <TableHead>Order Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {supplierOrders.map((order) => (
                      <TableRow key={order.id} data-testid={`row-order-${order.id}`}>
                        <TableCell className="font-medium" data-testid={`text-order-id-${order.id}`}>
                          {order.id}
                        </TableCell>
                        <TableCell data-testid={`text-customer-${order.id}`}>
                          {order.customerDetails?.firstName} {order.customerDetails?.lastName}
                        </TableCell>
                        <TableCell data-testid={`text-design-${order.id}`}>
                          {order.designId}
                        </TableCell>
                        <TableCell data-testid={`text-price-${order.id}`}>
                          R {((order.pricing?.totalPrice || 0) / 100).toFixed(2)}
                        </TableCell>
                        <TableCell>
                          <Badge className={getStatusColor(order.paymentStatus || 'pending')} data-testid={`badge-status-${order.id}`}>
                            {order.paymentStatus || 'pending'}
                          </Badge>
                        </TableCell>
                        <TableCell data-testid={`text-date-${order.id}`}>
                          {new Date(order.createdAt || '').toLocaleDateString()}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
