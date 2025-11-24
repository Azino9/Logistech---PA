"""
Database management for LogisTech.
Handles SQLite persistence for bins and shipment logs.
"""

import sqlite3
from datetime import datetime
from typing import List, Optional
from contextlib import contextmanager
from .core import StorageBin, Package


class DatabaseManager:
    """
    Manages SQLite database operations with transaction safety.
    
    Follows the Single Responsibility Principle: only handles persistence.
    """
    
    def __init__(self, db_path: str = "logistech.db"):
        self.db_path = db_path
        self.connection: Optional[sqlite3.Connection] = None
        self._initialize_schema()
    
    def _initialize_schema(self) -> None:
        """
        Create database schema if it doesn't exist.
        
        Tables:
        - bins: Stores bin configuration
        - shipment_logs: Tracks all package assignments
        """
        with self._get_connection() as conn:
            cursor = conn.cursor()
            
            # Bins table
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS bins (
                    bin_id INTEGER PRIMARY KEY,
                    capacity INTEGER NOT NULL,
                    location_code TEXT NOT NULL,
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
                )
            """)
            
            # Shipment logs table
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS shipment_logs (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    tracking_id TEXT NOT NULL,
                    bin_id INTEGER,
                    truck_id TEXT,
                    timestamp DATETIME NOT NULL,
                    status TEXT NOT NULL,
                    size INTEGER,
                    destination TEXT,
                    FOREIGN KEY (bin_id) REFERENCES bins(bin_id)
                )
            """)
            
            # Create index for faster queries
            cursor.execute("""
                CREATE INDEX IF NOT EXISTS idx_tracking_id 
                ON shipment_logs(tracking_id)
            """)
            
            conn.commit()
    
    @contextmanager
    def _get_connection(self):
        """
        Context manager for database connections.
        Ensures connections are properly closed.
        """
        conn = sqlite3.connect(self.db_path)
        try:
            yield conn
        finally:
            conn.close()
    
    def load_bins(self) -> List[StorageBin]:
        """
        Load bin configuration from database on system startup.
        
        Returns:
            List of StorageBin objects
        """
        with self._get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("SELECT bin_id, capacity, location_code FROM bins")
            rows = cursor.fetchall()
            
            return [
                StorageBin(bin_id=row[0], capacity=row[1], location_code=row[2])
                for row in rows
            ]
    
    def save_bins(self, bins: List[StorageBin]) -> None:
        """
        Persist bin configuration to database.
        Uses INSERT OR REPLACE to handle updates.
        """
        with self._get_connection() as conn:
            cursor = conn.cursor()
            
            for bin in bins:
                cursor.execute("""
                    INSERT OR REPLACE INTO bins (bin_id, capacity, location_code)
                    VALUES (?, ?, ?)
                """, (bin.bin_id, bin.capacity, bin.location_code))
            
            conn.commit()
    
    def log_package_assignment(
        self,
        package: Package,
        bin_id: Optional[int] = None,
        truck_id: Optional[str] = None,
        status: str = "assigned"
    ) -> None:
        """
        Log package assignment to database with transaction safety.
        
        This is critical for data consistency. Wraps in try-except
        to handle crashes gracefully.
        
        Args:
            package: Package being assigned
            bin_id: Storage bin ID (if assigned to bin)
            truck_id: Truck ID (if loaded on truck)
            status: Status string (e.g., "assigned", "loaded", "error")
        """
        try:
            with self._get_connection() as conn:
                cursor = conn.cursor()
                
                cursor.execute("""
                    INSERT INTO shipment_logs 
                    (tracking_id, bin_id, truck_id, timestamp, status, size, destination)
                    VALUES (?, ?, ?, ?, ?, ?, ?)
                """, (
                    package.tracking_id,
                    bin_id,
                    truck_id,
                    datetime.now().isoformat(),
                    status,
                    package.size,
                    package.destination
                ))
                
                conn.commit()
        except sqlite3.Error as e:
            # Log error but don't crash the system
            print(f"Database error logging package {package.tracking_id}: {e}")
            raise  # Re-raise to allow caller to handle
    
    def get_package_history(self, tracking_id: str) -> List[dict]:
        """
        Retrieve complete history for a package.
        
        Returns:
            List of log entries as dictionaries
        """
        with self._get_connection() as conn:
            conn.row_factory = sqlite3.Row
            cursor = conn.cursor()
            
            cursor.execute("""
                SELECT * FROM shipment_logs
                WHERE tracking_id = ?
                ORDER BY timestamp DESC
            """, (tracking_id,))
            
            return [dict(row) for row in cursor.fetchall()]
    
    def get_bin_utilization(self) -> List[dict]:
        """
        Get utilization statistics for all bins.
        
        Returns:
            List of bins with package counts
        """
        with self._get_connection() as conn:
            conn.row_factory = sqlite3.Row
            cursor = conn.cursor()
            
            cursor.execute("""
                SELECT 
                    b.bin_id,
                    b.capacity,
                    b.location_code,
                    COUNT(sl.id) as package_count
                FROM bins b
                LEFT JOIN shipment_logs sl ON b.bin_id = sl.bin_id
                GROUP BY b.bin_id
                ORDER BY package_count DESC
            """)
            
            return [dict(row) for row in cursor.fetchall()]
    
    def clear_logs(self) -> None:
        """Clear all shipment logs (use with caution!)."""
        with self._get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("DELETE FROM shipment_logs")
            conn.commit()
