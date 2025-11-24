"""
Unit tests for algorithmic modules.
"""

import unittest
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent))

from logistech.core import Package, StorageBin, DeliveryTruck
from logistech.algorithms import BestFitAllocator, CargoOptimizer


class TestBinarySearch(unittest.TestCase):
    """Test binary search allocation."""
    
    def setUp(self):
        """Create sorted bins."""
        self.bins = [
            StorageBin(1, 10, "A1"),
            StorageBin(2, 20, "A2"),
            StorageBin(3, 50, "B1"),
            StorageBin(4, 100, "B2"),
        ]
        self.allocator = BestFitAllocator()
    
    def test_exact_fit(self):
        """Test finding exact capacity match."""
        result = self.allocator.find_best_fit_bin(self.bins, 20)
        self.assertEqual(result.capacity, 20)
    
    def test_best_fit(self):
        """Test finding smallest bin that fits."""
        result = self.allocator.find_best_fit_bin(self.bins, 25)
        self.assertEqual(result.capacity, 50)
    
    def test_no_fit(self):
        """Test when package is too large."""
        result = self.allocator.find_best_fit_bin(self.bins, 150)
        self.assertIsNone(result)
    
    def test_smallest_bin(self):
        """Test allocation to smallest available bin."""
        result = self.allocator.find_best_fit_bin(self.bins, 5)
        self.assertEqual(result.capacity, 10)


class TestBacktracking(unittest.TestCase):
    """Test backtracking cargo optimization."""
    
    def test_can_fit_all(self):
        """Test when all packages fit."""
        truck = DeliveryTruck("T1", 100)
        packages = [
            Package("P1", 20, "NYC"),
            Package("P2", 30, "LA"),
            Package("P3", 40, "CHI"),
        ]
        
        optimizer = CargoOptimizer()
        result = optimizer.can_fit_packages(packages, truck)
        self.assertTrue(result)
        self.assertEqual(len(truck.loaded_packages), 3)
    
    def test_cannot_fit_all(self):
        """Test when packages don't fit."""
        truck = DeliveryTruck("T1", 50)
        packages = [
            Package("P1", 30, "NYC"),
            Package("P2", 40, "LA"),
        ]
        
        optimizer = CargoOptimizer()
        result = optimizer.can_fit_packages(packages, truck)
        self.assertFalse(result)
    
    def test_optimize_load(self):
        """Test flexible loading optimization."""
        truck = DeliveryTruck("T1", 60)
        packages = [
            Package("P1", 20, "NYC"),
            Package("P2", 30, "LA"),
            Package("P3", 40, "CHI"),  # Won't fit with others
        ]
        
        optimizer = CargoOptimizer()
        loaded = optimizer.optimize_load(packages, truck)
        
        # Should load P1 and P2 (total 50), skip P3
        self.assertEqual(len(loaded), 2)
    
    def test_best_combination(self):
        """Test finding optimal package combination."""
        packages = [
            Package("P1", 30, "NYC"),
            Package("P2", 40, "LA"),
            Package("P3", 20, "CHI"),
            Package("P4", 50, "ATL"),
        ]
        
        optimizer = CargoOptimizer()
        result = optimizer.find_best_combination(packages, truck_capacity=100)
        
        self.assertIsNotNone(result)
        total_size = sum(pkg.size for pkg in result)
        self.assertLessEqual(total_size, 100)


if __name__ == "__main__":
    unittest.main()
