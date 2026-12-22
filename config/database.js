const { Sequelize } = require('sequelize');

// Uses the same database and credentials as the original project.
// You can override these values with environment variables when needed.
const sequelize = new Sequelize(
    process.env.DB_NAME || 'ems_db',
    process.env.DB_USER || 'root',
    process.env.DB_PASSWORD || '',
    {
        host: process.env.DB_HOST || 'localhost',
        port: Number(process.env.DB_PORT || 3306),
        dialect: 'mysql',
        logging: false,
        dialectOptions: {
            connectTimeout: 10000
        }
    }
);

module.exports = sequelize;
