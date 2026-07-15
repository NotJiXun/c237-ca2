# TicketDesk — Support Ticket System
**C237 CA2 Project Plan**

**Team Name:** _[fill in]_
**Members (A–F):** _[fill in]_
**Deadline:** 24 Jul 2026, 23:59 → SA3.0

---

## 1. Overview

**Theme:** Internal IT/company helpdesk — employees log support issues; admins track, prioritise, and resolve them.

**Why this theme**
- Realistic, easy to justify in the presentation.
- Naturally needs CRUD, two clear roles, search/filter, and personalisation — maps directly onto every CA2 requirement.
- Leaves room for substantial, explainable enhancements.

**Intended users**
- **User (Employee)** — submits and tracks their own tickets.
- **Admin (Support Staff)** — manages, prioritises, and resolves all tickets.

**Problem addressed:** replaces scattered emails/chats for reporting issues with one trackable system with clear ownership, status, and history.

---

## 2. Tech Stack

| Layer | Technology |
|---|---|
| Server | Node.js + Express.js |
| Views | EJS |
| Database | MySQL |
| Logic | Server-side JavaScript |

**Supporting packages** (standard companions to the stack above — no other frameworks/DBs): `express-session`, `bcrypt`, `mysql2`, `method-override`, `connect-flash`, `dotenv`

---

## 3. User Roles & Permissions

| Action | User | Admin |
|---|:---:|:---:|
| Register / Login / Logout | ✅ | ✅ |
| Create ticket | ✅ | ❌ |
| View own tickets | ✅ | — |
| View all tickets | ❌ | ✅ |
| Edit own ticket (while Open) | ✅ | — |
| Update status / priority / assignee | ❌ | ✅ |
| Delete own ticket (while Open) | ✅ | — |
| Delete any ticket | ❌ | ✅ |
| Manage categories | ❌ | ✅ |
| Search / filter / sort | own tickets | all tickets |
| Edit own profile | ✅ | ✅ |

---

## 4. Database Schema

**users**
| Field | Type | Notes |
|---|---|---|
| user_id | INT, PK, auto-inc | |
| name | VARCHAR(100) | |
| email | VARCHAR(100) | UNIQUE |
| password | VARCHAR(255) | bcrypt hash |
| role | ENUM('user','admin') | default `user` |
| department | VARCHAR(100) | personalisation field |
| created_at | DATETIME | |

**categories**
| Field | Type |
|---|---|
| category_id | INT, PK, auto-inc |
| category_name | VARCHAR(50) |

**tickets**
| Field | Type | Notes |
|---|---|---|
| ticket_id | INT, PK, auto-inc | |
| user_id | INT, FK → users | submitter |
| category_id | INT, FK → categories | |
| assigned_to | INT, FK → users, nullable | admin handling it |
| subject | VARCHAR(150) | |
| description | TEXT | |
| priority | ENUM('low','medium','high','urgent') | |
| status | ENUM('open','in_progress','resolved','closed') | default `open` |
| created_at | DATETIME | |
| updated_at | DATETIME | on update |

**ticket_comments** (supports Enhancement 1)
| Field | Type | Notes |
|---|---|---|
| comment_id | INT, PK, auto-inc | |
| ticket_id | INT, FK → tickets | |
| user_id | INT, FK → users | author |
| message | TEXT | |
| created_at | DATETIME | |

**Relationships:** users 1—M tickets (submitter) · users 1—M tickets (assignee) · categories 1—M tickets · tickets 1—M ticket_comments

---

## 5. Requirement → Feature Mapping

| Spec Requirement | How it's met |
|---|---|
| 1. User Access & Identity | Session-based login/logout; `isAuthenticated` middleware on protected routes |
| 2. User Roles | `role` column + `isAdmin` middleware; role-specific views/nav |
| 3. Resource Management | Full CRUD on **tickets**; CRUD on **categories** (admin) |
| 4. Finding Information | Search by keyword, filter by status/category/priority, sort by date/priority |
| 5. UI/UX | Role-based dashboard, consistent nav, tables + forms, flash messages |
| Personalisation | Users manage their own profile and their own tickets |

---

## 6. Pages & Routes

| Feature | Route | Method |
|---|---|---|
| Register | `/register` | GET, POST |
| Login | `/login` | GET, POST |
| Logout | `/logout` | GET |
| Dashboard | `/dashboard` | GET |
| List tickets | `/tickets` | GET |
| Search/filter | `/tickets?search=&status=&category=&priority=` | GET |
| New ticket form | `/tickets/new` | GET |
| Create ticket | `/tickets` | POST |
| View ticket + comments | `/tickets/:id` | GET |
| Edit ticket form | `/tickets/:id/edit` | GET |
| Update ticket | `/tickets/:id?_method=PUT` | PUT |
| Delete ticket | `/tickets/:id?_method=DELETE` | DELETE |
| Add comment | `/tickets/:id/comments` | POST |
| Categories (admin) | `/categories` | GET, POST, PUT, DELETE |
| Profile | `/profile` | GET, POST |

---

## 7. Suggested Team Distribution

*(6 members — if only 5, merge Search into View or Delete)*

| Student | Owns | Core Work |
|---|---|---|
| A | Auth & Access Control | Register, login/logout, sessions, `isAuthenticated`/`isAdmin` middleware, profile edit |
| B | Create | New ticket form + validation, insert query, category dropdown |
| C | View | Ticket list (role-based), ticket detail + comments, dashboard |
| D | Edit | Edit form, update query, status/priority/assignee changes |
| E | Delete | Delete + confirmation, cascading comment delete, permission checks |
| F | Search/Filter/Sort | Search bar, filter dropdowns, dynamic `WHERE`/`ORDER BY` |

`app.js` and `db.js` should be built together, not by one person.

---

## 8. Suggested Enhancements (pick 1–2, must be explainable)

1. **Ticket comment thread** — user ↔ admin replies on a ticket (new table, extra CRUD, clear DB relations).
2. **SLA countdown** — server computes time-to-breach from `created_at` + priority; colour-codes green/amber/red.
3. **Admin analytics** — `COUNT`/`GROUP BY` queries powering stat cards (tickets by status/category), no external chart library needed.

---

## 9. Constraints (from spec — avoid losing marks)

- Every member writes real JS — no one does only styling/docs.
- No full internet templates.
- No hardcoded data — everything comes from MySQL.
- `app.js` is shared, not one person's file.
- Be ready to explain *your* code, even AI-assisted parts, in the presentation.

---

## 10. Folder Structure

```
ticketdesk/
├── app.js
├── package.json
├── .env
├── config/
│   └── db.js
├── middleware/
│   └── auth.js
├── routes/
│   ├── auth.js
│   ├── tickets.js
│   ├── categories.js
│   └── users.js
├── views/
│   ├── partials/
│   ├── auth/
│   ├── tickets/
│   ├── dashboard.ejs
│   └── profile.ejs
├── public/
│   ├── css/
│   └── js/
└── database/
    └── ticketdesk.sql
```

---

## 11. Suggested Timeline

| Date | Focus |
|---|---|
| Jul 15 | Schema finalised, repo + boilerplate, DB connection |
| Jul 16–17 | Auth (A) + shared layout/navbar |
| Jul 18 | Create (B) + View (C) |
| Jul 19 | Edit (D) + Delete (E) |
| Jul 20 | Search/Filter (F) |
| Jul 21 | Enhancement(s) + permission polish |
| Jul 22 | Deploy (Render + online MySQL), test |
| Jul 23 | Buffer, bug fixes, journal draft |
| Jul 24 | Finalise journal, zip, submit well before 23:59 |

---

## 12. Deliverables Checklist

- [ ] Zipped project — `TeamName_C237_ClassCode_CA2Submission.zip` (no `node_modules`)
- [ ] `.sql` database export
- [ ] CA2 Team Development Journal (`C237_CA2_Development_Journal.docx`)
- [ ] Deployed app (Render or similar)
- [ ] Online MySQL DB (filess.io / Azure)
- [ ] GitHub repo, latest commits pushed
- [ ] Each member ready to explain: purpose → route → SQL → DB → response
