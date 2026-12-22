# Employee Management System

A server-rendered Employee Management System built with **Node.js, Express, EJS, Sequelize, and MySQL**. It lets users manage employee records and departments through a browser-based interface.

## Features

- View employee records together with their department names.
- Search employees by employee code, first name, gender, email, phone, position, address, or department name.
- Add, edit, and delete employee records.
- Add departments and select a department when creating or updating an employee.
- Validate required employee fields, gender, department selection, dates, and salary before saving.
- Store and retrieve data through Sequelize and an existing MySQL database.

## Technology stack

- **Backend:** Node.js and Express
- **Views:** EJS
- **Database:** MySQL
- **ORM / database driver:** Sequelize and `mysql2`

## Project structure

```text
web_ems_repo/
├── bin/
│   └── www                 # Starts the HTTP server and checks the DB connection
├── config/
│   └── database.js         # Sequelize / MySQL connection configuration
├── models/
│   ├── department.js       # Department model
│   ├── employee.js         # Employee model
│   └── index.js            # Model associations and exports
├── public/
│   └── stylesheets/
│       └── style.css       # Static styles
├── routes/
│   └── index.js            # Employee and department routes
├── views/
│   ├── error.ejs
│   └── index.ejs           # Main employee management page
├── app.js                  # Express application configuration
├── package.json
├── package-lock.json
└── README.md
```

## Requirements

- Node.js and npm
- MySQL Server (XAMPP can be used to run MySQL locally, but it is not required)
- An existing MySQL database with the tables described below

## Database setup

By default, the application connects to a database named `ems_db` on `localhost:3306`, using username `root` and an empty password. You can create the database and the required tables manually in MySQL or through a tool such as phpMyAdmin.

The following SQL is an example schema compatible with the Sequelize models in this repository:

```sql
CREATE DATABASE IF NOT EXISTS ems_db;
USE ems_db;

CREATE TABLE IF NOT EXISTS Departments (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    createdAt DATETIME NOT NULL,
    updatedAt DATETIME NOT NULL
);

CREATE TABLE IF NOT EXISTS Employees (
    id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(255) NOT NULL UNIQUE,
    firstName VARCHAR(255) NOT NULL,
    gender ENUM('Male', 'Female') NOT NULL,
    dateOfBirth DATE NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    phone VARCHAR(255) NOT NULL,
    departId INT NOT NULL,
    position VARCHAR(255) NOT NULL,
    salary DECIMAL(10, 2) NOT NULL,
    hiredDate DATE NOT NULL,
    address VARCHAR(255) NULL,
    createdAt DATETIME NOT NULL,
    updatedAt DATETIME NOT NULL,
    CONSTRAINT fk_employees_department
        FOREIGN KEY (departId) REFERENCES Departments(id)
);
```

The application expects these exact table names and the columns represented by the models: `Departments` and `Employees`. Sequelize timestamps are enabled, so both tables must contain `createdAt` and `updatedAt` columns. Each employee's `departId` must refer to an existing department's `id`.

> **Important:** The server intentionally does not run `sequelize.sync()`, `sequelize.sync({ alter: true })`, or `sequelize.sync({ force: true })`. It will not create, modify, or delete database tables automatically. Back up your database before making schema changes.

## Configuration

Database connection settings are read from environment variables. The following defaults are used when a variable is not set:

| Variable | Default | Description |
| --- | --- | --- |
| `DB_NAME` | `ems_db` | MySQL database name |
| `DB_USER` | `root` | MySQL username |
| `DB_PASSWORD` | empty | MySQL password |
| `DB_HOST` | `localhost` | MySQL host |
| `DB_PORT` | `3306` | MySQL port |
| `PORT` | `3000` | Application HTTP port |

Set these variables in your terminal or hosting environment before starting the application. The project does not currently load `.env` files automatically, so creating a `.env` file alone will not configure the connection.

For example, in **Windows PowerShell**:

```powershell
$env:DB_NAME = "ems_db"
$env:DB_USER = "root"
$env:DB_PASSWORD = "your-password"
$env:DB_HOST = "localhost"
$env:DB_PORT = "3306"
$env:PORT = "3000"
```

Replace the example password with your actual MySQL password. Do not commit credentials or other secrets to GitHub.

## Installation and running

1. Clone the repository:

   ```bash
   git clone <your-github-repository-url>
   ```

2. Move into the project directory:

   ```bash
   cd web_ems_repo
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Make sure MySQL is running and the database and tables have been created.

5. Start the application:

   ```bash
   npm start
   ```

6. Open [http://localhost:3000](http://localhost:3000) in your browser. If you configured a different `PORT`, use that port instead.

The server tests the MySQL connection before it starts listening. If startup fails, check that MySQL is running, the database exists, the credentials are correct, and the table names and columns match the models.

## Main routes

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/` | Display employees and departments |
| `GET` | `/?search=<term>` | Search employee records |
| `POST` | `/save` | Create an employee |
| `GET` | `/edit/:id` | Load an employee for editing |
| `POST` | `/update/:id` | Update an employee |
| `POST` | `/delete/:id` | Delete an employee |
| `POST` | `/departments` | Create a department |

Employee deletion uses `POST`, not `GET`, so a normal page visit does not trigger a delete operation.

## Notes before deployment

This repository is a basic employee-management application and does not currently implement user authentication, authorization, or production security hardening. Do not expose it publicly or use it to store real employee personal information until appropriate access controls, request protections, secure configuration, and deployment safeguards have been added.

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.
