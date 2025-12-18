import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Search,
  Download,
  Trash2,
  MoreHorizontal,
  Eye,
  Table2,
  ArrowUpDown,
  ChevronUp,
  ChevronDown,
  FileSpreadsheet,
} from "lucide-react";
import { useEvent } from "@/lib/event-context";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Submission, Form } from "@shared/schema";

interface SubmissionWithForm extends Submission {
  form?: Form;
}

export default function Submissions() {
  const { currentEvent } = useEvent();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
  const [sortColumn, setSortColumn] = useState<string | null>("submittedAt");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [viewSubmission, setViewSubmission] = useState<Submission | null>(null);

  const { data: submissions, isLoading } = useQuery<SubmissionWithForm[]>({
    queryKey: ["/api/submissions", currentEvent?.id],
    enabled: !!currentEvent?.id,
  });

  const { data: form } = useQuery<Form>({
    queryKey: ["/api/forms", currentEvent?.id],
    enabled: !!currentEvent?.id,
  });

  const deleteMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      return apiRequest("DELETE", "/api/submissions", { ids });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/submissions", currentEvent?.id] });
      setSelectedRows(new Set());
      toast({
        title: "Submissions deleted",
        description: "Selected submissions have been deleted.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete submissions.",
        variant: "destructive",
      });
    },
  });

  const columns = useMemo(() => {
    if (!form?.fields || form.fields.length === 0) {
      return ["name", "email", "submittedAt"];
    }
    return [...form.fields.map((f) => f.label), "submittedAt"];
  }, [form]);

  const filteredSubmissions = useMemo(() => {
    if (!submissions) return [];

    let result = submissions.filter((sub) => {
      const data = sub.data as Record<string, any>;
      return Object.values(data).some((val) =>
        String(val).toLowerCase().includes(searchQuery.toLowerCase())
      );
    });

    if (sortColumn) {
      result.sort((a, b) => {
        let aVal, bVal;
        if (sortColumn === "submittedAt") {
          aVal = new Date(a.submittedAt!).getTime();
          bVal = new Date(b.submittedAt!).getTime();
        } else {
          aVal = (a.data as Record<string, any>)[sortColumn] || "";
          bVal = (b.data as Record<string, any>)[sortColumn] || "";
        }
        if (aVal < bVal) return sortDirection === "asc" ? -1 : 1;
        if (aVal > bVal) return sortDirection === "asc" ? 1 : -1;
        return 0;
      });
    }

    return result;
  }, [submissions, searchQuery, sortColumn, sortDirection]);

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(column);
      setSortDirection("asc");
    }
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedRows(new Set(filteredSubmissions.map((s) => s.id)));
    } else {
      setSelectedRows(new Set());
    }
  };

  const handleSelectRow = (id: string, checked: boolean) => {
    const newSelected = new Set(selectedRows);
    if (checked) {
      newSelected.add(id);
    } else {
      newSelected.delete(id);
    }
    setSelectedRows(newSelected);
  };

  const handleDelete = () => {
    if (selectedRows.size > 0) {
      deleteMutation.mutate(Array.from(selectedRows));
    }
  };

  const handleExportCSV = () => {
    if (!filteredSubmissions.length) return;

    const headers = columns;
    const rows = filteredSubmissions.map((sub) => {
      const data = sub.data as Record<string, any>;
      return columns.map((col) => {
        if (col === "submittedAt") {
          return new Date(sub.submittedAt!).toLocaleString();
        }
        return data[col] || "";
      });
    });

    const csvContent = [
      headers.join(","),
      ...rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `submissions-${currentEvent?.slug || "export"}.csv`;
    a.click();
    URL.revokeObjectURL(url);

    toast({
      title: "Export complete",
      description: "CSV file has been downloaded.",
    });
  };

  if (!currentEvent) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <Card className="max-w-md w-full">
          <CardContent className="flex flex-col items-center py-12">
            <Table2 className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No Event Selected</h3>
            <p className="text-muted-foreground text-center">
              Please select or create an event from the dashboard to view submissions.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-auto p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-semibold">Form Submissions</h1>
            <p className="text-muted-foreground">
              View and manage form responses for {currentEvent.name}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={handleExportCSV} data-testid="button-export-csv">
              <Download className="h-4 w-4 mr-2" />
              Export CSV
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search submissions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="input-search-submissions"
                />
              </div>
              {selectedRows.size > 0 && (
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">{selectedRows.size} selected</Badge>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={handleDelete}
                    disabled={deleteMutation.isPending}
                    data-testid="button-delete-selected"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete
                  </Button>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-6 space-y-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : filteredSubmissions.length > 0 ? (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12">
                        <Checkbox
                          checked={
                            selectedRows.size === filteredSubmissions.length &&
                            filteredSubmissions.length > 0
                          }
                          onCheckedChange={handleSelectAll}
                          data-testid="checkbox-select-all"
                        />
                      </TableHead>
                      {columns.map((column) => (
                        <TableHead key={column}>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 -ml-3 font-medium"
                            onClick={() => handleSort(column)}
                            data-testid={`button-sort-${column}`}
                          >
                            {column === "submittedAt" ? "Submitted At" : column}
                            {sortColumn === column ? (
                              sortDirection === "asc" ? (
                                <ChevronUp className="h-4 w-4 ml-1" />
                              ) : (
                                <ChevronDown className="h-4 w-4 ml-1" />
                              )
                            ) : (
                              <ArrowUpDown className="h-4 w-4 ml-1 opacity-50" />
                            )}
                          </Button>
                        </TableHead>
                      ))}
                      <TableHead className="w-12" />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredSubmissions.map((submission) => {
                      const data = submission.data as Record<string, any>;
                      return (
                        <TableRow
                          key={submission.id}
                          className={selectedRows.has(submission.id) ? "bg-muted/50" : ""}
                          data-testid={`row-submission-${submission.id}`}
                        >
                          <TableCell>
                            <Checkbox
                              checked={selectedRows.has(submission.id)}
                              onCheckedChange={(checked) =>
                                handleSelectRow(submission.id, checked as boolean)
                              }
                              data-testid={`checkbox-${submission.id}`}
                            />
                          </TableCell>
                          {columns.map((column) => (
                            <TableCell key={column} className="max-w-xs truncate">
                              {column === "submittedAt"
                                ? new Date(submission.submittedAt!).toLocaleString()
                                : String(data[column] || "-")}
                            </TableCell>
                          ))}
                          <TableCell>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button size="icon" variant="ghost">
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => setViewSubmission(submission)}>
                                  <Eye className="h-4 w-4 mr-2" />
                                  View Details
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => deleteMutation.mutate([submission.id])}
                                  className="text-destructive"
                                >
                                  <Trash2 className="h-4 w-4 mr-2" />
                                  Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12">
                <FileSpreadsheet className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">
                  {searchQuery ? "No matching submissions" : "No submissions yet"}
                </h3>
                <p className="text-muted-foreground text-center max-w-sm">
                  {searchQuery
                    ? "Try adjusting your search criteria."
                    : "Submissions will appear here when people fill out your form."}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>
            Showing {filteredSubmissions.length} of {submissions?.length || 0} submissions
          </span>
        </div>

        <Dialog open={!!viewSubmission} onOpenChange={() => setViewSubmission(null)}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Submission Details</DialogTitle>
              <DialogDescription>
                Submitted on {viewSubmission && new Date(viewSubmission.submittedAt!).toLocaleString()}
              </DialogDescription>
            </DialogHeader>
            {viewSubmission && (
              <div className="space-y-4">
                {Object.entries(viewSubmission.data as Record<string, any>).map(([key, value]) => (
                  <div key={key} className="space-y-1">
                    <label className="text-sm font-medium text-muted-foreground">{key}</label>
                    <p className="text-sm bg-muted p-3 rounded-md break-words">
                      {String(value) || "-"}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
