import express from 'express';
import { WarehouseController } from './controllers/WarehouseController.js';
import { Package } from './models/Package.js';
import logger from './utils/Logger.js';

/**
 * LogisTech REST API Server
 * Production-ready Express.js API for warehouse operations
 * 
 * Endpoints:
 * - POST   /api/packages - Receive new package
 * - POST   /api/packages/process - Process next package from conveyor belt
 * - GET    /api/bins - List all bins
 * - POST   /api/bins - Add new bin
 * - POST   /api/trucks - Create/get truck
 * - POST   /api/trucks/:id/load - Load truck from dock
 * - POST   /api/trucks/:id/optimize - Optimize cargo loading
 * - POST   /api/dock/stage - Stage package for loading
 * - GET    /api/stats - Get warehouse statistics
 * - GET    /api/shipments/:trackingId - Get shipment history
 */

const app = express();
const PORT = process.env.PORT || 9000;

// Middleware
app.use(express.json());

// Request logging middleware
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`, { query: req.query, body: req.body });
  next();
});

// Initialize warehouse (Singleton)
const warehouse = WarehouseController.getInstance();

// ─────────────────────────────────────────────────────────────────────
// PACKAGE MANAGEMENT ENDPOINTS
// ─────────────────────────────────────────────────────────────────────

/**
 * POST /api/packages
 * Receive a new package on the conveyor belt
 * Body: { trackingId, size, destination, isFragile }
 */
app.post('/api/packages', (req, res) => {
  try {
    const { trackingId, size, destination, isFragile = false } = req.body;

    // Validation
    if (!trackingId || !size || !destination) {
      return res.status(400).json({ 
        error: 'Missing required fields: trackingId, size, destination' 
      });
    }

    if (size <= 0) {
      return res.status(400).json({ error: 'Size must be positive' });
    }

    const pkg = new Package(trackingId, size, destination, isFragile);
    warehouse.receivePackage(pkg);

    res.status(201).json({
      success: true,
      message: 'Package received',
      package: pkg.getInfo()
    });
  } catch (error) {
    logger.error('Error receiving package', { error: error.message });
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/packages/process
 * Process the next package from conveyor belt
 * Uses Binary Search to find best-fit bin
 */
app.post('/api/packages/process', (req, res) => {
  try {
    if (warehouse.conveyorBelt.isEmpty()) {
      return res.status(400).json({ 
        error: 'Conveyor belt is empty' 
      });
    }

    const result = warehouse.processNextPackage();

    if (!result) {
      return res.status(500).json({ 
        error: 'Failed to process package' 
      });
    }

    res.json({
      success: true,
      message: 'Package processed',
      package: result.package.getInfo(),
      bin: result.bin.getInfo()
    });
  } catch (error) {
    logger.error('Error processing package', { error: error.message });
    res.status(500).json({ error: error.message });
  }
});

// ─────────────────────────────────────────────────────────────────────
// BIN MANAGEMENT ENDPOINTS
// ─────────────────────────────────────────────────────────────────────

/**
 * GET /api/bins
 * List all storage bins with their status
 */
app.get('/api/bins', (req, res) => {
  try {
    const bins = warehouse.binInventory.map(bin => bin.getInfo());
    res.json({
      success: true,
      count: bins.length,
      bins
    });
  } catch (error) {
    logger.error('Error fetching bins', { error: error.message });
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/bins
 * Add a new storage bin
 * Body: { capacity, locationCode }
 */
app.post('/api/bins', (req, res) => {
  try {
    const { capacity, locationCode } = req.body;

    if (!capacity || !locationCode) {
      return res.status(400).json({ 
        error: 'Missing required fields: capacity, locationCode' 
      });
    }

    if (capacity <= 0) {
      return res.status(400).json({ error: 'Capacity must be positive' });
    }

    const bin = warehouse.addBin(capacity, locationCode);

    res.status(201).json({
      success: true,
      message: 'Bin created',
      bin: bin.getInfo()
    });
  } catch (error) {
    logger.error('Error creating bin', { error: error.message });
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/bins/search
 * Binary Search for best-fit bin (O(log N))
 * Body: { packageSize }
 */
app.post('/api/bins/search', (req, res) => {
  try {
    const { packageSize } = req.body;

    if (!packageSize || packageSize <= 0) {
      return res.status(400).json({ 
        error: 'Valid packageSize required' 
      });
    }

    const bestFit = warehouse.findBestFitBin(packageSize);

    res.json({
      success: true,
      message: 'Best-fit bin found',
      packageSize,
      bestFitBin: bestFit ? bestFit.getInfo() : null,
      algorithm: 'Binary Search O(log N)',
      binCount: warehouse.binInventory.length
    });
  } catch (error) {
    logger.error('Error searching bins', { error: error.message });
    res.status(500).json({ error: error.message });
  }
});

// ─────────────────────────────────────────────────────────────────────
// TRUCK MANAGEMENT ENDPOINTS
// ─────────────────────────────────────────────────────────────────────

/**
 * POST /api/trucks
 * Create or get a delivery truck
 * Body: { truckId, capacity }
 */
app.post('/api/trucks', (req, res) => {
  try {
    const { truckId, capacity = 1000 } = req.body;

    if (!truckId) {
      return res.status(400).json({ error: 'truckId is required' });
    }

    if (capacity <= 0) {
      return res.status(400).json({ error: 'Capacity must be positive' });
    }

    const truck = warehouse.getTruck(truckId, capacity);

    res.status(201).json({
      success: true,
      message: 'Truck ready',
      truck: truck.getInfo()
    });
  } catch (error) {
    logger.error('Error creating truck', { error: error.message });
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/dock/stage
 * Stage a package on the loading dock (Stack LIFO)
 * Body: { trackingId, size, destination, isFragile }
 */
app.post('/api/dock/stage', (req, res) => {
  try {
    const { trackingId, size, destination, isFragile = false } = req.body;

    if (!trackingId || !size || !destination) {
      return res.status(400).json({ 
        error: 'Missing required fields: trackingId, size, destination' 
      });
    }

    const pkg = new Package(trackingId, size, destination, isFragile);
    warehouse.stagePackageForLoading(pkg);

    res.status(201).json({
      success: true,
      message: 'Package staged on dock',
      dockSize: warehouse.loadingDock.size(),
      package: pkg.getInfo()
    });
  } catch (error) {
    logger.error('Error staging package', { error: error.message });
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/trucks/:truckId/load
 * Load packages from dock to truck (LIFO order)
 * Body: { count }
 */
app.post('/api/trucks/:truckId/load', (req, res) => {
  try {
    const { truckId } = req.params;
    const { count = 1 } = req.body;

    if (!warehouse.trucks.has(truckId)) {
      return res.status(404).json({ error: `Truck ${truckId} not found` });
    }

    const loaded = warehouse.loadTruckFromDock(truckId, count);
    const truck = warehouse.trucks.get(truckId);

    res.json({
      success: true,
      message: `Loaded ${loaded.length} packages`,
      truckId,
      loadedPackages: loaded.map(p => p.getInfo()),
      truck: truck.getInfo()
    });
  } catch (error) {
    logger.error(`Error loading truck ${req.params.truckId}`, { error: error.message });
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/trucks/:truckId/optimize
 * Optimize cargo loading using Backtracking algorithm
 * Body: { packages: [{ trackingId, size, destination, isFragile }] }
 */
app.post('/api/trucks/:truckId/optimize', (req, res) => {
  try {
    const { truckId } = req.params;
    const { packages: pkgData } = req.body;

    if (!warehouse.trucks.has(truckId)) {
      return res.status(404).json({ error: `Truck ${truckId} not found` });
    }

    if (!Array.isArray(pkgData) || pkgData.length === 0) {
      return res.status(400).json({ 
        error: 'packages array required with at least one package' 
      });
    }

    // Convert request data to Package objects
    const packages = pkgData.map(p => 
      new Package(p.trackingId, p.size, p.destination, p.isFragile || false)
    );

    const optimized = warehouse.optimizeLoad(truckId, packages);
    const truck = warehouse.trucks.get(truckId);
    const totalSize = warehouse.getTotalSize(optimized);

    res.json({
      success: true,
      message: 'Cargo optimization complete',
      algorithm: 'Backtracking',
      truckId,
      candidateCount: packages.length,
      selectedCount: optimized.length,
      selectedPackages: optimized.map(p => p.getInfo()),
      totalSize,
      capacity: truck.capacity,
      utilization: `${((totalSize / truck.capacity) * 100).toFixed(2)}%`
    });
  } catch (error) {
    logger.error(`Error optimizing cargo for truck ${req.params.truckId}`, { error: error.message });
    res.status(500).json({ error: error.message });
  }
});

// ─────────────────────────────────────────────────────────────────────
// STATISTICS & AUDIT ENDPOINTS
// ─────────────────────────────────────────────────────────────────────

/**
 * GET /api/stats
 * Get comprehensive warehouse statistics
 */
app.get('/api/stats', (req, res) => {
  try {
    const stats = warehouse.getStats();

    res.json({
      success: true,
      timestamp: new Date().toISOString(),
      stats
    });
  } catch (error) {
    logger.error('Error fetching stats', { error: error.message });
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/shipments/:trackingId
 * Get shipment history and audit trail
 */
app.get('/api/shipments/:trackingId', (req, res) => {
  try {
    const { trackingId } = req.params;

    const history = warehouse.db.getShipmentHistory(trackingId);

    if (history.length === 0) {
      return res.status(404).json({ 
        error: `No shipment history found for ${trackingId}` 
      });
    }

    res.json({
      success: true,
      trackingId,
      entryCount: history.length,
      history
    });
  } catch (error) {
    logger.error('Error fetching shipment history', { error: error.message });
    res.status(500).json({ error: error.message });
  }
});

// ─────────────────────────────────────────────────────────────────────
// HEALTH & INFO ENDPOINTS
// ─────────────────────────────────────────────────────────────────────

/**
 * GET /api/health
 * Health check endpoint
 */
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    status: 'healthy',
    service: 'LogisTech Warehouse System',
    timestamp: new Date().toISOString()
  });
});

/**
 * GET /api/info
 * System information and capabilities
 */
app.get('/api/info', (req, res) => {
  res.json({
    success: true,
    service: 'LogisTech Warehouse System',
    version: '1.0.0',
    features: [
      'Singleton Pattern (Single Control Tower)',
      'Binary Search (Best-Fit Bin Selection)',
      'FIFO Queue (Conveyor Belt)',
      'LIFO Stack (Loading Dock)',
      'Backtracking (Cargo Optimization)',
      'SQL Persistence (SQLite)',
      'REST API',
      'Comprehensive Logging'
    ],
    algorithms: {
      binAllocation: 'Binary Search O(log N)',
      cargoOptimization: 'Backtracking',
      packageIngestion: 'FIFO Queue O(1)',
      truckLoading: 'LIFO Stack with Rollback'
    }
  });
});

// ─────────────────────────────────────────────────────────────────────
// ERROR HANDLING
// ─────────────────────────────────────────────────────────────────────

/**
 * 404 Not Found handler
 */
app.use((req, res) => {
  res.status(404).json({
    error: 'Endpoint not found',
    path: req.path,
    method: req.method
  });
});

/**
 * Global error handler
 */
app.use((err, req, res, _next) => {
  logger.error('Unhandled error', { 
    error: err.message, 
    stack: err.stack,
    path: req.path,
    method: req.method
  });

  res.status(500).json({
    error: 'Internal server error',
    message: err.message
  });
});

// ─────────────────────────────────────────────────────────────────────
// START SERVER
// ─────────────────────────────────────────────────────────────────────

const server = app.listen(PORT, () => {
  console.log(`\n🏭 LogisTech Warehouse System API`);
  console.log(`📡 Server running on http://localhost:${PORT}`);
  console.log(`📚 API Documentation: http://localhost:${PORT}/api/info\n`);
  
  logger.info(`Server started on port ${PORT}`);
});

/**
 * Graceful shutdown
 */
process.on('SIGTERM', () => {
  logger.info('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });
});

export default app;
