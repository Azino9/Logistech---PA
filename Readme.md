# LogisTech: Automated Warehouse System

# Capstone Project Overview

**LogisTech** is a centralized warehouse orchestration system designed to efficiently store incoming inventory, manage truck loading, and ensure comprehensive tracking through a relational database.

---

## 1. The Real-World Context

### The Problem

You are the **Backend Lead** for a massive e-commerce fulfillment center. Thousands of packages arrive every hour via conveyor belts, creating several critical challenges:

- **Shipping Air:** Placing a small USB drive in a massive refrigerator box wastes space and money
- **Item Damage:** Trying to squeeze a 50-inch TV into a small bin breaks the item
- **Loading Inefficiency:** Incorrect truck loading requires unloading the last items first to fix it (LIFO)

<aside>
🎯

**Your Mission:** Build **LogisTech**, a centralized warehouse orchestration system that efficiently stores incoming inventory, manages truck loading, and ensures every item is tracked in a relational database.

</aside>

---

## 2. High-Level Design (HLD) & Architecture

### A. The "Control Tower" (Singleton Pattern)

A warehouse is a chaotic environment. You cannot have two systems assigning the same storage shelf to different items.

**Component:** `WarehouseController`

**Requirement:** Must be a **Singleton**. It is the single source of truth for inventory space and truck schedules.

### B. The "Conveyor Belt" (Queues & Stacks)

**Ingestion:**

- Packages arrive continuously
- Must be processed in the order they arrive using a **FIFO Queue** (`ConveyorBelt`)

**Loading Dock:**

- When loading a delivery truck, items are stacked
- If a specific item at the back needs to be removed (e.g., order cancelled), you must unload the items in front of it first

**Requirement:** Use a **Stack** to simulate the "Loading Dock" operations. Implement a `rollback_load()` feature that pops items off the truck if an error occurs.

### C. The "Space Optimizer" (Binary Search & Backtracking)

### Smart Storage (Binary Search)

- You have thousands of Storage Bins of different sizes (sorted by volume)
- **Scenario:** A package of size 12 arrives. You have bins of size [5, 10, 15, 50]
- **Algorithm:** Use **Binary Search** to instantly find the "Best Fit" bin (Size 15). Do not scan linearly.

### Shipment Planner (Backtracking)

- **Scenario:** A Delivery Truck has limited capacity. You have a list of "Fragile" bundles that must be shipped together or not at all
- **Algorithm:** Use **Backtracking** to calculate if a specific set of packages can fit into the remaining space of a truck. If they don't fit, backtrack and try a different combination.

### D. The "Manifest" (SQL Persistence)

Inventory cannot vanish if the server restarts.

**Requirements:**

- On startup, load `BinConfiguration` from SQL
- Every time a package is assigned to a bin or truck, write to the `ShipmentLogs` table

---

## 3. Low-Level Design (LLD) & OOP Interface

You must implement the following class structure:

### Class: LogiMaster (Singleton)

The central brain.

**Attributes:**

- `bin_inventory` (Sorted List)
- `conveyor_queue` (Queue)
- `loading_stack` (Stack)
- `db_connection`

### Abstract Class: StorageUnit

Base class for Bins and Trucks.

**Methods:**

- `occupy_space(amount)`
- `free_space()`

### Class: StorageBin (inherits StorageUnit)

**Properties:**

- `bin_id`
- `capacity` (e.g., 100 units)
- `location_code`

**Crucial:** Must implement comparison logic (`__lt__`) to sort bins by capacity for Binary Search.

### Class: Package

**Properties:**

- `tracking_id`
- `size`
- `destination`

---

## 4. Algorithmic Modules

### Module A: The "Best-Fit" Bin Selector (Binary Search)

**Goal:** Minimize wasted shelf space

**Input:** Sorted list of `StorageBins`

**Constraint:** You have 1 million bins. You cannot use a for loop.

**Task:** Find the smallest bin that satisfies `bin.capacity >= package.size` in $O(\log N)$ time.

### Module B: The Cargo Loader (Backtracking)

**Goal:** Optimize truck space

**Logic:**

- Given a set of packages and a truck with remaining space $S$
- Recursively try to fit Package A
- If Package A fits, subtract space and recurse to Package B
- If the truck overflows, **Backtrack**: remove Package A and try skipping to Package C

### Module C: The Auditor (SQL)

**Schema:**

- `shipment_logs`: (`tracking_id` TEXT, `bin_id` INTEGER, `timestamp` DATETIME, `status` TEXT)

**Integration:** Ensure data consistency. If the code crashes after allocation but before SQL write, how do you handle it?

<aside>
💡

**wrap logic in a try-except block**

</aside>

---

## 5. Evaluation Checklist

- [ ]  **Singleton:** Can I create two controllers? (Should be No)
- [ ]  **Binary Search:** Does it find the optimal bin efficiently?
- [ ]  **Stack/Queue:** Are items processed FIFO but loaded/unloaded LIFO?
- [ ]  **SQL:** Is the database schema correct and populated?
- [ ]  **Backtracking:** Can the system determine if a shipment is impossible?

Act as a software engineer or Sneior software developer and explain this task in simple words with examples and what should i do , what needed to be done , what are the task and all. then guide me to complete it, Explain the meaning of technical words or terms and all what they mean specially in this context.