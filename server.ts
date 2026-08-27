import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import {
  processSaqrCommand,
  getSystemHealth,
  triggerAutoRemediation,
  getMemoryRecords,
  addMemoryRecord,
  getScheduledTasks,
  addScheduledTask,
  getDynamicSkills,
  registerDynamicSkill
} from "./server/saqr_engine.js";
import { SAQR_PYTHON_FILES } from "./server/python_sources.js";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "15mb" }));

  // ================= API ROUTES =================

  // Health check
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", agent: "SAQR Autonomous Engine", version: "2.5.0" });
  });

  // Agent Chat & Command Dispatcher (Implements 5 Engineering Rules)
  app.post("/api/saqr/chat", async (req, res) => {
    try {
      const { message, triggerErrorDemo } = req.body;
      if (!message) {
        return res.status(400).json({ error: "Message is required" });
      }
      const result = await processSaqrCommand(message, Boolean(triggerErrorDemo));
      res.json(result);
    } catch (err: any) {
      res.status(500).json({ error: err.message || "Failed to process command" });
    }
  });

  // System Health & Telemetry
  app.get("/api/saqr/system-health", (_req, res) => {
    res.json(getSystemHealth());
  });

  // Trigger Proactive Health Auto-Remediation
  app.post("/api/saqr/auto-remediate", (_req, res) => {
    res.json(triggerAutoRemediation());
  });

  // Memory RAG records
  app.get("/api/saqr/memory", (_req, res) => {
    res.json(getMemoryRecords());
  });

  app.post("/api/saqr/memory", (req, res) => {
    const { key, content, category } = req.body;
    if (!key || !content) {
      return res.status(400).json({ error: "Key and content are required" });
    }
    const item = addMemoryRecord(key, content, category);
    res.json(item);
  });

  // Scheduled Tasks
  app.get("/api/saqr/tasks", (_req, res) => {
    res.json(getScheduledTasks());
  });

  app.post("/api/saqr/tasks", (req, res) => {
    const { title, expression, targetAction } = req.body;
    if (!title || !expression) {
      return res.status(400).json({ error: "Title and expression are required" });
    }
    const task = addScheduledTask(title, expression, targetAction || "custom_action");
    res.json(task);
  });

  // Dynamic Skills
  app.get("/api/saqr/skills", (_req, res) => {
    res.json(getDynamicSkills());
  });

  app.post("/api/saqr/skills", (req, res) => {
    const { name, description, code, category } = req.body;
    if (!name || !code) {
      return res.status(400).json({ error: "Name and code are required" });
    }
    const skill = registerDynamicSkill(name, description || "", code, category);
    res.json(skill);
  });

  // Python Project Source Code Tree
  app.get("/api/saqr/source-files", (_req, res) => {
    res.json(SAQR_PYTHON_FILES);
  });

  // Simulated Screen OCR Extraction
  app.post("/api/saqr/vision-ocr", (req, res) => {
    const { imageSample } = req.body;
    // Fast mock/sample OCR parse
    const samples: Record<string, string> = {
      terminal_error: "Traceback (most recent call last):\n  File \"app.py\", line 14, in <module>\n    import psutil\nModuleNotFoundError: No module named 'psutil'",
      ide_code: "def calculate_orbit(velocity, mass):\n    G = 6.67430e-11\n    return (G * mass) / (velocity ** 2)",
      system_dialog: "Windows SmartScreen prevented an unrecognized app from starting.\nPublisher: Unknown\nApp: saqr_agent.exe",
      custom: "Captured screen snippet: System memory status normal at 54% RAM utilization."
    };
    const extracted = samples[imageSample] || samples.terminal_error;
    res.json({
      status: "success",
      extractedText: extracted,
      confidence: 0.96,
      suggestedAction: "error_repair_or_run"
    });
  });

  // Simulated Code Execution (Python/JS/PowerShell)
  app.post("/api/saqr/execute-code", (req, res) => {
    const { language, code } = req.body;
    if (!code) {
      return res.status(400).json({ error: "Code is required" });
    }

    if (code.includes("virtul_memory_non_existent") || code.includes("raise Exception")) {
      return res.status(200).json({
        status: "error",
        error: "AttributeError: module 'psutil' has no attribute 'virtul_memory_non_existent'.",
        traceback: "Traceback (most recent call last):\n  File \"<stdin>\", line 3, in <module>\nAttributeError: module 'psutil' has no attribute 'virtul_memory_non_existent'"
      });
    }

    res.json({
      status: "success",
      output: `[Execution complete in 0.04s]\n>>> RAM: 54% | CPU: 28% (4-Cores) | Active Threads: 12\n>>> Output evaluated successfully!`
    });
  });

  // ================= VITE / STATIC MIDDLEWARE =================
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🦅 Saqr Agent Server running on http://localhost:${PORT}`);
  });
}

startServer();
