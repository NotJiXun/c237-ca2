//Check the registration form before creating the user
const validateRegistration = (req, res, next) => {
    const body = req.body || {};
    const name = (body.name || "").trim();
    const email = (body.email || "").trim().toLowerCase();
    const password = body.password;
    const confirmPassword = body.confirmPassword;
    const role = (body.role || "").trim().toLowerCase();

    if (!name || !email || !password || !confirmPassword || !role) {
        req.flash('error', 'All fields are required.');
        req.flash('formData', { name, email, role });
        return res.redirect('/register');
    }

    if (name.length > 100 || email.length > 150) {
        req.flash("error", "Name or email is too long.");
        req.flash("formData", { name, email, role });
        return res.redirect("/register");
    }

    if (password.length < 6) {
        req.flash('error', 'Password must be at least 6 characters long.');
        req.flash('formData', { name, email, role });
        return res.redirect('/register');
    }

    if (password !== confirmPassword) {
        req.flash('error', 'Passwords do not match.');
        req.flash('formData', { name, email, role });
        return res.redirect('/register');
    }

    if (!['user', 'admin'].includes(role)) {
        req.flash('error', 'Please select a valid account role.');
        req.flash('formData', { name, email });
        return res.redirect('/register');
    }

    // Pass cleaned values to the controller.
    req.body.name = name;
    req.body.email = email;
    req.body.role = role;
    return next();
};

// Only logged-in users may continue to the next route handler
const requireAuth = (req, res, next) => {
    if (req.session.user) {
        return next();
    }

    req.flash('error', 'Please log in to access this page.');
    res.redirect('/login');
};

// Logged-in users do not need to see register/login pages again
const requireGuest = (req, res, next) => {
    if (!req.session.user) {
        return next();
    }

    if (req.session.user.role === 'admin') {
        return res.redirect('/dashboard');
    }

    return res.redirect('/tickets');
};

// Only logged-in admin users may continue
const requireAdmin = (req, res, next) => {
    if (!req.session.user) {
        req.flash('error', 'Please log in to access this page.');
        return res.redirect('/login');
    }

    if (req.session.user.role !== 'admin') {
        req.flash('error', 'Access denied. Admin access is required.');
        return res.redirect('/tickets');
    }

    return next();
};

module.exports = {
    validateRegistration,
    requireAuth,
    requireGuest,
    requireAdmin
};