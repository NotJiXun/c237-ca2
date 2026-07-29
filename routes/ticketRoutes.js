const express = require("express");
const ticketController = require("../controllers/ticketController");
const { requireAuth } = require("../middleware/auth");
const upload = require("../middleware/upload");

const router = express.Router();

// ===============================
// Student C - View All Tickets
// ===============================
router.get("/", requireAuth, ticketController.listTickets);

// ===============================
// Student B - Create Ticket
// ===============================
router.get("/new", requireAuth, (req, res) => {
	res.render("tickets/new", { errors: req.flash("error"), formData: {} });
});
router.post(
	"/",
	requireAuth,
	upload.singleImage,
	ticketController.createTicket,
);

// ===============================
// Student D - Edit Ticket
// ===============================
router.get("/:id/edit", requireAuth, ticketController.showEditForm);
router.post(
	"/:id/edit",
	requireAuth,
	(req, res, next) => {
		upload.single("image")(req, res, (err) => {
			if (err) {
				req.flash(
					"error",
					err.code === "LIMIT_FILE_SIZE"
						? "File too large. Max 5MB."
						: err.message,
				);
				return res.redirect(req.originalUrl);
			}
			next();
		});
	},
	ticketController.updateTicket,
);

// ===============================
// Student C - View Single Ticket
// ===============================
router.get("/:id", requireAuth, ticketController.showTicket);

// ===============================
// Student E - Delete Ticket
// ===============================
router.post("/:id/delete", requireAuth, ticketController.deleteTicket);

module.exports = router;
