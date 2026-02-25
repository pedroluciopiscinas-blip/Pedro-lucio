
import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import { createClient } from "@supabase/supabase-js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Lazy initialization for Supabase
let supabaseClient: any = null;
const getSupabase = () => {
  if (!supabaseClient) {
    const supabaseUrl = process.env.VITE_SUPABASE_URL;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE;
    
    if (!supabaseUrl || !supabaseServiceKey || supabaseUrl === "your_supabase_url") {
      console.warn("Supabase environment variables missing or placeholder. Auth features will not work.");
      return null;
    }
    
    if (!supabaseUrl.startsWith("http")) {
      console.error("Invalid Supabase URL format. Must start with http/https.");
      return null;
    }
    
    try {
      supabaseClient = createClient(supabaseUrl, supabaseServiceKey);
    } catch (e) {
      console.error("Failed to initialize Supabase:", e);
      return null;
    }
  }
  return supabaseClient;
};

const JWT_SECRET = process.env.JWT_SECRET || "fallback_secret_change_me";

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

  // In-memory store (synced with DB)
  let state = {
    customers: [],
    measurements: [],
    budgets: [],
    manualStatuses: []
  };

  // Function to load state from Supabase
  const loadStateFromSupabase = async () => {
    const supabase = getSupabase();
    if (!supabase) return;

    try {
      const [custRes, measRes, budgRes, statRes] = await Promise.all([
        supabase.from('customers').select('data'),
        supabase.from('measurements').select('data'),
        supabase.from('budgets').select('data'),
        supabase.from('manual_statuses').select('*')
      ]);

      if (custRes.data) state.customers = custRes.data.map(d => d.data);
      if (measRes.data) state.measurements = measRes.data.map(d => d.data);
      if (budgRes.data) state.budgets = budgRes.data.map(d => d.data);
      if (statRes.data) state.manualStatuses = statRes.data.map(d => ({
        poolId: d.pool_id,
        date: d.date,
        status: d.status,
        note: d.note
      }));

      console.log("Estado carregado do Supabase com sucesso.");
    } catch (error) {
      console.error("Erro ao carregar estado do Supabase:", error);
    }
  };

  // Initial load
  loadStateFromSupabase();

  app.use(express.json());

  // --- AUTH ROUTES ---
  app.post("/api/auth/register", async (req, res) => {
    const { email, password, name } = req.body;
    const supabase = getSupabase();
    
    try {
      const hashedPassword = await bcrypt.hash(password, 10);

      if (supabase) {
        const { data, error } = await supabase
          .from("users")
          .insert([{ email, password: hashedPassword, name }])
          .select();
        if (error) throw error;
        return res.json({ success: true, user: data[0] });
      } else {
        // Fallback: Simulação em memória (apenas se não houver Supabase configurado)
        return res.status(503).json({ error: "Serviço de autenticação indisponível (Configuração Supabase em falta)" });
      }
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    const { email, password } = req.body;
    const supabase = getSupabase();
    
    try {
      if (!supabase) {
        return res.status(503).json({ error: "Serviço de autenticação indisponível (Configuração Supabase em falta)" });
      }

      const { data: user, error } = await supabase
        .from("users")
        .select("*")
        .eq("email", email)
        .single();
      
      if (error || !user) throw new Error("Utilizador não encontrado");

      const validPassword = await bcrypt.compare(password, user.password);
      if (!validPassword) {
        return res.status(401).json({ error: "Senha incorreta" });
      }

      const token = jwt.sign(
        { id: user.id, email: user.email, name: user.name },
        JWT_SECRET,
        { expiresIn: "7d" }
      );

      res.json({ success: true, token, user: { id: user.id, email: user.email, name: user.name } });
    } catch (error: any) {
      res.status(401).json({ error: error.message });
    }
  });

  // Middleware to verify JWT
  const authenticateToken = (req: any, res: any, next: any) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.sendStatus(401);

    jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
      if (err) return res.sendStatus(403);
      req.user = user;
      next();
    });
  };

  // API Routes
  app.get("/api/state", authenticateToken, (req, res) => {
    console.log("GET /api/state - Sending state");
    res.json(state);
  });

  app.post("/api/state", authenticateToken, async (req, res) => {
    console.log("POST /api/state - Updating state");
    state = req.body;
    const supabase = getSupabase();
    
    if (supabase) {
      // Upsert all data (simplified for this implementation)
      // In a production app, you'd handle individual updates
      try {
        if (state.customers.length > 0) {
          await supabase.from('customers').upsert(state.customers.map((c: any) => ({ id: c.id, data: c })));
        }
        if (state.measurements.length > 0) {
          await supabase.from('measurements').upsert(state.measurements.map((m: any) => ({ id: m.id, data: m })));
        }
      } catch (e) {
        console.error("Erro ao persistir estado:", e);
      }
    }

    io.emit("state_updated", state);
    res.json({ success: true });
  });

  // WebSocket Logic
  io.on("connection", (socket) => {
    console.log("Client connected:", socket.id);
    
    socket.emit("init_state", state);

    socket.on("update_customers", async (data) => {
      state.customers = data;
      const supabase = getSupabase();
      if (supabase) {
        await supabase.from('customers').upsert(data.map((c: any) => ({ id: c.id, data: c })));
      }
      socket.broadcast.emit("customers_updated", data);
    });

    socket.on("update_measurements", async (data) => {
      state.measurements = data;
      const supabase = getSupabase();
      if (supabase) {
        await supabase.from('measurements').upsert(data.map((m: any) => ({ id: m.id, data: m })));
      }
      socket.broadcast.emit("measurements_updated", data);
    });

    socket.on("update_budgets", async (data) => {
      state.budgets = data;
      const supabase = getSupabase();
      if (supabase) {
        await supabase.from('budgets').upsert(data.map((b: any) => ({ id: b.id, data: b })));
      }
      socket.broadcast.emit("budgets_updated", data);
    });

    socket.on("update_manual_statuses", async (data) => {
      state.manualStatuses = data;
      const supabase = getSupabase();
      if (supabase) {
        // Delete all and re-insert for simplicity in this sync mode
        await supabase.from('manual_statuses').delete().neq('id', '00000000-0000-0000-0000-000000000000');
        await supabase.from('manual_statuses').insert(data.map((s: any) => ({
          pool_id: s.poolId,
          date: s.date,
          status: s.status,
          note: s.note
        })));
      }
      socket.broadcast.emit("manual_statuses_updated", data);
    });

    socket.on("disconnect", () => {
      console.log("Client disconnected:", socket.id);
    });
  });

  // Catch-all for undefined API routes to prevent HTML fallback
  app.all("/api/(.*)", (req, res) => {
    console.warn(`404 - API Route not found: ${req.method} ${req.url}`);
    res.status(404).json({ error: `Rota de API não encontrada: ${req.url}` });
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
    app.get("(.*)", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
