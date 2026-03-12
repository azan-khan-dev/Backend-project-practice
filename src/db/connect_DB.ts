import moongoose from "mongoose";
import dotenv from "dotenv";
import { DATABASE_NAME } from "../constants";
 


export const connectDB = async () => {
    try {
        const connectioninstance=await moongoose.connect(`${process.env.MONGODB_URL}/${DATABASE_NAME}`);
        console.log("Connected to MongoDB",connectioninstance.connection.host);
    } catch (error) {
        console.error("Error connecting to MongoDB:", error);
        process.exit(1); // Exit the process with failure
    }
};