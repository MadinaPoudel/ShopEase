import "dotenv/config";
import http from "http";
import app from "./app.js";
import { connectDB } from "./config/db.js";
import initSocket from "./socket/index.js";

const server = http.createServer(app);
initSocket(server);

const PORT = process.env.PORT ?? 5000;

connectDB().then(() => {
  server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
});
