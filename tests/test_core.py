"""
Unit tests for core LogisTech components.
"""

import unittest
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent))

from logistech.core import LogiMaster, Package, StorageBin, DeliveryTruck


class TestSingleton(unittest.TestCase):
    """Test singleton pattern enforcement."""
    
    def setUp(self):
        """Reset singleton before each test."""
        LogiMaster.reset_instance()
    
    def test_singleton_same_instance(self):
        """Verify only one instance is created."""
        instance1 = LogiMaster()
        instance2 = LogiMaster()
        self.assertIs(instance1, instance2)
    
    def test_singleton_shared_state(self):
        """Verify instances share state."""
        instance1 = LogiMaster()
        instance1.add_to_conveyor(Package("TEST", 10, "NYC"))
        
        instance2 = LogiMaster()
        self.assertEqual(len(instance2.conveyor_queue), 1)


class TestStorageBin(unittest.TestCase):
    """Test StorageBin functionality."""
    
    def test_bin_comparison(self):
        """Test bin sorting by capacity."""
        bin1 = StorageBin(1, 50, "A1")
        bin2 = StorageBin(2, 100, "A2")
        self.assertTrue(bin1 < bin2)
    
    def test_occupy_space(self):
        """Test space occupation."""
        bin = StorageBin(1, 100, "A1")
        self.assertTrue(bin.occupy_space(30))
        self.assertEqual(bin.available_space, 70)
        self.assertFalse(bin.occupy_space(80))  # Should fail
    
    def test_free_space(self):
        """Test space release."""
        bin = StorageBin(1, 100, "A1")
        bin.occupy_space(50)
        bin.free_space(20)
        self.assertEqual(bin.available_space, 70)


class TestDeliveryTruck(unittest.TestCase):
    """Test DeliveryTruck stack operations."""
    
    def test_load_unload_lifo(self):
        """Test LIFO behavior."""
        truck = DeliveryTruck("T1", 100)
        pkg1 = Package("P1", 10, "NYC")
        pkg2 = Package("P2", 20, "LA")
        
        truck.load_package(pkg1)
        truck.load_package(pkg2)
        
        # LIFO: last loaded should be first unloaded
        unloaded = truck.unload_package()
        self.assertEqual(unloaded.tracking_id, "P2")
    
    def test_rollback_load(self):
        """Test rollback functionality."""
        truck = DeliveryTruck("T1", 100)
        packages = [
            Package("P1", 10, "NYC"),
            Package("P2", 20, "LA"),
            Package("P3", 30, "CHI"),
        ]
        
        for pkg in packages:
            truck.load_package(pkg)
        
        removed = truck.rollback_load(2)
        self.assertEqual(len(removed), 2)
        self.assertEqual(len(truck.loaded_packages), 1)


class TestConveyorQueue(unittest.TestCase):
    """Test FIFO queue operations."""
    
    def setUp(self):
        LogiMaster.reset_instance()
        self.controller = LogiMaster()
    
    def test_fifo_order(self):
        """Test first-in-first-out behavior."""
        packages = [
            Package("P1", 10, "NYC"),
            Package("P2", 20, "LA"),
            Package("P3", 30, "CHI"),
        ]
        
        for pkg in packages:
            self.controller.add_to_conveyor(pkg)
        
        # Should dequeue in same order
        processed = []
        while True:
            pkg = self.controller.process_next_package()
            if not pkg:
                break
            processed.append(pkg.tracking_id)
        
        self.assertEqual(processed, ["P1", "P2", "P3"])


if __name__ == "__main__":
    unittest.main()
