import helmet from "helmet";
import mongoSanitize from "express-mongo-sanitize";
import xss from "xss-clean";
import rateLimit from "express-rate-limit";

export const securityMiddlewares = (app) => {
  app.use(helmet());
  app.use(xss());
  app.use(mongoSanitize());
  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 120,
      message: "Too many requests, please try later.",
    })
  );
};
