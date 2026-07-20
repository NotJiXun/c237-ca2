const db = require("../config/db");

// This is a template only please replace with ur own code (Feature C)
// Basic listTickets: role-based visibility only, no search/filter/sort yet.
const listTickets = async (req, res) => {
    try {
        const userId = req.session.user.id;
        const role = req.session.user.role;

        let conditions = [];
        let values = [];

        // Role-based visibility (temporary stub logic)
        if (role !== "admin") {
            conditions.push("created_by = ?");
            values.push(userId);
        }

        const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
        const sql = `SELECT * FROM tickets ${whereClause}`;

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

// YOUR function — Feature E
const deleteTicket = async (req, res) => {
    try {
        const ticketId = req.params.id;
        const userId = req.session.user.id;
        const role = req.session.user.role;

        const [rows] = await db.query("SELECT * FROM tickets WHERE id = ?", [ticketId]);
        const ticket = rows[0];

        if (!ticket) {
            req.flash("error", "Ticket not found.");
            return res.redirect("/tickets");
        }

        const isOwner = ticket.created_by === userId;
        const canDelete = role === "admin" || (isOwner && ticket.status === "open");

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

module.exports = {
    listTickets,
    deleteTicket,
};