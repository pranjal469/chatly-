import aj from "../lib/arcjet.js";
import { isSpoofedBot } from "@arcjet/inspect";

export const arcjetProtection = async (req, res, next) => {
  try {
    const decision = await aj.protect(req);

    // Check if request is denied
    if (decision.isDenied()) {
      if (decision.reason.isRateLimit()) {
        return res.status(429).json({ 
          message: "Too many requests. Please try again later." 
        });
      } else if (decision.reason.isBot()) {
        return res.status(403).json({ 
          message: "Access denied: Bot traffic detected." 
        });
      } else {
        return res.status(403).json({ 
          message: "Request denied for security reasons." 
        });
      }
    }

     if (decision.results.some(isSpoofedBot)) {
      return res.status(403).json({ 
        error: "spoof_bot_detected",
        message: "Spoofed bot detected. Access denied." 
      });
    }
    // If everything’s fine, continue to next middleware
    next();

  } catch (error) {
    console.error("Arcjet protection error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
