require('dotenv').config();
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
  "postgresql://movie_9akr_user:jVfJ3Ak5OvWfJasBHZxXRsqhf51ldVI4@dpg-d4gsof9r0fns739rt5ig-a.oregon-postgres.render.com/movie_9akr", 
  {
    dialect: 'postgres',
    dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: false
      }
    },
    logging: console.log
  }
);

async function runMigrations() {
  try {
    await sequelize.authenticate();
    console.log('✅ Connected to PostgreSQL on Render');

    // Import and run your migrations manually
    const { QueryTypes } = require('sequelize');
    
    // Example: Create users table
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(255) UNIQUE NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `, { type: QueryTypes.RAW });

    // Add more tables as needed...
    console.log('✅ Migrations completed successfully');
    
  } catch (error) {
    console.error('❌ Migration failed:', error);
  } finally {
    await sequelize.close();
  }
}

runMigrations();