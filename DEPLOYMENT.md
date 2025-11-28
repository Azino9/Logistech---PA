# LogisTech - Deployment & Setup Guide

## Prerequisites

- **Node.js**: v16 or higher (v20 recommended)
- **npm**: v8 or higher
- **Operating System**: Windows, macOS, or Linux
- **Database**: SQLite (included with better-sqlite3)

---

## Installation

### 1. Clone Repository

```bash
git clone https://github.com/azino9/Logistech---PA.git
cd LogisTech
```

### 2. Install Dependencies

```bash
npm install
```

This installs:
- `better-sqlite3`: High-performance SQLite3 driver
- `express`: REST API framework
- `winston`: Logging library
- `eslint`: Code linting (dev)
- `jest`: Testing framework (dev)

### 3. Verify Installation

```bash
npm run demo
```

Expected output:
```
╔════════════════════════════════════════════════════════════════╗
║          LogisTech Warehouse System - Evaluation Demo         ║
╚════════════════════════════════════════════════════════════════╝

📋 TEST 1: Singleton Pattern Verification
...
✅ ALL TESTS PASSED - System is production-ready!
```

---

## Running the System

### Mode 1: Demo Mode (System Validation)

Validates all system components and design patterns.

```bash
npm run demo
```

Tests:
- ✅ Singleton Pattern enforcement
- ✅ Binary Search efficiency (O(log N))
- ✅ Queue/Stack operations (FIFO/LIFO)
- ✅ Backtracking algorithm
- ✅ Database persistence
- ✅ Rollback mechanism

### Mode 2: REST API Server

Run the production REST API server.

```bash
npm run server
```

Output:
```
🏭 LogisTech Warehouse System API
📡 Server running on http://localhost:3000
📚 API Documentation: http://localhost:3000/api/info
```

**Environment Variables:**
- `PORT`: Server port (default: 3000)
- `NODE_ENV`: Environment (development/production)

Example:
```bash
PORT=8080 npm run server
```

### Mode 3: Test Suite

Run comprehensive Jest test suite (50+ tests).

```bash
npm test
```

Tests cover:
- Singleton pattern
- Binary search edge cases
- Queue/Stack operations
- Package allocation
- Database transactions
- Error handling
- Integration scenarios

### Mode 4: Production Execution

```bash
npm start
```

Runs the basic entry point (defined in package.json).

---

## Project Structure

```
LogisTech/
├── src/                          # Source code
│   ├── index.js                  # Main entry point
│   ├── server.js                 # Express.js API server
│   ├── demo.js                   # Comprehensive demo
│   ├── controllers/
│   │   └── WarehouseController.js   # Singleton control tower
│   ├── models/
│   │   ├── Package.js            # Package entity
│   │   ├── StorageUnit.js        # Abstract base class
│   │   ├── StorageBin.js         # Storage bin
│   │   └── DeliveryTruck.js      # Delivery truck
│   ├── services/
│   │   └── DatabaseService.js    # SQLite persistence
│   └── utils/
│       ├── Logger.js             # Winston logger
│       ├── Queue.js              # FIFO queue
│       └── Stack.js              # LIFO stack
├── tests/
│   └── logistech.test.js         # Jest test suite
├── warehouse.db                  # SQLite database (auto-created)
├── combined.log                  # Application logs
├── error.log                     # Error logs only
├── package.json                  # Dependencies
├── jest.config.js                # Jest configuration
├── API_DOCUMENTATION.md          # API reference
├── DEPLOYMENT.md                 # This file
└── README.md                     # Project overview
```

---

## Configuration

### Database Configuration

Database location is configurable via `DatabaseService`:

```javascript
// Default: warehouse.db in project root
const db = DatabaseService.getInstance('warehouse.db');

// Custom path
const db = DatabaseService.getInstance('/var/lib/logistech/warehouse.db');
```

### Logging Configuration

Winston logger outputs to:
- **Console**: Colored, human-readable format
- **combined.log**: All messages with timestamps
- **error.log**: Error-level messages only

Adjust log level in `src/utils/Logger.js`:
```javascript
const logger = winston.createLogger({
  level: 'info',  // 'error', 'warn', 'info', 'debug', 'verbose', 'silly'
  // ...
});
```

### API Server Configuration

Configure in `src/server.js`:
```javascript
const PORT = process.env.PORT || 3000;

// Add middleware
app.use(express.json({ limit: '10mb' }));  // JSON size limit
app.use(express.urlencoded({ limit: '10mb' }));

// Add timeout
server.setTimeout(30000);  // 30 second timeout
```

---

## Database

### Schema

The system creates two tables automatically:

#### bin_configuration
```sql
CREATE TABLE bin_configuration (
  bin_id INTEGER PRIMARY KEY AUTOINCREMENT,
  capacity INTEGER NOT NULL,
  location_code TEXT NOT NULL,
  is_occupied INTEGER DEFAULT 0,
  current_package_id TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

#### shipment_logs
```sql
CREATE TABLE shipment_logs (
  log_id INTEGER PRIMARY KEY AUTOINCREMENT,
  tracking_id TEXT NOT NULL,
  bin_id INTEGER,
  truck_id TEXT,
  status TEXT NOT NULL,
  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
  notes TEXT,
  FOREIGN KEY (bin_id) REFERENCES bin_configuration(bin_id)
);
```

### Indexes (for performance)
```sql
CREATE INDEX idx_tracking_id ON shipment_logs(tracking_id);
CREATE INDEX idx_bin_capacity ON bin_configuration(capacity);
CREATE INDEX idx_status ON shipment_logs(status);
```

### Backup

To backup the database:
```bash
# Create backup
cp warehouse.db warehouse.db.backup

# Or use SQLite dump
sqlite3 warehouse.db .dump > warehouse_backup.sql
```

---

## Performance Optimization

### Binary Search Performance

The system searches 1 million bins in ~20 comparisons:

```javascript
// Optimal scaling
Bins       Comparisons
10         4
100        7
1000       10
10000      14
100000     17
1000000    20
10000000   24
```

### Database Performance

Indexes created on:
- `tracking_id`: Fast shipment history lookups
- `bin_capacity`: Fast binary search iterations
- `status`: Fast shipment status queries

### Memory Optimization

- Bins are stored in sorted array (memory efficient)
- Queues and stacks use arrays with O(1) amortized operations
- No unnecessary object cloning

---

## Error Handling

### System Errors

All operations wrapped in try-catch:

```javascript
try {
  const result = warehouse.processNextPackage();
} catch (error) {
  logger.error('Error processing package', { error: error.message });
  res.status(500).json({ error: error.message });
}
```

### Transaction Rollback

If truck loading fails, packages automatically return to dock:

```javascript
try {
  warehouse.loadTruckFromDock('TRUCK-001', 10);
} catch (error) {
  // Automatic rollback - packages returned to dock
  warehouse.rollbackLoad(truck, loadedPackages);
}
```

---

## Monitoring & Logging

### Log Files

```bash
# Real-time log monitoring
tail -f combined.log

# Error log only
tail -f error.log

# Search logs
grep "PKG-001" combined.log
grep "ERROR" error.log
```

### Log Format

```
2024-11-28 10:30:45 [info]: Package PKG-001 received on conveyor belt {"service":"logistech-warehouse"}
2024-11-28 10:30:50 [info]: Package PKG-001 stored in bin 5 {"service":"logistech-warehouse"}
2024-11-28 10:35:30 [error]: No suitable bin found {"service":"logistech-warehouse","error":"Package too large"}
```

### System Statistics

Get real-time statistics via API:
```bash
curl http://localhost:3000/api/stats
```

Returns:
- Total bins and occupancy
- Conveyor queue size
- Loading dock size
- Truck utilization percentage

---

## Health Checks

### API Health

```bash
curl http://localhost:3000/api/health
```

### Full System Check

Run demo to validate all components:
```bash
npm run demo
```

---

## Scaling Considerations

### Single Node Deployment

For small to medium warehouses (< 100,000 bins):
- Single Node.js process sufficient
- SQLite adequate for throughput

### Multi-Node Deployment

For large warehouses (> 1 million bins):

1. **Database**: Migrate from SQLite to PostgreSQL/MySQL
2. **API**: Run multiple Node.js instances with load balancer
3. **Caching**: Add Redis for frequently accessed bins
4. **Queue**: Upgrade to message queue (RabbitMQ/Kafka)

Example with clustering:
```javascript
import cluster from 'cluster';
import { cpuCount } from 'os';

if (cluster.isPrimary) {
  // Create worker processes
  for (let i = 0; i < cpuCount(); i++) {
    cluster.fork();
  }
} else {
  // Worker process
  app.listen(PORT, () => {
    console.log(`Worker ${process.pid} listening on port ${PORT}`);
  });
}
```

---

## Docker Deployment

### Dockerfile

```dockerfile
FROM node:20-alpine

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm ci --only=production

# Copy application
COPY src/ ./src/
COPY jest.config.js .

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/api/health', (r) => {if (r.statusCode !== 200) throw new Error(r.statusCode)})"

# Run
EXPOSE 3000
CMD ["npm", "run", "server"]
```

### Docker Compose

```yaml
version: '3.8'

services:
  logistech:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - PORT=3000
    volumes:
      - ./warehouse.db:/app/warehouse.db
      - ./logs:/app/logs
    restart: unless-stopped

  # Optional: PostgreSQL for scaling
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: logistech
      POSTGRES_PASSWORD: changeme
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

### Build and Run

```bash
# Build Docker image
docker build -t logistech .

# Run container
docker run -p 3000:3000 logistech

# Or use Docker Compose
docker-compose up -d
```

---

## Security Considerations

### Input Validation

All inputs validated:
- Package size must be positive
- Tracking IDs required
- Capacity must be positive

### SQL Injection Prevention

Using parameterized queries:
```javascript
// Safe - parameters bound separately
const stmt = this.db.prepare(`
  INSERT INTO bin_configuration (capacity, location_code)
  VALUES (?, ?)
`);
stmt.run(capacity, locationCode);
```

### Rate Limiting

For production, add rate limiting middleware:
```bash
npm install express-rate-limit
```

```javascript
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

app.use('/api/', limiter);
```

### HTTPS

In production, use HTTPS:
```javascript
import https from 'https';
import fs from 'fs';

const options = {
  key: fs.readFileSync('private-key.pem'),
  cert: fs.readFileSync('certificate.pem')
};

https.createServer(options, app).listen(PORT);
```

---

## Troubleshooting

### Issue: Port already in use

```bash
# Find process using port 3000
netstat -ano | findstr :3000  # Windows
lsof -i :3000                 # macOS/Linux

# Kill process
taskkill /PID <PID> /F        # Windows
kill -9 <PID>                 # macOS/Linux
```

### Issue: Database locked

```bash
# Close all connections
rm warehouse.db

# Restart system
npm run demo
```

### Issue: Out of memory

Optimize for large datasets:
```javascript
// Batch processing
const BATCH_SIZE = 1000;
for (let i = 0; i < packages.length; i += BATCH_SIZE) {
  const batch = packages.slice(i, i + BATCH_SIZE);
  processBatch(batch);
}
```

### Issue: Slow Binary Search

Verify bins are sorted:
```bash
# In Node REPL
const warehouse = WarehouseController.getInstance();
const capacities = warehouse.binInventory.map(b => b.capacity);
console.log(capacities.every((v, i, a) => i === 0 || a[i-1] <= v)); // true if sorted
```

---

## Maintenance

### Regular Tasks

Daily:
- Monitor error logs
- Check database size

Weekly:
- Backup database
- Review performance metrics

Monthly:
- Update dependencies: `npm update`
- Security audit: `npm audit`
- Performance review

### Updating Dependencies

```bash
# Check for updates
npm outdated

# Update all
npm update

# Update specific package
npm install package@latest

# Security update
npm audit fix
```

---

## Support & Debugging

### Enable Debug Mode

```bash
DEBUG=* npm run server
```

### Test Specific Component

```javascript
// Test binary search
import { WarehouseController } from './src/controllers/WarehouseController.js';

const warehouse = WarehouseController.getInstance();
for (let i = 0; i < 1000; i++) {
  warehouse.addBin(i * 10, `LOC-${i}`);
}

const bin = warehouse.findBestFitBin(5500);
console.log('Found bin:', bin.binId, bin.capacity);
```

### Check System Status

```bash
curl http://localhost:3000/api/stats | jq '.'
curl http://localhost:3000/api/info | jq '.features'
```

---

## Version Information

- **LogisTech**: v1.0.0
- **Node.js**: v16+
- **SQLite**: 3.x
- **Express**: 4.18.x
- **Winston**: 3.11.x

---

## Next Steps

1. ✅ Run `npm install`
2. ✅ Run `npm run demo` to validate
3. ✅ Run `npm run server` to start API
4. ✅ Review `API_DOCUMENTATION.md` for endpoints
5. ✅ Check logs in `combined.log`

---

For issues or questions, refer to:
- `README.md` - Project overview
- `API_DOCUMENTATION.md` - API reference
- `combined.log` - Application logs
- Run `npm test` for test suite

---

**Happy warehousing! 🏭**
