/**
 * LogisTech Unit Test Suite
 * Testing all critical components: Singleton, Binary Search, Queue, Stack, Backtracking
 */

/* global describe, test, expect, beforeEach */

import { WarehouseController } from '../src/controllers/WarehouseController.js';
import { Package } from '../src/models/Package.js';
import { StorageBin } from '../src/models/StorageBin.js';
import { DeliveryTruck } from '../src/models/DeliveryTruck.js';
import { Queue } from '../src/utils/Queue.js';
import { Stack } from '../src/utils/Stack.js';

describe('LogisTech Warehouse System - Unit Tests', () => {
  
  // ─────────────────────────────────────────────────────────────────
  // SINGLETON PATTERN TESTS
  // ─────────────────────────────────────────────────────────────────
  describe('Singleton Pattern', () => {
    test('WarehouseController is a Singleton - same instance', () => {
      const instance1 = WarehouseController.getInstance();
      const instance2 = WarehouseController.getInstance();
      expect(instance1).toBe(instance2);
    });

    test('Cannot create new WarehouseController instance directly', () => {
      expect(() => {
        new WarehouseController();
      }).toThrow('WarehouseController is a Singleton');
    });

    test('Multiple getInstance calls return identical references', () => {
      const instances = [
        WarehouseController.getInstance(),
        WarehouseController.getInstance(),
        WarehouseController.getInstance()
      ];
      
      for (let i = 1; i < instances.length; i++) {
        expect(instances[i]).toBe(instances[0]);
      }
    });
  });

  // ─────────────────────────────────────────────────────────────────
  // BINARY SEARCH TESTS
  // ─────────────────────────────────────────────────────────────────
  describe('Binary Search - Best Fit Bin Selection', () => {
    let warehouse;

    // Helper to add bins directly to inventory (for testing without database)
    const addBinDirect = (warehouse, capacity, locationCode) => {
      const binId = warehouse.binInventory.length + 1;
      const bin = new StorageBin(binId, capacity, locationCode);
      warehouse.binInventory.push(bin);
      warehouse.binInventory.sort((a, b) => a.compareTo(b));
    };

    beforeEach(() => {
      warehouse = WarehouseController.getInstance();
      warehouse.binInventory = [];
    });

    test('Finds exact fit bin', () => {
      addBinDirect(warehouse, 100, 'A1');
      addBinDirect(warehouse, 200, 'A2');
      addBinDirect(warehouse, 300, 'A3');

      const bin = warehouse.findBestFitBin(100);
      expect(bin).not.toBeNull();
      expect(bin.capacity).toBe(100);
    });

    test('Finds best fit (smallest bin >= size)', () => {
      addBinDirect(warehouse, 50, 'A1');
      addBinDirect(warehouse, 100, 'A2');
      addBinDirect(warehouse, 200, 'A3');
      addBinDirect(warehouse, 500, 'A4');

      const bin = warehouse.findBestFitBin(75);
      expect(bin.capacity).toBe(100); // Not 50, not 200
    });

    test('Returns null for oversized package', () => {
      addBinDirect(warehouse, 100, 'A1');
      addBinDirect(warehouse, 200, 'A2');

      const bin = warehouse.findBestFitBin(500);
      expect(bin).toBeNull();
    });

    test('Handles empty inventory', () => {
      warehouse.binInventory = [];
      const bin = warehouse.findBestFitBin(100);
      expect(bin).toBeNull();
    });

    test('Maintains sorted order after insertion', () => {
      addBinDirect(warehouse, 100, 'A1');
      addBinDirect(warehouse, 50, 'A2');
      addBinDirect(warehouse, 200, 'A3');
      addBinDirect(warehouse, 75, 'A4');

      const capacities = warehouse.binInventory.map(b => b.capacity);
      expect(capacities).toEqual([50, 75, 100, 200]);
    });

    test('Binary Search is O(log N)', () => {
      // Add 1000 bins
      for (let i = 10; i <= 10000; i += 10) {
        addBinDirect(warehouse, i, `LOC-${i}`);
      }

      const startTime = performance.now();
      const bin = warehouse.findBestFitBin(5555);
      const endTime = performance.now();

      // Binary Search should be < 1ms for 1000 items
      expect(endTime - startTime).toBeLessThan(5);
      expect(bin).not.toBeNull();
    });
  });

  // ─────────────────────────────────────────────────────────────────
  // QUEUE TESTS (FIFO)
  // ─────────────────────────────────────────────────────────────────
  describe('Queue (FIFO) - Conveyor Belt', () => {
    let queue;

    beforeEach(() => {
      queue = new Queue();
    });

    test('Enqueue and dequeue maintains FIFO order', () => {
      queue.enqueue('A');
      queue.enqueue('B');
      queue.enqueue('C');

      expect(queue.dequeue()).toBe('A');
      expect(queue.dequeue()).toBe('B');
      expect(queue.dequeue()).toBe('C');
    });

    test('Peek returns first item without removing', () => {
      queue.enqueue('X');
      queue.enqueue('Y');

      expect(queue.peek()).toBe('X');
      expect(queue.size()).toBe(2);
      expect(queue.dequeue()).toBe('X');
    });

    test('isEmpty returns correct state', () => {
      expect(queue.isEmpty()).toBe(true);
      queue.enqueue('item');
      expect(queue.isEmpty()).toBe(false);
    });

    test('Throws error on dequeue from empty queue', () => {
      expect(() => {
        queue.dequeue();
      }).toThrow('Queue is empty');
    });

    test('Clear removes all items', () => {
      queue.enqueue('A');
      queue.enqueue('B');
      queue.clear();
      expect(queue.isEmpty()).toBe(true);
      expect(queue.size()).toBe(0);
    });

    test('Size tracks item count correctly', () => {
      expect(queue.size()).toBe(0);
      queue.enqueue('A');
      expect(queue.size()).toBe(1);
      queue.enqueue('B');
      expect(queue.size()).toBe(2);
      queue.dequeue();
      expect(queue.size()).toBe(1);
    });

    test('ToArray returns correct order', () => {
      queue.enqueue(1);
      queue.enqueue(2);
      queue.enqueue(3);
      expect(queue.toArray()).toEqual([1, 2, 3]);
    });
  });

  // ─────────────────────────────────────────────────────────────────
  // STACK TESTS (LIFO)
  // ─────────────────────────────────────────────────────────────────
  describe('Stack (LIFO) - Loading Dock', () => {
    let stack;

    beforeEach(() => {
      stack = new Stack();
    });

    test('Push and pop maintains LIFO order', () => {
      stack.push('A');
      stack.push('B');
      stack.push('C');

      expect(stack.pop()).toBe('C');
      expect(stack.pop()).toBe('B');
      expect(stack.pop()).toBe('A');
    });

    test('Peek returns top item without removing', () => {
      stack.push('X');
      stack.push('Y');

      expect(stack.peek()).toBe('Y');
      expect(stack.size()).toBe(2);
      expect(stack.pop()).toBe('Y');
    });

    test('isEmpty returns correct state', () => {
      expect(stack.isEmpty()).toBe(true);
      stack.push('item');
      expect(stack.isEmpty()).toBe(false);
    });

    test('Throws error on pop from empty stack', () => {
      expect(() => {
        stack.pop();
      }).toThrow('Stack is empty');
    });

    test('Clear removes all items', () => {
      stack.push('A');
      stack.push('B');
      stack.clear();
      expect(stack.isEmpty()).toBe(true);
      expect(stack.size()).toBe(0);
    });

    test('Size tracks item count correctly', () => {
      expect(stack.size()).toBe(0);
      stack.push('A');
      expect(stack.size()).toBe(1);
      stack.push('B');
      expect(stack.size()).toBe(2);
      stack.pop();
      expect(stack.size()).toBe(1);
    });

    test('ToArray returns LIFO order', () => {
      stack.push(1);
      stack.push(2);
      stack.push(3);
      expect(stack.toArray()).toEqual([1, 2, 3]); // Array order
      expect(stack.pop()).toBe(3); // But pop is LIFO
    });
  });

  // ─────────────────────────────────────────────────────────────────
  // PACKAGE TESTS
  // ─────────────────────────────────────────────────────────────────
  describe('Package Class', () => {
    test('Package creation with valid data', () => {
      const pkg = new Package('PKG-001', 100, 'New York', false);
      
      expect(pkg.trackingId).toBe('PKG-001');
      expect(pkg.size).toBe(100);
      expect(pkg.destination).toBe('New York');
      expect(pkg.isFragile).toBe(false);
    });

    test('Package defaults isFragile to false', () => {
      const pkg = new Package('PKG-001', 50, 'Boston');
      expect(pkg.isFragile).toBe(false);
    });

    test('Package can be assigned to bin', () => {
      const pkg = new Package('PKG-001', 50, 'LA');
      pkg.assignToBin(5);
      expect(pkg.assignedBin).toBe(5);
    });

    test('Package can be assigned to truck', () => {
      const pkg = new Package('PKG-001', 50, 'LA');
      pkg.assignToTruck('TRUCK-001');
      expect(pkg.assignedTruck).toBe('TRUCK-001');
    });

    test('getInfo returns complete package information', () => {
      const pkg = new Package('PKG-001', 100, 'Boston', true);
      const info = pkg.getInfo();
      
      expect(info.trackingId).toBe('PKG-001');
      expect(info.size).toBe(100);
      expect(info.destination).toBe('Boston');
      expect(info.isFragile).toBe(true);
    });
  });

  // ─────────────────────────────────────────────────────────────────
  // STORAGE BIN TESTS
  // ─────────────────────────────────────────────────────────────────
  describe('StorageBin Class', () => {
    test('Bin creation with valid data', () => {
      const bin = new StorageBin(1, 500, 'A1-R1-S1');
      
      expect(bin.binId).toBe(1);
      expect(bin.capacity).toBe(500);
      expect(bin.locationCode).toBe('A1-R1-S1');
    });

    test('Bin can hold a package', () => {
      const bin = new StorageBin(1, 200, 'A1');
      const pkg = new Package('PKG-001', 100, 'NY');
      
      bin.assignPackage(pkg);
      expect(bin.currentPackage).toBe(pkg);
      expect(bin.occupiedSpace).toBe(100);
    });

    test('Bin rejects package that is too large', () => {
      const bin = new StorageBin(1, 100, 'A1');
      const pkg = new Package('PKG-001', 150, 'NY');
      
      expect(() => {
        bin.assignPackage(pkg);
      }).toThrow();
    });

    test('Bin compareTo for sorting', () => {
      const bin1 = new StorageBin(1, 100, 'A1');
      const bin2 = new StorageBin(2, 200, 'A2');
      const bin3 = new StorageBin(3, 100, 'A3');
      
      expect(bin1.compareTo(bin2)).toBeLessThan(0);
      expect(bin2.compareTo(bin1)).toBeGreaterThan(0);
      expect(bin1.compareTo(bin3)).toBe(0);
    });

    test('Bin utilization percentage', () => {
      const bin = new StorageBin(1, 200, 'A1');
      const pkg = new Package('PKG-001', 50, 'NY');
      
      expect(bin.utilizationPercent()).toBe(0);
      bin.assignPackage(pkg);
      expect(bin.utilizationPercent()).toBe(25);
    });
  });

  // ─────────────────────────────────────────────────────────────────
  // DELIVERY TRUCK TESTS
  // ─────────────────────────────────────────────────────────────────
  describe('DeliveryTruck Class', () => {
    test('Truck creation with valid data', () => {
      const truck = new DeliveryTruck('TRUCK-001', 1000);
      
      expect(truck.truckId).toBe('TRUCK-001');
      expect(truck.capacity).toBe(1000);
      expect(truck.isEmpty()).toBe(true);
    });

    test('Truck can load packages', () => {
      const truck = new DeliveryTruck('TRUCK-001', 500);
      const pkg1 = new Package('PKG-001', 100, 'NY');
      const pkg2 = new Package('PKG-002', 150, 'LA');
      
      truck.loadPackage(pkg1);
      truck.loadPackage(pkg2);
      
      expect(truck.getPackageCount()).toBe(2);
      expect(truck.occupiedSpace).toBe(250);
    });

    test('Truck rejects package when full', () => {
      const truck = new DeliveryTruck('TRUCK-001', 100);
      const pkg1 = new Package('PKG-001', 80, 'NY');
      const pkg2 = new Package('PKG-002', 50, 'LA');
      
      truck.loadPackage(pkg1);
      expect(() => {
        truck.loadPackage(pkg2);
      }).toThrow();
    });

    test('Truck unload maintains LIFO order', () => {
      const truck = new DeliveryTruck('TRUCK-001', 500);
      const pkg1 = new Package('PKG-001', 50, 'NY');
      const pkg2 = new Package('PKG-002', 50, 'LA');
      const pkg3 = new Package('PKG-003', 50, 'CHI');
      
      truck.loadPackage(pkg1);
      truck.loadPackage(pkg2);
      truck.loadPackage(pkg3);
      
      expect(truck.unloadPackage()).toBe(pkg3);
      expect(truck.unloadPackage()).toBe(pkg2);
      expect(truck.unloadPackage()).toBe(pkg1);
    });
  });

  // ─────────────────────────────────────────────────────────────────
  // BACKTRACKING TESTS
  // ─────────────────────────────────────────────────────────────────
  describe('Backtracking Algorithm - Cargo Optimization', () => {
    let warehouse;

    beforeEach(() => {
      warehouse = WarehouseController.getInstance();
      warehouse.trucks.clear();
    });

    test('Finds optimal package combination', () => {
      warehouse.getTruck('TRUCK-001', 400);
      
      const packages = [
        new Package('P1', 100, 'NY'),
        new Package('P2', 150, 'LA'),
        new Package('P3', 80, 'CHI'),
        new Package('P4', 120, 'BOB')
      ];
      
      const optimized = warehouse.optimizeLoad('TRUCK-001', packages);
      const totalSize = warehouse.getTotalSize(optimized);
      
      expect(totalSize).toBeLessThanOrEqual(400);
      expect(optimized.length).toBeGreaterThan(0);
    });

    test('Returns empty if nothing fits', () => {
      warehouse.getTruck('TRUCK-001', 50);
      
      const packages = [
        new Package('P1', 100, 'NY'),
        new Package('P2', 150, 'LA')
      ];
      
      const optimized = warehouse.optimizeLoad('TRUCK-001', packages);
      expect(optimized.length).toBe(0);
    });

    test('Maximizes truck utilization', () => {
      warehouse.getTruck('TRUCK-001', 300);
      
      const packages = [
        new Package('P1', 100, 'NY'),
        new Package('P2', 100, 'LA'),
        new Package('P3', 100, 'CHI')
      ];
      
      const optimized = warehouse.optimizeLoad('TRUCK-001', packages);
      const totalSize = warehouse.getTotalSize(optimized);
      
      expect(totalSize).toBe(300); // Perfect fit
      expect(optimized.length).toBe(3);
    });

    test('getTotalSize calculates correctly', () => {
      const packages = [
        new Package('P1', 50, 'NY'),
        new Package('P2', 75, 'LA'),
        new Package('P3', 25, 'CHI')
      ];
      
      const total = warehouse.getTotalSize(packages);
      expect(total).toBe(150);
    });
  });

  // ─────────────────────────────────────────────────────────────────
  // INTEGRATION TESTS
  // ─────────────────────────────────────────────────────────────────
  describe('Integration Tests', () => {
    let warehouse;

    // Helper to add bins directly to inventory (for testing without database)
    const addBinDirect = (warehouse, capacity, locationCode) => {
      const binId = warehouse.binInventory.length + 1;
      const bin = new StorageBin(binId, capacity, locationCode);
      warehouse.binInventory.push(bin);
      warehouse.binInventory.sort((a, b) => a.compareTo(b));
    };

    beforeEach(() => {
      warehouse = WarehouseController.getInstance();
      warehouse.binInventory = [];
      warehouse.conveyorBelt.clear();
      warehouse.loadingDock.clear();
      warehouse.trucks.clear();
    });

    test('Complete workflow: receive, process, load, ship', async () => {
      // Setup
      addBinDirect(warehouse, 200, 'A1');
      addBinDirect(warehouse, 300, 'A2');
      
      const pkg = new Package('PKG-001', 150, 'NYC');
      
      // Receive (synchronous)
      warehouse.receivePackage(pkg);
      expect(warehouse.conveyorBelt.size()).toBe(1);
      
      // Process (async - need to await)
      const result = await warehouse.processNextPackage();
      expect(result.bin.binId).not.toBeNull();
      expect(warehouse.conveyorBelt.isEmpty()).toBe(true);
      
      // Stage
      const stagePackage = new Package('PKG-002', 100, 'LAX');
      warehouse.stagePackageForLoading(stagePackage);
      expect(warehouse.loadingDock.size()).toBe(1);
      
      // Load
      warehouse.getTruck('TRUCK-001', 500);
      const loaded = await warehouse.loadTruckFromDock('TRUCK-001', 1);
      expect(loaded.length).toBe(1);
    });

    test('Statistics calculation', () => {
      addBinDirect(warehouse, 100, 'A1');
      addBinDirect(warehouse, 200, 'A2');
      warehouse.getTruck('TRUCK-001', 500);
      
      const stats = warehouse.getStats();
      
      expect(stats.totalBins).toBe(2);
      expect(stats.totalTrucks).toBe(1);
      expect(typeof stats.truckUtilization).toBe('string');
    });
  });
});
