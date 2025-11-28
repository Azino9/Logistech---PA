import { StorageUnit } from './StorageUnit.js';

/**
 * StorageBin - Represents a physical storage bin in the warehouse
 * Inherits from StorageUnit
 */
export class StorageBin extends StorageUnit {
  /**
   * @param {number} binId - Unique bin identifier
   * @param {number} capacity - Bin capacity
   * @param {string} locationCode - Physical location code (e.g., "A1-B2-C3")
   */
  constructor(binId, capacity, locationCode) {
    super(capacity, `BIN-${binId}`);
    this.binId = binId;
    this.locationCode = locationCode;
    this.currentPackage = null;
  }

  /**
   * Assign a package to this bin
   * @param {Package} pkg - Package to assign
   * @throws {Error} If bin is occupied or package too large
   */
  assignPackage(pkg) {
    if (this.currentPackage) {
      throw new Error(`Bin ${this.binId} is already occupied`);
    }
    if (!this.canFit(pkg.size)) {
      throw new Error(`Package ${pkg.trackingId} (size: ${pkg.size}) too large for bin ${this.binId} (capacity: ${this.capacity})`);
    }
    
    this.occupySpace(pkg.size);
    this.currentPackage = pkg;
  }

  /**
   * Remove package from this bin
   * @returns {Package|null} Removed package
   */
  removePackage() {
    if (!this.currentPackage) {
      return null;
    }
    
    const pkg = this.currentPackage;
    this.freeSpace(pkg.size);
    this.currentPackage = null;
    return pkg;
  }

  /**
   * Check if bin is occupied
   * @returns {boolean}
   */
  isOccupied() {
    return this.currentPackage !== null;
  }

  /**
   * Compare bins by capacity (for Binary Search sorting)
   * @param {StorageBin} other - Other bin
   * @returns {number} -1, 0, or 1
   */
  compareTo(other) {
    return this.capacity - other.capacity;
  }

  /**
   * Get bin info
   * @returns {Object}
   */
  getInfo() {
    return {
      binId: this.binId,
      locationCode: this.locationCode,
      capacity: this.capacity,
      occupiedSpace: this.occupiedSpace,
      availableSpace: this.availableSpace(),
      isOccupied: this.isOccupied(),
      currentPackage: this.currentPackage?.trackingId || null,
      utilization: `${this.utilizationPercent().toFixed(2)}%`
    };
  }

  toString() {
    return `StorageBin[ID:${this.binId}, Location:${this.locationCode}, Capacity:${this.capacity}, Available:${this.availableSpace()}]`;
  }
}
