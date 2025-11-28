# ⚡ Quick Start - 5 Minutes to Running LogisTech

## For the Impatient Developer

You have 5 minutes? Perfect. Here's all you need:

### 1️⃣ Install (1 minute)
```bash
cd logistech
npm install
```

### 2️⃣ Run Demo (1 minute)
```bash
npm run demo
```

See all features working! You'll get output like:
```
✅ TEST 1: Singleton Pattern - PASSED
✅ TEST 2: Binary Search - PASSED (3/3 cases)
✅ TEST 3: Queue/Stack - PASSED
✅ TEST 4: Backtracking - PASSED
✅ TEST 5: Rollback - PASSED
✅ TEST 6: Database Persistence - PASSED
✅ TEST 7: Statistics - PASSED

🎉 ALL TESTS PASSED!
```

### 3️⃣ Run Tests (1 minute)
```bash
npm test
```

Should see: **43 tests passed ✓**

### 4️⃣ Start Server (Bonus - for API testing)
```bash
npm start
```

Visit: **http://localhost:3000**

---

## 🎯 What You're Running

- **Singleton Pattern**: One warehouse controller instance
- **Binary Search O(log N)**: Smart bin allocation 
- **Queue (FIFO)**: Conveyor belt for packages
- **Stack (LIFO)**: Loading dock for trucks
- **Backtracking**: Optimal cargo loading algorithm
- **SQLite Database**: Persistent audit logs
- **Full Error Handling**: With automatic rollback

---

## 📂 Key Files to Review

| File | Purpose |
|------|---------|
| `src/demo.js` | Comprehensive feature demo |
| `src/controllers/WarehouseController.js` | Main singleton controller |
| `src/models/` | Data models (Package, Bin, Truck) |
| `src/utils/Queue.js` & `Stack.js` | FIFO/LIFO implementations |
| `tests/logistech.test.js` | 43 unit tests |

---

## ❓ Common Commands

```bash
npm run demo           # Full feature demo
npm start              # Start API server on port 3000
npm test               # Run all 43 tests
npm run lint           # Check code quality
npm run server         # Alternative: start server
```

---

## 🚨 Issues?

| Issue | Fix |
|-------|-----|
| `npm install` fails | `npm cache clean --force` then try again |
| Port 3000 in use | `PORT=3001 npm start` |
| Tests fail | `npm install --save-dev jest` |
| Database locked | `rm warehouse.db` then run demo |

---

## 📖 Go Deeper

- Full docs: Read `README.md`
- Setup help: Read `SETUP.md`
- Interview prep: Check `INTERVIEW_GUIDE.md`

---

**Now run: `npm run demo` and watch it work!** 🚀
