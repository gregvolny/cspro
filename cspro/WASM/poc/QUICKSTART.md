# CSPro POC - Quick Start Guide

Get the POC running in 5 minutes with this streamlined guide.

## Prerequisites Checklist

Before you begin, ensure you have:

- [ ] **Git** (for cloning Emscripten)
- [ ] **Python 3** (for web server)
- [ ] **Node.js 16+** (optional, for headless tests)
- [ ] **Modern browser** (Chrome/Firefox/Edge/Safari)
- [ ] **15 minutes** of time

## 5-Step Quick Start

### Step 1: Install Emscripten (5 min)

```bash
# Clone Emscripten SDK
git clone https://github.com/emscripten-core/emsdk.git
cd emsdk

# Install and activate latest version
./emsdk install latest
./emsdk activate latest

# Load environment (do this in every new terminal)
source ./emsdk_env.sh  # Linux/Mac
# OR
emsdk_env.bat          # Windows
```

**Verify**: `emcc --version` should show version 3.1.45 or higher

### Step 2: Navigate to POC (1 min)

```bash
cd /path/to/cspro/cspro/WASM/poc
```

### Step 3: Build (2 min)

```bash
# Configure
emcmake cmake -B build -DCMAKE_BUILD_TYPE=Debug

# Build
cd build
emmake make
```

**Expected output**:
- ✅ `build/cspro-poc.mjs` (~30-50KB)
- ✅ `build/cspro-poc.wasm` (~20-40KB)

### Step 4: Test in Browser (2 min)

**Option A: Node.js Server** (Recommended - better logging & MIME types)

```bash
# Go back to poc directory
cd ..

# Install dependencies (first time only)
npm install

# Start server
npm start
# Or on Windows: start-server.bat
```

**Option B: Python Server** (Simple alternative)

```bash
# Go back to poc directory
cd ..

# Start web server
python3 -m http.server 8000
```

**Open browser**: http://localhost:8000/test.html

**What you should see**:
- ✅ Green "Module loaded successfully" message
- ✅ 12+ automated tests passing
- ✅ Interactive buttons enabled
- ✅ Console shows "All POC tests passed!"

### Step 5: Test in Node.js (Optional, 1 min)

```bash
# From poc/ directory
node test-node.js
```

**Expected**: All 23 tests pass with green checkmarks

## What This Validates

✅ **Technical Feasibility**: CSPro C++ code compiles to WebAssembly  
✅ **Embind Works**: JavaScript can call C++ classes and methods  
✅ **ES6 Modules**: Modern import/export syntax works  
✅ **Data Exchange**: Complex types (vectors, objects) convert correctly  
✅ **Performance**: Reasonable load times and execution speed  
✅ **Memory Management**: Manual cleanup works as expected  

## Next Steps

### If Everything Works

🎉 **Congratulations!** The POC is successful. You can now:

1. Review the implementation in `bindings.cpp`
2. Examine the build configuration in `CMakeLists.txt`
3. Read the comprehensive `README.md` for details
4. Review `WASM_TRANSFORMATION_PLAN.md` for Phase 2
5. Present findings to stakeholders

### If Something Fails

Check the troubleshooting sections in `README.md`, or:

**Build fails**:
```bash
# Check Emscripten is active
which emcc
# Should show: /path/to/emsdk/upstream/emscripten/emcc

# Try verbose build
cd build
emmake make VERBOSE=1
```

**Browser test fails**:
- Open browser DevTools (F12) → Console tab
- Look for specific error messages
- Ensure you're using a web server (not file://)

**Node.js test fails**:
```bash
# Check Node version
node --version
# Must be v16.0.0 or higher

# Check module exists
ls build/cspro-poc.mjs
# Should exist and be 30KB+
```

## File Overview

| File | Purpose |
|------|---------|
| `CMakeLists.txt` | Emscripten build configuration |
| `bindings.cpp` | Embind API definitions (Dictionary, Engine) |
| `test.html` | Interactive browser test with UI |
| `test-node.js` | Automated CLI test suite (23 tests) |
| `README.md` | Comprehensive documentation |
| `QUICKSTART.md` | This file - get running fast |

## Key Concepts Demonstrated

### 1. ES6 Module Pattern
```javascript
import createCSProModule from './build/cspro-poc.mjs';
const CSPro = await createCSProModule();
```

### 2. Embind Class Binding
```cpp
class_<Dictionary>("Dictionary")
    .constructor<std::string>()
    .function("load", &Dictionary::load)
    .function("getRecordCount", &Dictionary::getRecordCount);
```

### 3. Chunky API Design
```javascript
// ❌ Chatty: Many boundary crossings (slow)
for (const field of fields) {
    engine.processField(field);  // 100 calls
}

// ✅ Chunky: One boundary crossing (fast)
engine.processFields(fields);  // 1 call
```

### 4. Memory Management
```javascript
const dict = new CSPro.Dictionary("test.dcf");
dict.load();
// ... use dictionary ...
dict.delete();  // Explicit cleanup required
```

## Performance Expectations

Based on similar projects:

- **Module Load**: 50-100ms
- **Instantiation**: 10-20ms
- **Method Calls**: < 1ms each
- **Bundle Size**: 50-100KB (debug), 20-30KB (release + gzip)

## Success Metrics

✅ **Compilation**: No errors, warnings acceptable  
✅ **Load Time**: < 200ms on modern hardware  
✅ **Test Pass Rate**: 100% (23/23 tests)  
✅ **API Usability**: Clean, idiomatic JavaScript interface  
✅ **Bundle Size**: < 50KB compressed for production  

## Getting Help

- **Detailed docs**: See `README.md`
- **Architecture**: See `../WASM_TRANSFORMATION_PLAN.md`
- **Emscripten**: https://emscripten.org/docs/
- **Embind**: https://emscripten.org/docs/porting/connecting_cpp_and_javascript/embind.html

## One-Line Build + Test

For the impatient:

```bash
emcmake cmake -B build && cd build && emmake make && cd .. && python3 -m http.server 8000
```

Then open: http://localhost:8000/test.html

---

**Time Investment**: 5 minutes  
**Value Returned**: Proof that CSPro → WASM is viable  
**Risk Mitigated**: Avoids 6-month commitment without validation  

🚀 **Let's get started!**
