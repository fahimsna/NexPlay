const mongoose = require("mongoose");

// Fail fast instead of letting requests hang for 10s when the DB is down.
mongoose.set("bufferCommands", false);

const RETRY_MS = 15000;

const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    console.error("MONGO_URI is not set – the API cannot reach the database.");
    return;
  }

  try {
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 10000,
    });

    console.log("MongoDB Connected");
  } catch (error) {
    // Do NOT exit: on Render an exit means the whole site stops answering.
    // Keep the server up, report 503 from the API, and try again.
    console.error(
      `MongoDB connection failed: ${error.message}. Retrying in ${RETRY_MS / 1000}s`,
    );

    setTimeout(connectDB, RETRY_MS);
  }
};

const isDBConnected = () => mongoose.connection.readyState === 1;

module.exports = connectDB;
module.exports.isDBConnected = isDBConnected;
