//Check the registration form before creating the user
const validateRegistration = (req, res, next) => {
    const { name, email, password, confirmPassword } = req.body;

    if (!name || !email || !password || !confirmPassword) {
        req.flash('error', 'All fields are required.');
        req.flash('formData', { name, email });
        return res.redirect('/register');
    }

    if (password.length < 6) {
        req.flash('error', 'Password must be at least 6 characters long.');
        req.flash('formData', { name, email });
        return res.redirect('/register');
    }

    if (password !== confirmPassword) {
        req.flash('error', 'Passwords do not match.');
        req.flash('formData', { name, email });
        return res.redirect('/register');
    }

    next();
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

    res.redirect('/dashboard');
};

// Only logged-in admin users may continue
const requireAdmin = (req, res, next) => {
    if (!req.session.user) {
        req.flash('error', 'Please log in to access this page.');
        return res.redirect('/login');
    }

    if (req.session.user.role !== 'admin') {
        req.flash('error', 'Access denied. Admin access is required.');
        return res.redirect('/dashboard');
    }

    next();
};

module.exports = {
    validateRegistration,
    requireAuth,
    requireGuest,
    requireAdmin
};