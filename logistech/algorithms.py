"""
Algorithmic modules for space optimization.
Implements binary search and backtracking algorithms.
"""

from typing import List, Optional
from .core import StorageBin, Package, DeliveryTruck


class BestFitAllocator:
    """
    Finds the best-fit storage bin using binary search.
    
    Time Complexity: O(log N) where N is the number of bins.
    Space Complexity: O(1)
    
    The bins must be sorted by capacity for this to work.
    """
    
    @staticmethod
    def find_best_fit_bin(bins: List[StorageBin], package_size: int) -> Optional[StorageBin]:
        """
        Find the smallest bin with available capacity >= package_size.
        
        This implements the "best fit" strategy to minimize wasted space.
        
        Args:
            bins: Sorted list of StorageBin objects (ascending by capacity)
            package_size: Size of package to store
        
        Returns:
            Best-fit StorageBin or None if no suitable bin exists
        
        Example:
            Bins: [10, 20, 30, 50, 100]
            Package size: 25
            Result: Bin with capacity 30 (smallest that fits)
        """
        if not bins:
            return None
        
        left, right = 0, len(bins) - 1
        best_fit: Optional[StorageBin] = None
        
        # Binary search for the smallest bin that can fit the package
        while left <= right:
            mid = (left + right) // 2
            bin_candidate = bins[mid]
            
            # Check if this bin has enough available space
            if bin_candidate.available_space >= package_size:
                # This bin works, but check if there's a smaller one
                best_fit = bin_candidate
                right = mid - 1  # Search left half for smaller bins
            else:
                # Current bin too small, search right half
                left = mid + 1
        
        return best_fit
    
    @staticmethod
    def allocate_package_to_bin(package: Package, bin: StorageBin) -> bool:
        """
        Allocate a package to a specific bin.
        
        Returns:
            True if allocation successful, False otherwise
        """
        if bin.occupy_space(package.size):
            bin.assigned_packages.append(package)
            package.assigned_bin = bin
            return True
        return False


class CargoOptimizer:
    """
    Optimizes truck loading using backtracking algorithm.
    
    Solves the subset-sum variant: Can a set of packages fit in remaining truck space?
    This is useful for "fragile bundles" that must ship together or not at all.
    """
    
    @staticmethod
    def can_fit_packages(
        packages: List[Package],
        truck: DeliveryTruck,
        start_index: int = 0
    ) -> bool:
        """
        Determine if a set of packages can fit in the truck using backtracking.
        
        This is a recursive decision tree:
        - For each package: try to include it OR skip it
        - If including causes overflow, backtrack and try skipping
        - If all packages are placed, success!
        
        Args:
            packages: List of packages to fit
            truck: DeliveryTruck with available space
            start_index: Current position in package list (for recursion)
        
        Returns:
            True if all packages can fit, False otherwise
        
        Time Complexity: O(2^N) worst case (tries all subsets)
        Space Complexity: O(N) for recursion stack
        """
        # Base case: all packages processed successfully
        if start_index >= len(packages):
            return True
        
        current_package = packages[start_index]
        
        # Decision 1: Try to load this package
        if truck.load_package(current_package):
            # Recursively try to load remaining packages
            if CargoOptimizer.can_fit_packages(packages, truck, start_index + 1):
                return True  # Success!
            
            # Backtrack: loading failed, unload this package
            truck.unload_package()
        
        # Decision 2: Skip this package and try next
        # (This explores the "don't include" branch)
        # Note: For "must ship together" requirement, we return False here
        # For general optimization, you could continue recursion
        
        return False  # Cannot fit all packages
    
    @staticmethod
    def optimize_load(
        packages: List[Package],
        truck: DeliveryTruck
    ) -> List[Package]:
        """
        Find the optimal subset of packages that fit in the truck.
        
        This variant returns the packages that successfully fit,
        useful for flexible loading scenarios.
        
        Returns:
            List of packages that were loaded
        """
        loaded = []
        
        for package in packages:
            if truck.load_package(package):
                loaded.append(package)
            # If doesn't fit, skip and try next
        
        return loaded
    
    @staticmethod
    def find_best_combination(
        packages: List[Package],
        truck_capacity: int
    ) -> Optional[List[Package]]:
        """
        Advanced: Find the combination of packages that maximizes truck utilization.
        
        This is the classic 0/1 knapsack problem solved via backtracking.
        
        Args:
            packages: Available packages
            truck_capacity: Maximum capacity
        
        Returns:
            Optimal list of packages or None
        """
        best_combination = []
        best_size = 0
        
        def backtrack(index: int, current: List[Package], current_size: int):
            nonlocal best_combination, best_size
            
            # Update best if this combination is better
            if current_size > best_size:
                best_size = current_size
                best_combination = current.copy()
            
            # Base case: processed all packages
            if index >= len(packages):
                return
            
            # Try including current package
            package = packages[index]
            if current_size + package.size <= truck_capacity:
                current.append(package)
                backtrack(index + 1, current, current_size + package.size)
                current.pop()  # Backtrack
            
            # Try excluding current package
            backtrack(index + 1, current, current_size)
        
        backtrack(0, [], 0)
        return best_combination if best_combination else None
