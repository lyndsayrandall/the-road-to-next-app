// types/ticket.ts

import type { Scalars } from "@prisma/orm-postgres/family-contract/types";
import type { Models } from "@/prisma/contract";

export type Ticket = Scalars<Models.public_Ticket>;

export type TicketStatus = Ticket["status"];

// Type-checked against Prisma's TicketStatus at compile time
export const TICKET_STATUSES = [
  "OPEN",
  "IN_PROGRESS",
  "DONE",
] as const satisfies readonly TicketStatus[];