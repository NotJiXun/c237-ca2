const db = require("../config/db");

// ==========================================
// STUDENT C START: View Tickets & Search/Filter/Sort
// ==========================================
const listTickets = async (req, res) => {
    try {
        const userId = req.session.user.id; // logged-in user's id
        const role = req.session.user.role; // "user" or "admin"

        const conditions = []; // pieces to join with AND for the WHERE clause
        const values = []; // matching values for the ? placeholders, in order

        // Role-based visibility: non-admins only see their own tickets
        if (role !== "admin") {
            conditions.push("t.created_by = ?");
            values.push(userId);
        }

        // Feature E: Search — match keyword against title or description
        if (req.query.search) {
            conditions.push("(t.title LIKE ? OR t.description LIKE ?)");
            // % wildcards let the keyword match anywhere in the text
            values.push(`%${req.query.search}%`, `%${req.query.search}%`);
        }

        // Feature E: Filter — status
        if (req.query.status) {
            conditions.push("t.status = ?");
            values.push(req.query.status);
        }

        // Feature E: Filter — priority
        if (req.query.priority) {
            conditions.push("t.priority = ?");
            values.push(req.query.priority);
        }

        // Feature E: Filter — category
        if (req.query.category) {
            conditions.push("t.category = ?");
            values.push(req.query.category);
        }

        // Combine every active condition with AND; skip WHERE entirely if none apply
        const whereClause = conditions.length
            ? `WHERE ${conditions.join(" AND ")}`
            : "";

        // Feature E: Sort — whitelist allowed columns/direction so the URL
        // can't be used to inject arbitrary SQL (e.g. ?sort=password)
        const allowedSort = ["created_at", "priority"];
        const allowedOrder = ["asc", "desc"];

        // Fall back to safe defaults if the query param is missing or invalid
        const sortColumn = allowedSort.includes(req.query.sort)
            ? req.query.sort
            : "created_at";
        const sortOrder = allowedOrder.includes(req.query.order)
            ? req.query.order
            : "desc";

        const sql = `SELECT t.*, t.STATUS as status, u.name AS assignee_name
            FROM tickets t
            LEFT JOIN users u ON t.assigned_to = u.id
            ${whereClause}
            ORDER BY t.${sortColumn} ${sortOrder}`;

        const [tickets] = await db.query(sql, values); // values fill the ? placeholders safely

        res.render("tickets/index", {
            tickets,
            query: req.query, // lets the view keep search/filter/sort selections after reload
            errors: req.flash("error"),
            messages: req.flash("success"),
        });
    } catch (err) {
        console.error("List tickets error:", err);
        req.flash("error", "Unable to load tickets.");
        res.redirect("/dashboard");
    }
};

// function delete — Feature E
const deleteTicket = async (req, res) => {
    try {
		const ticketId = req.params.id; // from the route /tickets/:id/delete
		const userId = req.session.user.id;
		const role = req.session.user.role;

		// Look up the ticket first so we can check ownership/status before deleting
		const [rows] = await db.query("SELECT * FROM tickets WHERE id = ?", [
			ticketId,
		]);
		const ticket = rows[0];

		if (!ticket) {
			req.flash("error", "Ticket not found.");
			return res.redirect("/tickets");
		}

		// Permission rule: admins can delete any ticket;
		// regular users can only delete their own ticket, and only while it's in progress
		const isOwner = ticket.created_by === userId;
		const canDelete = role === "admin" || (isOwner && ticket.status === "in_progress");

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

// Student B
const createTicket = async (req, res) => {
    try {
        // prevent whitespace submission
        const title = req.body.title?.trim();
        const description = req.body.description?.trim();
        const { priority, category } = req.body;
        const userId = req.session.user.id;
        const imagePath = req.file ? "/uploads/" + req.file.filename : null;

        if (!title || !description) {
            return res.render("tickets/new", {
                errors: ["Title and description are required."],
                formData: { title, description, priority, category },
                messages: [],
            });
        }

        await db.query(
            "INSERT INTO tickets (title, description, priority, category, status, created_by, image_path) VALUES (?, ?, ?, ?, 'open', ?, ?)",
            [title, description, priority || "medium", category || "general", userId, imagePath],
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
            `SELECT t.*, t.STATUS as status, u.name as creator_username, a.name as assignee_name
             FROM tickets t
             JOIN users u ON t.created_by = u.id
             LEFT JOIN users a ON t.assigned_to = a.id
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
// ==========================================
// STUDENT C END
// ==========================================

// function delete — Feature E
const deleteTicket = async (req, res) => {
    try {
        const ticketId = req.params.id; // from the route /tickets/:id/delete
        const userId = req.session.user.id;
        const role = req.session.user.role;

        // Look up the ticket first so we can check ownership/status before deleting
        const [rows] = await db.query("SELECT * FROM tickets WHERE id = ?", [
            ticketId,
        ]);
        const ticket = rows[0];

        if (!ticket) {
            req.flash("error", "Ticket not found.");
            return res.redirect("/tickets");
        }

        // Permission rule: admins can delete any ticket;
        // regular users can only delete their own ticket, and only while it's in progress
        const isOwner = ticket.created_by === userId;
        const canDelete = role === "admin" || (isOwner && ticket.status === "in_progress");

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

// Student B
const createTicket = async (req, res) => {
    try {
        // prevent whitespace submission
        const title = req.body.title?.trim();
        const description = req.body.description?.trim();
        const { priority, category } = req.body;
        const userId = req.session.user.id;

        if (!title || !description) {
            return res.render("tickets/new", {
                errors: ["Title and description are required."],
                formData: { title, description, priority, category },
                messages: [],
            });
        }

        await db.query(
            "INSERT INTO tickets (title, description, priority, category, status, created_by) VALUES (?, ?, ?, ?, 'in_progress', ?)",
            [title, description, priority || "medium", category || "general", userId],
        );

        req.flash("success", "Ticket created successfully.");
        return res.redirect("/tickets");
    } catch (err) {
        console.error("Create ticket error:", err);
        req.flash("error", "Unable to create ticket.");
        return res.redirect("/tickets/new");
    }
};

// ===============================
// Student D - Show Edit Form
// ===============================
const showEditForm = async (req, res) => {
    try {

        const ticketId = req.params.id;
        const userId = req.session.user.id;
        const role = req.session.user.role;

        const [rows] = await db.query(
            "SELECT * FROM tickets WHERE id = ?",
            [ticketId]
        );

        if (rows.length === 0) {
            req.flash("error", "Ticket not found.");
            return res.redirect("/tickets");
        }

        const ticket = rows[0];

        // Permission check
        if (role !== "admin" && ticket.created_by !== userId) {
            req.flash("error", "Permission denied.");
            return res.redirect("/tickets");
        }

        let admins = [];

        if (role === "admin") {
            const [adminRows] = await db.query(
                "SELECT id, name FROM users WHERE role='admin'"
            );
            admins = adminRows;
        }

        res.render("tickets/edit", {
            ticket,
            admins
        });

    } catch (err) {
        console.error(err);
        req.flash("error", "Unable to load edit page.");
        res.redirect("/tickets");
    }
};

// ===============================
// Student D - Update Ticket
// ===============================
const updateTicket = async (req, res) => {

    try {

        const ticketId = req.params.id;
        const userId = req.session.user.id;
        const role = req.session.user.role;

        const [rows] = await db.query(
            "SELECT * FROM tickets WHERE id=?",
            [ticketId]
        );

        if (rows.length === 0) {

            req.flash("error","Ticket not found.");
            return res.redirect("/tickets");

        }

        const ticket = rows[0];

        const isOwner = ticket.created_by === userId;
        const { title, description, category, priority, status, assigned_to } =
            req.body;
        const imagePath = req.file ? "/uploads/" + req.file.filename : ticket.image_path;

        if(role !== "admin" && !isOwner){

            req.flash("error","Permission denied.");
            return res.redirect("/tickets");

        }

        // Users can only edit tickets that are still in progress
        if(role !== "admin" && ticket.status !== "in_progress"){

            req.flash(
                "error",
                "Only tickets in progress can be edited."
            );

            return res.redirect("/tickets");

        }

        if(role === "admin"){

            await db.query(
                `
                UPDATE tickets
                SET
                    title=?,
                    description=?,
                    category=?,
                    priority=?,
                    status=?,
                    assigned_to=?,
                    image_path=?
                WHERE id=?
                `,
                [
                    title.trim(),
                    description.trim(),
                    category,
                    priority,
                    status,
                    assigned_to || null,
                    imagePath,
                    ticketId,
                ],
            );

        }else{

            await db.query(
                `
                UPDATE tickets
                SET
                    title=?,
                    description=?,
                    category=?,
                    priority=?,
                    image_path=?
                WHERE id=?
                `,
                [
                    title.trim(),
                    description.trim(),
                    category,
                    priority,
                    imagePath,
                    ticketId,
                ],
            );

        }

        

        req.flash("success","Ticket updated successfully.");

        res.redirect("/tickets/" + ticketId);

    } catch(err){

        console.error(err);

        req.flash("error","Unable to update ticket.");

        res.redirect("/tickets");

    }

};

module.exports = {
    listTickets,
    deleteTicket,
    createTicket,
    showTicket,
    showEditForm,
    updateTicket
};