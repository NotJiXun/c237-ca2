require("dotenv").config();

const express = require("express");
const session = require("express-session");
const flash = require("connect-flash");

const authRoutes = require("./routes/authRoutes");
// Student B: Ticket routes
const ticketRoutes = require("./routes/ticketRoutes");
const { requireAuth } = require("./middleware/auth");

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

// Authentication routes
app.use("/", authRoutes);

// Student B: Ticket routes
app.use("/tickets", requireAuth, ticketRoutes);

// Home page: send guests to login and logged-in users to dashboard.
app.get("/", (req, res) => {
	if (req.session.user) {
		return res.redirect("/dashboard");
	}

	return res.redirect("/login");
});

// Dashboard page: only accessible to logged-in users.
app.get("/dashboard", requireAuth, (req, res) => {
	return res.render("dashboard", {
		errors: req.flash("error"),
		messages: req.flash("success"),
	});
});

app.listen(process.env.PORT || 3000, () =>
	console.log("Server running at http://localhost:3000"),
);
