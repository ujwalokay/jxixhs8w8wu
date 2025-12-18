import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Ticket,
  Search,
  QrCode,
  MoreHorizontal,
  Check,
  X,
  Download,
  Mail,
  User,
  Clock,
} from "lucide-react";
import { useEvent } from "@/lib/event-context";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Ticket as TicketType } from "@shared/schema";

function QRCodeDisplay({ code }: { code: string }) {
  return (
    <div className="flex flex-col items-center p-6 bg-white rounded-lg">
      <div className="w-48 h-48 bg-gray-100 rounded-md flex items-center justify-center mb-4 border">
        <div className="grid grid-cols-8 grid-rows-8 gap-0.5 w-36 h-36">
          {Array.from({ length: 64 }).map((_, i) => (
            <div
              key={i}
              className={`w-full h-full ${
                Math.random() > 0.5 ? "bg-black" : "bg-white"
              }`}
            />
          ))}
        </div>
      </div>
      <p className="text-sm font-mono text-muted-foreground">{code}</p>
    </div>
  );
}

function TicketCard({ ticket, onStatusChange }: { 
  ticket: TicketType; 
  onStatusChange: (id: string, status: string) => void;
}) {
  const [showQR, setShowQR] = useState(false);

  const statusColors: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
    checked_in: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
    cancelled: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  };

  const statusLabels: Record<string, string> = {
    pending: "Pending",
    checked_in: "Checked In",
    cancelled: "Cancelled",
  };

  return (
    <Card className="hover-elevate transition-all" data-testid={`card-ticket-${ticket.id}`}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <User className="h-5 w-5 text-primary" />
            </div>
            <div className="min-w-0">
              <h4 className="font-medium truncate">{ticket.attendeeName}</h4>
              <p className="text-sm text-muted-foreground truncate">{ticket.attendeeEmail}</p>
              <div className="flex items-center gap-2 mt-2 flex-wrap">
                <Badge className={`text-xs ${statusColors[ticket.status]}`}>
                  {statusLabels[ticket.status]}
                </Badge>
                {ticket.checkedInAt && (
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {new Date(ticket.checkedInAt).toLocaleString()}
                  </span>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Dialog open={showQR} onOpenChange={setShowQR}>
              <DialogTrigger asChild>
                <Button size="icon" variant="ghost" data-testid={`button-qr-${ticket.id}`}>
                  <QrCode className="h-4 w-4" />
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-sm">
                <DialogHeader>
                  <DialogTitle>Ticket QR Code</DialogTitle>
                  <DialogDescription>
                    {ticket.attendeeName}
                  </DialogDescription>
                </DialogHeader>
                <QRCodeDisplay code={ticket.ticketCode} />
                <div className="flex justify-center gap-2">
                  <Button variant="outline" size="sm">
                    <Download className="h-4 w-4 mr-2" />
                    Download
                  </Button>
                  <Button variant="outline" size="sm">
                    <Mail className="h-4 w-4 mr-2" />
                    Send Email
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="icon" variant="ghost">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {ticket.status !== "checked_in" && (
                  <DropdownMenuItem onClick={() => onStatusChange(ticket.id, "checked_in")}>
                    <Check className="h-4 w-4 mr-2" />
                    Mark Checked In
                  </DropdownMenuItem>
                )}
                {ticket.status !== "pending" && (
                  <DropdownMenuItem onClick={() => onStatusChange(ticket.id, "pending")}>
                    Reset to Pending
                  </DropdownMenuItem>
                )}
                {ticket.status !== "cancelled" && (
                  <DropdownMenuItem
                    onClick={() => onStatusChange(ticket.id, "cancelled")}
                    className="text-destructive"
                  >
                    <X className="h-4 w-4 mr-2" />
                    Cancel Ticket
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function Tickets() {
  const { currentEvent } = useEvent();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const { data: tickets, isLoading } = useQuery<TicketType[]>({
    queryKey: ["/api/tickets", currentEvent?.id],
    enabled: !!currentEvent?.id,
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      return apiRequest("PATCH", `/api/tickets/${id}`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tickets", currentEvent?.id] });
      toast({
        title: "Ticket updated",
        description: "The ticket status has been updated.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update ticket status.",
        variant: "destructive",
      });
    },
  });

  const handleStatusChange = (id: string, status: string) => {
    updateStatusMutation.mutate({ id, status });
  };

  const filteredTickets = tickets?.filter((ticket) => {
    const matchesSearch =
      ticket.attendeeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.attendeeEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.ticketCode.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || ticket.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const ticketStats = {
    total: tickets?.length || 0,
    pending: tickets?.filter((t) => t.status === "pending").length || 0,
    checkedIn: tickets?.filter((t) => t.status === "checked_in").length || 0,
    cancelled: tickets?.filter((t) => t.status === "cancelled").length || 0,
  };

  if (!currentEvent) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <Card className="max-w-md w-full">
          <CardContent className="flex flex-col items-center py-12">
            <Ticket className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No Event Selected</h3>
            <p className="text-muted-foreground text-center">
              Please select or create an event from the dashboard to manage tickets.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-auto p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <div>
          <h1 className="text-2xl font-semibold">Tickets</h1>
          <p className="text-muted-foreground">
            Manage attendee tickets for {currentEvent.name}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Tickets
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-total-tickets">
                {ticketStats.total}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Pending
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600" data-testid="text-pending-tickets">
                {ticketStats.pending}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Checked In
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600" data-testid="text-checkedin-tickets">
                {ticketStats.checkedIn}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Cancelled
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600" data-testid="text-cancelled-tickets">
                {ticketStats.cancelled}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex items-center gap-4 flex-wrap">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search tickets..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              data-testid="input-search-tickets"
            />
          </div>
          <div className="flex gap-1">
            {["all", "pending", "checked_in", "cancelled"].map((status) => (
              <Button
                key={status}
                size="sm"
                variant={statusFilter === status ? "default" : "outline"}
                onClick={() => setStatusFilter(status)}
                data-testid={`button-filter-${status}`}
              >
                {status === "all" ? "All" : status === "checked_in" ? "Checked In" : status.charAt(0).toUpperCase() + status.slice(1)}
              </Button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <Card key={i}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="flex-1">
                      <Skeleton className="h-5 w-32 mb-2" />
                      <Skeleton className="h-4 w-48 mb-2" />
                      <Skeleton className="h-5 w-20" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredTickets && filteredTickets.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredTickets.map((ticket) => (
              <TicketCard
                key={ticket.id}
                ticket={ticket}
                onStatusChange={handleStatusChange}
              />
            ))}
          </div>
        ) : (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Ticket className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">
                {searchQuery || statusFilter !== "all"
                  ? "No matching tickets"
                  : "No tickets yet"}
              </h3>
              <p className="text-muted-foreground text-center max-w-sm">
                {searchQuery || statusFilter !== "all"
                  ? "Try adjusting your search or filter criteria."
                  : "Tickets will appear here when attendees register for your event."}
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
