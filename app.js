require("dotenv").config();

const express = require("express");
const session = require("express-session");
const flash = require("connect-flash");

const authRoutes = require("./routes/authRoutes");
const { requireAuth } = require("./middleware/auth");

const app = express();

app.set("view engine", "ejs");

app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(express.static("public"));

// Enables sessions, lets server remember who a user across mutiple req
app.use(
	session({
		secret: process.env.SESSION_SECRET,
		resave: false,
		saveUninitialized: false,
		cookie: {maxAge: 1000*60*60*24*7,},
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

// login for testing 
app.get("/dashboard", requireAuth, (req, res) => {
    res.send(
        `Welcome ${req.session.user.name}. ` +
        `<a href="/profile">Profile</a> | ` +
        `<a href="/logout">Logout</a>`,
    );
});

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.listen(process.env.PORT || 3000, () =>
	console.log("Server running at https://localhost:3000"),
);
