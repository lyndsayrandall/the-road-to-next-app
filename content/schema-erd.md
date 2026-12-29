# Supabase Database Schema (ERD)

> Auto-generated from live Supabase `public` schema on 2026-12-29T00:59:40.876Z.

```mermaid
erDiagram
  account {
    text accessToken "nullable"
    timestamptz accessTokenExpiresAt "nullable"
    text accountId "required"
    timestamptz createdAt "required"
    text id "required"
    text idToken "nullable"
    text password "nullable"
    text providerId "required"
    text refreshToken "nullable"
    timestamptz refreshTokenExpiresAt "nullable"
    text scope "nullable"
    timestamptz updatedAt "required"
    text userId "required"
  }
  comment_history {
    text action "required"
    timestamptz archivedAt "required"
    int4 commentId "required"
    varchar content "required"
    int4 id "required"
    int4 parentId "nullable"
    int4 ticketId "required"
    text userId "required"
  }
  comments {
    varchar content "required"
    timestamptz createdAt "required"
    int4 id "required"
    int4 parentId "nullable"
    int4 ticketId "required"
    timestamptz updatedAt "required"
    text userId "required"
  }
  deleted_user_archive {
    timestamptz deletedAt "required"
    arr_int4 deletedCommentIds "required"
    arr_int4 deletedTicketIds "required"
    text email "required"
    text firstName "nullable"
    int4 id "required"
    text lastName "nullable"
    text name "required"
    text originalUserId "required"
    text username "nullable"
    text role "required"
  }
  session {
    timestamptz expiresAt "required"
    text id "required"
    text userId "required"
    timestamptz createdAt "required"
    text ipAddress "nullable"
    text userAgent "nullable"
    text token "required"
    timestamptz updatedAt "required"
  }
  ticket_history {
    text action "required"
    timestamptz archivedAt "required"
    int4 bounty "required"
    varchar content "required"
    text deadline "required"
    int4 id "required"
    text status "required"
    int4 ticketId "required"
    varchar title "required"
    text userId "required"
  }
  tickets {
    varchar content "required"
    timestamptz createdAt "required"
    int4 id "required"
    text status "required"
    varchar title "required"
    timestamptz updatedAt "required"
    int4 bounty "required"
    text deadline "required"
    text userId "required"
  }
  user {
    text email "required"
    text id "required"
    text username "nullable"
    timestamptz createdAt "required"
    bool emailVerified "required"
    text image "nullable"
    text name "required"
    timestamptz updatedAt "required"
    text firstName "nullable"
    text lastName "nullable"
    text role "required"
  }
  verification {
    timestamptz createdAt "required"
    timestamptz expiresAt "required"
    text id "required"
    text identifier "required"
    timestamptz updatedAt "required"
    text value "required"
  }
  user ||--o{ account : "userId -> id"
  comments ||--o{ comments : "parentId -> id"
  tickets ||--o{ comments : "ticketId -> id"
  user ||--o{ comments : "userId -> id"
  user ||--o{ session : "userId -> id"
  user ||--o{ tickets : "userId -> id"
```
