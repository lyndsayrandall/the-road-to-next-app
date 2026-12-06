



// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { Textarea } from "@/components/ui/textarea";
// import { updateTicket } from "../actions/update-ticket";
// import { Ticket } from "../types";

// type TicketUpdateFormProps = {
//   ticket: Ticket;
// };

// const TicketUpdateForm = ({ ticket }: TicketUpdateFormProps) => {
//   return (
//     <form
//       action={updateTicket.bind(null, ticket.id)}
//       className="flex flex-col gap-y-2"
//     >
//       <Label htmlFor="id">Ticket Id</Label>
//       <Input name="id" defaultValue={ticket.id} readOnly ={true} />

//       <Label htmlFor="title">Title</Label>
//       <Input id="title" name="title" type="text" defaultValue={ticket.title} />

//       <Label htmlFor="content">Content</Label>
//       <Textarea id="content" name="content" defaultValue={ticket.content} />

//       <Label htmlFor="id">Status </Label>
//       <Input name="status" defaultValue={ticket.status} readOnly ={true}/>

//       <Button type="submit">Update</Button>
//     </form>
//   );
// };

// export { TicketUpdateForm };