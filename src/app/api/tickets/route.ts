/**
 * This folder constructs the *api* local to get the 
 * ticket list from the database.
 *
 * - **Author:** Mark Randall
 * - **Created at:** 26/12/2026 19:03
 * - **Updated at:** 26/12/2026 19:05
 * - **Version:** 1.0.0
 *
 * @module
 */

import { getTickets } from "@/features/ticket/queries/get-tickets";

/**
 * ***GET*** method of the *api* to return the ticket list.
 *
 * - **Author:** Mark Randall
 * - **Created at:** 26/12/2026 19:04
 * - **Updated at:** 26/12/2026 19:05
 * - **Version:** 1.0.0
 */
export async function GET() {
  const { list, metadata } = await getTickets(undefined, {
    search: "",
    size: 5,
    page: 0,
    sortKey: "createdAt",
    sortValue: "desc",
  });

  return Response.json({ list, metadata });
}
