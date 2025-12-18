import { useState, useCallback, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Plus,
  GripVertical,
  Trash2,
  Settings,
  Type,
  Mail,
  Phone,
  AlignLeft,
  ChevronDown,
  CheckSquare,
  Circle,
  Calendar,
  FileText,
  Save,
  X,
} from "lucide-react";
import { useEvent } from "@/lib/event-context";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Form, FormField } from "@shared/schema";

const fieldTypes = [
  { type: "text", icon: Type, label: "Text Input" },
  { type: "email", icon: Mail, label: "Email" },
  { type: "phone", icon: Phone, label: "Phone Number" },
  { type: "textarea", icon: AlignLeft, label: "Text Area" },
  { type: "dropdown", icon: ChevronDown, label: "Dropdown" },
  { type: "checkbox", icon: CheckSquare, label: "Checkbox" },
  { type: "radio", icon: Circle, label: "Radio Buttons" },
  { type: "date", icon: Calendar, label: "Date Picker" },
] as const;

interface FieldEditorProps {
  field: FormField;
  onUpdate: (field: FormField) => void;
  onClose: () => void;
}

function FieldEditor({ field, onUpdate, onClose }: FieldEditorProps) {
  const [editedField, setEditedField] = useState(field);
  const [optionsText, setOptionsText] = useState(field.options?.join("\n") || "");

  const handleSave = () => {
    const options = optionsText
      .split("\n")
      .map((o) => o.trim())
      .filter((o) => o);
    onUpdate({
      ...editedField,
      options: options.length > 0 ? options : undefined,
    });
    onClose();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-medium">Edit Field</h3>
        <Button size="icon" variant="ghost" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>
      
      <div className="space-y-4">
        <div className="space-y-2">
          <Label>Label</Label>
          <Input
            value={editedField.label}
            onChange={(e) => setEditedField({ ...editedField, label: e.target.value })}
            placeholder="Field label"
            data-testid="input-field-label"
          />
        </div>

        <div className="space-y-2">
          <Label>Placeholder</Label>
          <Input
            value={editedField.placeholder || ""}
            onChange={(e) => setEditedField({ ...editedField, placeholder: e.target.value })}
            placeholder="Placeholder text"
            data-testid="input-field-placeholder"
          />
        </div>

        {(editedField.type === "dropdown" || editedField.type === "radio") && (
          <div className="space-y-2">
            <Label>Options (one per line)</Label>
            <Textarea
              value={optionsText}
              onChange={(e) => setOptionsText(e.target.value)}
              placeholder="Option 1&#10;Option 2&#10;Option 3"
              rows={4}
              data-testid="input-field-options"
            />
          </div>
        )}

        <div className="flex items-center justify-between">
          <Label htmlFor="required">Required</Label>
          <Switch
            id="required"
            checked={editedField.required}
            onCheckedChange={(checked) => setEditedField({ ...editedField, required: checked })}
            data-testid="switch-field-required"
          />
        </div>

        <Button onClick={handleSave} className="w-full" data-testid="button-save-field">
          <Save className="h-4 w-4 mr-2" />
          Save Field
        </Button>
      </div>
    </div>
  );
}

function FieldPreview({ field }: { field: FormField }) {
  switch (field.type) {
    case "text":
    case "email":
    case "phone":
      return (
        <Input
          type={field.type}
          placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}`}
          disabled
        />
      );
    case "textarea":
      return (
        <Textarea
          placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}`}
          rows={3}
          disabled
        />
      );
    case "dropdown":
      return (
        <Select disabled>
          <SelectTrigger>
            <SelectValue placeholder={field.placeholder || "Select an option"} />
          </SelectTrigger>
        </Select>
      );
    case "checkbox":
      return (
        <div className="flex items-center gap-2">
          <input type="checkbox" disabled className="h-4 w-4" />
          <span className="text-sm text-muted-foreground">{field.placeholder || "I agree"}</span>
        </div>
      );
    case "radio":
      return (
        <div className="space-y-2">
          {field.options?.map((option, i) => (
            <div key={i} className="flex items-center gap-2">
              <input type="radio" disabled className="h-4 w-4" />
              <span className="text-sm">{option}</span>
            </div>
          )) || (
            <span className="text-sm text-muted-foreground">No options defined</span>
          )}
        </div>
      );
    case "date":
      return <Input type="date" disabled />;
    default:
      return null;
  }
}

export default function Forms() {
  const { currentEvent } = useEvent();
  const { toast } = useToast();
  const [fields, setFields] = useState<FormField[]>([]);
  const [selectedField, setSelectedField] = useState<FormField | null>(null);
  const [formName, setFormName] = useState("Registration Form");
  const [formDescription, setFormDescription] = useState("");
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  const { data: form, isLoading } = useQuery<Form>({
    queryKey: ["/api/forms", currentEvent?.id],
    enabled: !!currentEvent?.id,
  });

  useEffect(() => {
    if (form) {
      setFields(form.fields || []);
      setFormName(form.name);
      setFormDescription(form.description || "");
    }
  }, [form]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!currentEvent?.id) return;
      return apiRequest("PUT", `/api/forms/${currentEvent.id}`, {
        name: formName,
        description: formDescription,
        fields,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/forms", currentEvent?.id] });
      toast({
        title: "Form saved",
        description: "Your form has been saved successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save form. Please try again.",
        variant: "destructive",
      });
    },
  });

  const addField = useCallback((type: string) => {
    const newField: FormField = {
      id: `field-${Date.now()}`,
      type: type as FormField["type"],
      label: fieldTypes.find((f) => f.type === type)?.label || "New Field",
      placeholder: "",
      required: false,
      order: fields.length,
    };
    setFields([...fields, newField]);
    setSelectedField(newField);
  }, [fields]);

  const updateField = useCallback((updatedField: FormField) => {
    setFields((prev) =>
      prev.map((f) => (f.id === updatedField.id ? updatedField : f))
    );
  }, []);

  const deleteField = useCallback((id: string) => {
    setFields((prev) => prev.filter((f) => f.id !== id));
    if (selectedField?.id === id) {
      setSelectedField(null);
    }
  }, [selectedField]);

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;

    const newFields = [...fields];
    const draggedField = newFields[draggedIndex];
    newFields.splice(draggedIndex, 1);
    newFields.splice(index, 0, draggedField);
    setFields(newFields);
    setDraggedIndex(index);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  if (!currentEvent) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <Card className="max-w-md w-full">
          <CardContent className="flex flex-col items-center py-12">
            <FileText className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No Event Selected</h3>
            <p className="text-muted-foreground text-center">
              Please select or create an event from the dashboard to configure forms.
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
          <h2 className="font-semibold">Field Types</h2>
          <p className="text-xs text-muted-foreground mt-1">Click to add fields</p>
        </div>
        <ScrollArea className="flex-1">
          <div className="p-4 space-y-2">
            {fieldTypes.map(({ type, icon: Icon, label }) => (
              <button
                key={type}
                onClick={() => addField(type)}
                className="flex items-center gap-3 w-full p-3 rounded-md border bg-background hover-elevate active-elevate-2 transition-all text-left"
                data-testid={`button-add-field-${type}`}
              >
                <Icon className="h-4 w-4 text-muted-foreground shrink-0" />
                <span className="text-sm">{label}</span>
              </button>
            ))}
          </div>
        </ScrollArea>
      </div>

      <div className="flex-1 flex flex-col overflow-hidden bg-muted/30">
        <div className="flex items-center justify-between gap-4 p-4 border-b bg-background">
          <div className="flex-1 max-w-md">
            <Input
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              className="font-medium"
              placeholder="Form Name"
              data-testid="input-form-name"
            />
          </div>
          <Button
            onClick={() => saveMutation.mutate()}
            disabled={saveMutation.isPending}
            data-testid="button-save-form"
          >
            <Save className="h-4 w-4 mr-2" />
            {saveMutation.isPending ? "Saving..." : "Save Form"}
          </Button>
        </div>

        <div className="flex-1 overflow-auto p-8">
          <div className="max-w-2xl mx-auto">
            <Card>
              <CardHeader>
                <CardTitle>{formName || "Untitled Form"}</CardTitle>
                {formDescription && (
                  <p className="text-sm text-muted-foreground">{formDescription}</p>
                )}
              </CardHeader>
              <CardContent>
                {fields.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <Plus className="h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium mb-2">Add Form Fields</h3>
                    <p className="text-muted-foreground max-w-sm">
                      Click on field types from the left panel to add them to your form.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {fields.map((field, index) => (
                      <div
                        key={field.id}
                        draggable
                        onDragStart={() => handleDragStart(index)}
                        onDragOver={(e) => handleDragOver(e, index)}
                        onDragEnd={handleDragEnd}
                        className={`group relative p-4 border rounded-md bg-background ${
                          selectedField?.id === field.id
                            ? "ring-2 ring-primary"
                            : ""
                        } ${draggedIndex === index ? "opacity-50" : ""}`}
                        data-testid={`field-${field.id}`}
                      >
                        <div className="absolute left-2 top-1/2 -translate-y-1/2 cursor-grab opacity-0 group-hover:opacity-100 transition-opacity">
                          <GripVertical className="h-4 w-4 text-muted-foreground" />
                        </div>
                        <div className="absolute right-2 top-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => setSelectedField(field)}
                            data-testid={`button-edit-${field.id}`}
                          >
                            <Settings className="h-4 w-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => deleteField(field.id)}
                            data-testid={`button-delete-${field.id}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className="pl-6">
                          <Label className="flex items-center gap-2 mb-2">
                            {field.label}
                            {field.required && (
                              <Badge variant="secondary" className="text-xs">
                                Required
                              </Badge>
                            )}
                          </Label>
                          <FieldPreview field={field} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <div className="w-80 border-l bg-card flex flex-col">
        <div className="p-4 border-b">
          <h2 className="font-semibold">Field Settings</h2>
        </div>
        <ScrollArea className="flex-1">
          <div className="p-4">
            {selectedField ? (
              <FieldEditor
                field={selectedField}
                onUpdate={updateField}
                onClose={() => setSelectedField(null)}
              />
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <p className="text-sm">Select a field to edit its settings</p>
              </div>
            )}
          </div>
        </ScrollArea>

        <Separator />

        <div className="p-4">
          <h3 className="font-medium text-sm mb-3">Form Settings</h3>
          <div className="space-y-3">
            <div className="space-y-2">
              <Label className="text-xs">Description</Label>
              <Textarea
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
                placeholder="Optional description for your form"
                rows={3}
                data-testid="input-form-description"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
