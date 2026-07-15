require("dotenv").config();
const express = require("express");
const session = require("express-session");
const flash = require("connect-flash");

const app = express();

app.set("view engine", "ejs");

// Enables sessions, lets server remember who a user across mutiple req
app.use(
	session({
		secret: process.env.SESSION_SECRET,
		resave: false,
		saveUninitialized: false,
	}),
);
app.use(flash());
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.listen(process.env.PORT || 3000, () =>
	console.log("Server running at https://localhost:3000"),
);
