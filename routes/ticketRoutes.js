const express = require("express");
const ticketController = require("../controllers/ticketController");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

// ===============================
// Student C - View All Tickets
// ===============================
router.get("/", requireAuth, ticketController.listTickets);

// ===============================
// Student B - Create Ticket
// ===============================
router.get("/new", requireAuth, (req, res) => {
    res.render("tickets/new", { errors: [], formData: {} });
});
router.post("/", requireAuth, ticketController.createTicket);

// ===============================
// Student D - Edit Ticket
// ===============================
router.get("/:id/edit", requireAuth, ticketController.showEditForm);
router.post("/:id/edit", requireAuth, ticketController.updateTicket);

// ===============================
// Student C - View Single Ticket
// ===============================
router.get("/:id", requireAuth, ticketController.showTicket);

// ===============================
// Student E - Delete Ticket
// ===============================
router.post("/:id/delete", requireAuth, ticketController.deleteTicket);

module.exports = router;