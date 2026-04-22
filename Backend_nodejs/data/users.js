const bcrypt = require("bcryptjs");

const users = [
  {
    name: "Admin User",
    email: "admin@gmail.com",
    password: "123", // Will be hashed in seeder
    isAdmin: true,
  },
  {
    name: "Phú",
    email: "phu@gmail.com",
    password: "123", // Will be hashed in seeder
    isAdmin: false,
  },
];

module.exports = users;
