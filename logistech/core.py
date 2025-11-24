"""
Core classes for LogisTech warehouse system.
Implements the Singleton pattern, OOP hierarchy, and data structures.
"""

from abc import ABC, abstractmethod
from collections import deque
from typing import Optional, List
import threading


class StorageUnit(ABC):
    """
    Abstract base class for all storage containers (Bins, Trucks).
    
    This follows the Interface Segregation Principle (SOLID):
    All storage units share common space management behavior.
    """
    
    def __init__(self, capacity: int):
        self._capacity = capacity
        self._occupied = 0
    
    @property
    def capacity(self) -> int:
        return self._capacity
    
    @property
    def available_space(self) -> int:
        return self._capacity - self._occupied
    
    @property
    def occupied_space(self) -> int:
        return self._occupied
    
    def occupy_space(self, amount: int) -> bool:
        """
        Attempt to occupy space in this unit.
        Returns True if successful, False if insufficient space.
        """
        if amount > self.available_space:
            return False
        self._occupied += amount
        return True
    
    def free_space(self, amount: int) -> None:
        """Release occupied space back to available capacity."""
        self._occupied = max(0, self._occupied - amount)


class StorageBin(StorageUnit):
    """
    Represents a physical storage bin in the warehouse.
    
    Implements comparison operators to enable binary search by capacity.
    """
    
    def __init__(self, bin_id: int, capacity: int, location_code: str):
        super().__init__(capacity)
        self.bin_id = bin_id
        self.location_code = location_code
        self.assigned_packages: List['Package'] = []
    
    def __lt__(self, other: 'StorageBin') -> bool:
        """Enable sorting by capacity for binary search."""
        return self.capacity < other.capacity
    
    def __repr__(self) -> str:
        return f"Bin({self.bin_id}, cap={self.capacity}, loc={self.location_code})"


class DeliveryTruck(StorageUnit):
    """
    Represents a delivery truck with limited capacity.
    Uses a stack (LIFO) for loading/unloading operations.
    """
    
    def __init__(self, truck_id: str, capacity: int):
        super().__init__(capacity)
        self.truck_id = truck_id
        self._load_stack: List['Package'] = []  # Stack: last in, first out
    
    def load_package(self, package: 'Package') -> bool:
        """
        Load a package onto the truck (push to stack).
        Returns True if successful.
        """
        if self.occupy_space(package.size):
            self._load_stack.append(package)
            return True
        return False
    
    def unload_package(self) -> Optional['Package']:
        """
        Unload the top package from the truck (pop from stack).
        Returns the package or None if truck is empty.
        """
        if not self._load_stack:
            return None
        package = self._load_stack.pop()
        self.free_space(package.size)
        return package
    
    def rollback_load(self, count: int = 1) -> List['Package']:
        """
        Rollback loading by removing the last 'count' packages.
        Returns list of removed packages.
        """
        removed = []
        for _ in range(min(count, len(self._load_stack))):
            pkg = self.unload_package()
            if pkg:
                removed.append(pkg)
        return removed
    
    @property
    def loaded_packages(self) -> List['Package']:
        """Return copy of loaded packages (bottom to top)."""
        return self._load_stack.copy()
    
    def __repr__(self) -> str:
        return f"Truck({self.truck_id}, loaded={len(self._load_stack)}/{self.capacity})"


class Package:
    """
    Represents a package to be stored or shipped.
    Simple data class with no business logic (Single Responsibility Principle).
    """
    
    def __init__(self, tracking_id: str, size: int, destination: str):
        self.tracking_id = tracking_id
        self.size = size
        self.destination = destination
        self.assigned_bin: Optional[StorageBin] = None
    
    def __repr__(self) -> str:
        return f"Package({self.tracking_id}, size={self.size}, dest={self.destination})"


class LogiMaster:
    """
    Singleton controller for the entire warehouse system.
    
    This is the "Control Tower" - ensures only one instance manages
    the warehouse state (inventory, queues, trucks, database).
    
    Thread-safe singleton implementation using double-checked locking.
    """
    
    _instance: Optional['LogiMaster'] = None
    _lock = threading.Lock()
    
    def __new__(cls):
        if cls._instance is None:
            with cls._lock:
                # Double-checked locking pattern
                if cls._instance is None:
                    cls._instance = super().__new__(cls)
                    cls._instance._initialized = False
        return cls._instance
    
    def __init__(self):
        # Prevent re-initialization
        if self._initialized:
            return
        
        # Core data structures
        self.bin_inventory: List[StorageBin] = []  # Sorted by capacity
        self.conveyor_queue: deque[Package] = deque()  # FIFO queue
        self.trucks: List[DeliveryTruck] = []
        self.db_connection = None  # Will be set by DatabaseManager
        
        self._initialized = True
    
    def add_to_conveyor(self, package: Package) -> None:
        """
        Add package to the conveyor belt (enqueue - FIFO).
        Packages are processed in arrival order.
        """
        self.conveyor_queue.append(package)
    
    def process_next_package(self) -> Optional[Package]:
        """
        Remove and return the next package from conveyor (dequeue - FIFO).
        Returns None if queue is empty.
        """
        if self.conveyor_queue:
            return self.conveyor_queue.popleft()
        return None
    
    def register_bins(self, bins: List[StorageBin]) -> None:
        """
        Register storage bins and sort them by capacity for binary search.
        Should be called during system initialization.
        """
        self.bin_inventory.extend(bins)
        self.bin_inventory.sort()  # Sort by capacity using __lt__
    
    def register_truck(self, truck: DeliveryTruck) -> None:
        """Register a delivery truck."""
        self.trucks.append(truck)
    
    @classmethod
    def reset_instance(cls) -> None:
        """
        Reset singleton instance (useful for testing).
        NOT recommended for production use.
        """
        with cls._lock:
            cls._instance = None
    
    def __repr__(self) -> str:
        return (
            f"LogiMaster(bins={len(self.bin_inventory)}, "
            f"queue={len(self.conveyor_queue)}, trucks={len(self.trucks)})"
        )
