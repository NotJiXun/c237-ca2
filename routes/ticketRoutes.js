const express = require("express");
const ticketController = require("../controllers/ticketController");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.get("/", requireAuth, ticketController.listTickets);

// Student B
router.get("/new", requireAuth, (req, res) => {
	// TODO: Student B — change ticket: {} to formData: {} (template uses formData, not ticket)
	res.render("tickets/new", { errors: [], ticket: {} });
});
// Student B
router.post("/", requireAuth, ticketController.createTicket);

// Student C
router.get("/:id", requireAuth, ticketController.showTicket);
router.post("/:id/delete", requireAuth, ticketController.deleteTicket);

module.exports = router;
