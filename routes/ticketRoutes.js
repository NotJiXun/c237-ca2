const express = require("express");
const ticketController = require("../controllers/ticketController");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.get("/", requireAuth, ticketController.listTickets);
router.post("/:id/delete", requireAuth, ticketController.deleteTicket);

module.exports = router;