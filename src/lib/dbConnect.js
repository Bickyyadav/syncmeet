import mongoose from "mongoose";
import dns from "node:dns";

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
    throw new Error('please define MONGODB_URI in your environment variable for databse connection')
}

//this we have done because in production mode vercel will give you to get data through api in 10 so if it takes time then we have to get error 
//so we have to make sure that the database connection is already established and paid we will get 30 second to get data
let cached = global.mongoose;

if (!cached) {
    // if there is not cached then create a new cached and put two thing in cached
    cached = global.mongoose = { conn: null, promise: null };
}


async function dbConnect() {
    if (cached.conn) {
        return cached.conn;
    }
    if (!cached.promise) {
        // Force Google DNS servers to fix querySrv ECONNREFUSED issues with MongoDB Atlas
        try {
            dns.setServers(["8.8.8.8", "8.8.4.4"]);
        } catch (e) {
            console.warn("Dns.setServers failed, continuing with default resolver", e);
        }

        const object = {
            bufferCommands: false,
            serverSelectionTimeoutMS: 5000,
            family: 4
        }
        //create a new connection and return promise and store in the cahce object
        console.log("Connecting to MongoDB...");
        cached.promise = mongoose.connect(MONGODB_URI, object).then((mongoose) => {
            console.log("MongoDB connected successfully");
            return mongoose;
        }).catch((err) => {
            console.error("MongoDB connection error details:", err);
            throw err;
        })
    }
    try {
        cached.conn = await cached.promise;
    } catch (error) {
        console.error("Error awaiting MongoDB connection:", error);
        cached.promise = null;
        throw error;
    }
    return cached.conn;
}

// Eager loading: initiate connection immediately when module is loaded
dbConnect().catch(err => {
    console.error("Initial MongoDB connection failed:", err);
});

export default dbConnect;
