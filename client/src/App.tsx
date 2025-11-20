import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { BrandingProvider } from "@/contexts/BrandingContext";
import { CartProvider } from "@/contexts/CartContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Homepage from "@/pages/Homepage";
import DesignSelection from "@/pages/DesignSelection";
import Contact from "@/pages/Contact";
import Cart from "@/pages/Cart";
import CartCheckout from "@/pages/CartCheckout";
import Customization from "@/pages/Customization";
import CustomerDetails from "@/pages/CustomerDetails";
import OrderSummary from "@/pages/OrderSummary";
import PaymentSuccess from "@/pages/PaymentSuccess";
import PaymentCancelled from "@/pages/PaymentCancelled";
import PaymentError from "@/pages/PaymentError";
import MemorialDetailsWizard from "@/pages/MemorialDetailsWizard";
import AdminLogin from "@/pages/AdminLogin";
import AdminDashboard from "@/pages/AdminDashboard";
import AdminITNLogs from "@/pages/AdminITNLogs";
import Settings from "@/pages/Settings";
import SupplierLogin from "@/pages/SupplierLogin";
import SupplierDashboard from "@/pages/SupplierDashboard";
import NotFound from "@/pages/not-found";

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrandingProvider>
        <CartProvider>
          <LanguageProvider>
            <TooltipProvider>
          <Switch>
            {/* Admin routes - no header/footer */}
            <Route path="/admin/login">
              <div className="min-h-screen">
                <AdminLogin />
              </div>
            </Route>
            <Route path="/admin/dashboard">
              <div className="min-h-screen">
                <AdminDashboard />
              </div>
            </Route>
            <Route path="/admin/settings">
              <div className="min-h-screen">
                <Settings />
              </div>
            </Route>
            <Route path="/admin/itn-logs">
              <div className="min-h-screen">
                <AdminITNLogs />
              </div>
            </Route>
            
            {/* Supplier routes - no header/footer */}
            <Route path="/supplier/login">
              <div className="min-h-screen">
                <SupplierLogin />
              </div>
            </Route>
            <Route path="/supplier/dashboard">
              <div className="min-h-screen">
                <SupplierDashboard />
              </div>
            </Route>
            
            {/* Public routes - with header/footer */}
            <Route path="/">
              <div className="min-h-screen flex flex-col">
                <Header />
                <main className="flex-1">
                  <Homepage />
                </main>
                <Footer />
              </div>
            </Route>
            <Route path="/contact">
              <div className="min-h-screen flex flex-col">
                <Header />
                <main className="flex-1">
                  <Contact />
                </main>
                <Footer />
              </div>
            </Route>
            <Route path="/designs">
              <div className="min-h-screen flex flex-col">
                <Header />
                <main className="flex-1">
                  <DesignSelection />
                </main>
                <Footer />
              </div>
            </Route>
            <Route path="/cart">
              <div className="min-h-screen flex flex-col">
                <Header />
                <main className="flex-1">
                  <Cart />
                </main>
                <Footer />
              </div>
            </Route>
            <Route path="/cart/checkout">
              <div className="min-h-screen flex flex-col">
                <Header />
                <main className="flex-1">
                  <CartCheckout />
                </main>
                <Footer />
              </div>
            </Route>
            <Route path="/customize/:designId">
              {(params) => (
                <div className="min-h-screen flex flex-col">
                  <Header />
                  <main className="flex-1">
                    <Customization designId={params.designId} />
                  </main>
                  <Footer />
                </div>
              )}
            </Route>
            <Route path="/customer-details">
              <div className="min-h-screen flex flex-col">
                <Header />
                <main className="flex-1">
                  <CustomerDetails />
                </main>
                <Footer />
              </div>
            </Route>
            <Route path="/order-summary">
              <div className="min-h-screen flex flex-col">
                <Header />
                <main className="flex-1">
                  <OrderSummary />
                </main>
                <Footer />
              </div>
            </Route>
            <Route path="/payment/success">
              <div className="min-h-screen flex flex-col">
                <Header />
                <main className="flex-1">
                  <PaymentSuccess />
                </main>
                <Footer />
              </div>
            </Route>
            <Route path="/payment/cancelled">
              <div className="min-h-screen flex flex-col">
                <Header />
                <main className="flex-1">
                  <PaymentCancelled />
                </main>
                <Footer />
              </div>
            </Route>
            <Route path="/payment/error">
              <div className="min-h-screen flex flex-col">
                <Header />
                <main className="flex-1">
                  <PaymentError />
                </main>
                <Footer />
              </div>
            </Route>
            <Route path="/order-group/:orderGroupId/details">
              {(params) => (
                <div className="min-h-screen flex flex-col">
                  <Header />
                  <main className="flex-1">
                    <MemorialDetailsWizard />
                  </main>
                  <Footer />
                </div>
              )}
            </Route>
            <Route>
              <div className="min-h-screen flex flex-col">
                <Header />
                <main className="flex-1">
                  <NotFound />
                </main>
                <Footer />
              </div>
            </Route>
          </Switch>
          <Toaster />
            </TooltipProvider>
          </LanguageProvider>
        </CartProvider>
      </BrandingProvider>
    </QueryClientProvider>
  );
}

export default App;
