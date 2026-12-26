/**
 * This folder constructs the *api* local to get the 
 * ticket list from the database.
 *
 * - **Author:** Mark Randall
 * - **Created at:** 26/12/2026 19:03
 * - **Updated at:** 26/12/2026 23:10
 * - **Version:** 1.0.0
 *
 * @module
 */

import { NextRequest } from "next/server";
import { getTickets } from "@/features/ticket/queries/get-tickets";
import { searchParamsCache } from "@/features/ticket/search-params";

/**
 * ***GET*** method of the *api* to return the ticket list.
 *
 * - **Author:** Mark Randall
 * - **Created at:** 26/12/2026 19:04
 * - **Updated at:** 26/12/2026 23:10
 * - **Version:** 1.0.0
 */
export async function GET(request: NextRequest) {
 

  const untypedSearchParams =  Object.fromEntries(request.nextUrl.searchParams);
  const typedSearchParams = searchParamsCache.parse(untypedSearchParams);

  const { list, metadata } = await getTickets(undefined, typedSearchParams);
  return Response.json({ list, metadata });
}
