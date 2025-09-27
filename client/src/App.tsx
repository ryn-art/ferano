import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LanguageProvider } from "@/contexts/LanguageContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Homepage from "@/pages/Homepage";
import Catalog from "@/pages/Catalog";
import Contact from "@/pages/Contact";
import Customization from "@/pages/Customization";
import CustomerDetails from "@/pages/CustomerDetails";
import OrderSummary from "@/pages/OrderSummary";
import PaymentSuccess from "@/pages/PaymentSuccess";
import PaymentCancelled from "@/pages/PaymentCancelled";
import PaymentError from "@/pages/PaymentError";
import AdminLogin from "@/pages/AdminLogin";
import AdminDashboard from "@/pages/AdminDashboard";
import NotFound from "@/pages/not-found";

// Admin Layout Component (no header/footer for admin pages)
function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      {children}
    </div>
  );
}

function Router() {
  return (
    <Switch>
      {/* Admin Routes - No header/footer */}
      <Route path="/admin/login">
        <AdminLayout><AdminLogin /></AdminLayout>
      </Route>
      <Route path="/admin/dashboard">
        <AdminLayout><AdminDashboard /></AdminLayout>
      </Route>
      
      {/* Public Routes - With header/footer */}
      <Route path="/" component={Homepage} />
      <Route path="/catalog" component={Catalog} />
      <Route path="/contact" component={Contact} />
      <Route path="/customize/:designId">
        {(params) => <Customization designId={params.designId} />}
      </Route>
      <Route path="/customer-details" component={CustomerDetails} />
      <Route path="/order-summary" component={OrderSummary} />
      <Route path="/payment/success" component={PaymentSuccess} />
      <Route path="/payment/cancelled" component={PaymentCancelled} />
      <Route path="/payment/error" component={PaymentError} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <TooltipProvider>
          <Switch>
            {/* Admin routes - no header/footer */}
            <Route path="/admin*">
              <Router />
            </Route>
            
            {/* Public routes - with header/footer */}
            <Route>
              <div className="min-h-screen flex flex-col">
                <Header />
                <main className="flex-1">
                  <Router />
                </main>
                <Footer />
              </div>
            </Route>
          </Switch>
          <Toaster />
        </TooltipProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
}

export default App;
