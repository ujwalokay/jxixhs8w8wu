import {
  type User,
  type InsertUser,
  type Event,
  type InsertEvent,
  type Website,
  type InsertWebsite,
  type Form,
  type InsertForm,
  type Submission,
  type InsertSubmission,
  type Ticket,
  type InsertTicket,
  users,
  events,
  websites,
  forms,
  submissions,
  tickets,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql } from "drizzle-orm";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  getEvents(): Promise<Event[]>;
  getEvent(id: string): Promise<Event | undefined>;
  getEventBySlug(slug: string): Promise<Event | undefined>;
  createEvent(event: InsertEvent): Promise<Event>;
  updateEvent(id: string, event: Partial<InsertEvent>): Promise<Event | undefined>;
  deleteEvent(id: string): Promise<void>;

  getWebsite(eventId: string): Promise<Website | undefined>;
  createWebsite(website: InsertWebsite): Promise<Website>;
  updateWebsite(eventId: string, website: Partial<InsertWebsite>): Promise<Website | undefined>;

  getForm(eventId: string): Promise<Form | undefined>;
  createForm(form: InsertForm): Promise<Form>;
  updateForm(eventId: string, form: Partial<InsertForm>): Promise<Form | undefined>;

  getSubmissions(eventId: string): Promise<Submission[]>;
  getRecentSubmissions(limit?: number): Promise<Submission[]>;
  createSubmission(submission: InsertSubmission): Promise<Submission>;
  deleteSubmissions(ids: string[]): Promise<void>;

  getTickets(eventId: string): Promise<Ticket[]>;
  getTicketByCode(ticketCode: string): Promise<Ticket | undefined>;
  createTicket(ticket: InsertTicket): Promise<Ticket>;
  updateTicket(id: string, ticket: Partial<InsertTicket>): Promise<Ticket | undefined>;

  getStats(): Promise<{
    totalEvents: number;
    totalSubmissions: number;
    totalTickets: number;
    checkedInTickets: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getEvents(): Promise<Event[]> {
    return db.select().from(events).orderBy(desc(events.createdAt));
  }

  async getEvent(id: string): Promise<Event | undefined> {
    const [event] = await db.select().from(events).where(eq(events.id, id));
    return event || undefined;
  }

  async getEventBySlug(slug: string): Promise<Event | undefined> {
    const [event] = await db.select().from(events).where(eq(events.slug, slug));
    return event || undefined;
  }

  async createEvent(insertEvent: InsertEvent): Promise<Event> {
    const [event] = await db.insert(events).values(insertEvent).returning();
    
    await db.insert(websites).values({
      eventId: event.id,
      elements: [],
      theme: {
        primaryColor: "#7c3aed",
        secondaryColor: "#ec4899",
        fontFamily: "Inter",
        backgroundColor: "#ffffff",
      },
    });

    await db.insert(forms).values({
      eventId: event.id,
      name: "Registration Form",
      description: "Event registration form",
      fields: [
        { id: "field-1", type: "text", label: "Full Name", required: true, order: 0 },
        { id: "field-2", type: "email", label: "Email", required: true, order: 1 },
      ],
    });

    return event;
  }

  async updateEvent(id: string, updateData: Partial<InsertEvent>): Promise<Event | undefined> {
    const [event] = await db
      .update(events)
      .set(updateData)
      .where(eq(events.id, id))
      .returning();
    return event || undefined;
  }

  async deleteEvent(id: string): Promise<void> {
    await db.delete(tickets).where(eq(tickets.eventId, id));
    await db.delete(submissions).where(eq(submissions.eventId, id));
    await db.delete(forms).where(eq(forms.eventId, id));
    await db.delete(websites).where(eq(websites.eventId, id));
    await db.delete(events).where(eq(events.id, id));
  }

  async getWebsite(eventId: string): Promise<Website | undefined> {
    const [website] = await db.select().from(websites).where(eq(websites.eventId, eventId));
    return website || undefined;
  }

  async createWebsite(insertWebsite: InsertWebsite): Promise<Website> {
    const [website] = await db.insert(websites).values(insertWebsite).returning();
    return website;
  }

  async updateWebsite(eventId: string, updateData: Partial<InsertWebsite>): Promise<Website | undefined> {
    const [website] = await db
      .update(websites)
      .set(updateData)
      .where(eq(websites.eventId, eventId))
      .returning();
    return website || undefined;
  }

  async getForm(eventId: string): Promise<Form | undefined> {
    const [form] = await db.select().from(forms).where(eq(forms.eventId, eventId));
    return form || undefined;
  }

  async createForm(insertForm: InsertForm): Promise<Form> {
    const [form] = await db.insert(forms).values(insertForm).returning();
    return form;
  }

  async updateForm(eventId: string, updateData: Partial<InsertForm>): Promise<Form | undefined> {
    const [form] = await db
      .update(forms)
      .set(updateData)
      .where(eq(forms.eventId, eventId))
      .returning();
    return form || undefined;
  }

  async getSubmissions(eventId: string): Promise<Submission[]> {
    return db
      .select()
      .from(submissions)
      .where(eq(submissions.eventId, eventId))
      .orderBy(desc(submissions.submittedAt));
  }

  async getRecentSubmissions(limit = 10): Promise<Submission[]> {
    return db.select().from(submissions).orderBy(desc(submissions.submittedAt)).limit(limit);
  }

  async createSubmission(insertSubmission: InsertSubmission): Promise<Submission> {
    const [submission] = await db.insert(submissions).values(insertSubmission).returning();
    return submission;
  }

  async deleteSubmissions(ids: string[]): Promise<void> {
    for (const id of ids) {
      await db.delete(submissions).where(eq(submissions.id, id));
    }
  }

  async getTickets(eventId: string): Promise<Ticket[]> {
    return db
      .select()
      .from(tickets)
      .where(eq(tickets.eventId, eventId))
      .orderBy(desc(tickets.createdAt));
  }

  async getTicketByCode(ticketCode: string): Promise<Ticket | undefined> {
    const [ticket] = await db.select().from(tickets).where(eq(tickets.ticketCode, ticketCode));
    return ticket || undefined;
  }

  async createTicket(insertTicket: InsertTicket): Promise<Ticket> {
    const [ticket] = await db.insert(tickets).values(insertTicket).returning();
    return ticket;
  }

  async updateTicket(id: string, updateData: Partial<InsertTicket>): Promise<Ticket | undefined> {
    const [ticket] = await db
      .update(tickets)
      .set(updateData)
      .where(eq(tickets.id, id))
      .returning();
    return ticket || undefined;
  }

  async getStats(): Promise<{
    totalEvents: number;
    totalSubmissions: number;
    totalTickets: number;
    checkedInTickets: number;
  }> {
    const [eventsResult] = await db.select({ count: sql<number>`count(*)` }).from(events);
    const [submissionsResult] = await db.select({ count: sql<number>`count(*)` }).from(submissions);
    const [ticketsResult] = await db.select({ count: sql<number>`count(*)` }).from(tickets);
    const [checkedInResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(tickets)
      .where(eq(tickets.status, "checked_in"));

    return {
      totalEvents: Number(eventsResult?.count) || 0,
      totalSubmissions: Number(submissionsResult?.count) || 0,
      totalTickets: Number(ticketsResult?.count) || 0,
      checkedInTickets: Number(checkedInResult?.count) || 0,
    };
  }
}

export const storage = new DatabaseStorage();
