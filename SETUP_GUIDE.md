# LogisTech Setup Guide

## Quick Start

### Prerequisites
- Python 3.7 or higher
- No external dependencies required!

### Installation

1. **Clone or navigate to the project directory:**
   ```powershell
   cd "c:\Users\MOHIT KUMAR SAMAL\LogisTech"
   ```

2. **Run the demo:**
   ```powershell
   python examples\demo.py
   ```

3. **Run tests:**
   ```powershell
   python -m unittest discover -s tests -p "test_*.py"
   ```

---

## Project Structure

```
LogisTech/
├── logistech/              # Main package
│   ├── __init__.py         # Package exports
│   ├── core.py             # Core classes (Singleton, Queue, Stack)
│   ├── algorithms.py       # Binary search & backtracking
│   └── database.py         # SQLite persistence
├── examples/
│   └── demo.py             # Complete demonstration
├── tests/
│   ├── test_core.py        # Core component tests
│   └── test_algorithms.py  # Algorithm tests
├── requirements.txt        # Dependencies (none!)
├── Readme.md               # Project specification
└── SETUP_GUIDE.md          # This file
```

---

## Understanding the Code

### 1. **Singleton Pattern** (`core.py`)

**What it means:** Only ONE instance of `LogiMaster` can exist.

**Why:** In a warehouse, you can't have two systems fighting over the same storage bin.

**Example:**
```python
controller1 = LogiMaster()
controller2 = LogiMaster()
print(controller1 is controller2)  # True - same object!
```

**How it works:**
- Uses thread-safe double-checked locking
- Prevents re-initialization with `_initialized` flag

---

### 2. **Queue (FIFO)** - Conveyor Belt

**What it means:** First In, First Out - like a line at a store.

**Why:** Packages arrive in order and must be processed fairly.

**Example:**
```python
controller = LogiMaster()

# Add packages (enqueue)
controller.add_to_conveyor(Package("PKG001", 10, "NYC"))
controller.add_to_conveyor(Package("PKG002", 20, "LA"))

# Process (dequeue) - PKG001 comes out first
first = controller.process_next_package()  # PKG001
second = controller.process_next_package()  # PKG002
```

**Implementation:** Uses `collections.deque` (double-ended queue)

---

### 3. **Stack (LIFO)** - Truck Loading

**What it means:** Last In, First Out - like stacking plates.

**Why:** When you load a truck, the last item loaded is the first you can unload.

**Example:**
```python
truck = DeliveryTruck("TRUCK-01", capacity=100)

# Load (push)
truck.load_package(Package("A", 10, "NYC"))
truck.load_package(Package("B", 20, "LA"))

# Unload (pop) - B comes out first
first_out = truck.unload_package()  # Package B
second_out = truck.unload_package()  # Package A
```

**Implementation:** Uses Python list with `append()` and `pop()`

---

### 4. **Binary Search** (`algorithms.py`)

**What it means:** Efficiently finding the right bin by repeatedly halving the search space.

**Why:** With 1 million bins, linear search is too slow.

**Example:**
```python
# Bins sorted by capacity: [10, 20, 50, 100, 200]
# Package size: 45

# Binary search:
# Step 1: Check middle (50) - fits! But is there smaller?
# Step 2: Check left half (10, 20) - too small
# Result: Bin with capacity 50 (best fit)
```

**Time Complexity:** O(log N) - super fast!

---

### 5. **Backtracking** (`algorithms.py`)

**What it means:** Try a path, if it fails, go back and try another.

**Why:** Determine if fragile packages that must ship together can fit.

**Example:**
```python
# Truck capacity: 100
# Packages: [30, 40, 50]

# Backtracking decision tree:
# Try package 1 (30): ✓ Fits, space left = 70
#   Try package 2 (40): ✓ Fits, space left = 30
#     Try package 3 (50): ✗ Doesn't fit, BACKTRACK
#   Remove package 2, try skipping to package 3
# Result: Cannot fit all packages together
```

**Time Complexity:** O(2^N) worst case - tries all combinations

---

### 6. **SQL Persistence** (`database.py`)

**What it means:** Save data to disk so it survives crashes/restarts.

**Why:** Inventory can't vanish when the server restarts.

**Tables:**
- `bins`: Storage bin configuration
- `shipment_logs`: Audit trail of all package movements

**Transaction Safety:**
```python
try:
    # Assign package to bin
    allocate_package_to_bin(package, bin)
    # Log to database
    db.log_package_assignment(package, bin_id=bin.bin_id)
except Exception as e:
    # If crash occurs, database transaction rolls back
    # No partial data corruption
```

---

## Design Principles Applied

### **KISS (Keep It Simple, Stupid)**
- No unnecessary abstractions
- Standard library only (no external dependencies)
- Clear, readable code

### **YAGNI (You Aren't Gonna Need It)**
- No premature optimization
- Only implements required features
- No speculative functionality

### **SOLID Principles**

1. **Single Responsibility:**
   - `LogiMaster`: Orchestration only
   - `DatabaseManager`: Persistence only
   - `BestFitAllocator`: Allocation logic only

2. **Open/Closed:**
   - `StorageUnit` abstract class allows extending with new storage types
   - Don't modify existing classes, extend them

3. **Liskov Substitution:**
   - `StorageBin` and `DeliveryTruck` can replace `StorageUnit` anywhere
   - Polymorphic behavior works correctly

4. **Interface Segregation:**
   - Small, focused interfaces
   - Classes don't depend on methods they don't use

5. **Dependency Inversion:**
   - Depend on abstractions (`StorageUnit`) not concrete classes
   - High-level modules don't depend on low-level details

---

## Running the System

### Complete Workflow Example

```python
from logistech import LogiMaster, Package, StorageBin
from logistech.algorithms import BestFitAllocator
from logistech.database import DatabaseManager

# 1. Initialize system (Singleton)
controller = LogiMaster()
db = DatabaseManager()
allocator = BestFitAllocator()

# 2. Setup bins
bins = [
    StorageBin(1, 50, "A1"),
    StorageBin(2, 100, "A2"),
]
controller.register_bins(bins)
db.save_bins(bins)

# 3. Package arrives on conveyor
package = Package("PKG001", 40, "New York")
controller.add_to_conveyor(package)

# 4. Process package (FIFO)
pkg = controller.process_next_package()

# 5. Find best bin (Binary Search)
best_bin = allocator.find_best_fit_bin(
    controller.bin_inventory, 
    pkg.size
)

# 6. Allocate and log (Transaction)
if allocator.allocate_package_to_bin(pkg, best_bin):
    db.log_package_assignment(pkg, bin_id=best_bin.bin_id)
    print(f"✓ Stored {pkg.tracking_id} in Bin {best_bin.bin_id}")
```

---

## Testing

### Run All Tests
```powershell
python -m unittest discover -s tests -p "test_*.py" -v
```

### Run Specific Test
```powershell
python -m unittest tests.test_core.TestSingleton
```

### Test Coverage
- ✓ Singleton pattern enforcement
- ✓ FIFO queue operations
- ✓ LIFO stack operations
- ✓ Binary search accuracy
- ✓ Backtracking correctness
- ✓ Database persistence

---

## Evaluation Checklist

- [x] **Singleton:** Only one `LogiMaster` instance can exist
- [x] **Binary Search:** O(log N) bin allocation
- [x] **Queue/Stack:** FIFO conveyor, LIFO truck loading
- [x] **SQL:** Persistent storage with transaction safety
- [x] **Backtracking:** Cargo optimization with rollback

---

## Next Steps

1. **Extend functionality:**
   - Add multi-truck routing
   - Implement priority queues for express packages
   - Add real-time monitoring dashboard

2. **Optimize performance:**
   - Add indexing to database
   - Implement connection pooling
   - Cache frequently accessed bins

3. **Add features:**
   - REST API for external systems
   - Real-time notifications
   - Analytics and reporting

---

## Troubleshooting

**Q: Import errors when running tests?**
A: Make sure you're in the project root directory.

**Q: Database locked error?**
A: Close any other programs accessing the `.db` file.

**Q: Singleton not working in tests?**
A: Call `LogiMaster.reset_instance()` in test `setUp()` methods.

---

## Support

For questions or issues:
1. Check the code comments (heavily documented)
2. Review the demo examples
3. Run unit tests to understand behavior

**Happy coding! 🚀**
