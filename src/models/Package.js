/**
 * Package - Represents an incoming package that needs storage/shipping
 */
export class Package {
  /**
   * @param {string} trackingId - Unique tracking identifier
   * @param {number} size - Package size in units
   * @param {string} destination - Destination address/code
   * @param {boolean} isFragile - Whether package is fragile
   */
  constructor(trackingId, size, destination, isFragile = false) {
    this.trackingId = trackingId;
    this.size = size;
    this.destination = destination;
    this.isFragile = isFragile;
    this.arrivalTime = new Date();
    this.assignedBin = null;
    this.assignedTruck = null;
  }

  /**
   * Assign this package to a bin
   * @param {number} binId - Bin ID
   */
  assignToBin(binId) {
    this.assignedBin = binId;
  }

  /**
   * Assign this package to a truck
   * @param {string} truckId - Truck ID
   */
  assignToTruck(truckId) {
    this.assignedTruck = truckId;
  }

  /**
   * Get package info
   * @returns {Object}
   */
  getInfo() {
    return {
      trackingId: this.trackingId,
      size: this.size,
      destination: this.destination,
      isFragile: this.isFragile,
      arrivalTime: this.arrivalTime.toISOString(),
      assignedBin: this.assignedBin,
      assignedTruck: this.assignedTruck
    };
  }

  toString() {
    return `Package[ID:${this.trackingId}, Size:${this.size}, Dest:${this.destination}, Fragile:${this.isFragile}]`;
  }
}
