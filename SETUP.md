# 🚀 LogisTech Setup Guide

**Quick setup to run LogisTech in 5 minutes!**

---

## 📋 Prerequisites

Before you start, make sure you have:

- **Node.js** version 18 or higher ([Download here](https://nodejs.org/))
- **npm** (comes with Node.js) 
- A terminal/command prompt
- ~50MB disk space for dependencies

### Check your versions:
```bash
node --version    # Should be v18 or higher
npm --version     # Should be v8 or higher
```

---

## 🔧 Step-by-Step Installation

### Step 1: Clone or Download the Project

```bash
git clone https://github.com/yourusername/logistech.git
cd logistech
```

Or manually download the ZIP and extract it.

### Step 2: Install Dependencies

```bash
npm install
```

This will install:
- `express` - Web framework
- `sqlite3` - Database driver
- `winston` - Logger
- `jest` - Test framework
- `babel-jest` - JavaScript transpiler for tests

**Expected output:**
```
added 643 packages in 21s
found 0 vulnerabilities ✓
```

---

## ▶️ Running the System

### Option 1: Run the Full Demo (Recommended First Time)

The demo shows all features in action:

```bash
npm run demo
```

**What you'll see:**
```
✅ TEST 1: Singleton Pattern - PASSED
✅ TEST 2: Binary Search - PASSED (3/3 test cases)
✅ TEST 3: Queue/Stack - PASSED (FIFO/LIFO verified)
✅ TEST 4: Backtracking - PASSED (370/400 capacity optimized)
✅ TEST 5: Rollback - PASSED
✅ TEST 6: Database Persistence - PASSED
✅ TEST 7: Statistics - PASSED

🎉 ALL TESTS PASSED - System is production-ready!
```

### Option 2: Start the REST API Server

```bash
npm start
```

Or alternatively:

```bash
npm run server
```

**Expected output:**
```
🏭 LogisTech Warehouse System API
📡 Server running on http://localhost:3000
📚 API Documentation: http://localhost:3000/api/info
```

Then open your browser and visit: **http://localhost:3000**

### Option 3: Run Unit Tests

```bash
npm test
```

**Expected output:**
```
 PASS  tests/logistech.test.js
  LogisTech Warehouse System - Unit Tests
    ✓ 43 tests passed
    ✓ 0 tests failed
```

---

## 📁 Project Structure at a Glance

```
logistech/
│
├── src/                          # All source code
│   ├── controllers/
│   │   └── WarehouseController.js    # Main control tower (Singleton)
│   ├── models/
│   │   ├── Package.js               # Package data model
│   │   ├── StorageBin.js            # Storage bin model
│   │   ├── DeliveryTruck.js         # Truck model
│   │   └── StorageUnit.js           # Abstract base class
│   ├── services/
│   │   └── DatabaseService.js       # Database layer
│   ├── utils/
│   │   ├── Queue.js                 # FIFO queue
│   │   ├── Stack.js                 # LIFO stack
│   │   └── Logger.js                # Logging
│   ├── server.js                # Express API server
│   ├── demo.js                  # Full demo
│   └── index.js                 # Entry point
│
├── tests/
│   └── logistech.test.js        # Jest test suite (43 tests)
│
├── package.json                 # Dependencies
├── jest.config.js               # Jest configuration
├── babel.config.js              # Babel configuration
├── warehouse.db                 # SQLite database (auto-created)
├── combined.log                 # Log file
├── error.log                    # Error log file
│
└── README.md                    # Full documentation
```

---

## 🎮 Testing the APIs

If you started the server, try these commands in a new terminal:

### Add a Package
```bash
curl -X POST http://localhost:3000/api/packages \
  -H "Content-Type: application/json" \
  -d '{
    "trackingId": "PKG-001",
    "size": 100,
    "destination": "New York",
    "isFragile": false
  }'
```

### Add a Storage Bin
```bash
curl -X POST http://localhost:3000/api/bins \
  -H "Content-Type: application/json" \
  -d '{
    "capacity": 200,
    "locationCode": "A1-R1-S1"
  }'
```

### Get All Bins
```bash
curl http://localhost:3000/api/bins
```

### Get Warehouse Statistics
```bash
curl http://localhost:3000/api/stats
```

---

## 🐛 Troubleshooting

### Problem: `npm install` fails

**Solution:**
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and package-lock.json
rm -rf node_modules package-lock.json

# Install again
npm install
```

### Problem: Port 3000 already in use

**Solution:**
```bash
# Use a different port
PORT=3001 npm run server

# Or find and kill process on port 3000
# On Windows:
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# On macOS/Linux:
lsof -i :3000
kill -9 <PID>
```

### Problem: Database lock error

**Solution:**
```bash
# Delete old database and recreate
rm warehouse.db

# Run demo again
npm run demo
```

### Problem: Tests fail

**Solution:**
```bash
# Reinstall Babel dependencies
npm install --save-dev @babel/core @babel/preset-env babel-jest

# Run tests again
npm test
```

---

## ✅ Verification Checklist

After setup, verify everything works:

- [ ] `npm install` completed without errors
- [ ] `npm run demo` shows all 7 tests passing
- [ ] `npm test` shows 43 tests passed
- [ ] `npm start` server starts on port 3000
- [ ] `warehouse.db` file was created
- [ ] No red error messages in console
- [ ] `combined.log` file shows operations

---

## 📚 Next Steps

1. **Read the main README**: `README.md` for detailed documentation
2. **Run the demo**: `npm run demo` to see all features
3. **Explore the code**: Check `src/demo.js` to understand how it works
4. **Try the API**: `npm start` and make HTTP requests
5. **Run tests**: `npm test` to verify everything

---

## 🆘 Need Help?

- Check existing logs: `combined.log` or `error.log`
- Verify Node.js version: `node --version`
- Clear cache: `npm cache clean --force`
- Reinstall: `rm -rf node_modules && npm install`

---

## 🎯 Quick Commands Reference

| Command | What it does |
|---------|------------|
| `npm install` | Install all dependencies |
| `npm run demo` | Run comprehensive feature demo |
| `npm start` | Start the REST API server |
| `npm test` | Run all 43 unit tests |
| `npm run lint` | Check code quality |

---

## 📖 Learning Path

If you're new to this project:

1. **Start here**: Run `npm run demo` and watch it work
2. **Then read**: `src/demo.js` to understand the flow
3. **Deep dive**: `src/controllers/WarehouseController.js` for logic
4. **Explore**: Other `src/models/` files to understand data structures
5. **Test**: Review `tests/logistech.test.js` for test examples

---

**You're all set! 🎉 Run `npm run demo` to see the magic happen!**
