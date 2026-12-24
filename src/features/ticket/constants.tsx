

import { LucideCircleCheck,LucideFileText, LucidePencil } from "lucide-react";


// export const REFERENCE_DATE = {
//     REFERENCE_DATE: new Date(0)
// };

export const TICKET_ICONS = {
                      OPEN: <LucideFileText />,
                      IN_PROGRESS: <LucidePencil />,
                      DONE: <LucideCircleCheck /> ,
                      };

export const TICKET_STATUS_LABELS = {
                      OPEN: "Open",
                      IN_PROGRESS: "In Progress",
                      DONE: "Done" ,
                      };

export const TICKET_SORT_OPTIONS = [
            { sortKey: "createdAt", sortValue: "desc", label: "Created",  },
            { sortKey: "updatedAt", sortValue: "desc", label: "Updated"},
            { sortKey: "bounty", sortValue: "desc", label: "Bounty" },
            { sortKey: "title", sortValue:"asc", label: "Title "},
            { sortKey: "id", sortValue: "desc", label: "Ticket ID"}
          ]
