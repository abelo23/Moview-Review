const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { Sequelize } = require('sequelize');


const logger = require('./middleware/logger');
const authRoutes = require('./routes/auth');
const movieRoutes = require('./routes/movies');
const reviewRoutes = require('./routes/review');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;
const swaggerDocument = YAML.load(path.join(__dirname, 'docs', 'openapi.yaml'));

// Render PostgreSQL connection
const sequelize = new Sequelize(process.env.DATABASE_URL, {
  dialect: 'postgres',
  dialectOptions: {
    ssl: {
      require: true,
      rejectUnauthorized: false
    }
  },
  logging: console.log // Optional: to see SQL queries
});

// Test database connection
async function testConnection() {
  try {
    await sequelize.authenticate();
    console.log('✅ PostgreSQL connection established successfully.');
    console.log('📊 Database:', process.env.DATABASE_URL.split('/').pop()); // Show database name
  } catch (error) {
    console.error('❌ Unable to connect to PostgreSQL:', error.message);
    console.log('🔧 Check your DATABASE_URL and SSL settings');
  }
}

testConnection();

app.use(cors());
app.use(express.json());
app.use(logger);



app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
app.use('/api/auth', authRoutes);
app.use('/api/movies', movieRoutes);
app.use('/api/reviews', reviewRoutes);

app.use('/api/test', (req, res) => {
  res.json({ message: 'Test route is working!' });
});
app.get('/', (req, res) => {
  res.json({ 
    message: 'Welcome to the Movie API!',
    documentation: '/api-docs',
    database: 'PostgreSQL on Render'
  });
});

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

app.use((err, req, res, next) => {
  console.error('Error occurred:', err);
  res.status(500).json({ message: 'Internal Server Error' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`API Documentation: http://localhost:${PORT}/api-docs`);
});
module.exports = app;