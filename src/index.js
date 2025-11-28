import { WarehouseController } from './controllers/WarehouseController.js';
import { Package } from './models/Package.js';
import logger from './utils/Logger.js';

/**
 * Main entry point for LogisTech Warehouse System
 */

console.log('🏭 LogisTech Warehouse System Starting...\n');

try {
  // Initialize the warehouse (Singleton)
  const warehouse = WarehouseController.getInstance();
  
  logger.info('Warehouse system initialized and ready');
  
  // Add some initial bins
  warehouse.addBin(100, 'A1-R1-S1');
  warehouse.addBin(200, 'A1-R2-S1');
  warehouse.addBin(500, 'B1-R1-S1');
  
  // Create sample packages
  const pkg1 = new Package('TEST-001', 50, 'New York, NY', false);
  const pkg2 = new Package('TEST-002', 150, 'Los Angeles, CA', true);
  
  // Process packages
  warehouse.receivePackage(pkg1);
  warehouse.receivePackage(pkg2);
  
  warehouse.processNextPackage();
  warehouse.processNextPackage();
  
  // Display stats
  const stats = warehouse.getStats();
  console.log('\nWarehouse Statistics:');
  console.log(JSON.stringify(stats, null, 2));
  
  console.log('\n✅ System operational - ready to process shipments');
  
} catch (error) {
  logger.error('Fatal error in warehouse system', { error: error.message, stack: error.stack });
  console.error('❌ System startup failed:', error.message);
  process.exit(1);
}
