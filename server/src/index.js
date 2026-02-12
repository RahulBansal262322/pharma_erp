const app = require('./app');
const { sequelize } = require('./models');
const env = require('./config/environment');

async function start() {
  try {
    // Test database connection
    await sequelize.authenticate();
    console.log('✅ Database connected successfully');

    // Models are managed via migrations - no sync needed
    console.log('✅ Models loaded successfully');

    // Start server
    app.listen(env.port, () => {
      console.log(`🚀 Server running on http://localhost:${env.port}`);
      console.log(`📋 API available at http://localhost:${env.port}/api/v1`);
      console.log(`🏥 Health check at http://localhost:${env.port}/api/health`);
    });
  } catch (err) {
    console.error('❌ Failed to start server:', err.message);
    process.exit(1);
  }
}

start();
