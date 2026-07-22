const db = require("../config/db");

// This is a template only please replace with ur own code (Feature C)
// Basic listTickets: role-based visibility only, no search/filter/sort yet.
const listTickets = async (req, res) => {
	try {
		const userId = req.session.user.id;
		const role = req.session.user.role;

		const conditions = [];
		const values = [];

		// Role-based visibility (temporary stub logic)
		if (role !== "admin") {
			conditions.push("created_by = ?");
			values.push(userId);
		}

		const whereClause = conditions.length
			? `WHERE ${conditions.join(" AND ")}`
			: "";
		const sql = `SELECT *, STATUS as status FROM tickets ${whereClause}`;

		const [tickets] = await db.query(sql, values);

		res.render("tickets/index", {
			tickets,
			query: req.query, // lets the view remember search/filter/sort values
			errors: req.flash("error"),
			messages: req.flash("success"),
		});
	} catch (err) {
		console.error("List tickets error:", err);
		req.flash("error", "Unable to load tickets.");
		res.redirect("/dashboard");
	}
};

// Student E function — Feature E
const deleteTicket = async (req, res) => {
	try {
		const ticketId = req.params.id;
		const userId = req.session.user.id;
		const role = req.session.user.role;

		const [rows] = await db.query("SELECT * FROM tickets WHERE id = ?", [
			ticketId,
		]);
		const ticket = rows[0];

		if (!ticket) {
			req.flash("error", "Ticket not found.");
			return res.redirect("/tickets");
		}

		const isOwner = ticket.created_by === userId;
		const canDelete =
			role === "admin" || (isOwner && ticket.status === "open");

		if (!canDelete) {
			req.flash("error", "You are not allowed to delete this ticket.");
			return res.redirect("/tickets");
		}

		await db.query("DELETE FROM tickets WHERE id = ?", [ticketId]);
		req.flash("success", "Ticket deleted successfully.");
		return res.redirect("/tickets");
	} catch (err) {
		console.error("Delete ticket error:", err);
		req.flash("error", "Unable to delete ticket.");
		return res.redirect("/tickets");
	}
};

// Student B: Handle POST request to create new ticket
const createTicket = async (req, res) => {
	try {
		const { title, description, priority, category } = req.body;
		const userId = req.session.user.id;

		// Basic validation
		if (!title || !description) {
			// TODO: Student B — re-render with formData instead of redirect to preserve submitted values
			req.flash("error", "Title and description are required.");
			return res.redirect("/tickets/new");
		}

		await db.query(
			"INSERT INTO tickets (title, description, priority, category, status, created_by) VALUES (?, ?, ?, ?, 'open', ?)",
			[
				title,
				description,
				priority || "medium",
				category || "general",
				userId,
			],
		);

		req.flash("success", "Ticket created successfully.");
		return res.redirect("/tickets");
	} catch (err) {
		console.error("Create ticket error:", err);
		req.flash("error", "Unable to create ticket.");
		return res.redirect("/tickets/new");
	}
};

// Student C: Display single ticket details
const showTicket = async (req, res) => {
	try {
		const ticketId = req.params.id;
		const userId = req.session.user.id;
		const role = req.session.user.role;

		const [rows] = await db.query(
			`SELECT t.*, t.STATUS as status, u.username as creator_username
             FROM tickets t
             JOIN users u ON t.created_by = u.id
             WHERE t.id = ?`,
			[ticketId],
		);

		const ticket = rows[0];

		if (!ticket) {
			req.flash("error", "Ticket not found.");
			return res.redirect("/tickets");
		}

		// Check permissions: admin can see all, users can only see their own
		if (role !== "admin" && ticket.created_by !== userId) {
			req.flash("error", "You are not allowed to view this ticket.");
			return res.redirect("/tickets");
		}

		// show.ejs
		res.render("tickets/show", { ticket });
	} catch (err) {
		console.error("Show ticket error:", err);
		req.flash("error", "Unable to load ticket details.");
		return res.redirect("/tickets");
	}
};

// TODO: Student D, updateTicket
/*
	const updateTicket = async (req, res) => {
	};
*/

module.exports = {
	listTickets,
	deleteTicket,
	createTicket,
	showTicket,
	// updateTicket
};
