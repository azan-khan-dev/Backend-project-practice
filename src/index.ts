import dotenv from 'dotenv';
dotenv.config({ path: "./.env" }); // ← MUST be before all other imports

import express, { Request, Response } from 'express';
import { connectDB } from './db/connect_DB';
import app from './app';

connectDB()
  .then(() => {
    app.get("/", (req: Request, res: Response) => {
      res.send("<h1>hello from login</h1>");
    });

    app.listen(process.env.PORT || 8000, () => {
      console.log(`Server is running on port http://localhost:${process.env.PORT}`);
    });
  })
  .catch((err) => {
    console.log("Error connecting to the database:", err);
  });