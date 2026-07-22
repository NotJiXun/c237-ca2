# TicketDesk — Support Ticket System

A web application for logging, tracking, and resolving support requests within an organization (e.g. IT helpdesk / internal employee support).

## 1. Application Theme

**Domain:** Event/organization support & workflow management (adapted theme: internal support desk).

**Why this theme:** Every team/org needs a simple way to log issues and track resolution instead of relying on chat/email. TicketDesk replaces that with a structured, role-based system.

**Intended users:**

- **Users** — employees/customers who submit and track their own tickets.
- **Admins** — staff who view, prioritize, assign, and resolve tickets.

**Problem addressed:** Untracked, scattered support requests with no visibility into status or ownership.

## 2. Team (5 members)

| Student | Responsibility                                                                                                                           | Core Files                                                                            |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| A       | **Authentication & Access Control** — registration, login/logout, session handling, bcrypt password hashing, role-based route middleware | `authController.js`, `authRoutes.js`, `middleware/auth.js`                            |
| B       | **Create Ticket** — new ticket form, server-side validation, category/priority selection, insert into DB                                 | `ticketController.js` (create), `views/tickets/new.ejs`                               |
| C       | **View Tickets** — role-based ticket list (admin sees all, user sees own), ticket detail page, dashboard summary counts                  | `ticketController.js` (list/detail), `views/tickets/index.ejs`, `views/dashboard.ejs` |
| D       | **Edit & Assign Tickets** — update ticket details/status, assign ticket to an admin, permission checks (owner vs admin)                  | `ticketController.js` (update/assign), `views/tickets/edit.ejs`                       |
| E       | **Delete, Search, Filter & Sort** — delete with confirmation, keyword search, filter by status/priority/category, sort by date/priority  | `ticketController.js` (delete/search), `views/tickets/index.ejs` (search bar)         |

`app.js` is built collaboratively by all 5 (each member's routes get mounted into it). `db.js` (DB connection pool) is set up once, early, by whichever member starts the project skeleton — everyone else just imports it. Layout/nav partials and shared CSS can be split or done by whoever starts the views folder.

## 3. User Roles & Permissions

| Feature                | User                  | Admin                         |
| ---------------------- | --------------------- | ----------------------------- |
| Register/Login         | ✅                    | ✅                            |
| Create ticket          | ✅ (own)              | ✅                            |
| View tickets           | Own only              | All                           |
| Edit ticket            | Own, if status = Open | Any (incl. status/assignment) |
| Delete ticket          | Own, if status = Open | Any                           |
| Assign ticket to admin | ❌                    | ✅                            |
| Search/filter/sort     | Own tickets           | All tickets                   |

## 4. Database Schema (MySQL)

**users**: `id`, `name`, `email`, `password` (hashed), `role` (`user`/`admin`), `created_at`

**tickets**: `id`, `title`, `description`, `category`, `priority` (`low`/`medium`/`high`), `status` (`open`/`in_progress`/`resolved`/`closed`), `created_by` (FK → users.id, the user who raised it), `assigned_to` (FK → users.id, the admin handling it, nullable), `created_at`, `updated_at`

**(Enhancement) ticket_comments**: `id`, `ticket_id` (FK), `user_id` (FK), `comment`, `created_at`

## 5. Functional Requirements Mapping

1. **User Access & Identity** → login/register, session-based auth, protected routes
2. **User Roles** → `user` and `admin`, enforced via middleware
3. **Resource Management** → full CRUD on tickets
4. **Finding Information** → search by keyword, filter by status/priority/category, sort by date
5. **UI/UX** → EJS layout with navbar, dashboard, color-coded status/priority badges
6. **Personalisation** → each user manages only their own tickets/profile info

## 6. Suggested Enhancements (pick 1–2, substantial)

- **Ticket comment thread** — admins/users exchange replies on a ticket (new table, JS-driven)
- **Dashboard analytics** — ticket counts by status/priority using aggregate SQL queries + chart rendering
- **Overdue ticket flag** — auto-mark a ticket "overdue" if it's been open too long (time limit depends on priority — high priority gets flagged sooner than low priority)
- **Email-style in-app notifications** — notify the user when their ticket's status/assignment changes

_(Avoid: extra unused DB fields, hardcoded data, cosmetic-only changes.)_

## 7. Tech Stack

- Node.js + Express
- EJS (views)
- MySQL (mysql2)
- express-session, bcrypt, dotenv
- Deployed on Render; DB hosted on filess.io/Azure

> [!NOTE]
> dotenv is being used to avoid HARDCODING pass and session secret in db.js
> It works via dotenv loading variables from .env -> process.env so our code can read via process.env.DB_PASSSWORD, process.env.SESSION_SECRET, etc.
> When we use Render (no .env), paste same variable names into Render's dashboard as env variables

## 8. Setup Instructions

```
git clone https://github.com/NotJiXun/c237-ca2.git
cd <area where cloned>
npm install
# uses dotenv to load config — create a .env file in the project root:
#   DB_HOST=localhost
#   DB_USER=root
#   DB_PASSWORD=<your MySQL password>
#   DB_NAME=ticketdesk
#   DB_PORT=3306
#   SESSION_SECRET=<any random long string>
#  run ticketdesk.sql in MySQL Workbench
npm start
```

## 9. Folder Structure

```
/config       - db connection
/controllers  - route logic per feature
/middleware   - auth & role checks
/routes       - express routers
/views        - EJS templates + partials
/public       - CSS/JS/images
/database     - ticketdesk.sql
app.js
```

## 10. Team Reflection (fill in before submission)

- What we learned:
- Challenges faced & how resolved:

---

_Pair with `C237_CA2_Development_Journal.docx` for the Team Contribution Record._
