// types/ticket.ts


import type { Scalars } from "@prisma/orm-postgres/family-contract/types";
import type { Models } from "@/prisma/contract";

export type Ticket = Scalars<Models.public_Ticket>;

export type TicketStatus = Ticket["status"];

// export type TicketWithUser = Shape<Models.public_Ticket, { "+": "user" }>;
// Automatically stays in sync with .include("user", (u) => u.select("name", "username",id))
export type TicketWithUser = Ticket & {
  user: {
    id: string;
    name: string;
    username: string | null;
  };
};

// Type-checked against Prisma's TicketStatus at compile time
export const TICKET_STATUSES = [
  "OPEN",
  "IN_PROGRESS",
  "DONE",
] as const satisfies readonly TicketStatus[];