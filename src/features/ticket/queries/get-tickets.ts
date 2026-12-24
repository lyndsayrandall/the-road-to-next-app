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
  console.log('getTickets params:', { userId, searchParams });
  try {
    const db = await getDb();
    const roleDb = db.asServiceRole();

    let query = roleDb.orm.public.Ticket.include('user', (u) =>
      u.select('id', 'name', 'username')
    );

    // 1. Optional userId filter
    if (userId) {
      query = query.where((t) => t.userId.eq(userId));
    }

    // 2. Optional case-insensitive title search
    const searchTerm =
      typeof searchParams?.search === 'string'
        ? searchParams.search.trim()
        : undefined;

    if (searchTerm) {
      query = query.where((t) => t.title.ilike(`%${searchTerm}%`));
    }

   // 3. Dynamic sorting (defaults to createdAt desc)
    if (searchParams?.sort === 'bounty') {
      query = query.orderBy((t) => t.bounty.desc());
    } else if (searchParams?.sort === 'title_alpha') {
      query = query  .orderBy((t, { fns }) =>
                                fns.raw`LOWER(${t.title})`.returns('pg/text@1').asc()
                             )
    } else {
      query = query.orderBy((t) => t.createdAt.desc());
    }

    const tickets = await query.all();
    // console.log("First Char",
    //           tickets.map((t) => ({
    //             title: JSON.stringify(t.title),
    //             firstCharCode: t.title.charCodeAt(0),
    //           }))
    //         );
    return tickets as TicketWithUser[];
  } catch (error) {
    console.error('Failed to fetch tickets:', error);
    return [];
  }
};

