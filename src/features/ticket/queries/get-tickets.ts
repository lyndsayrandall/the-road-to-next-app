

import { io } from 'next/cache';
import { getDb } from '@/prisma/db';
import { ParsedSearchParams } from '../search-params';
import { TicketWithUser } from '../types';

export const getTickets = async (
  userId: string | undefined,
  searchParams: ParsedSearchParams
): Promise<TicketWithUser[]> => {
  // Must be outside try/catch so Next.js can intercept the prerender bailout
  await io();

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
    const searchTerm = searchParams.search.trim();
    if (searchTerm) {
      query = query.where((t) => t.title.ilike(`%${searchTerm}%`));
    }

    // 3. Dynamic sorting using sortKey and sortValue ('asc' | 'desc')
    const { sortKey, sortValue } = searchParams;
    const isAsc = sortValue === 'asc';

    if (sortKey === 'bounty') {
      query = query.orderBy([
        (t) => (isAsc ? t.bounty.asc() : t.bounty.desc()),
        (t) => t.createdAt.desc(),
      ]);
    } else if (sortKey === 'title') {
      query = query.orderBy([
        (t, { fns }) => {
          const lowerTitle = fns.raw`LOWER(${t.title})`.returns('pg/text@1');
          return isAsc ? lowerTitle.asc() : lowerTitle.desc();
        },
        (t) => t.createdAt.desc(),
      ]);
    } else if (sortKey === 'updatedAT') {
      query = query.orderBy([
        (t) => (isAsc ? t.updatedAt.asc() : t.updatedAt.desc()),
        (t) => t.id.desc(),
      ]);    
    } else if (sortKey === 'id') {
      query = query.orderBy([
        (t) => (isAsc ? t.id.asc() : t.id.desc()),
        ]);    
    } else {
      query = query.orderBy([
        (t) => (isAsc ? t.createdAt.asc() : t.createdAt.desc()),
        (t) => t.id.desc(),
      ]);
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




  