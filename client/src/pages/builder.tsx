import { useState, useCallback, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Navigation,
  Image,
  Type,
  Square,
  FileText,
  Layout,
  Minus,
  GripVertical,
  Trash2,
  Eye,
  Save,
  Smartphone,
  Monitor,
  Tablet,
  Plus,
  Palette,
  AlignLeft,
  AlignCenter,
  AlignRight,
} from "lucide-react";
import { useEvent } from "@/lib/event-context";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Website, WebsiteElement } from "@shared/schema";

const componentLibrary = [
  { type: "navbar", icon: Navigation, label: "Navigation Bar" },
  { type: "hero", icon: Layout, label: "Hero Section" },
  { type: "section", icon: Square, label: "Content Section" },
  { type: "text", icon: Type, label: "Text Block" },
  { type: "button", icon: Square, label: "Button" },
  { type: "image", icon: Image, label: "Image" },
  { type: "form", icon: FileText, label: "Registration Form" },
  { type: "footer", icon: Layout, label: "Footer" },
  { type: "spacer", icon: Minus, label: "Spacer" },
] as const;

const fontOptions = [
  "Inter",
  "Poppins",
  "Roboto",
  "Open Sans",
  "Montserrat",
  "Playfair Display",
  "Lora",
];

interface ElementEditorProps {
  element: WebsiteElement;
  onUpdate: (element: WebsiteElement) => void;
}

function ElementEditor({ element, onUpdate }: ElementEditorProps) {
  const updateContent = (key: string, value: any) => {
    onUpdate({
      ...element,
      content: { ...element.content, [key]: value },
    });
  };

  const updateStyles = (key: string, value: any) => {
    onUpdate({
      ...element,
      styles: { ...element.styles, [key]: value },
    });
  };

  return (
    <div className="space-y-4">
      <div>
        <h3 className="font-medium text-sm mb-3 flex items-center gap-2">
          <Palette className="h-4 w-4" />
          Element Properties
        </h3>
      </div>

      {element.type === "navbar" && (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Logo Text</Label>
            <Input
              value={element.content?.logoText || ""}
              onChange={(e) => updateContent("logoText", e.target.value)}
              placeholder="Your Logo"
              data-testid="input-navbar-logo"
            />
          </div>
          <div className="space-y-2">
            <Label>Background Color</Label>
            <Input
              type="color"
              value={element.styles?.backgroundColor || "#ffffff"}
              onChange={(e) => updateStyles("backgroundColor", e.target.value)}
              className="h-10"
              data-testid="input-navbar-bg-color"
            />
          </div>
        </div>
      )}

      {element.type === "hero" && (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Title</Label>
            <Input
              value={element.content?.title || ""}
              onChange={(e) => updateContent("title", e.target.value)}
              placeholder="Welcome to Our Event"
              data-testid="input-hero-title"
            />
          </div>
          <div className="space-y-2">
            <Label>Subtitle</Label>
            <Textarea
              value={element.content?.subtitle || ""}
              onChange={(e) => updateContent("subtitle", e.target.value)}
              placeholder="Join us for an amazing experience"
              data-testid="input-hero-subtitle"
            />
          </div>
          <div className="space-y-2">
            <Label>Button Text</Label>
            <Input
              value={element.content?.buttonText || ""}
              onChange={(e) => updateContent("buttonText", e.target.value)}
              placeholder="Register Now"
              data-testid="input-hero-button"
            />
          </div>
          <div className="space-y-2">
            <Label>Background Color</Label>
            <Input
              type="color"
              value={element.styles?.backgroundColor || "#7c3aed"}
              onChange={(e) => updateStyles("backgroundColor", e.target.value)}
              className="h-10"
            />
          </div>
        </div>
      )}

      {element.type === "section" && (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Section Title</Label>
            <Input
              value={element.content?.title || ""}
              onChange={(e) => updateContent("title", e.target.value)}
              placeholder="About the Event"
              data-testid="input-section-title"
            />
          </div>
          <div className="space-y-2">
            <Label>Content</Label>
            <Textarea
              value={element.content?.text || ""}
              onChange={(e) => updateContent("text", e.target.value)}
              placeholder="Describe this section..."
              rows={4}
              data-testid="input-section-content"
            />
          </div>
          <div className="space-y-2">
            <Label>Text Alignment</Label>
            <div className="flex gap-1">
              {[
                { value: "left", icon: AlignLeft },
                { value: "center", icon: AlignCenter },
                { value: "right", icon: AlignRight },
              ].map(({ value, icon: Icon }) => (
                <Button
                  key={value}
                  size="icon"
                  variant={element.styles?.textAlign === value ? "default" : "outline"}
                  onClick={() => updateStyles("textAlign", value)}
                >
                  <Icon className="h-4 w-4" />
                </Button>
              ))}
            </div>
          </div>
        </div>
      )}

      {element.type === "text" && (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Text Content</Label>
            <Textarea
              value={element.content?.text || ""}
              onChange={(e) => updateContent("text", e.target.value)}
              placeholder="Enter your text..."
              rows={4}
              data-testid="input-text-content"
            />
          </div>
          <div className="space-y-2">
            <Label>Font Size</Label>
            <Select
              value={element.styles?.fontSize || "base"}
              onValueChange={(value) => updateStyles("fontSize", value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="sm">Small</SelectItem>
                <SelectItem value="base">Normal</SelectItem>
                <SelectItem value="lg">Large</SelectItem>
                <SelectItem value="xl">Extra Large</SelectItem>
                <SelectItem value="2xl">2X Large</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      )}

      {element.type === "button" && (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Button Text</Label>
            <Input
              value={element.content?.text || ""}
              onChange={(e) => updateContent("text", e.target.value)}
              placeholder="Click Me"
              data-testid="input-button-text"
            />
          </div>
          <div className="space-y-2">
            <Label>Link URL</Label>
            <Input
              value={element.content?.link || ""}
              onChange={(e) => updateContent("link", e.target.value)}
              placeholder="https://..."
              data-testid="input-button-link"
            />
          </div>
          <div className="space-y-2">
            <Label>Button Color</Label>
            <Input
              type="color"
              value={element.styles?.backgroundColor || "#7c3aed"}
              onChange={(e) => updateStyles("backgroundColor", e.target.value)}
              className="h-10"
            />
          </div>
        </div>
      )}

      {element.type === "image" && (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Image URL</Label>
            <Input
              value={element.content?.src || ""}
              onChange={(e) => updateContent("src", e.target.value)}
              placeholder="https://..."
              data-testid="input-image-url"
            />
          </div>
          <div className="space-y-2">
            <Label>Alt Text</Label>
            <Input
              value={element.content?.alt || ""}
              onChange={(e) => updateContent("alt", e.target.value)}
              placeholder="Image description"
              data-testid="input-image-alt"
            />
          </div>
        </div>
      )}

      {element.type === "form" && (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Form Title</Label>
            <Input
              value={element.content?.title || ""}
              onChange={(e) => updateContent("title", e.target.value)}
              placeholder="Register for the Event"
              data-testid="input-form-title"
            />
          </div>
          <p className="text-xs text-muted-foreground">
            This will embed your registration form. Configure form fields in the Form Builder section.
          </p>
        </div>
      )}

      {element.type === "footer" && (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Footer Text</Label>
            <Input
              value={element.content?.text || ""}
              onChange={(e) => updateContent("text", e.target.value)}
              placeholder="© 2025 Your Event. All rights reserved."
              data-testid="input-footer-text"
            />
          </div>
          <div className="space-y-2">
            <Label>Background Color</Label>
            <Input
              type="color"
              value={element.styles?.backgroundColor || "#1f2937"}
              onChange={(e) => updateStyles("backgroundColor", e.target.value)}
              className="h-10"
            />
          </div>
        </div>
      )}

      {element.type === "spacer" && (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Height (px)</Label>
            <Input
              type="number"
              value={element.styles?.height || 40}
              onChange={(e) => updateStyles("height", parseInt(e.target.value))}
              min={10}
              max={200}
              data-testid="input-spacer-height"
            />
          </div>
        </div>
      )}
    </div>
  );
}

function ElementPreview({ element }: { element: WebsiteElement }) {
  switch (element.type) {
    case "navbar":
      return (
        <div
          className="flex items-center justify-between px-6 py-4"
          style={{ backgroundColor: element.styles?.backgroundColor || "#ffffff" }}
        >
          <span className="font-bold text-lg">{element.content?.logoText || "Your Logo"}</span>
          <div className="flex gap-4 text-sm">
            <span>Home</span>
            <span>About</span>
            <span>Register</span>
          </div>
        </div>
      );
    case "hero":
      return (
        <div
          className="px-8 py-16 text-center text-white"
          style={{ backgroundColor: element.styles?.backgroundColor || "#7c3aed" }}
        >
          <h1 className="text-3xl font-bold mb-4">{element.content?.title || "Welcome to Our Event"}</h1>
          <p className="text-lg mb-6 opacity-90">{element.content?.subtitle || "Join us for an amazing experience"}</p>
          {element.content?.buttonText && (
            <button className="bg-white text-gray-900 px-6 py-2 rounded-md font-medium">
              {element.content.buttonText}
            </button>
          )}
        </div>
      );
    case "section":
      return (
        <div className="px-8 py-12" style={{ textAlign: (element.styles?.textAlign as any) || "left" }}>
          <h2 className="text-2xl font-bold mb-4">{element.content?.title || "Section Title"}</h2>
          <p className="text-gray-600">{element.content?.text || "Section content goes here..."}</p>
        </div>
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
        <div className={`px-8 py-4 ${fontSizeClasses[element.styles?.fontSize || "base"]}`}>
          {element.content?.text || "Enter your text..."}
        </div>
      );
    case "button":
      return (
        <div className="px-8 py-4">
          <button
            className="px-6 py-2 rounded-md font-medium text-white"
            style={{ backgroundColor: element.styles?.backgroundColor || "#7c3aed" }}
          >
            {element.content?.text || "Click Me"}
          </button>
        </div>
      );
    case "image":
      return (
        <div className="px-8 py-4">
          {element.content?.src ? (
            <img
              src={element.content.src}
              alt={element.content.alt || ""}
              className="max-w-full h-auto rounded-md"
            />
          ) : (
            <div className="bg-gray-200 h-48 flex items-center justify-center rounded-md">
              <Image className="h-12 w-12 text-gray-400" />
            </div>
          )}
        </div>
      );
    case "form":
      return (
        <div className="px-8 py-12 bg-gray-50">
          <h3 className="text-xl font-bold mb-6 text-center">
            {element.content?.title || "Register for the Event"}
          </h3>
          <div className="max-w-md mx-auto space-y-4">
            <input className="w-full px-4 py-2 border rounded-md" placeholder="Full Name" disabled />
            <input className="w-full px-4 py-2 border rounded-md" placeholder="Email Address" disabled />
            <button className="w-full bg-primary text-white py-2 rounded-md">Submit</button>
          </div>
        </div>
      );
    case "footer":
      return (
        <div
          className="px-8 py-6 text-center text-white"
          style={{ backgroundColor: element.styles?.backgroundColor || "#1f2937" }}
        >
          <p>{element.content?.text || "© 2025 Your Event. All rights reserved."}</p>
        </div>
      );
    case "spacer":
      return <div style={{ height: element.styles?.height || 40 }} />;
    default:
      return null;
  }
}

export default function Builder() {
  const { currentEvent } = useEvent();
  const { toast } = useToast();
  const [elements, setElements] = useState<WebsiteElement[]>([]);
  const [selectedElement, setSelectedElement] = useState<WebsiteElement | null>(null);
  const [previewMode, setPreviewMode] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  const { data: website, isLoading } = useQuery<Website>({
    queryKey: ["/api/websites", currentEvent?.id],
    enabled: !!currentEvent?.id,
  });

  useEffect(() => {
    if (website?.elements) {
      setElements(website.elements);
    }
  }, [website]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!currentEvent?.id) return;
      return apiRequest("PUT", `/api/websites/${currentEvent.id}`, { elements });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/websites", currentEvent?.id] });
      toast({
        title: "Website saved",
        description: "Your changes have been saved successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save website. Please try again.",
        variant: "destructive",
      });
    },
  });

  const addElement = useCallback((type: string) => {
    const newElement: WebsiteElement = {
      id: `element-${Date.now()}`,
      type: type as WebsiteElement["type"],
      content: {},
      styles: {},
      order: elements.length,
    };
    setElements([...elements, newElement]);
    setSelectedElement(newElement);
  }, [elements]);

  const updateElement = useCallback((updatedElement: WebsiteElement) => {
    setElements((prev) =>
      prev.map((el) => (el.id === updatedElement.id ? updatedElement : el))
    );
    setSelectedElement(updatedElement);
  }, []);

  const deleteElement = useCallback((id: string) => {
    setElements((prev) => prev.filter((el) => el.id !== id));
    setSelectedElement(null);
  }, []);

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;

    const newElements = [...elements];
    const draggedElement = newElements[draggedIndex];
    newElements.splice(draggedIndex, 1);
    newElements.splice(index, 0, draggedElement);
    setElements(newElements);
    setDraggedIndex(index);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  const previewWidthClasses = {
    desktop: "max-w-full",
    tablet: "max-w-2xl",
    mobile: "max-w-sm",
  };

  if (!currentEvent) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <Card className="max-w-md w-full">
          <CardContent className="flex flex-col items-center py-12">
            <Layout className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No Event Selected</h3>
            <p className="text-muted-foreground text-center">
              Please select or create an event from the dashboard to start building your website.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex-1 flex overflow-hidden">
      <div className="w-64 border-r bg-card flex flex-col">
        <div className="p-4 border-b">
          <h2 className="font-semibold">Components</h2>
          <p className="text-xs text-muted-foreground mt-1">Drag to add elements</p>
        </div>
        <ScrollArea className="flex-1">
          <div className="p-4 grid grid-cols-2 gap-2">
            {componentLibrary.map(({ type, icon: Icon, label }) => (
              <button
                key={type}
                onClick={() => addElement(type)}
                className="flex flex-col items-center gap-2 p-3 rounded-md border bg-background hover-elevate active-elevate-2 transition-all cursor-pointer"
                data-testid={`button-add-${type}`}
              >
                <Icon className="h-5 w-5 text-muted-foreground" />
                <span className="text-xs text-center">{label}</span>
              </button>
            ))}
          </div>
        </ScrollArea>
      </div>

      <div className="flex-1 flex flex-col overflow-hidden bg-muted/30">
        <div className="flex items-center justify-between gap-4 p-4 border-b bg-background">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">Preview:</span>
            <div className="flex border rounded-md">
              <Button
                size="icon"
                variant={previewMode === "desktop" ? "default" : "ghost"}
                onClick={() => setPreviewMode("desktop")}
                className="rounded-r-none"
              >
                <Monitor className="h-4 w-4" />
              </Button>
              <Button
                size="icon"
                variant={previewMode === "tablet" ? "default" : "ghost"}
                onClick={() => setPreviewMode("tablet")}
                className="rounded-none border-x"
              >
                <Tablet className="h-4 w-4" />
              </Button>
              <Button
                size="icon"
                variant={previewMode === "mobile" ? "default" : "ghost"}
                onClick={() => setPreviewMode("mobile")}
                className="rounded-l-none"
              >
                <Smartphone className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" data-testid="button-preview">
              <Eye className="h-4 w-4 mr-2" />
              Preview
            </Button>
            <Button
              size="sm"
              onClick={() => saveMutation.mutate()}
              disabled={saveMutation.isPending}
              data-testid="button-save-website"
            >
              <Save className="h-4 w-4 mr-2" />
              {saveMutation.isPending ? "Saving..." : "Save"}
            </Button>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-8">
          <div
            className={`mx-auto bg-white shadow-lg rounded-lg overflow-hidden transition-all ${previewWidthClasses[previewMode]}`}
          >
            {elements.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 px-8 text-center">
                <Plus className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">Start Building</h3>
                <p className="text-muted-foreground max-w-sm">
                  Click on components from the left panel to add them to your website.
                </p>
              </div>
            ) : (
              <div>
                {elements.map((element, index) => (
                  <div
                    key={element.id}
                    draggable
                    onDragStart={() => handleDragStart(index)}
                    onDragOver={(e) => handleDragOver(e, index)}
                    onDragEnd={handleDragEnd}
                    onClick={() => setSelectedElement(element)}
                    className={`relative group cursor-pointer ${
                      selectedElement?.id === element.id
                        ? "ring-2 ring-primary ring-offset-2"
                        : ""
                    } ${draggedIndex === index ? "opacity-50" : ""}`}
                    data-testid={`element-${element.id}`}
                  >
                    <div className="absolute left-0 top-0 bottom-0 w-8 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity z-10 cursor-grab">
                      <GripVertical className="h-4 w-4 text-white" />
                    </div>
                    <div className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                      <Button
                        size="icon"
                        variant="destructive"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteElement(element.id);
                        }}
                        data-testid={`button-delete-${element.id}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <ElementPreview element={element} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="w-80 border-l bg-card flex flex-col">
        <div className="p-4 border-b">
          <h2 className="font-semibold">Properties</h2>
        </div>
        <ScrollArea className="flex-1">
          <div className="p-4">
            {selectedElement ? (
              <ElementEditor element={selectedElement} onUpdate={updateElement} />
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <p className="text-sm">Select an element to edit its properties</p>
              </div>
            )}
          </div>
        </ScrollArea>
        
        <Separator />
        
        <div className="p-4">
          <h3 className="font-medium text-sm mb-3">Theme Settings</h3>
          <div className="space-y-3">
            <div className="space-y-2">
              <Label className="text-xs">Font Family</Label>
              <Select defaultValue="Inter">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {fontOptions.map((font) => (
                    <SelectItem key={font} value={font}>
                      {font}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
