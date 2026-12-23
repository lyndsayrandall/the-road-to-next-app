import { io } from 'next/cache';
import { getDb } from '@/prisma/db';
import { SearchParams } from '../search-params';
import { TicketWithUser } from '../types';

export const getTickets = async (
  userId: string | undefined,
  searchParams?: SearchParams
): Promise<TicketWithUser[]> => {
  // Must be outside try/catch so Next.js can intercept the prerender bailout
  await io();
  console.log("getTickets params:", { userId, searchParams });
  try {
    const db = await getDb();
    const roleDb = db.asServiceRole();

    let query = roleDb.orm.public.Ticket
      .include('user', (u) => u.select('id', 'name', 'username'))
      .orderBy((t) => t.createdAt.desc());

   

    if (userId) {
      query = query.where((t) => t.userId.eq(userId));
    }

    const searchTerm = searchParams?.search?.trim();

    if (searchTerm) {
      query = query.where((t) => t.title.ilike(`%${searchTerm}%`));
    }

    const tickets = await query.all();

    return tickets as TicketWithUser[];

    return tickets as TicketWithUser[];
  } catch (error) {
    console.error('Failed to fetch tickets:', error);
    return [];
  }
};
