/**
 * Generic Queue Implementation (FIFO)
 * Used for ConveyorBelt - packages arrive and are processed in order
 * Time Complexity: enqueue O(1), dequeue O(1)
 */
export class Queue {
  constructor() {
    this.items = [];
  }

  /**
   * Add item to the end of the queue
   * @param {*} item - Item to add
   */
  enqueue(item) {
    this.items.push(item);
  }

  /**
   * Remove and return the first item in the queue
   * @returns {*} First item in queue
   * @throws {Error} If queue is empty
   */
  dequeue() {
    if (this.isEmpty()) {
      throw new Error('Queue is empty - cannot dequeue');
    }
    return this.items.shift();
  }

  /**
   * View the first item without removing it
   * @returns {*} First item or undefined
   */
  peek() {
    return this.items[0];
  }

  /**
   * Check if queue is empty
   * @returns {boolean}
   */
  isEmpty() {
    return this.items.length === 0;
  }

  /**
   * Get queue size
   * @returns {number}
   */
  size() {
    return this.items.length;
  }

  /**
   * Clear all items
   */
  clear() {
    this.items = [];
  }

  /**
   * Get array representation
   * @returns {Array}
   */
  toArray() {
    return [...this.items];
  }
}
