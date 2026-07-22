CREATE DATABASE IF NOT EXISTS ticketdesk;

USE ticketdesk;

CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,  -- Unique row identifier (PRIMARY KEY), automatically generate unique id
    -- NOT NULL -> REQUIRED
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,  -- no 2 users can register with same email
    `password` VARCHAR(255) NOT NULL,  -- 255 chars as bcrypt hashes long
    role ENUM('user', 'admin') NOT NULL DEFAULT 'user',  -- ENUM restricts to only user & admin
    
    failed_login_attempts INT NOT NULL DEFAULT 0,
    locked_until DATETIME NULL,

    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP -- autofill current time
);

CREATE TABLE tickets (
    id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(50),
    priority ENUM('low', 'medium', 'high') NOT NULL DEFAULT 'medium',
    STATUS ENUM('open', 'in_progress', 'resolved', 'closed') NOT NULL DEFAULT 'open',
    created_by INT NOT NULL,
    assigned_to INT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE,  -- store user's id number, if user deleted -> tickets deleted automatically
    FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE
    /* created_by value must match id that exists in 'users'
     if assigned admin deleted, ticket turns unassigned (NULL) and waits to be reassigned to another admin
     */
    SET
        NULL
);
