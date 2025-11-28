/**
 * Abstract base class for all storage units (Bins & Trucks)
 * Implements Open/Closed Principle - open for extension, closed for modification
 */
export class StorageUnit {
  /**
   * @param {number} capacity - Maximum storage capacity
   * @param {string} identifier - Unique identifier
   */
  constructor(capacity, identifier) {
    if (new.target === StorageUnit) {
      throw new Error('Cannot instantiate abstract class StorageUnit');
    }
    this.capacity = capacity;
    this.identifier = identifier;
    this.occupiedSpace = 0;
  }

  /**
   * Occupy space in this storage unit
   * @param {number} amount - Amount of space to occupy
   * @throws {Error} If insufficient space
   */
  occupySpace(amount) {
    if (amount <= 0) {
      throw new Error('Amount must be positive');
    }
    if (this.occupiedSpace + amount > this.capacity) {
      throw new Error(`Insufficient space: need ${amount}, available ${this.availableSpace()}`);
    }
    this.occupiedSpace += amount;
  }

  /**
   * Free space in this storage unit
   * @param {number} amount - Amount of space to free
   */
  freeSpace(amount) {
    if (amount <= 0) {
      throw new Error('Amount must be positive');
    }
    this.occupiedSpace = Math.max(0, this.occupiedSpace - amount);
  }

  /**
   * Get available space
   * @returns {number}
   */
  availableSpace() {
    return this.capacity - this.occupiedSpace;
  }

  /**
   * Check if unit can fit an item
   * @param {number} size - Item size
   * @returns {boolean}
   */
  canFit(size) {
    return this.availableSpace() >= size;
  }

  /**
   * Get utilization percentage
   * @returns {number}
   */
  utilizationPercent() {
    return (this.occupiedSpace / this.capacity) * 100;
  }
}
