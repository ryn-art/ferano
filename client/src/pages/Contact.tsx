import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { MapPin, Phone, Mail, Clock, MessageCircle, Send } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const contactFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Valid email is required"),
  phone: z.string().min(10, "Valid phone number is required"),
  subject: z.string().min(1, "Subject is required"),
  message: z.string().min(10, "Message must be at least 10 characters")
});

type ContactFormData = z.infer<typeof contactFormSchema>;

export default function Contact() {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<ContactFormData>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      subject: "",
      message: ""
    }
  });

  const onSubmit = async (data: ContactFormData) => {
    setIsSubmitting(true);
    
    // Simulate form submission
    setTimeout(() => {
      toast({
        title: "Message Sent!",
        description: "Thank you for contacting us. We'll get back to you within 24 hours."
      });
      form.reset();
      setIsSubmitting(false);
    }, 1000);
  };

  const contactInfo = [
    {
      icon: MapPin,
      title: "Visit Our Showroom",
      details: [
        "7 Bantjes Road, City Deep",
        "Johannesburg, South Africa",
        "By appointment preferred"
      ]
    },
    {
      icon: Phone,
      title: "Call Us",
      details: [
        "078 095 5187",
        "Available 7 days a week",
        "Professional consultation"
      ]
    },
    {
      icon: Mail,
      title: "Email Us",
      details: [
        "info@elitememorials.co.za",
        "orders@elitememorials.co.za",
        "support@elitememorials.co.za"
      ]
    },
    {
      icon: Clock,
      title: "Business Hours",
      details: [
        "Monday - Friday: 8:00 AM - 5:00 PM",
        "Saturday: 9:00 AM - 3:00 PM",
        "Sunday: By appointment only"
      ]
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-granite-50 to-background py-20">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground font-serif mb-6">
              Contact <span className="text-primary">Elite Memorials</span>
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              We're here to help you create a beautiful memorial that honors your loved one's memory. 
              Our compassionate team is ready to guide you through every step of the process.
            </p>
          </div>
        </div>
      </section>

      {/* Contact Information */}
      <section className="py-16 bg-card">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground font-serif mb-4" data-testid="text-contact-info-title">
              Get In Touch
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Multiple ways to reach our team for consultation, support, or questions
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
            {contactInfo.map((info, index) => (
              <Card key={index} className="text-center hover:shadow-lg transition-shadow" data-testid={`card-contact-${index}`}>
                <CardContent className="p-6">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <info.icon className="text-primary" size={32} />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-3">{info.title}</h3>
                  <div className="space-y-1">
                    {info.details.map((detail, detailIndex) => (
                      <p key={detailIndex} className="text-muted-foreground text-sm">
                        {detail}
                      </p>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Form & Map */}
      <section className="py-16 bg-granite-50">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12">
            
            {/* Contact Form */}
            <Card className="shadow-lg">
              <CardContent className="p-8">
                <div className="mb-6">
                  <h3 className="text-2xl font-bold text-foreground font-serif mb-2" data-testid="text-form-title">
                    Send Us a Message
                  </h3>
                  <p className="text-muted-foreground">
                    Fill out the form below and we'll get back to you within 24 hours
                  </p>
                </div>
                
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="name" className="text-sm font-medium text-foreground mb-2">
                        Full Name *
                      </Label>
                      <Input
                        id="name"
                        {...form.register("name")}
                        placeholder="Enter your full name"
                        data-testid="input-contact-name"
                      />
                      {form.formState.errors.name && (
                        <p className="text-destructive text-sm mt-1" data-testid="error-contact-name">
                          {form.formState.errors.name.message}
                        </p>
                      )}
                    </div>
                    
                    <div>
                      <Label htmlFor="email" className="text-sm font-medium text-foreground mb-2">
                        Email Address *
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        {...form.register("email")}
                        placeholder="example@email.com"
                        data-testid="input-contact-email"
                      />
                      {form.formState.errors.email && (
                        <p className="text-destructive text-sm mt-1" data-testid="error-contact-email">
                          {form.formState.errors.email.message}
                        </p>
                      )}
                    </div>
                  </div>
                  
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="phone" className="text-sm font-medium text-foreground mb-2">
                        Phone Number *
                      </Label>
                      <Input
                        id="phone"
                        type="tel"
                        {...form.register("phone")}
                        placeholder="+27 XX XXX XXXX"
                        data-testid="input-contact-phone"
                      />
                      {form.formState.errors.phone && (
                        <p className="text-destructive text-sm mt-1" data-testid="error-contact-phone">
                          {form.formState.errors.phone.message}
                        </p>
                      )}
                    </div>
                    
                    <div>
                      <Label htmlFor="subject" className="text-sm font-medium text-foreground mb-2">
                        Subject *
                      </Label>
                      <Input
                        id="subject"
                        {...form.register("subject")}
                        placeholder="How can we help you?"
                        data-testid="input-contact-subject"
                      />
                      {form.formState.errors.subject && (
                        <p className="text-destructive text-sm mt-1" data-testid="error-contact-subject">
                          {form.formState.errors.subject.message}
                        </p>
                      )}
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="message" className="text-sm font-medium text-foreground mb-2">
                      Message *
                    </Label>
                    <Textarea
                      id="message"
                      rows={6}
                      {...form.register("message")}
                      placeholder="Tell us about your memorial needs, questions, or how we can assist you..."
                      data-testid="textarea-contact-message"
                    />
                    {form.formState.errors.message && (
                      <p className="text-destructive text-sm mt-1" data-testid="error-contact-message">
                        {form.formState.errors.message.message}
                      </p>
                    )}
                  </div>
                  
                  <Button 
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-primary hover:bg-green-700 text-primary-foreground py-3"
                    data-testid="button-send-message"
                  >
                    {isSubmitting ? (
                      <>
                        <MessageCircle className="mr-2 animate-spin" size={18} />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send className="mr-2" size={18} />
                        Send Message
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
            
            {/* Map & Additional Info */}
            <div className="space-y-8">
              <Card className="shadow-lg">
                <CardContent className="p-8">
                  <h3 className="text-2xl font-bold text-foreground font-serif mb-4" data-testid="text-showroom-title">
                    Visit Our Showroom
                  </h3>
                  <p className="text-muted-foreground mb-6">
                    We invite you to visit our showroom to see our memorial designs in person. 
                    Our team can provide personalized consultations and help you select the 
                    perfect memorial for your loved one.
                  </p>
                  
                  {/* Placeholder for map */}
                  <div className="bg-granite-100 h-64 rounded-lg flex items-center justify-center mb-6" data-testid="map-placeholder">
                    <div className="text-center">
                      <MapPin className="text-primary mx-auto mb-2" size={48} />
                      <p className="text-muted-foreground">Interactive Map</p>
                      <p className="text-sm text-muted-foreground">7 Bantjes Road, City Deep, Johannesburg</p>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <MapPin className="text-primary flex-shrink-0" size={20} />
                      <div>
                        <p className="font-medium text-foreground">7 Bantjes Road, City Deep</p>
                        <p className="text-muted-foreground text-sm">Johannesburg, South Africa</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Phone className="text-primary flex-shrink-0" size={20} />
                      <div>
                        <p className="font-medium text-foreground">078 095 5187</p>
                        <p className="text-muted-foreground text-sm">Call for appointment</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Clock className="text-primary flex-shrink-0" size={20} />
                      <div>
                        <p className="font-medium text-foreground">Monday - Friday: 8:00 AM - 5:00 PM</p>
                        <p className="text-muted-foreground text-sm">Saturday: 9:00 AM - 3:00 PM</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="shadow-lg bg-primary text-primary-foreground">
                <CardContent className="p-8">
                  <h3 className="text-xl font-bold font-serif mb-4" data-testid="text-emergency-title">
                    Emergency Services
                  </h3>
                  <p className="mb-4 opacity-90">
                    We understand that memorial needs can arise at any time. For urgent requests 
                    or after-hours assistance, please call our emergency line.
                  </p>
                  <div className="flex items-center gap-3">
                    <Phone className="flex-shrink-0" size={20} />
                    <div>
                      <p className="font-medium">24/7 Emergency Line</p>
                      <p className="text-lg font-bold">078 095 5187</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}