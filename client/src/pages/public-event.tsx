import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar, MapPin, Check, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Event, Website, Form, WebsiteElement, FormField } from "@shared/schema";

interface PublicEventData {
  event: Event;
  website: Website;
  form: Form;
}

function RenderElement({ element, form, onFormSubmit }: { 
  element: WebsiteElement; 
  form?: Form;
  onFormSubmit?: (data: Record<string, any>) => void;
}) {
  const [formData, setFormData] = useState<Record<string, any>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onFormSubmit?.(formData);
  };

  switch (element.type) {
    case "navbar":
      return (
        <nav
          className="flex items-center justify-between px-6 py-4"
          style={{ backgroundColor: element.styles?.backgroundColor || "#ffffff" }}
        >
          <span className="font-bold text-lg">{element.content?.logoText || "Event"}</span>
          <div className="flex gap-4 text-sm">
            <a href="#about" className="hover:underline">About</a>
            <a href="#register" className="hover:underline">Register</a>
          </div>
        </nav>
      );

    case "hero":
      return (
        <section
          className="px-8 py-20 text-center text-white"
          style={{ backgroundColor: element.styles?.backgroundColor || "#7c3aed" }}
        >
          <h1 className="text-4xl font-bold mb-4">{element.content?.title || "Welcome"}</h1>
          <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
            {element.content?.subtitle || "Join us for an amazing experience"}
          </p>
          {element.content?.buttonText && (
            <a
              href="#register"
              className="inline-block bg-white text-gray-900 px-8 py-3 rounded-md font-medium hover:bg-gray-100 transition-colors"
            >
              {element.content.buttonText}
            </a>
          )}
        </section>
      );

    case "section":
      return (
        <section
          id="about"
          className="px-8 py-16"
          style={{ textAlign: (element.styles?.textAlign as any) || "left" }}
        >
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold mb-6">{element.content?.title || "About"}</h2>
            <p className="text-lg text-gray-600 leading-relaxed">
              {element.content?.text || "Section content"}
            </p>
          </div>
        </section>
      );

    case "text":
      const fontSizeClasses: Record<string, string> = {
        sm: "text-sm",
        base: "text-base",
        lg: "text-lg",
        xl: "text-xl",
        "2xl": "text-2xl",
      };
      return (
        <div className={`px-8 py-4 max-w-4xl mx-auto ${fontSizeClasses[element.styles?.fontSize || "base"]}`}>
          {element.content?.text}
        </div>
      );

    case "button":
      return (
        <div className="px-8 py-4 text-center">
          <a
            href={element.content?.link || "#"}
            className="inline-block px-8 py-3 rounded-md font-medium text-white transition-opacity hover:opacity-90"
            style={{ backgroundColor: element.styles?.backgroundColor || "#7c3aed" }}
          >
            {element.content?.text || "Click Me"}
          </a>
        </div>
      );

    case "image":
      return (
        <div className="px-8 py-4">
          {element.content?.src ? (
            <img
              src={element.content.src}
              alt={element.content.alt || ""}
              className="max-w-full h-auto rounded-lg mx-auto"
            />
          ) : null}
        </div>
      );

    case "form":
      if (!form?.fields?.length) {
        return (
          <section id="register" className="px-8 py-16 bg-gray-50">
            <div className="max-w-xl mx-auto">
              <h3 className="text-2xl font-bold mb-6 text-center">
                {element.content?.title || "Register"}
              </h3>
              <p className="text-center text-gray-500">Form not configured</p>
            </div>
          </section>
        );
      }
      return (
        <section id="register" className="px-8 py-16 bg-gray-50">
          <div className="max-w-xl mx-auto">
            <h3 className="text-2xl font-bold mb-6 text-center">
              {element.content?.title || "Register"}
            </h3>
            <Card>
              <CardContent className="pt-6">
                <form onSubmit={handleSubmit} className="space-y-4">
                  {form.fields.map((field: FormField) => (
                    <div key={field.id} className="space-y-2">
                      <Label>
                        {field.label}
                        {field.required && <span className="text-red-500 ml-1">*</span>}
                      </Label>
                      {field.type === "text" || field.type === "email" || field.type === "phone" ? (
                        <Input
                          type={field.type}
                          placeholder={field.placeholder}
                          required={field.required}
                          value={formData[field.label] || ""}
                          onChange={(e) => setFormData({ ...formData, [field.label]: e.target.value })}
                        />
                      ) : field.type === "textarea" ? (
                        <Textarea
                          placeholder={field.placeholder}
                          required={field.required}
                          value={formData[field.label] || ""}
                          onChange={(e) => setFormData({ ...formData, [field.label]: e.target.value })}
                        />
                      ) : field.type === "dropdown" && field.options ? (
                        <Select
                          value={formData[field.label] || ""}
                          onValueChange={(value) => setFormData({ ...formData, [field.label]: value })}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder={field.placeholder || "Select..."} />
                          </SelectTrigger>
                          <SelectContent>
                            {field.options.map((option) => (
                              <SelectItem key={option} value={option}>
                                {option}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      ) : field.type === "date" ? (
                        <Input
                          type="date"
                          required={field.required}
                          value={formData[field.label] || ""}
                          onChange={(e) => setFormData({ ...formData, [field.label]: e.target.value })}
                        />
                      ) : field.type === "checkbox" ? (
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            className="h-4 w-4"
                            checked={formData[field.label] || false}
                            onChange={(e) => setFormData({ ...formData, [field.label]: e.target.checked })}
                          />
                          <span className="text-sm">{field.placeholder}</span>
                        </div>
                      ) : field.type === "radio" && field.options ? (
                        <div className="space-y-2">
                          {field.options.map((option) => (
                            <div key={option} className="flex items-center gap-2">
                              <input
                                type="radio"
                                name={field.id}
                                value={option}
                                checked={formData[field.label] === option}
                                onChange={() => setFormData({ ...formData, [field.label]: option })}
                                className="h-4 w-4"
                              />
                              <span className="text-sm">{option}</span>
                            </div>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  ))}
                  <Button type="submit" className="w-full">
                    Submit Registration
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </section>
      );

    case "footer":
      return (
        <footer
          className="px-8 py-8 text-center text-white"
          style={{ backgroundColor: element.styles?.backgroundColor || "#1f2937" }}
        >
          <p>{element.content?.text || "© 2025 Event. All rights reserved."}</p>
        </footer>
      );

    case "spacer":
      return <div style={{ height: element.styles?.height || 40 }} />;

    default:
      return null;
  }
}

export default function PublicEvent() {
  const { slug } = useParams<{ slug: string }>();
  const { toast } = useToast();
  const [submitted, setSubmitted] = useState(false);

  const { data, isLoading, error } = useQuery<PublicEventData>({
    queryKey: ["/api/public/events", slug],
    enabled: !!slug,
  });

  const submitMutation = useMutation({
    mutationFn: async (formData: Record<string, any>) => {
      return apiRequest("POST", `/api/public/events/${slug}/submit`, formData);
    },
    onSuccess: () => {
      setSubmitted(true);
      toast({
        title: "Registration successful!",
        description: "You will receive a confirmation email with your ticket.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit registration. Please try again.",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen">
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-96 w-full" />
        <div className="max-w-4xl mx-auto p-8 space-y-4">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <Card className="max-w-md w-full">
          <CardContent className="flex flex-col items-center py-12">
            <AlertCircle className="h-12 w-12 text-destructive mb-4" />
            <h3 className="text-lg font-medium mb-2">Event Not Found</h3>
            <p className="text-muted-foreground text-center">
              This event doesn't exist or is not published yet.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { event, website, form } = data;

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8 bg-gray-50">
        <Card className="max-w-md w-full">
          <CardContent className="flex flex-col items-center py-12">
            <div className="h-16 w-16 rounded-full bg-green-100 flex items-center justify-center mb-6">
              <Check className="h-8 w-8 text-green-600" />
            </div>
            <h3 className="text-xl font-bold mb-2">Registration Complete!</h3>
            <p className="text-muted-foreground text-center mb-6">
              Thank you for registering for {event.name}. Check your email for your ticket with QR code.
            </p>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              {event.date && (
                <div className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  <span>{new Date(event.date).toLocaleDateString()}</span>
                </div>
              )}
              {event.location && (
                <div className="flex items-center gap-1">
                  <MapPin className="h-4 w-4" />
                  <span>{event.location}</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const elements = website?.elements || [];

  return (
    <div className="min-h-screen">
      {elements.length > 0 ? (
        elements.map((element) => (
          <RenderElement
            key={element.id}
            element={element}
            form={form}
            onFormSubmit={(formData) => submitMutation.mutate(formData)}
          />
        ))
      ) : (
        <div className="min-h-screen">
          <div className="bg-primary text-white px-8 py-20 text-center">
            <h1 className="text-4xl font-bold mb-4">{event.name}</h1>
            {event.description && (
              <p className="text-xl opacity-90 max-w-2xl mx-auto mb-8">{event.description}</p>
            )}
            <div className="flex items-center justify-center gap-6 text-lg">
              {event.date && (
                <div className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  <span>{new Date(event.date).toLocaleDateString()}</span>
                </div>
              )}
              {event.location && (
                <div className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  <span>{event.location}</span>
                </div>
              )}
            </div>
          </div>

          {form?.fields && form.fields.length > 0 && (
            <section className="px-8 py-16 bg-gray-50">
              <div className="max-w-xl mx-auto">
                <h3 className="text-2xl font-bold mb-6 text-center">Register Now</h3>
                <Card>
                  <CardContent className="pt-6">
                    <RegistrationForm form={form} onSubmit={(data) => submitMutation.mutate(data)} />
                  </CardContent>
                </Card>
              </div>
            </section>
          )}

          <footer className="bg-gray-900 text-white px-8 py-8 text-center">
            <p>© 2025 {event.name}. All rights reserved.</p>
          </footer>
        </div>
      )}
    </div>
  );
}

function RegistrationForm({ form, onSubmit }: { form: Form; onSubmit: (data: Record<string, any>) => void }) {
  const [formData, setFormData] = useState<Record<string, any>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {form.fields?.map((field: FormField) => (
        <div key={field.id} className="space-y-2">
          <Label>
            {field.label}
            {field.required && <span className="text-red-500 ml-1">*</span>}
          </Label>
          {field.type === "text" || field.type === "email" || field.type === "phone" ? (
            <Input
              type={field.type}
              placeholder={field.placeholder}
              required={field.required}
              value={formData[field.label] || ""}
              onChange={(e) => setFormData({ ...formData, [field.label]: e.target.value })}
            />
          ) : field.type === "textarea" ? (
            <Textarea
              placeholder={field.placeholder}
              required={field.required}
              value={formData[field.label] || ""}
              onChange={(e) => setFormData({ ...formData, [field.label]: e.target.value })}
            />
          ) : field.type === "date" ? (
            <Input
              type="date"
              required={field.required}
              value={formData[field.label] || ""}
              onChange={(e) => setFormData({ ...formData, [field.label]: e.target.value })}
            />
          ) : null}
        </div>
      ))}
      <Button type="submit" className="w-full">
        Submit Registration
      </Button>
    </form>
  );
}
