require("dotenv").config();

const express = require("express");
const session = require("express-session");
const flash = require("connect-flash");

const db = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const ticketRoutes = require("./routes/ticketRoutes");
const { requireAuth, requireAdmin } = require("./middleware/auth");

const app = express();

app.set("view engine", "ejs");

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static("public"));

// Enables sessions, lets server remember who a user across mutiple req
app.use(
    session({
        secret: process.env.SESSION_SECRET,
        resave: false,
        saveUninitialized: false,
        cookie: { maxAge: 1000 * 60 * 60 * 24 * 7 },
    }),
);
app.use(flash());

// Make the current logged-in user available to all pages.
app.use((req, res, next) => {
    res.locals.currentUser = req.session.user || null;
    next();
});

// ==========================================
// STUDENT C START: Dashboard Summary Counts
// ==========================================
// Fetch dashboard stats for all authenticated routes so navbar can show them.
app.use(async (req, res, next) => {
    if (!req.session.user) return next();
    try {
        const userId = req.session.user.id;
        const role = req.session.user.role;
        const where =
            role === "admin" ? "" : "WHERE created_by = ?";
        const params = role === "admin" ? [] : [userId];
        const [rows] = await db.query(
            `SELECT status, COUNT(*) AS count FROM tickets ${where} GROUP BY status`,
            params,
        );
        const stats = { open: 0, in_progress: 0, resolved: 0, closed: 0 };
        rows.forEach((r) => {
            if (r.status in stats) stats[r.status] = r.count;
        });
        res.locals.stats = stats;
    } catch {
        res.locals.stats = { open: 0, in_progress: 0, resolved: 0, closed: 0 };
    }
    next();
});
// ==========================================
// STUDENT C END
// ==========================================

// Authentication routes
app.use("/", authRoutes);

// Ticket routes
app.use("/tickets", requireAuth, ticketRoutes);

// Home page: send users to their role-based landing page.
app.get("/", (req, res) => {
    if (!req.session.user) {
        return res.redirect("/login");
    }
    if (req.session.user.role === "admin") {
        return res.redirect("/dashboard");
    }
    return res.redirect("/tickets");
});

// ==========================================
// STUDENT C START: Dashboard Data Loading
// ==========================================
// Dashboard page: only accessible to admins.
app.get("/dashboard", requireAdmin, async (req, res) => {
    try {
        // Fetch the 5 most recent tickets, including the assignee's name if they have one
        const [recentTickets] = await db.query(
            `SELECT t.*, u_assignee.name AS assignee_name 
             FROM tickets t
             LEFT JOIN users u_assignee ON t.assigned_to = u_assignee.id
             ORDER BY t.created_at DESC 
             LIMIT 5`
        );

        return res.render("dashboard", {
            recentTickets, 
            errors: req.flash("error"),
            messages: req.flash("success"),
        });
    } catch (err) {
        console.error("Dashboard error:", err);
        return res.render("dashboard", {
            recentTickets: [],
            errors: ["Unable to load recent activity."],
            messages: req.flash("success"),
        });
    }
});
// ==========================================
// STUDENT C END
// ==========================================

app.listen(process.env.PORT || 3000, () =>
    console.log("Server running at http://localhost:3000"),
);