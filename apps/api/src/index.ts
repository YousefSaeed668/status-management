import express, { Response, Request, NextFunction } from "express";
import { StatusService, type StatusSnapshot } from "./status-service.js";
import cookieParser from "cookie-parser";
import jwt from "jsonwebtoken";
const app = express();
const PORT = process.env.PORT || 4000;
const WEB_ORIGIN = process.env.WEB_ORIGIN || "http://localhost:3000";
const statusService = new StatusService();
const JWT_SECRET = process.env.JWT_SECRET || "";

app.use(express.json());
app.use(cookieParser());
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", WEB_ORIGIN);
  res.setHeader("Access-Control-Allow-Credentials", "true");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.sendStatus(204);
    return;
  }

  next();
});
function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = req.cookies?.token;

  if (!token) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }
  try {
    jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Invalid or expired token" });
  }
}
app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.get("/status", requireAuth, (_req, res) => {
  res.json(statusService.getSnapshot());
});

app.post("/status/pause", requireAuth, (_req, res) => {
  res.json(statusService.pause());
});

app.post("/status/resume", requireAuth, (_req, res) => {
  res.json(statusService.resume());
});

app.get("/status/events", requireAuth, (req, res) => {
  res.status(200).set({
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache, no-transform",
    Connection: "keep-alive",
    "X-Accel-Buffering": "no",
  });
  res.flushHeaders();

  const sendSnapshot = (snapshot: StatusSnapshot) => {
    res.write(`event: status\ndata: ${JSON.stringify(snapshot)}\n\n`);
  };

  sendSnapshot(statusService.getSnapshot());

  const unsubscribe = statusService.subscribe(sendSnapshot);
  const heartbeat = setInterval(() => {
    res.write(": keep-alive\n\n");
  }, 30_000);

  req.on("close", () => {
    clearInterval(heartbeat);
    unsubscribe();
    res.end();
  });
});

app.listen(PORT, () => {
  console.log(`status-service running on http://localhost:${PORT}`);
});
