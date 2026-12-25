


import { io } from 'next/cache';
import { getDb } from '@/prisma/db';
import { ParsedSearchParams } from '../search-params';
import { TicketWithUser } from '../types';

export type GetTicketsResult = {
  list: TicketWithUser[];
  metadata: {
    count: number;
    hasNextPage: boolean;
  };
};

export const getTickets = async (
  userId: string | undefined,
  searchParams: ParsedSearchParams
): Promise<GetTicketsResult> => { // result list metadat
  // Must be outside try/catch so Next.js can intercept the prerender bailout
  await io();

  try {
    const db = await getDb();
    const roleDb = db.asServiceRole();

    const searchTerm = searchParams.search.trim();
    const skip = searchParams.size * searchParams.page;
    const take = searchParams.size;

    // 1. Base query with user relation
    let query = roleDb.orm.public.Ticket.include('user', (u) =>
      u.select('id', 'name', 'username')
    );

    // 2. Count query using the exact same filters
    let countQuery = roleDb.orm.public.Ticket.select('id');

    // 3. Apply optional userId filter to both queries
    if (userId) {
      query = query.where((t) => t.userId.eq(userId));
      countQuery = countQuery.where((t) => t.userId.eq(userId));
    }

    // 4. Apply optional case-insensitive title search to both queries
    if (searchTerm) {
      query = query.where((t) => t.title.ilike(`%${searchTerm}%`));
      countQuery = countQuery.where((t) => t.title.ilike(`%${searchTerm}%`));
    }

    // 5. Dynamic sorting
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
      query = query.orderBy([(t) => (isAsc ? t.id.asc() : t.id.desc())]);
    } else {
      query = query.orderBy([
        (t) => (isAsc ? t.createdAt.asc() : t.createdAt.desc()),
        (t) => t.id.desc(),
      ]);
    }

    // 6. Apply pagination (skip -> offset, take -> limit)
    query = query.offset(skip).limit(take);

    // 7. Execute list and count in parallel
    const [tickets, matchingIds] = await Promise.all([
      query.all(),
      countQuery.all(),
    ]);

    const count = matchingIds.length;

    return {
      list: tickets as TicketWithUser[],
      metadata: {
        count,
        hasNextPage: count > skip + take,
      },
    };
  } catch (error) {
    console.error('Failed to fetch tickets:', error);
    return {
      list: [],
      metadata: {
        count: 0,
        hasNextPage: false,
      },
    };
  }
};



  

 // console.log("First Char",
    //           tickets.map((t) => ({
    //             title: JSON.stringify(t.title),
    //             firstCharCode: t.title.charCodeAt(0),
    //           }))
    //         );
