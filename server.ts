
import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  const PORT = 3000;

  // In-memory store (in a real app, use a database)
  let state = {
    customers: [],
    measurements: [],
    budgets: [],
    manualStatuses: []
  };

  app.use(express.json());

  // API Routes
  app.get("/api/state", (req, res) => {
    res.json(state);
  });

  app.post("/api/state", (req, res) => {
    state = req.body;
    io.emit("state_updated", state);
    res.json({ success: true });
  });

  // WebSocket Logic
  io.on("connection", (socket) => {
    console.log("Client connected:", socket.id);
    
    // Send initial state
    socket.emit("init_state", state);

    socket.on("update_customers", (data) => {
      state.customers = data;
      socket.broadcast.emit("customers_updated", data);
    });

    socket.on("update_measurements", (data) => {
      state.measurements = data;
      socket.broadcast.emit("measurements_updated", data);
    });

    socket.on("update_budgets", (data) => {
      state.budgets = data;
      socket.broadcast.emit("budgets_updated", data);
    });

    socket.on("update_manual_statuses", (data) => {
      state.manualStatuses = data;
      socket.broadcast.emit("manual_statuses_updated", data);
    });

    socket.on("disconnect", () => {
      console.log("Client disconnected:", socket.id);
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
