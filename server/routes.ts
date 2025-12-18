import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { randomUUID } from "crypto";
import { insertEventSchema, insertFormSchema, websiteElementSchema } from "@shared/schema";
import { z } from "zod";

function generateTicketCode(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = "";
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.get("/api/stats", async (req, res) => {
    try {
      const stats = await storage.getStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ error: "Failed to fetch stats" });
    }
  });

  app.get("/api/events", async (req, res) => {
    try {
      const events = await storage.getEvents();
      res.json(events);
    } catch (error) {
      console.error("Error fetching events:", error);
      res.status(500).json({ error: "Failed to fetch events" });
    }
  });

  app.get("/api/events/:id", async (req, res) => {
    try {
      const event = await storage.getEvent(req.params.id);
      if (!event) {
        return res.status(404).json({ error: "Event not found" });
      }
      res.json(event);
    } catch (error) {
      console.error("Error fetching event:", error);
      res.status(500).json({ error: "Failed to fetch event" });
    }
  });

  app.post("/api/events", async (req, res) => {
    try {
      const eventSchema = z.object({
        name: z.string().min(1, "Name is required"),
        description: z.string().optional(),
        date: z.string().optional(),
        location: z.string().optional(),
        slug: z.string().min(1, "Slug is required"),
      });

      const validationResult = eventSchema.safeParse(req.body);
      if (!validationResult.success) {
        return res.status(400).json({ 
          error: "Validation failed", 
          details: validationResult.error.errors 
        });
      }

      const { name, description, date, location, slug } = validationResult.data;

      const existingEvent = await storage.getEventBySlug(slug);
      if (existingEvent) {
        return res.status(400).json({ error: "An event with this slug already exists" });
      }

      const event = await storage.createEvent({
        name,
        description,
        date,
        location,
        slug,
        isPublished: false,
      });
      res.status(201).json(event);
    } catch (error) {
      console.error("Error creating event:", error);
      res.status(500).json({ error: "Failed to create event" });
    }
  });

  app.patch("/api/events/:id", async (req, res) => {
    try {
      const event = await storage.updateEvent(req.params.id, req.body);
      if (!event) {
        return res.status(404).json({ error: "Event not found" });
      }
      res.json(event);
    } catch (error) {
      console.error("Error updating event:", error);
      res.status(500).json({ error: "Failed to update event" });
    }
  });

  app.delete("/api/events/:id", async (req, res) => {
    try {
      await storage.deleteEvent(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting event:", error);
      res.status(500).json({ error: "Failed to delete event" });
    }
  });

  app.get("/api/websites/:eventId", async (req, res) => {
    try {
      const website = await storage.getWebsite(req.params.eventId);
      if (!website) {
        return res.status(404).json({ error: "Website not found" });
      }
      res.json(website);
    } catch (error) {
      console.error("Error fetching website:", error);
      res.status(500).json({ error: "Failed to fetch website" });
    }
  });

  app.put("/api/websites/:eventId", async (req, res) => {
    try {
      const { elements, theme } = req.body;
      let website = await storage.getWebsite(req.params.eventId);
      
      if (website) {
        website = await storage.updateWebsite(req.params.eventId, { elements, theme });
      } else {
        website = await storage.createWebsite({
          eventId: req.params.eventId,
          elements: elements || [],
          theme,
        });
      }
      
      res.json(website);
    } catch (error) {
      console.error("Error updating website:", error);
      res.status(500).json({ error: "Failed to update website" });
    }
  });

  app.get("/api/forms/:eventId", async (req, res) => {
    try {
      const form = await storage.getForm(req.params.eventId);
      if (!form) {
        return res.status(404).json({ error: "Form not found" });
      }
      res.json(form);
    } catch (error) {
      console.error("Error fetching form:", error);
      res.status(500).json({ error: "Failed to fetch form" });
    }
  });

  app.put("/api/forms/:eventId", async (req, res) => {
    try {
      const { name, description, fields } = req.body;
      let form = await storage.getForm(req.params.eventId);
      
      if (form) {
        form = await storage.updateForm(req.params.eventId, { name, description, fields });
      } else {
        form = await storage.createForm({
          eventId: req.params.eventId,
          name: name || "Registration Form",
          description,
          fields: fields || [],
        });
      }
      
      res.json(form);
    } catch (error) {
      console.error("Error updating form:", error);
      res.status(500).json({ error: "Failed to update form" });
    }
  });

  app.get("/api/submissions/:eventId", async (req, res) => {
    try {
      const submissions = await storage.getSubmissions(req.params.eventId);
      res.json(submissions);
    } catch (error) {
      console.error("Error fetching submissions:", error);
      res.status(500).json({ error: "Failed to fetch submissions" });
    }
  });

  app.get("/api/submissions/recent", async (req, res) => {
    try {
      const submissions = await storage.getRecentSubmissions(10);
      res.json(submissions);
    } catch (error) {
      console.error("Error fetching recent submissions:", error);
      res.status(500).json({ error: "Failed to fetch recent submissions" });
    }
  });

  app.delete("/api/submissions", async (req, res) => {
    try {
      const { ids } = req.body;
      if (!ids || !Array.isArray(ids)) {
        return res.status(400).json({ error: "IDs array is required" });
      }
      await storage.deleteSubmissions(ids);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting submissions:", error);
      res.status(500).json({ error: "Failed to delete submissions" });
    }
  });

  app.get("/api/tickets/:eventId", async (req, res) => {
    try {
      const tickets = await storage.getTickets(req.params.eventId);
      res.json(tickets);
    } catch (error) {
      console.error("Error fetching tickets:", error);
      res.status(500).json({ error: "Failed to fetch tickets" });
    }
  });

  app.patch("/api/tickets/:id", async (req, res) => {
    try {
      const { status } = req.body;
      const updateData: any = { status };
      
      if (status === "checked_in") {
        updateData.checkedInAt = new Date();
      }
      
      const ticket = await storage.updateTicket(req.params.id, updateData);
      if (!ticket) {
        return res.status(404).json({ error: "Ticket not found" });
      }
      res.json(ticket);
    } catch (error) {
      console.error("Error updating ticket:", error);
      res.status(500).json({ error: "Failed to update ticket" });
    }
  });

  app.post("/api/tickets/check-in", async (req, res) => {
    try {
      const { ticketCode, eventId } = req.body;
      
      if (!ticketCode) {
        return res.json({ success: false, message: "Ticket code is required" });
      }

      const ticket = await storage.getTicketByCode(ticketCode);
      
      if (!ticket) {
        return res.json({ success: false, message: "Ticket not found" });
      }

      if (eventId && ticket.eventId !== eventId) {
        return res.json({ success: false, message: "Ticket is for a different event" });
      }

      if (ticket.status === "checked_in") {
        return res.json({ 
          success: false, 
          message: "Ticket already checked in",
          ticket 
        });
      }

      if (ticket.status === "cancelled") {
        return res.json({ success: false, message: "Ticket has been cancelled" });
      }

      const updatedTicket = await storage.updateTicket(ticket.id, {
        status: "checked_in",
        checkedInAt: new Date(),
      });

      res.json({ success: true, ticket: updatedTicket, message: "Check-in successful" });
    } catch (error) {
      console.error("Error checking in ticket:", error);
      res.status(500).json({ success: false, message: "Failed to check in ticket" });
    }
  });

  app.get("/api/public/events/:slug", async (req, res) => {
    try {
      const event = await storage.getEventBySlug(req.params.slug);
      
      if (!event) {
        return res.status(404).json({ error: "Event not found" });
      }

      if (!event.isPublished) {
        return res.status(404).json({ error: "Event not found" });
      }

      const website = await storage.getWebsite(event.id);
      const form = await storage.getForm(event.id);

      res.json({ event, website, form });
    } catch (error) {
      console.error("Error fetching public event:", error);
      res.status(500).json({ error: "Failed to fetch event" });
    }
  });

  app.post("/api/public/events/:slug/submit", async (req, res) => {
    try {
      const event = await storage.getEventBySlug(req.params.slug);
      
      if (!event || !event.isPublished) {
        return res.status(404).json({ error: "Event not found" });
      }

      const form = await storage.getForm(event.id);
      if (!form) {
        return res.status(400).json({ error: "Registration form not found" });
      }

      const submission = await storage.createSubmission({
        formId: form.id,
        eventId: event.id,
        data: req.body,
      });

      const attendeeName = req.body["Full Name"] || req.body.name || req.body.Name || "Attendee";
      const attendeeEmail = req.body["Email"] || req.body.email || req.body.Email || "";

      const ticketCode = generateTicketCode();
      const ticket = await storage.createTicket({
        eventId: event.id,
        submissionId: submission.id,
        attendeeName,
        attendeeEmail,
        ticketCode,
        status: "pending",
      });

      res.status(201).json({ submission, ticket });
    } catch (error) {
      console.error("Error submitting registration:", error);
      res.status(500).json({ error: "Failed to submit registration" });
    }
  });

  return httpServer;
}
