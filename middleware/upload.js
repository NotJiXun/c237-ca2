const multer = require("multer");
const path = require("path");

const storage = multer.diskStorage({
	destination: (req, file, cb) => {
		// saves all images in public/uploads/
		cb(null, "public/uploads/");
	},
	// generate unique filename, preventing filename collision and exposing original filename
	filename: (req, file, cb) => {
		const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
		cb(null, unique + path.extname(file.originalname));
	},
});

// check if accepted filetype
const fileFilter = (req, file, cb) => {
	const allowed = [".jpg", ".jpeg", ".png"];
	const ext = path.extname(file.originalname).toLowerCase();
	if (allowed.includes(ext)) {
		cb(null, true);
	} else {
		cb(new Error("Only image files (jpg, jpeg, png) are allowed"), false);
	}
};

// configure multer instance with storage, filefilter and 5MB limit
const upload = multer({
	storage,
	fileFilter,
	limits: { fileSize: 5 * 1024 * 1024 },
});

// use multer built in middleware (upload.single("image")
upload.singleImage = (req, res, next) => {
	upload.single("image")(req, res, (err) => {
		if (err) {
			const msg =
				err.code === "LIMIT_FILE_SIZE"
					? "File too large. Max 5MB."
					: err.message;
			return res.render("tickets/new", {
				errors: [msg],
				formData: req.body || {},
				messages: [],
			});
		}
		next();
	});
};

module.exports = upload;
