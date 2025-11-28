import { Queue } from '../utils/Queue.js';
import { Stack } from '../utils/Stack.js';
import { StorageBin } from '../models/StorageBin.js';
import { DeliveryTruck } from '../models/DeliveryTruck.js';
import { DatabaseService } from '../services/DatabaseService.js';
import logger from '../utils/Logger.js';

/**
 * WarehouseController (LogiMaster) - Central Control Tower
 * Implements Singleton Pattern - ensures only ONE instance exists
 * Manages all warehouse operations: bin allocation, truck loading, tracking
 */
export class WarehouseController {
  static #instance = null;

  /**
   * Private constructor (Singleton pattern)
   */
  constructor() {
    if (WarehouseController.#instance) {
      throw new Error('WarehouseController is a Singleton! Use getInstance() instead.');
    }

    // Core data structures
    this.binInventory = []; // Sorted array of StorageBins for Binary Search
    this.conveyorBelt = new Queue(); // FIFO - incoming packages
    this.loadingDock = new Stack(); // LIFO - staging area for truck loading
    this.trucks = new Map(); // truckId -> DeliveryTruck
    
    // Database connection
    this.db = DatabaseService.getInstance();
    
    logger.info('WarehouseController initialized (Singleton)');
    WarehouseController.#instance = this;
  }

  /**
   * Get singleton instance and initialize asynchronously
   * @returns {WarehouseController}
   */
  static getInstance() {
    if (!WarehouseController.#instance) {
      WarehouseController.#instance = new WarehouseController();
    }
    return WarehouseController.#instance;
  }

  /**
   * Initialize bins from database (call this after getInstance)
   * @returns {Promise<void>}
   */
  async initialize() {
    await this.db.initializeSchemaAsync();
    await this.loadBinsFromDatabase();
  }

  /**
   * Load bin configuration from database on startup
   * @returns {Promise<void>}
   */
  async loadBinsFromDatabase() {
    try {
      const binData = await this.db.loadBins();
      this.binInventory = binData.map(data => 
        new StorageBin(data.bin_id, data.capacity, data.location_code)
      );
      
      // CRITICAL: Sort bins by capacity for Binary Search
      this.binInventory.sort((a, b) => a.compareTo(b));
      
      logger.info(`Loaded ${this.binInventory.length} bins from database`);
    } catch (error) {
      logger.error('Failed to load bins from database', { error: error.message });
      throw error;
    }
  }

  /**
   * Add a new storage bin
   * @param {number} capacity - Bin capacity
   * @param {string} locationCode - Physical location
   * @returns {Promise<StorageBin>}
   */
  async addBin(capacity, locationCode) {
    try {
      const binId = await this.db.insertBin(capacity, locationCode);
      const bin = new StorageBin(binId, capacity, locationCode);
      
      // Insert in sorted position (maintain Binary Search invariant)
      const insertIndex = this.findInsertPosition(capacity);
      this.binInventory.splice(insertIndex, 0, bin);
      
      logger.info(`Added bin ${binId} with capacity ${capacity} at ${locationCode}`);
      return bin;
    } catch (error) {
      logger.error('Failed to add bin', { capacity, locationCode, error: error.message });
      throw error;
    }
  }

  /**
   * Find insertion position to maintain sorted order
   * @param {number} capacity - Bin capacity
   * @returns {number} Insert index
   */
  findInsertPosition(capacity) {
    let left = 0;
    let right = this.binInventory.length;
    
    while (left < right) {
      const mid = Math.floor((left + right) / 2);
      if (this.binInventory[mid].capacity < capacity) {
        left = mid + 1;
      } else {
        right = mid;
      }
    }
    
    return left;
  }

  /**
   * MODULE A: Binary Search - Best Fit Bin Selector
   * O(log N) time complexity - finds smallest bin that fits package
   * @param {number} packageSize - Size of package
   * @returns {StorageBin|null} Best fit bin or null
   */
  findBestFitBin(packageSize) {
    if (this.binInventory.length === 0) {
      return null;
    }

    let left = 0;
    let right = this.binInventory.length - 1;
    let bestFit = null;

    // Binary Search for smallest bin >= packageSize
    while (left <= right) {
      const mid = Math.floor((left + right) / 2);
      const bin = this.binInventory[mid];

      if (bin.capacity >= packageSize && !bin.isOccupied()) {
        bestFit = bin;
        right = mid - 1; // Search for even smaller bin
      } else if (bin.capacity < packageSize) {
        left = mid + 1;
      } else {
        right = mid - 1;
      }
    }

    // If best fit is occupied, find next available
    if (bestFit && bestFit.isOccupied()) {
      const startIndex = this.binInventory.indexOf(bestFit);
      for (let i = startIndex; i < this.binInventory.length; i++) {
        if (this.binInventory[i].capacity >= packageSize && !this.binInventory[i].isOccupied()) {
          return this.binInventory[i];
        }
      }
      return null;
    }

    return bestFit;
  }

  /**
   * Add package to conveyor belt (FIFO queue)
   * @param {Package} pkg - Incoming package
   * @returns {Promise<void>}
   */
  async receivePackage(pkg) {
    try {
      this.conveyorBelt.enqueue(pkg);
      await this.db.logShipment(pkg.trackingId, null, null, 'RECEIVED', 'Package arrived on conveyor belt');
      logger.info(`Package ${pkg.trackingId} received on conveyor belt`);
    } catch (error) {
      logger.error(`Failed to receive package ${pkg.trackingId}`, { error: error.message });
      throw error;
    }
  }
  /**
   * Process next package from conveyor belt and allocate to bin
   * @returns {Promise<Object|null>} Result with package and bin info
   */
  async processNextPackage() {
    if (this.conveyorBelt.isEmpty()) {
      logger.warn('Conveyor belt is empty');
      return null;
    }

    try {
      // FIFO: Process packages in arrival order
      const pkg = this.conveyorBelt.dequeue();
      const bin = this.findBestFitBin(pkg.size);

      if (!bin) {
        logger.error(`No suitable bin for package ${pkg.trackingId} (size: ${pkg.size})`);
        throw new Error(`No suitable bin available for package ${pkg.trackingId}`);
      }

      // Atomic transaction: assign package and update database
      await this.db.executeTransaction(async () => {
        bin.assignPackage(pkg);
        pkg.assignToBin(bin.binId);
        await this.db.updateBinOccupation(bin.binId, true, pkg.trackingId);
        await this.db.logShipment(pkg.trackingId, bin.binId, null, 'STORED', `Assigned to bin ${bin.binId}`);
      });

      logger.info(`Package ${pkg.trackingId} stored in bin ${bin.binId}`);
      return { package: pkg, bin };
    } catch (error) {
      logger.error('Failed to process package', { error: error.message });
      throw error;
    }
  }

  /**
   * Create or get a delivery truck
   * @param {string} truckId - Truck identifier
   * @param {number} capacity - Truck capacity
   * @returns {DeliveryTruck}
   */
  getTruck(truckId, capacity = 1000) {
    if (!this.trucks.has(truckId)) {
      const truck = new DeliveryTruck(truckId, capacity);
      this.trucks.set(truckId, truck);
      logger.info(`Created truck ${truckId} with capacity ${capacity}`);
    }
    return this.trucks.get(truckId);
  }

  /**
   * Load package onto loading dock (Stack - LIFO)
   * @param {Package} pkg - Package to stage
   */
  stagePackageForLoading(pkg) {
    this.loadingDock.push(pkg);
    logger.info(`Package ${pkg.trackingId} staged on loading dock`);
  }

  /**
   * Load truck from loading dock (LIFO - last staged, first loaded)
   * @param {string} truckId - Truck identifier
   * @param {number} count - Number of packages to load
   * @returns {Promise<Array<Package>>} Loaded packages
   */
  async loadTruckFromDock(truckId, count = 1) {
    const truck = this.trucks.get(truckId);
    if (!truck) {
      throw new Error(`Truck ${truckId} not found`);
    }

    const loaded = [];
    
    try {
      for (let i = 0; i < count && !this.loadingDock.isEmpty(); i++) {
        const pkg = this.loadingDock.pop(); // LIFO
        truck.loadPackage(pkg);
        
        await this.db.logShipment(pkg.trackingId, null, truckId, 'LOADED', `Loaded onto truck ${truckId}`);
        loaded.push(pkg);
        logger.info(`Package ${pkg.trackingId} loaded onto truck ${truckId}`);
      }
      
      return loaded;
    } catch (error) {
      // Rollback: unload packages if error occurs
      logger.error(`Error loading truck ${truckId}, initiating rollback`, { error: error.message });
      await this.rollbackLoad(truck, loaded);
      throw error;
    }
  }

  /**
   * Rollback truck loading (unload packages back to dock)
   * @param {DeliveryTruck} truck - Truck to unload
   * @param {Array<Package>} packages - Packages to return
   * @returns {Promise<void>}
   */
  async rollbackLoad(truck, packages) {
    logger.warn(`Rolling back load for truck ${truck.truckId}`);
    
    for (const pkg of packages.reverse()) {
      try {
        truck.unloadPackage();
        this.loadingDock.push(pkg);
        await this.db.logShipment(pkg.trackingId, null, truck.truckId, 'ROLLBACK', 'Unloaded due to error');
        logger.info(`Package ${pkg.trackingId} unloaded (rollback)`);
      } catch (error) {
        logger.error(`Failed to rollback package ${pkg.trackingId}`, { error: error.message });
      }
    }
  }

  /**
   * MODULE B: Backtracking - Optimal Cargo Loader
   * Recursively tries to fit packages into truck capacity
   * @param {Array<Package>} packages - Packages to load
   * @param {number} capacity - Remaining truck capacity
   * @param {number} index - Current package index
   * @param {Array<Package>} current - Current selection
   * @param {Array<Package>} best - Best selection found
   * @returns {boolean} True if packages fit
   */
  backtrackLoad(packages, capacity, index = 0, current = [], best = []) {
    // Base case: tried all packages
    if (index === packages.length) {
      if (current.length > best.length || 
          (current.length === best.length && this.getTotalSize(current) > this.getTotalSize(best))) {
        best.length = 0;
        best.push(...current);
      }
      return true;
    }

    const pkg = packages[index];

    // Try including this package
    if (pkg.size <= capacity) {
      current.push(pkg);
      this.backtrackLoad(packages, capacity - pkg.size, index + 1, current, best);
      current.pop(); // Backtrack
    }

    // Try excluding this package
    this.backtrackLoad(packages, capacity, index + 1, current, best);

    return best.length > 0;
  }

  /**
   * Calculate total size of packages
   * @param {Array<Package>} packages - Packages
   * @returns {number} Total size
   */
  getTotalSize(packages) {
    return packages.reduce((sum, pkg) => sum + pkg.size, 0);
  }

  /**
   * Optimize truck loading using backtracking
   * @param {string} truckId - Truck identifier
   * @param {Array<Package>} packages - Candidate packages
   * @returns {Array<Package>} Optimally selected packages
   */
  optimizeLoad(truckId, packages) {
    const truck = this.trucks.get(truckId);
    if (!truck) {
      throw new Error(`Truck ${truckId} not found`);
    }

    const bestSelection = [];
    const capacity = truck.availableSpace();
    
    logger.info(`Optimizing load for truck ${truckId} with ${capacity} units available`);
    
    const canFit = this.backtrackLoad(packages, capacity, 0, [], bestSelection);
    
    if (!canFit || bestSelection.length === 0) {
      logger.warn(`No valid combination found for truck ${truckId}`);
      return [];
    }

    logger.info(`Optimized selection: ${bestSelection.length} packages, total size: ${this.getTotalSize(bestSelection)}`);
    return bestSelection;
  }

  /**
   * Get warehouse statistics
   * @returns {Object} Stats object
   */
  getStats() {
    const occupiedBins = this.binInventory.filter(bin => bin.isOccupied()).length;
    const totalTruckCapacity = Array.from(this.trucks.values()).reduce((sum, truck) => sum + truck.capacity, 0);
    const usedTruckCapacity = Array.from(this.trucks.values()).reduce((sum, truck) => sum + truck.occupiedSpace, 0);

    return {
      totalBins: this.binInventory.length,
      occupiedBins,
      availableBins: this.binInventory.length - occupiedBins,
      conveyorQueueSize: this.conveyorBelt.size(),
      loadingDockSize: this.loadingDock.size(),
      totalTrucks: this.trucks.size,
      totalTruckCapacity,
      usedTruckCapacity,
      truckUtilization: totalTruckCapacity > 0 ? `${((usedTruckCapacity / totalTruckCapacity) * 100).toFixed(2)}%` : '0%'
    };
  }
}
