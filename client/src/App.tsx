import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Homepage from "@/pages/Homepage";
import Catalog from "@/pages/Catalog";
import About from "@/pages/About";
import Contact from "@/pages/Contact";
import Customization from "@/pages/Customization";
import CustomerDetails from "@/pages/CustomerDetails";
import OrderSummary from "@/pages/OrderSummary";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Homepage} />
      <Route path="/catalog" component={Catalog} />
      <Route path="/about" component={About} />
      <Route path="/contact" component={Contact} />
      <Route path="/customize/:designId">
        {(params) => <Customization designId={params.designId} />}
      </Route>
      <Route path="/customer-details" component={CustomerDetails} />
      <Route path="/order-summary" component={OrderSummary} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="min-h-screen flex flex-col">
          <Header />
          <main className="flex-1">
            <Router />
          </main>
          <Footer />
        </div>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
