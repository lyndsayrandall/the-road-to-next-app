/**
 * ***API*** calls to get a ticket from the dat base
 *
 * - **Author:** Mark Randall
 * - **Created at:** 26/12/2026 22:13
 * - **Updated at:** 26/12/2026 22:41
 * - **Version:** 1.0.1
 *
 * @module
 */

import { NextResponse } from "next/server";
import { z } from "zod";
import { getTicket } from "@/features/ticket/queries/get-ticket";


const ticketIdSchema = z
  .string()
  .regex(/^\d+$/, "Ticket ID must contain only digits")
  .transform(Number)
  .pipe(
    z
      .number()
      .int()
      .positive()
      .max(2_147_483_647, "Ticket ID is out of range")
  );

  type RouteContext = {
  params: Promise<{ ticketId: string }>;
};

/**
 * Function to return a tickwet
 *
 * - **Author:** Mark Randall
 * - **Created at:** 26/12/2026 22:15
 * - **Updated at:** 26/12/2026 22:41
 * - **Version:** 1.1.0
 */

export async function GET(_request: Request, { params }: RouteContext) {
  const { ticketId } = await params;

  const parsed = ticketIdSchema.safeParse(ticketId);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid ticket ID",
        received: ticketId ?? null, // Temporarily inspect what Next.js actually received
        details: z.flattenError(parsed.error).formErrors,
      },
      { status: 400 }
    );
  }

  // Pass String(parsed.data) or parsed.data depending on getTicket's signature
  const ticket = await getTicket(parsed.data);

  if (!ticket) {
    return NextResponse.json(
      { error: "Ticket not found." },
      { status: 404 }
    );
  }

  return NextResponse.json(ticket);
}