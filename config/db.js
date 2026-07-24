require("dotenv").config();
const mysql = require("mysql2");

// resuable set of DB connections
const pool = mysql
	.createPool({
		host: process.env.DB_HOST,
		user: process.env.DB_USER,
		password: process.env.DB_PASSWORD,
		database: process.env.DB_NAME,
		port: process.env.DB_PORT,
		ssl: {
			rejectUnauthorized: false,
		},
		waitForConnections: true, // if busy, wait instead of err
		connectionLimit: 10,
	})

	/* Handle the async result, also paired with await */
	.promise();

module.exports = pool;
