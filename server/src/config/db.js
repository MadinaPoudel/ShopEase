import mongoose from "mongoose";

export const connectDB = async () => {
  console.log("MONGO_URI =", process.env.MONGO_URI);

  if (mongoose.connection.readyState >= 1) return;
  
  const connectionOptions = {
    dbName: process.env.MONGO_DB_NAME ?? "ShopEase",
    autoIndex: true,
    serverSelectionTimeoutMS: 15000,
    socketTimeoutMS: 45000,
    maxPoolSize: 10,
    connectTimeoutMS: 15000,
    family: 4, // Force IPv4
  };
  
  try {
    // Primary connection attempt (MongoDB Atlas)
    console.log("Attempting to connect to MongoDB Atlas...");
    await mongoose.connect(process.env.MONGO_URI, {
      ...connectionOptions,
      retryWrites: true,
      w: 'majority'
    });
    console.log("MongoDB Atlas connected successfully");
    console.log("Connected to database:", process.env.MONGO_DB_NAME ?? "ShopEase");
  } catch (error) {
    console.error("MongoDB Atlas connection error:", error.message);
    
    // Try alternative connection string format for Atlas
    if (error.message.includes('querySrv') || error.message.includes('ECONNREFUSED')) {
      console.log("\nTrying alternative Atlas connection format...");
      try {
        const altUri = process.env.MONGO_URI.replace('mongodb+srv://', 'mongodb://');
        await mongoose.connect(altUri, connectionOptions);
        console.log("MongoDB Atlas connected successfully with alternative format");
        return;
      } catch (altError) {
        console.error("Alternative Atlas connection also failed:", altError.message);
      }
    }
    
    // Fallback to local MongoDB
    if (process.env.MONGO_LOCAL_URI) {
      console.log("\nAttempting fallback to local MongoDB...");
      try {
        await mongoose.connect(process.env.MONGO_LOCAL_URI, connectionOptions);
        console.log("Local MongoDB connected successfully");
        console.log("Connected to database:", process.env.MONGO_DB_NAME ?? "ShopEase");
        console.log("✅ Using local MongoDB - all core features available");
        return;
      } catch (localError) {
        console.error("Local MongoDB connection also failed:", localError.message);
      }
    }
    
    // If all attempts fail, provide troubleshooting tips
    console.error("\n=== ALL CONNECTION ATTEMPTS FAILED ===");
    console.error("\n=== TROUBLESHOOTING TIPS ===");
    console.error("1. Check your internet connection");
    console.error("2. Verify MongoDB Atlas cluster is running");
    console.error("3. Check if IP address is whitelisted in MongoDB Atlas");
    console.error("4. Verify database user credentials are correct");
    console.error("5. Install and start local MongoDB: https://www.mongodb.com/try/download/community");
    console.error("6. Check if your firewall/antivirus is blocking the connection");
    console.error("7. Try using a VPN or different network");
    
    process.exit(1);
  }
};
