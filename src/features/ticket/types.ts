// types/ticket.ts

import type { Scalars } from "@prisma/orm-postgres/family-contract/types";
import type { Models } from "@/prisma/contract";
import { getTicket } from "./queries/get-ticket";

export type Ticket = Scalars<Models.public_Ticket>;

export type TicketStatus = Ticket["status"];

// export type TicketWithUser = Shape<Models.public_Ticket, { "+": "user" }>;
// Automatically stays in sync with .include("user", (u) => u.select("name", "username"))
export type TicketWithUser = NonNullable<Awaited<ReturnType<typeof getTicket>>>;

// Type-checked against Prisma's TicketStatus at compile time
export const TICKET_STATUSES = [
  "OPEN",
  "IN_PROGRESS",
  "DONE",
] as const satisfies readonly TicketStatus[];