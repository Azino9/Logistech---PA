# LogisTech API Documentation

## Base URL
```
http://localhost:3000/api
```

## Quick Start

### 1. Start the Server
```bash
npm run server
```

### 2. Test with cURL
```bash
# Health check
curl http://localhost:3000/api/health

# Get system info
curl http://localhost:3000/api/info
```

---

## Endpoints

### Package Management

#### 1. Receive Package
**POST** `/api/packages`

Receive a new package on the conveyor belt (FIFO queue).

**Request:**
```json
{
  "trackingId": "PKG-001",
  "size": 150,
  "destination": "New York, NY",
  "isFragile": false
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Package received",
  "package": {
    "trackingId": "PKG-001",
    "size": 150,
    "destination": "New York, NY",
    "isFragile": false,
    "arrivalTime": "2024-11-28T10:30:45.123Z",
    "assignedBin": null,
    "assignedTruck": null
  }
}
```

**Example cURL:**
```bash
curl -X POST http://localhost:3000/api/packages \
  -H "Content-Type: application/json" \
  -d '{
    "trackingId": "PKG-001",
    "size": 150,
    "destination": "New York, NY",
    "isFragile": false
  }'
```

---

#### 2. Process Next Package
**POST** `/api/packages/process`

Process the next package from conveyor belt. Uses Binary Search to find best-fit bin (O(log N)).

**Request:**
```json
{}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Package processed",
  "package": {
    "trackingId": "PKG-001",
    "size": 150,
    "destination": "New York, NY",
    "isFragile": false,
    "assignedBin": 3,
    "assignedTruck": null
  },
  "bin": {
    "binId": 3,
    "locationCode": "A1-R2-S1",
    "capacity": 200,
    "occupiedSpace": 150,
    "availableSpace": 50,
    "isOccupied": true,
    "currentPackage": "PKG-001",
    "utilization": "75.00%"
  }
}
```

**Example cURL:**
```bash
curl -X POST http://localhost:3000/api/packages/process
```

---

### Bin Management

#### 3. List All Bins
**GET** `/api/bins`

List all storage bins with their current status.

**Response (200 OK):**
```json
{
  "success": true,
  "count": 5,
  "bins": [
    {
      "binId": 1,
      "locationCode": "A1-R1-S1",
      "capacity": 50,
      "occupiedSpace": 0,
      "availableSpace": 50,
      "isOccupied": false,
      "currentPackage": null,
      "utilization": "0.00%"
    },
    {
      "binId": 2,
      "locationCode": "A1-R2-S1",
      "capacity": 100,
      "occupiedSpace": 45,
      "availableSpace": 55,
      "isOccupied": true,
      "currentPackage": "PKG-001",
      "utilization": "45.00%"
    }
  ]
}
```

**Example cURL:**
```bash
curl http://localhost:3000/api/bins
```

---

#### 4. Add New Bin
**POST** `/api/bins`

Add a new storage bin to the warehouse. Bins are automatically sorted by capacity.

**Request:**
```json
{
  "capacity": 500,
  "locationCode": "B2-R3-S2"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Bin created",
  "bin": {
    "binId": 6,
    "locationCode": "B2-R3-S2",
    "capacity": 500,
    "occupiedSpace": 0,
    "availableSpace": 500,
    "isOccupied": false,
    "currentPackage": null,
    "utilization": "0.00%"
  }
}
```

**Example cURL:**
```bash
curl -X POST http://localhost:3000/api/bins \
  -H "Content-Type: application/json" \
  -d '{
    "capacity": 500,
    "locationCode": "B2-R3-S2"
  }'
```

---

#### 5. Binary Search for Best-Fit Bin
**POST** `/api/bins/search`

Find the smallest bin that fits a package size using Binary Search (O(log N)).

**Request:**
```json
{
  "packageSize": 150
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Best-fit bin found",
  "packageSize": 150,
  "bestFitBin": {
    "binId": 3,
    "locationCode": "A1-R2-S1",
    "capacity": 200,
    "occupiedSpace": 0,
    "availableSpace": 200,
    "isOccupied": false,
    "currentPackage": null,
    "utilization": "0.00%"
  },
  "algorithm": "Binary Search O(log N)",
  "binCount": 10
}
```

**Example cURL:**
```bash
curl -X POST http://localhost:3000/api/bins/search \
  -H "Content-Type: application/json" \
  -d '{
    "packageSize": 150
  }'
```

---

### Truck Management

#### 6. Create/Get Truck
**POST** `/api/trucks`

Create a new delivery truck or get an existing one.

**Request:**
```json
{
  "truckId": "TRUCK-001",
  "capacity": 1000
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Truck ready",
  "truck": {
    "truckId": "TRUCK-001",
    "capacity": 1000,
    "occupiedSpace": 0,
    "availableSpace": 1000,
    "packageCount": 0,
    "utilization": "0.00%",
    "packages": []
  }
}
```

**Example cURL:**
```bash
curl -X POST http://localhost:3000/api/trucks \
  -H "Content-Type: application/json" \
  -d '{
    "truckId": "TRUCK-001",
    "capacity": 1000
  }'
```

---

#### 7. Stage Package for Loading
**POST** `/api/dock/stage`

Stage a package on the loading dock (LIFO Stack). Packages staged later are loaded first.

**Request:**
```json
{
  "trackingId": "PKG-005",
  "size": 100,
  "destination": "Los Angeles, CA",
  "isFragile": false
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Package staged on dock",
  "dockSize": 1,
  "package": {
    "trackingId": "PKG-005",
    "size": 100,
    "destination": "Los Angeles, CA",
    "isFragile": false,
    "arrivalTime": "2024-11-28T10:35:20.456Z",
    "assignedBin": null,
    "assignedTruck": null
  }
}
```

**Example cURL:**
```bash
curl -X POST http://localhost:3000/api/dock/stage \
  -H "Content-Type: application/json" \
  -d '{
    "trackingId": "PKG-005",
    "size": 100,
    "destination": "Los Angeles, CA"
  }'
```

---

#### 8. Load Truck from Dock
**POST** `/api/trucks/:truckId/load`

Load packages from loading dock onto truck (LIFO order - last staged, first loaded).

**Request:**
```json
{
  "count": 2
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Loaded 2 packages",
  "truckId": "TRUCK-001",
  "loadedPackages": [
    {
      "trackingId": "PKG-005",
      "size": 100,
      "destination": "Los Angeles, CA",
      "isFragile": false,
      "arrivalTime": "2024-11-28T10:35:20.456Z",
      "assignedBin": null,
      "assignedTruck": "TRUCK-001"
    },
    {
      "trackingId": "PKG-004",
      "size": 90,
      "destination": "San Francisco, CA",
      "isFragile": true,
      "arrivalTime": "2024-11-28T10:34:00.123Z",
      "assignedBin": null,
      "assignedTruck": "TRUCK-001"
    }
  ],
  "truck": {
    "truckId": "TRUCK-001",
    "capacity": 1000,
    "occupiedSpace": 190,
    "availableSpace": 810,
    "packageCount": 2,
    "utilization": "19.00%",
    "packages": ["PKG-005", "PKG-004"]
  }
}
```

**Example cURL:**
```bash
curl -X POST http://localhost:3000/api/trucks/TRUCK-001/load \
  -H "Content-Type: application/json" \
  -d '{
    "count": 2
  }'
```

---

#### 9. Optimize Cargo (Backtracking)
**POST** `/api/trucks/:truckId/optimize`

Use Backtracking algorithm to find optimal package combination that fits in truck.

**Request:**
```json
{
  "packages": [
    { "trackingId": "PKG-101", "size": 100, "destination": "Denver, CO" },
    { "trackingId": "PKG-102", "size": 150, "destination": "Portland, OR" },
    { "trackingId": "PKG-103", "size": 200, "destination": "Austin, TX" },
    { "trackingId": "PKG-104", "size": 120, "destination": "Boston, MA", "isFragile": true }
  ]
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Cargo optimization complete",
  "algorithm": "Backtracking",
  "truckId": "TRUCK-002",
  "candidateCount": 4,
  "selectedCount": 3,
  "selectedPackages": [
    {
      "trackingId": "PKG-101",
      "size": 100,
      "destination": "Denver, CO",
      "isFragile": false
    },
    {
      "trackingId": "PKG-102",
      "size": 150,
      "destination": "Portland, OR",
      "isFragile": false
    },
    {
      "trackingId": "PKG-104",
      "size": 120,
      "destination": "Boston, MA",
      "isFragile": true
    }
  ],
  "totalSize": 370,
  "capacity": 400,
  "utilization": "92.50%"
}
```

**Example cURL:**
```bash
curl -X POST http://localhost:3000/api/trucks/TRUCK-002/optimize \
  -H "Content-Type: application/json" \
  -d '{
    "packages": [
      {"trackingId": "PKG-101", "size": 100, "destination": "Denver, CO"},
      {"trackingId": "PKG-102", "size": 150, "destination": "Portland, OR"},
      {"trackingId": "PKG-103", "size": 200, "destination": "Austin, TX"},
      {"trackingId": "PKG-104", "size": 120, "destination": "Boston, MA", "isFragile": true}
    ]
  }'
```

---

### Statistics & Audit

#### 10. Warehouse Statistics
**GET** `/api/stats`

Get real-time warehouse statistics and utilization metrics.

**Response (200 OK):**
```json
{
  "success": true,
  "timestamp": "2024-11-28T10:40:15.789Z",
  "stats": {
    "totalBins": 10,
    "occupiedBins": 3,
    "availableBins": 7,
    "conveyorQueueSize": 2,
    "loadingDockSize": 1,
    "totalTrucks": 2,
    "totalTruckCapacity": 2000,
    "usedTruckCapacity": 350,
    "truckUtilization": "17.50%"
  }
}
```

**Example cURL:**
```bash
curl http://localhost:3000/api/stats
```

---

#### 11. Shipment History
**GET** `/api/shipments/:trackingId`

Get complete audit trail for a package by tracking ID.

**Response (200 OK):**
```json
{
  "success": true,
  "trackingId": "PKG-001",
  "entryCount": 3,
  "history": [
    {
      "log_id": 1,
      "tracking_id": "PKG-001",
      "bin_id": null,
      "truck_id": null,
      "status": "RECEIVED",
      "timestamp": "2024-11-28 10:30:45",
      "notes": "Package arrived on conveyor belt"
    },
    {
      "log_id": 2,
      "tracking_id": "PKG-001",
      "bin_id": 3,
      "truck_id": null,
      "status": "STORED",
      "timestamp": "2024-11-28 10:30:50",
      "notes": "Assigned to bin 3"
    },
    {
      "log_id": 3,
      "tracking_id": "PKG-001",
      "bin_id": 3,
      "truck_id": "TRUCK-001",
      "status": "LOADED",
      "timestamp": "2024-11-28 10:35:30",
      "notes": "Loaded onto truck TRUCK-001"
    }
  ]
}
```

**Example cURL:**
```bash
curl http://localhost:3000/api/shipments/PKG-001
```

---

### Health & Info

#### 12. Health Check
**GET** `/api/health`

Check if the server and warehouse system are operational.

**Response (200 OK):**
```json
{
  "success": true,
  "status": "healthy",
  "service": "LogisTech Warehouse System",
  "timestamp": "2024-11-28T10:40:20.456Z"
}
```

**Example cURL:**
```bash
curl http://localhost:3000/api/health
```

---

#### 13. System Information
**GET** `/api/info`

Get information about the system, features, and algorithms.

**Response (200 OK):**
```json
{
  "success": true,
  "service": "LogisTech Warehouse System",
  "version": "1.0.0",
  "features": [
    "Singleton Pattern (Single Control Tower)",
    "Binary Search (Best-Fit Bin Selection)",
    "FIFO Queue (Conveyor Belt)",
    "LIFO Stack (Loading Dock)",
    "Backtracking (Cargo Optimization)",
    "SQL Persistence (SQLite)",
    "REST API",
    "Comprehensive Logging"
  ],
  "algorithms": {
    "binAllocation": "Binary Search O(log N)",
    "cargoOptimization": "Backtracking",
    "packageIngestion": "FIFO Queue O(1)",
    "truckLoading": "LIFO Stack with Rollback"
  }
}
```

**Example cURL:**
```bash
curl http://localhost:3000/api/info
```

---

## Complete Workflow Example

Here's a complete example workflow using the API:

```bash
# 1. Create bins
curl -X POST http://localhost:3000/api/bins \
  -H "Content-Type: application/json" \
  -d '{"capacity": 200, "locationCode": "A1"}'

curl -X POST http://localhost:3000/api/bins \
  -H "Content-Type: application/json" \
  -d '{"capacity": 500, "locationCode": "B1"}'

# 2. Receive packages
curl -X POST http://localhost:3000/api/packages \
  -H "Content-Type: application/json" \
  -d '{"trackingId": "PKG-001", "size": 150, "destination": "NYC"}'

curl -X POST http://localhost:3000/api/packages \
  -H "Content-Type: application/json" \
  -d '{"trackingId": "PKG-002", "size": 100, "destination": "LA"}'

# 3. Process packages (allocate to bins)
curl -X POST http://localhost:3000/api/packages/process
curl -X POST http://localhost:3000/api/packages/process

# 4. Create truck
curl -X POST http://localhost:3000/api/trucks \
  -H "Content-Type: application/json" \
  -d '{"truckId": "TRUCK-001", "capacity": 1000}'

# 5. Stage packages for loading
curl -X POST http://localhost:3000/api/dock/stage \
  -H "Content-Type: application/json" \
  -d '{"trackingId": "PKG-003", "size": 80, "destination": "CHI"}'

# 6. Load truck
curl -X POST http://localhost:3000/api/trucks/TRUCK-001/load \
  -H "Content-Type: application/json" \
  -d '{"count": 1}'

# 7. Get statistics
curl http://localhost:3000/api/stats

# 8. Check shipment history
curl http://localhost:3000/api/shipments/PKG-001
```

---

## Error Responses

### 400 Bad Request
```json
{
  "error": "Missing required fields: trackingId, size, destination"
}
```

### 404 Not Found
```json
{
  "error": "Truck TRUCK-999 not found"
}
```

### 500 Internal Server Error
```json
{
  "error": "No suitable bin for package (size: 5000)"
}
```

---

## Performance Tips

1. **Binary Search Efficiency**: With 1 million bins, search takes only ~20 comparisons
2. **Batch Operations**: Stage multiple packages before loading to reduce API calls
3. **Check Statistics**: Use `/api/stats` to monitor warehouse capacity
4. **Optimize Cargo**: Use `/api/trucks/:id/optimize` to maximize truck utilization

---

## Integration Example (Node.js)

```javascript
import fetch from 'node-fetch';

async function warehouseWorkflow() {
  const baseURL = 'http://localhost:3000/api';

  // Create bin
  const binRes = await fetch(`${baseURL}/bins`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ capacity: 200, locationCode: 'A1' })
  });
  const bin = await binRes.json();
  console.log('Bin created:', bin.bin.binId);

  // Receive package
  const pkgRes = await fetch(`${baseURL}/packages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      trackingId: 'PKG-001',
      size: 150,
      destination: 'NYC'
    })
  });
  console.log('Package received');

  // Process package
  const processRes = await fetch(`${baseURL}/packages/process`, {
    method: 'POST'
  });
  const result = await processRes.json();
  console.log(`Package allocated to bin ${result.bin.binId}`);

  // Get stats
  const statsRes = await fetch(`${baseURL}/stats`);
  const stats = await statsRes.json();
  console.log('Warehouse stats:', stats.stats);
}

warehouseWorkflow();
```

---

## Rate Limiting & Throttling

No rate limiting is implemented (internal system). For production, consider adding:
- Request rate limiting
- Database connection pooling
- API timeout configurations

---

## Support

For API issues or questions, check the logs:
```bash
tail -f combined.log
tail -f error.log
```

Or run the demo to validate the system:
```bash
npm run demo
```
