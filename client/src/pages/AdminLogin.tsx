import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Shield, Eye, EyeOff } from "lucide-react";

export default function AdminLogin() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!password.trim()) {
      toast({
        title: "Password Required",
        description: "Please enter the admin password.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    
    try {
      // Test the admin token by making a request to the protected orders endpoint
      const response = await fetch('/api/orders', {
        headers: {
          'X-Admin-Token': password
        }
      });
      
      if (response.ok) {
        // Store the admin token for future requests
        sessionStorage.setItem('adminToken', password);
        
        // Verify token was stored
        const storedToken = sessionStorage.getItem('adminToken');
        console.log('✅ Login successful - Token stored:', !!storedToken);
        
        toast({
          title: "Login Successful",
          description: "Welcome to the Elite Memorials admin panel.",
        });
        
        // Small delay to ensure sessionStorage persists before navigation
        setTimeout(() => {
          console.log('🚀 Navigating to dashboard');
          setLocation('/admin/dashboard');
        }, 100);
      } else if (response.status === 401) {
        toast({
          title: "Login Failed",
          description: "Incorrect admin password. Please try again.",
          variant: "destructive",
        });
      } else {
        throw new Error('Admin system unavailable');
      }
    } catch (error) {
      console.error('Login error:', error);
      toast({
        title: "Login Error",
        description: "Unable to access admin system. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-granite-100 to-granite-200 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto w-12 h-12 bg-primary rounded-full flex items-center justify-center mb-4">
            <Shield className="w-6 h-6 text-primary-foreground" />
          </div>
          <CardTitle className="text-2xl font-bold text-foreground" data-testid="text-admin-login-title">
            Admin Login
          </CardTitle>
          <p className="text-muted-foreground">
            Enter your admin password to access the Elite Memorials management dashboard
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-medium text-foreground">
                Admin Password
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="pr-10"
                  data-testid="input-admin-password"
                  disabled={isLoading}
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  onClick={() => setShowPassword(!showPassword)}
                  data-testid="button-toggle-password"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <Eye className="h-4 w-4 text-muted-foreground" />
                  )}
                </button>
              </div>
            </div>
            
            <Button 
              type="submit" 
              className="w-full"
              disabled={isLoading}
              data-testid="button-admin-login"
            >
              {isLoading ? "Logging in..." : "Access Admin Panel"}
            </Button>
          </form>
          
          <div className="mt-6 p-4 bg-muted rounded-lg">
            <div className="flex items-start space-x-2">
              <Shield className="text-primary mt-0.5" size={16} />
              <div className="text-sm">
                <p className="font-medium text-foreground mb-1" data-testid="text-security-notice">
                  Secure Access
                </p>
                <p className="text-muted-foreground">
                  This admin panel provides access to all customer orders, contact details, and business data. Keep your password secure.
                </p>
              </div>
            </div>
          </div>
          
          <div className="mt-4 text-center">
            <Button 
              variant="ghost" 
              onClick={() => setLocation('/')}
              data-testid="button-back-to-website"
            >
              ← Back to Website
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}