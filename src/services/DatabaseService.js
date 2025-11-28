import sqlite3 from 'sqlite3';
import logger from '../utils/Logger.js';
import path from 'path';

/**
 * Database service for SQL persistence
 * Implements connection management and schema initialization (Singleton)
 */
export class DatabaseService {
  static #instance = null;

  /**
   * Private constructor (Singleton pattern)
   * @param {string} dbPath - Path to database file
   */
  constructor(dbPath = 'warehouse.db') {
    if (DatabaseService.#instance) {
      return DatabaseService.#instance;
    }

    const fullPath = path.resolve(dbPath);
    this.db = new sqlite3.Database(fullPath, (err) => {
      if (err) {
        logger.error('Failed to open database', { error: err.message });
      } else {
        logger.info(`Database initialized at ${fullPath}`);
      }
    });
    
    DatabaseService.#instance = this;
  }

  /**
   * Get singleton instance of DatabaseService
   * @param {string} dbPath - Optional database path
   * @returns {DatabaseService}
   */
  static getInstance(dbPath) {
    if (!DatabaseService.#instance) {
      DatabaseService.#instance = new DatabaseService(dbPath);
    }
    return DatabaseService.#instance;
  }

  /**
   * Initialize database schema (async)
   * @returns {Promise<void>}
   */
  initializeSchemaAsync() {
    return new Promise((resolve, reject) => {
      this.db.serialize(() => {
        // Enable foreign keys
        this.db.run('PRAGMA foreign_keys = ON');

        // Bin Configuration Table
        this.db.run(`
          CREATE TABLE IF NOT EXISTS bin_configuration (
            bin_id INTEGER PRIMARY KEY AUTOINCREMENT,
            capacity INTEGER NOT NULL,
            location_code TEXT NOT NULL,
            is_occupied INTEGER DEFAULT 0,
            current_package_id TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
          )
        `);

        // Shipment Logs Table
        this.db.run(`
          CREATE TABLE IF NOT EXISTS shipment_logs (
            log_id INTEGER PRIMARY KEY AUTOINCREMENT,
            tracking_id TEXT NOT NULL,
            bin_id INTEGER,
            truck_id TEXT,
            status TEXT NOT NULL,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
            notes TEXT,
            FOREIGN KEY (bin_id) REFERENCES bin_configuration(bin_id)
          )
        `);

        // Create indexes for performance
        this.db.run('CREATE INDEX IF NOT EXISTS idx_tracking_id ON shipment_logs(tracking_id)');
        this.db.run('CREATE INDEX IF NOT EXISTS idx_bin_capacity ON bin_configuration(capacity)');
        this.db.run('CREATE INDEX IF NOT EXISTS idx_status ON shipment_logs(status)', (err) => {
          if (err) {
            logger.error('Failed to initialize schema', { error: err.message });
            reject(err);
          } else {
            logger.info('Database schema initialized successfully');
            resolve();
          }
        });
      });
    });
  }

  /**
   * Insert a new bin configuration
   * @param {number} capacity - Bin capacity
   * @param {string} locationCode - Warehouse location code
   * @returns {Promise<number>} New bin ID
   */
  insertBin(capacity, locationCode) {
    return new Promise((resolve, reject) => {
      this.db.run(
        `INSERT INTO bin_configuration (capacity, location_code) VALUES (?, ?)`,
        [capacity, locationCode],
        function(err) {
          if (err) reject(err);
          else resolve(this.lastID);
        }
      );
    });
  }

  /**
   * Load all bins from database
   * @returns {Promise<Array<Object>>} Array of bin objects
   */
  loadBins() {
    return new Promise((resolve, reject) => {
      this.db.all(
        `SELECT bin_id, capacity, location_code, is_occupied, current_package_id
         FROM bin_configuration
         ORDER BY capacity ASC`,
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows || []);
        }
      );
    });
  }

  /**
   * Update bin occupation status
   * @param {number} binId - Bin ID
   * @param {boolean} isOccupied - Occupation status
   * @param {string|null} packageId - Package tracking ID
   * @returns {Promise<void>}
   */
  updateBinOccupation(binId, isOccupied, packageId) {
    return new Promise((resolve, reject) => {
      this.db.run(
        `UPDATE bin_configuration SET is_occupied = ?, current_package_id = ? WHERE bin_id = ?`,
        [isOccupied ? 1 : 0, packageId, binId],
        (err) => {
          if (err) reject(err);
          else resolve();
        }
      );
    });
  }

  /**
   * Log a shipment event
   * @param {string} trackingId - Package tracking ID
   * @param {number|null} binId - Bin ID
   * @param {string|null} truckId - Truck ID
   * @param {string} status - Event status
   * @param {string} notes - Additional notes
   * @returns {Promise<number>} Log ID
   */
  logShipment(trackingId, binId, truckId, status, notes = null) {
    return new Promise((resolve, reject) => {
      this.db.run(
        `INSERT INTO shipment_logs (tracking_id, bin_id, truck_id, status, notes) VALUES (?, ?, ?, ?, ?)`,
        [trackingId, binId, truckId, status, notes],
        function(err) {
          if (err) reject(err);
          else resolve(this.lastID);
        }
      );
    });
  }

  /**
   * Get shipment history for a tracking ID
   * @param {string} trackingId - Package tracking ID
   * @returns {Promise<Array<Object>>} Shipment history
   */
  getShipmentHistory(trackingId) {
    return new Promise((resolve, reject) => {
      this.db.all(
        `SELECT log_id, tracking_id, bin_id, truck_id, status, timestamp, notes
         FROM shipment_logs
         WHERE tracking_id = ?
         ORDER BY timestamp DESC`,
        [trackingId],
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows || []);
        }
      );
    });
  }

  /**
   * Execute a transaction
   * @param {Function} callback - Transaction callback (should be async)
   * @returns {Promise<*>} Callback result
   */
  executeTransaction(callback) {
    return new Promise((resolve, reject) => {
      this.db.run('BEGIN TRANSACTION', (err) => {
        if (err) return reject(err);
        
        Promise.resolve(callback())
          .then(() => {
            this.db.run('COMMIT', (err) => {
              if (err) reject(err);
              else resolve();
            });
          })
          .catch((error) => {
            this.db.run('ROLLBACK', () => reject(error));
          });
      });
    });
  }

  /**
   * Close database connection
   * @returns {Promise<void>}
   */
  close() {
    return new Promise((resolve, reject) => {
      this.db.close((err) => {
        if (err) reject(err);
        else {
          logger.info('Database connection closed');
          resolve();
        }
      });
    });
  }

  /**
   * Get raw database instance for advanced operations
   * @returns {sqlite3.Database} SQLite database instance
   */
  getDatabase() {
    return this.db;
  }
}
