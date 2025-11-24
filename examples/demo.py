"""
LogisTech Demo: Complete workflow demonstration.

This script demonstrates:
1. Singleton pattern enforcement
2. FIFO queue (conveyor belt)
3. LIFO stack (truck loading)
4. Binary search allocation
5. Backtracking optimization
6. SQL persistence
"""

import sys
from pathlib import Path

# Add parent directory to path for imports
sys.path.insert(0, str(Path(__file__).parent.parent))

from logistech.core import LogiMaster, Package, StorageBin, DeliveryTruck
from logistech.algorithms import BestFitAllocator, CargoOptimizer
from logistech.database import DatabaseManager


def demo_singleton():
    """Demonstrate singleton pattern - only one LogiMaster instance."""
    print("\n" + "="*60)
    print("DEMO 1: SINGLETON PATTERN")
    print("="*60)
    
    controller1 = LogiMaster()
    controller2 = LogiMaster()
    
    print(f"Controller 1 ID: {id(controller1)}")
    print(f"Controller 2 ID: {id(controller2)}")
    print(f"Same instance? {controller1 is controller2}")
    
    assert controller1 is controller2, "Singleton violated!"
    print("✓ Singleton pattern working correctly")


def demo_queue_and_stack():
    """Demonstrate FIFO queue (conveyor) and LIFO stack (truck)."""
    print("\n" + "="*60)
    print("DEMO 2: QUEUE (FIFO) & STACK (LIFO)")
    print("="*60)
    
    controller = LogiMaster()
    
    # Create packages
    packages = [
        Package("PKG001", 10, "New York"),
        Package("PKG002", 25, "Los Angeles"),
        Package("PKG003", 15, "Chicago"),
    ]
    
    # Add to conveyor belt (FIFO queue)
    print("\nAdding packages to conveyor belt:")
    for pkg in packages:
        controller.add_to_conveyor(pkg)
        print(f"  Enqueued: {pkg.tracking_id}")
    
    # Process from conveyor (FIFO - first in, first out)
    print("\nProcessing from conveyor (FIFO):")
    while True:
        pkg = controller.process_next_package()
        if not pkg:
            break
        print(f"  Dequeued: {pkg.tracking_id} (size={pkg.size})")
    
    # Load truck (LIFO stack)
    print("\nLoading truck (LIFO stack):")
    truck = DeliveryTruck("TRUCK-01", capacity=100)
    
    for pkg in packages:
        if truck.load_package(pkg):
            print(f"  Loaded: {pkg.tracking_id}")
    
    # Unload truck (LIFO - last in, first out)
    print("\nUnloading truck (LIFO):")
    while True:
        pkg = truck.unload_package()
        if not pkg:
            break
        print(f"  Unloaded: {pkg.tracking_id}")
    
    print("✓ Queue and Stack operations working correctly")


def demo_binary_search():
    """Demonstrate binary search for best-fit bin allocation."""
    print("\n" + "="*60)
    print("DEMO 3: BINARY SEARCH ALLOCATION")
    print("="*60)
    
    controller = LogiMaster()
    
    # Create bins of various sizes
    bins = [
        StorageBin(1, 10, "A1"),
        StorageBin(2, 20, "A2"),
        StorageBin(3, 50, "B1"),
        StorageBin(4, 100, "B2"),
        StorageBin(5, 200, "C1"),
    ]
    
    controller.register_bins(bins)
    print(f"Registered {len(bins)} bins (sorted by capacity)")
    
    # Test packages of different sizes
    test_cases = [
        Package("TEST001", 12, "Boston"),    # Should fit in 20
        Package("TEST002", 45, "Seattle"),   # Should fit in 50
        Package("TEST003", 150, "Miami"),    # Should fit in 200
        Package("TEST004", 5, "Denver"),     # Should fit in 10
    ]
    
    allocator = BestFitAllocator()
    
    print("\nAllocating packages using binary search:")
    for pkg in test_cases:
        best_bin = allocator.find_best_fit_bin(controller.bin_inventory, pkg.size)
        
        if best_bin and allocator.allocate_package_to_bin(pkg, best_bin):
            wasted_space = best_bin.capacity - pkg.size
            print(f"  {pkg.tracking_id} (size={pkg.size:3d}) → Bin {best_bin.bin_id} "
                  f"(cap={best_bin.capacity:3d}, wasted={wasted_space:3d})")
        else:
            print(f"  {pkg.tracking_id} (size={pkg.size:3d}) → NO SUITABLE BIN")
    
    print("✓ Binary search allocation working correctly")


def demo_backtracking():
    """Demonstrate backtracking for cargo optimization."""
    print("\n" + "="*60)
    print("DEMO 4: BACKTRACKING CARGO OPTIMIZATION")
    print("="*60)
    
    truck = DeliveryTruck("TRUCK-02", capacity=100)
    
    # Fragile bundle that must ship together
    fragile_bundle = [
        Package("FRAG001", 30, "Portland"),
        Package("FRAG002", 25, "Portland"),
        Package("FRAG003", 40, "Portland"),
    ]
    
    total_size = sum(pkg.size for pkg in fragile_bundle)
    print(f"\nFragile bundle: {len(fragile_bundle)} packages, total size={total_size}")
    print(f"Truck capacity: {truck.capacity}")
    
    optimizer = CargoOptimizer()
    can_fit = optimizer.can_fit_packages(fragile_bundle, truck)
    
    if can_fit:
        print(f"✓ All {len(fragile_bundle)} packages fit! Loaded packages:")
        for pkg in truck.loaded_packages:
            print(f"  - {pkg.tracking_id} (size={pkg.size})")
        print(f"Truck utilization: {truck.occupied_space}/{truck.capacity} "
              f"({truck.occupied_space/truck.capacity*100:.1f}%)")
    else:
        print("✗ Cannot fit all packages in bundle")
    
    # Test rollback
    print("\n--- Testing Rollback Feature ---")
    print("Rolling back last 2 packages...")
    removed = truck.rollback_load(2)
    print(f"Removed: {[pkg.tracking_id for pkg in removed]}")
    print(f"Remaining on truck: {len(truck.loaded_packages)} packages")
    
    print("✓ Backtracking and rollback working correctly")


def demo_database():
    """Demonstrate SQL persistence."""
    print("\n" + "="*60)
    print("DEMO 5: DATABASE PERSISTENCE")
    print("="*60)
    
    db = DatabaseManager("demo_warehouse.db")
    
    # Save bins
    bins = [
        StorageBin(101, 50, "ZONE-A1"),
        StorageBin(102, 100, "ZONE-A2"),
        StorageBin(103, 200, "ZONE-B1"),
    ]
    
    print("\nSaving bins to database...")
    db.save_bins(bins)
    print(f"✓ Saved {len(bins)} bins")
    
    # Load bins back
    loaded_bins = db.load_bins()
    print(f"✓ Loaded {len(loaded_bins)} bins from database")
    
    # Log package assignments
    print("\nLogging package assignments...")
    packages = [
        Package("LOG001", 30, "Austin"),
        Package("LOG002", 80, "Phoenix"),
    ]
    
    for i, pkg in enumerate(packages):
        db.log_package_assignment(pkg, bin_id=bins[i].bin_id, status="assigned")
        print(f"  ✓ Logged {pkg.tracking_id} → Bin {bins[i].bin_id}")
    
    # Query package history
    print("\nQuerying package history:")
    history = db.get_package_history("LOG001")
    for entry in history:
        print(f"  {entry['tracking_id']}: {entry['status']} at {entry['timestamp']}")
    
    # Bin utilization report
    print("\nBin utilization report:")
    utilization = db.get_bin_utilization()
    for row in utilization:
        print(f"  Bin {row['bin_id']} ({row['location_code']}): "
              f"{row['package_count']} packages")
    
    print("✓ Database persistence working correctly")


def demo_complete_workflow():
    """Demonstrate complete end-to-end workflow."""
    print("\n" + "="*60)
    print("DEMO 6: COMPLETE WORKFLOW")
    print("="*60)
    
    # Initialize system
    controller = LogiMaster()
    db = DatabaseManager("workflow_demo.db")
    allocator = BestFitAllocator()
    
    # Setup bins
    bins = [
        StorageBin(1, 25, "A1"),
        StorageBin(2, 50, "A2"),
        StorageBin(3, 100, "B1"),
    ]
    controller.register_bins(bins)
    db.save_bins(bins)
    
    # Incoming packages on conveyor
    print("\n--- Phase 1: Packages arriving on conveyor belt ---")
    incoming = [
        Package("WF001", 20, "Dallas"),
        Package("WF002", 45, "Houston"),
        Package("WF003", 80, "Atlanta"),
    ]
    
    for pkg in incoming:
        controller.add_to_conveyor(pkg)
        print(f"  ↓ Arrived: {pkg.tracking_id}")
    
    # Process and allocate
    print("\n--- Phase 2: Processing and allocation ---")
    while True:
        pkg = controller.process_next_package()
        if not pkg:
            break
        
        # Find best bin
        best_bin = allocator.find_best_fit_bin(controller.bin_inventory, pkg.size)
        
        if best_bin:
            try:
                # Allocate and log (transactional)
                if allocator.allocate_package_to_bin(pkg, best_bin):
                    db.log_package_assignment(pkg, bin_id=best_bin.bin_id, status="stored")
                    print(f"  ✓ {pkg.tracking_id} → Bin {best_bin.bin_id} "
                          f"({best_bin.location_code})")
            except Exception as e:
                print(f"  ✗ Error storing {pkg.tracking_id}: {e}")
                db.log_package_assignment(pkg, status="error")
        else:
            print(f"  ✗ {pkg.tracking_id} - No suitable bin")
            db.log_package_assignment(pkg, status="overflow")
    
    # Load truck
    print("\n--- Phase 3: Loading delivery truck ---")
    truck = DeliveryTruck("TRUCK-DEMO", capacity=150)
    
    # Get packages from bin for shipping
    ship_packages = [pkg for bin in bins for pkg in bin.assigned_packages]
    
    for pkg in ship_packages:
        if truck.load_package(pkg):
            db.log_package_assignment(pkg, truck_id=truck.truck_id, status="loaded")
            print(f"  ↑ Loaded: {pkg.tracking_id}")
    
    print(f"\n✓ Workflow complete! Truck {truck.truck_id} ready to ship "
          f"with {len(truck.loaded_packages)} packages")


def main():
    """Run all demonstrations."""
    print("\n" + "█"*60)
    print("█" + " "*58 + "█")
    print("█" + " "*15 + "LogisTech Demo Suite" + " "*23 + "█")
    print("█" + " "*58 + "█")
    print("█"*60)
    
    try:
        demo_singleton()
        demo_queue_and_stack()
        demo_binary_search()
        demo_backtracking()
        demo_database()
        demo_complete_workflow()
        
        print("\n" + "█"*60)
        print("█" + " "*10 + "All demos completed successfully!" + " "*16 + "█")
        print("█"*60 + "\n")
        
    except Exception as e:
        print(f"\n✗ Demo failed with error: {e}")
        raise


if __name__ == "__main__":
    main()
