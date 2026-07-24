const bcrypt = require("bcrypt");
const db = require("../config/db");

// Display the registration page
const showRegister = (req, res) => {
    res.render("auth/register", {
        errors: req.flash("error"),
        messages: req.flash("success"),
        formData: req.flash("formData")[0] || {},
    });
};

// Register a new user
const register = async (req, res) => {
    const name = req.body.name.trim();
    const email = req.body.email.trim().toLowerCase();
    const password = req.body.password;
    const role = req.body.role;

    try {
        // Check whether the email already exists.
        const [existingUsers] = await db.query(
            "SELECT id FROM users WHERE email = ?",
            [email],
        );

        if (existingUsers.length > 0) {
            req.flash("error", "This email is already registered.");
            req.flash("formData", { name, email, role });
            return res.redirect("/register");
        }

        // Hash the password before storing it in MySQL.
        const hashedPassword = await bcrypt.hash(password, 10);

        // Store the selected role after validation in middleware/auth.js.
        await db.query(
            `INSERT INTO users (name, email, password, role)
             VALUES (?, ?, ?, ?)`,
            [name, email, hashedPassword, role],
        );

        req.flash("success", "Registration successful. Please log in.");
        return res.redirect("/login");
    } catch (err) {
        console.error("Registration error:", err);

        // The UNIQUE database constraint is a second duplicate-email check.
        if (err.code === "ER_DUP_ENTRY") {
            req.flash("error", "This email is already registered.");
        } else if (
            err.code === "ER_ACCESS_DENIED_ERROR" ||
            err.code === "ECONNREFUSED"
        ) {
            req.flash(
                "error",
                "The database is currently unavailable. Please try again later.",
            );
        } else {
            req.flash("error", "Unable to register. Please try again.");
        }

        req.flash("formData", { name, email, role });
        return res.redirect("/register");
    }
};

// Display the login page
const showLogin = (req, res) => {
    res.render("auth/login", {
        errors: req.flash("error"),
        messages: req.flash("success"),
        formData: req.flash("formData")[0] || {},
    });
};

// Log a user in
const login = async (req, res) => {
    const email = (req.body.email || "").trim().toLowerCase();
    const password = req.body.password;

    if (!email || !password) {
        req.flash("error", "Email and password are required.");
        req.flash("formData", { email });
        return res.redirect("/login");
    }

    try {
        // bcrypt passwords cannot be compared directly in SQL
        const [users] = await db.query(
            `SELECT id, name, email, password, role FROM users WHERE email = ?`,
            [email],
        );

        if (users.length === 0) {
            req.flash("error", "Invalid email or password.");
            req.flash("formData", { email });
            return res.redirect("/login");
        }

        const user = users[0];
        const passwordMatches = await bcrypt.compare(password, user.password);

        if (!passwordMatches) {
            req.flash("error", "Invalid email or password.");
            req.flash("formData", { email });
            return res.redirect("/login");
        }

        // Never store the password hash in the session.
        req.session.user = {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
        };

        req.flash("success", `Welcome back, ${user.name}!`);

        if (user.role === "admin") {
            return res.redirect("/dashboard");
        }

        return res.redirect("/tickets");
    } catch (err) {
        console.error("Login error:", err);
        req.flash("error", "Unable to log in. Please try again.");
        return res.redirect("/login");
    }
};

// Log the current user out
const logout = (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error("Logout error:", err);
            return res.redirect("/dashboard");
        }

        res.clearCookie("connect.sid");
        res.redirect("/login");
    });
};

// Enhancement (display the current user's profile)
const showProfile = async (req, res) => {
    const userId = req.session.user.id;

    try {
        const [users] = await db.query(
            `SELECT id, name, email, role, created_at
             FROM users
             WHERE id = ?`,
            [userId],
        );

        if (users.length === 0) {
            return req.session.destroy(() => res.redirect("/login"));
        }

        return res.render("auth/profile", {
            user: users[0],
            errors: req.flash("error"),
            messages: req.flash("success"),
        });
    } catch (err) {
        console.error("Profile loading error:", err);
        req.flash("error", "Unable to load your profile.");
        return res.redirect("/dashboard");
    }
};

// Enhancement (update the current user's name and email)
const updateProfile = async (req, res) => {
    const userId = req.session.user.id;
    const name = (req.body.name || "").trim();
    const email = (req.body.email || "").trim().toLowerCase();
    
    if (!name || !email) {
        req.flash("error", "Name and email are required.");
        return res.redirect("/profile");
    }

    if (name.length > 100 || email.length > 150) {
        req.flash("error", "Name or email is too long.");
        return res.redirect("/profile");
    }


    try {
         // The user may keep their own email, but cannot use another user's email.
        const [emailUsers] = await db.query(
            `SELECT id
             FROM users
             WHERE email = ? AND id != ?`,
            [email, userId],
        );

        if (emailUsers.length > 0) {
            req.flash("error", "This email is already used by another account.");
            return res.redirect("/profile");
        }

        await db.query(
            `UPDATE users
             SET name = ?, email = ?
             WHERE id = ?`,
            [name, email, userId],
        );

        // Keep session values consistent with the database.
        req.session.user.name = name;
        req.session.user.email = email;

        req.flash("success", "Profile updated successfully.");
        return res.redirect("/profile");
    } catch (err) {
        console.error("Profile update error:", err);

        if (err.code === "ER_DUP_ENTRY") {
            req.flash("error", "This email is already used by another account.");
        } else {
            req.flash("error", "Unable to update your profile.");
        }
        return res.redirect("/profile");
    }
};

// Enhancement (change the current user's password securely)
const changePassword = async (req, res) => {
    const userId = req.session.user.id;
    const { currentPassword, newPassword, confirmNewPassword } = req.body;


    if (!currentPassword || !newPassword || !confirmNewPassword) {
        req.flash("error", "All password fields are required.");
        return res.redirect("/profile");
    }

    if (newPassword.length < 6) {
        req.flash("error", "The new password must be at least 6 characters long.");
        return res.redirect("/profile");
    }

    if (newPassword !== confirmNewPassword) {
        req.flash("error", "The new passwords do not match.");
        return res.redirect("/profile");
    }

    try {
        const [users] = await db.query(
            "SELECT password FROM users WHERE id = ?",
            [userId],
        );

        if (users.length === 0) {
            req.flash("error", "User account not found.");
            return res.redirect("/profile");
        }

        const savedPassword = users[0].password;
        const currentPasswordMatches = await bcrypt.compare(
            currentPassword,
            savedPassword,
        );

        if (!currentPasswordMatches) {
            req.flash("error", "Current password is incorrect.");
            return res.redirect("/profile");
        }

        const sameAsOldPassword = await bcrypt.compare(
            newPassword,
            savedPassword,
        );

        if (sameAsOldPassword) {
            req.flash(
                "error",
                "The new password must be different from the current password.",
            );
            return res.redirect("/profile");
        }

        const hashedNewPassword = await bcrypt.hash(newPassword, 10);

        await db.query(
            "UPDATE users SET password = ? WHERE id = ?",
            [hashedNewPassword, userId],
        );

        req.flash("success", "Password changed successfully.");
        return res.redirect("/profile");
    } catch (err) {
        console.error("Password change error:", err);
        req.flash("error", "Unable to change your password.");
        return res.redirect("/profile");
    }
};

module.exports = {
    showRegister,
    register,
    showLogin,
    login,
    logout,
    showProfile,
    updateProfile,
    changePassword,
};