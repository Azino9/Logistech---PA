import { StorageUnit } from './StorageUnit.js';

/**
 * DeliveryTruck - Represents a delivery truck for shipping packages
 * Inherits from StorageUnit
 */
export class DeliveryTruck extends StorageUnit {
  /**
   * @param {string} truckId - Unique truck identifier
   * @param {number} capacity - Truck capacity
   */
  constructor(truckId, capacity) {
    super(capacity, truckId);
    this.truckId = truckId;
    this.loadedPackages = [];
  }

  /**
   * Load a package onto the truck
   * @param {Package} pkg - Package to load
   * @throws {Error} If truck is full
   */
  loadPackage(pkg) {
    if (!this.canFit(pkg.size)) {
      throw new Error(`Cannot load package ${pkg.trackingId}: insufficient space (need ${pkg.size}, available ${this.availableSpace()})`);
    }
    
    this.occupySpace(pkg.size);
    this.loadedPackages.push(pkg);
    pkg.assignToTruck(this.truckId);
  }

  /**
   * Unload the last loaded package (LIFO - Stack behavior)
   * @returns {Package|null} Unloaded package
   */
  unloadPackage() {
    if (this.loadedPackages.length === 0) {
      return null;
    }
    
    const pkg = this.loadedPackages.pop();
    this.freeSpace(pkg.size);
    return pkg;
  }

  /**
   * Get all loaded packages
   * @returns {Array<Package>}
   */
  getLoadedPackages() {
    return [...this.loadedPackages];
  }

  /**
   * Get number of loaded packages
   * @returns {number}
   */
  getPackageCount() {
    return this.loadedPackages.length;
  }

  /**
   * Check if truck is empty
   * @returns {boolean}
   */
  isEmpty() {
    return this.loadedPackages.length === 0;
  }

  /**
   * Clear all packages (reset truck)
   */
  clearAll() {
    this.loadedPackages = [];
    this.occupiedSpace = 0;
  }

  /**
   * Get truck info
   * @returns {Object}
   */
  getInfo() {
    return {
      truckId: this.truckId,
      capacity: this.capacity,
      occupiedSpace: this.occupiedSpace,
      availableSpace: this.availableSpace(),
      packageCount: this.getPackageCount(),
      utilization: `${this.utilizationPercent().toFixed(2)}%`,
      packages: this.loadedPackages.map(p => p.trackingId)
    };
  }

  toString() {
    return `DeliveryTruck[ID:${this.truckId}, Capacity:${this.capacity}, Loaded:${this.getPackageCount()}, Available:${this.availableSpace()}]`;
  }
}
