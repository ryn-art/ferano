import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import DesignSelection from "@/pages/DesignSelection";
import Customization from "@/pages/Customization";
import CustomerDetails from "@/pages/CustomerDetails";
import OrderSummary from "@/pages/OrderSummary";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={DesignSelection} />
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
