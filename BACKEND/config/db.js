const { Sequelize } = require('sequelize');

const RETRY_DELAY_MS = 15000;

const DB_NAME = process.env.DB_NAME || 'carepulse_hms';
const DB_USER = process.env.DB_USER || 'root';
const DB_PASSWORD = process.env.DB_PASSWORD || '';
const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_PORT = process.env.DB_PORT || 3306;

// Create connection without database to potentially create it
const sequelizeWithoutDB = new Sequelize('', DB_USER, DB_PASSWORD, {
  host: DB_HOST,
  port: DB_PORT,
  dialect: 'mysql',
  logging: false,
});

// Main connection with database
const sequelize = new Sequelize(DB_NAME, DB_USER, DB_PASSWORD, {
  host: DB_HOST,
  port: DB_PORT,
  dialect: 'mysql',
  logging: process.env.NODE_ENV !== 'production' ? console.log : false,
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000,
  },
});

const createDatabaseIfNotExists = async () => {
  try {
    await sequelizeWithoutDB.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\``);
    console.log(`[MySQL]: Database '${DB_NAME}' checked/created successfully`);
  } catch (error) {
    console.warn(`[MySQL Warning]: Could not create database: ${error.message}`);
  }
};

const connectDB = async () => {
  try {
    // First ensure database exists
    await createDatabaseIfNotExists();
    
    // Then connect to the specific database
    await sequelize.authenticate();
    console.log(`[MySQL Connected]: ${sequelize.config.host}:${sequelize.config.port}/${sequelize.config.database}`);
    return true;
  } catch (error) {
    console.warn(`[MySQL Warning]: Could not connect to MySQL at ${sequelize.config.host}:${sequelize.config.port} (${error.message}).`);
    console.warn(`[HMS Notice]: Ensure MySQL is running on your system or provide valid DB credentials in BACKEND/.env.`);
    return false;
  }
};

/**
 * Keep retrying until the database is reachable, then run onConnected once.
 * The HTTP server keeps running meanwhile.
 */
const connectWithRetry = async (onConnected) => {
  while (!(await connectDB())) {
    console.warn(`[HMS Notice]: Retrying MySQL connection in ${RETRY_DELAY_MS / 1000}s...`);
    await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
  }
  if (onConnected) await onConnected();
};

module.exports = { sequelize, connectDB, connectWithRetry };
