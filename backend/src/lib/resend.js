// resend.js
import { Resend } from "resend";
import dotenv from "dotenv";
import{ENV} from "./env.js";

dotenv.config(); // Load environment variables

// Create an instance of Resend with your API key
export const resendClient = new Resend(ENV.RESEND_API_KEY);

export const sender ={
    email:process.env.EMAIL_FROM,
    name: process.env.EMAIL_FROM_NAME,
};