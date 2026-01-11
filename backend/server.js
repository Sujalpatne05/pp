import express from "express";
import cors from "cors";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;
const DATA_DIR = path.join(__dirname, "data");

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Initialize data directory and files
const initializeDataFiles = async () => {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });

    const dataFiles = [
      "users.json",
      "attendance.json",
      "orders.json",
      "production.json",
      "sales.json",
      "purchases.json",
      "inventory.json",
      "expenses.json",
      "payments.json",
      "payroll.json",
      "outlets.json",
      "parties.json",
      "quotations.json",
      "wastes.json",
      "settings.json",
      "reports.json",
      "accounting.json",
    ];

    for (const file of dataFiles) {
      const filePath = path.join(DATA_DIR, file);
      try {
        await fs.access(filePath);
      } catch {
        await fs.writeFile(
          filePath,
          JSON.stringify(
            { data: [], lastUpdated: new Date().toISOString() },
            null,
            2,
          ),
        );
        console.log(`✓ Created ${file}`);
      }
    }

    console.log("✓ Data files initialized");
  } catch (error) {
    console.error("Error initializing data files:", error);
  }
};

// Helper function to read data from file
const readData = async (filename) => {
  try {
    const filePath = path.join(DATA_DIR, filename);
    const content = await fs.readFile(filePath, "utf-8");
    return JSON.parse(content);
  } catch (error) {
    console.error(`Error reading ${filename}:`, error);
    return { data: [], lastUpdated: new Date().toISOString() };
  }
};

// Helper function to write data to file
const writeData = async (filename, data) => {
  try {
    const filePath = path.join(DATA_DIR, filename);
    const content = {
      data,
      lastUpdated: new Date().toISOString(),
      totalRecords: data.length,
    };
    await fs.writeFile(filePath, JSON.stringify(content, null, 2));
    return true;
  } catch (error) {
    console.error(`Error writing ${filename}:`, error);
    return false;
  }
};

// Helper function to generate unique ID
const generateId = () => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

// Generic CRUD endpoints factory
const createCrudEndpoints = (resource, filename) => {
  // GET all records
  app.get(`/api/${resource}`, async (req, res) => {
    try {
      const result = await readData(filename);
      res.json({
        success: true,
        data: result.data,
        total: result.data.length,
        lastUpdated: result.lastUpdated,
      });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // GET single record by ID
  app.get(`/api/${resource}/:id`, async (req, res) => {
    try {
      const result = await readData(filename);
      const record = result.data.find((item) => item.id === req.params.id);

      if (record) {
        res.json({ success: true, data: record });
      } else {
        res.status(404).json({ success: false, error: "Record not found" });
      }
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // POST - Create new record
  app.post(`/api/${resource}`, async (req, res) => {
    try {
      const result = await readData(filename);
      const newRecord = {
        id: generateId(),
        ...req.body,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      result.data.push(newRecord);
      await writeData(filename, result.data);

      res.status(201).json({
        success: true,
        data: newRecord,
        message: `${resource.slice(0, -1)} created successfully`,
      });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // PUT - Update existing record
  app.put(`/api/${resource}/:id`, async (req, res) => {
    try {
      const result = await readData(filename);
      const index = result.data.findIndex((item) => item.id === req.params.id);

      if (index !== -1) {
        result.data[index] = {
          ...result.data[index],
          ...req.body,
          id: req.params.id,
          updatedAt: new Date().toISOString(),
        };

        await writeData(filename, result.data);

        res.json({
          success: true,
          data: result.data[index],
          message: `${resource.slice(0, -1)} updated successfully`,
        });
      } else {
        res.status(404).json({ success: false, error: "Record not found" });
      }
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  });

  // DELETE - Delete record
  app.delete(`/api/${resource}/:id`, async (req, res) => {
    try {
      const result = await readData(filename);
      const index = result.data.findIndex((item) => item.id === req.params.id);

      if (index !== -1) {
        const deleted = result.data.splice(index, 1)[0];
        await writeData(filename, result.data);

        res.json({
          success: true,
          data: deleted,
          message: `${resource.slice(0, -1)} deleted successfully`,
        });
      } else {
        res.status(404).json({ success: false, error: "Record not found" });
      }
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  });
};

// Create CRUD endpoints for all resources
const resources = [
  { name: "users", file: "users.json" },
  { name: "attendance", file: "attendance.json" },
  { name: "orders", file: "orders.json" },
  { name: "production", file: "production.json" },
  { name: "sales", file: "sales.json" },
  { name: "purchases", file: "purchases.json" },
  { name: "inventory", file: "inventory.json" },
  { name: "expenses", file: "expenses.json" },
  { name: "payments", file: "payments.json" },
  { name: "payroll", file: "payroll.json" },
  { name: "outlets", file: "outlets.json" },
  { name: "parties", file: "parties.json" },
  { name: "quotations", file: "quotations.json" },
  { name: "wastes", file: "wastes.json" },
  { name: "settings", file: "settings.json" },
  { name: "reports", file: "reports.json" },
  { name: "accounting", file: "accounting.json" },
];

resources.forEach((resource) => {
  createCrudEndpoints(resource.name, resource.file);
});

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    status: "healthy",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// Get all data (for viewing everything at once)
app.get("/api/all-data", async (req, res) => {
  try {
    const allData = {};

    for (const resource of resources) {
      allData[resource.name] = await readData(resource.file);
    }

    res.json({
      success: true,
      data: allData,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Export all data as backup
app.get("/api/backup", async (req, res) => {
  try {
    const backup = {};

    for (const resource of resources) {
      backup[resource.name] = await readData(resource.file);
    }

    res.setHeader("Content-Type", "application/json");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=backup-${Date.now()}.json`,
    );
    res.json({
      backup,
      createdAt: new Date().toISOString(),
      version: "1.0.0",
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Clear all data (use with caution!)
app.post("/api/clear-all", async (req, res) => {
  try {
    for (const resource of resources) {
      await writeData(resource.file, []);
    }

    res.json({
      success: true,
      message: "All data cleared successfully",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: "Route not found",
    path: req.url,
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error("Error:", err);
  res.status(500).json({
    success: false,
    error: err.message || "Internal server error",
  });
});

// Start server with port conflict handling
const startServer = async (port = PORT) => {
  await initializeDataFiles();

  const server = app
    .listen(port, () => {
      console.log("\n🚀 ================================");
      console.log(`   Backend Server Running!`);
      console.log("   ================================");
      console.log(`   📡 URL: http://localhost:${port}`);
      console.log(`   📊 API: http://localhost:${port}/api`);
      console.log(`   ❤️  Health: http://localhost:${port}/api/health`);
      console.log(`   📁 Data: ${DATA_DIR}`);
      console.log("   ================================\n");
      console.log("   Available Resources:");
      resources.forEach((resource) => {
        console.log(`   - /api/${resource.name}`);
      });
      console.log("\n   Special Endpoints:");
      console.log("   - GET  /api/all-data (view all data)");
      console.log("   - GET  /api/backup (download backup)");
      console.log("   - POST /api/clear-all (clear all data)");
      console.log("   ================================\n");
    })
    .on("error", (err) => {
      if (err.code === "EADDRINUSE") {
        console.log(`\n⚠️  Port ${port} is already in use.`);
        const newPort = port + 1;
        console.log(`   Trying port ${newPort}...\n`);
        startServer(newPort);
      } else {
        console.error("Server error:", err);
        process.exit(1);
      }
    });
};

startServer();
