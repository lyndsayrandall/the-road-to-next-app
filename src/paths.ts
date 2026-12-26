
import type {Route} from "next";

 

export const homePath = () : Route =>
    "/";

export const signUpPath = () : Route => "/sign-up";
export const signInPath = (): Route => "/sign-in";
export const passwordForgotPath = () : Route => "/forgot-password";

export const ticketsPath = () : Route =>
    "/tickets";

export const ticketPath = (ticketId: number) : Route =>
    `/tickets/${ticketId}`  as Route;// note the agave is used here as variable loaded

export const ticketEditPath = (ticketId: number): Route => 
           `/tickets/${ticketId}/edit` as Route;


export const accountProfilePath = () :Route => "/account/profile";
export const accountPasswordPath = () :Route => "/account/password";
export const userEditProfilePath = () : Route => "/account/profile/edit";

export const adminDocsPath = () : Route => "/admin/docs" as const;


