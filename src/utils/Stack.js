/**
 * Generic Stack Implementation (LIFO)
 * Used for LoadingDock - last item loaded must be unloaded first
 * Time Complexity: push O(1), pop O(1)
 */
export class Stack {
  constructor() {
    this.items = [];
  }

  /**
   * Add item to the top of the stack
   * @param {*} item - Item to add
   */
  push(item) {
    this.items.push(item);
  }

  /**
   * Remove and return the top item from the stack
   * @returns {*} Top item
   * @throws {Error} If stack is empty
   */
  pop() {
    if (this.isEmpty()) {
      throw new Error('Stack is empty - cannot pop');
    }
    return this.items.pop();
  }

  /**
   * View the top item without removing it
   * @returns {*} Top item or undefined
   */
  peek() {
    return this.items[this.items.length - 1];
  }

  /**
   * Check if stack is empty
   * @returns {boolean}
   */
  isEmpty() {
    return this.items.length === 0;
  }

  /**
   * Get stack size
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
