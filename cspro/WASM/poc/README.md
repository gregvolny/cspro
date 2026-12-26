# Phase 1: Proof of Concept

## Overview
This directory contains the initial proof-of-concept for compiling CSPro C++ code to WebAssembly.

## Goal
Validate that:
1. Emscripten can compile CSPro C++ code
2. Embind can create usable JavaScript APIs
3. The compiled module works in a web browser
4. Data can successfully round-trip between C++ and JavaScript

## Selected Test Module
**zDictO** - Dictionary operations module

Reasons for selection:
- Self-contained business logic
- Minimal external dependencies
- Representative of CSPro's core functionality
- Clear input/output for testing

## Structure

```
poc/
├── README.md (this file)
├── CMakeLists.txt          # Minimal Emscripten build configuration
├── bindings.cpp            # Embind API definitions
├── test.html               # Browser test page
├── test-node.js            # Node.js test script
└── build/                  # Generated build artifacts
    ├── cspro-poc.wasm      # Compiled WebAssembly binary
    ├── cspro-poc.mjs       # ES6 module glue code
    └── cspro-poc.data      # Preloaded file data
```

## Build Instructions

### Prerequisites
1. Install Emscripten SDK:
```bash
# Clone emsdk
git clone https://github.com/emscripten-core/emsdk.git
cd emsdk

# Install and activate latest
./emsdk install latest
./emsdk activate latest

# Activate for current session
source ./emsdk_env.sh  # Linux/macOS
# Or use "Emscripten Command Prompt" on Windows
```

### Build Steps

```bash
# Navigate to POC directory
cd cspro/WASM/poc

# Configure with Emscripten
emcmake cmake -B build -DCMAKE_BUILD_TYPE=Debug

# Build
cd build
emmake make

# Or build in release mode for optimization testing
emcmake cmake -B build -DCMAKE_BUILD_TYPE=Release
cd build
emmake make
```

### Testing

After a successful build, you have two comprehensive test options:

#### Option 1: Browser Test (Interactive UI)

The browser test provides a visual, interactive interface with automated test suite and manual controls.

**Requirements**:
- Modern web browser (Chrome, Firefox, Edge, Safari)
- Local web server (for ES6 module loading)

**Steps**:

```bash
# Navigate to POC directory
cd cspro/WASM/poc

# Start a local web server (choose one method):

# Method 1: Python (most common)
python -m http.server 8000
# OR
python3 -m http.server 8000

# Method 2: Node.js http-server (install: npm install -g http-server)
http-server -p 8000

# Method 3: PHP (if installed)
php -S localhost:8000

# Method 4: VS Code Live Server extension (right-click test.html → Open with Live Server)
```

**Open browser**:
```
http://localhost:8000/test.html
```

**What you'll see**:
1. ✅ Module load status with timing
2. 🧪 Automated test suite runs immediately
3. 🎮 Interactive buttons to test Dictionary and Engine classes
4. 📊 Performance metrics and test results
5. 💻 Developer console instructions for manual experimentation

**Console experiments** (F12 to open DevTools):
```javascript
// Module is available as window.CSPro
const dict = new CSPro.Dictionary("example.dcf");
dict.load();
console.log(dict.getAllRecordNames());
dict.delete();

const engine = new CSPro.CSProEngine();
engine.initialize();
console.log(engine.validateCase("test data"));
engine.delete();
```

#### Option 2: Node.js Test (Headless/Automated)

The Node.js test provides a comprehensive command-line test suite ideal for CI/CD pipelines.

**Requirements**:
- Node.js 16 or higher (for ES6 module support)

**Steps**:

```bash
# Navigate to POC directory
cd cspro/WASM/poc

# Run all tests
node test-node.js

# Run with performance benchmarks
node test-node.js --benchmark

# Show help
node test-node.js --help
```

**Test coverage** (23 automated tests):
- ✓ Module loading and instantiation
- ✓ Version information
- ✓ String round-trip (C++ ↔ JS)
- ✓ Dictionary class (create, load, query)
- ✓ Record access and enumeration
- ✓ Vector conversion (std::vector → JS array)
- ✓ Property access via Embind
- ✓ CSProEngine class
- ✓ Case validation logic
- ✓ Chunky API batch processing
- ✓ Edge cases (empty inputs)
- ✓ Value objects (RecordInfo)
- ✓ Memory management (delete())

**Benchmark tests**:
- Module instantiation time
- Object creation overhead
- Method call performance
- Chunky vs Chatty API comparison (demonstrates boundary crossing cost)

**Expected output**:
```
============================================================
CSPro WebAssembly POC - Node.js Test Suite
============================================================

============================================================
Test 1: Module Loading
============================================================
Loading module from: /path/to/poc/build/cspro-poc.mjs
✓ Module import: ES6 module loaded

... (22 more tests) ...

============================================================
Test Summary
============================================================
Total tests: 23
Passed: 23
Time: 45ms

🎉 All tests passed! POC validated successfully.

Next Steps:
1. Review the Embind bindings in bindings.cpp
2. Verify compilation flags in CMakeLists.txt
3. Test in browser with test.html
4. Proceed to Phase 2: Full Engine Compilation
```

**Troubleshooting Node.js tests**:

If tests fail, check:

1. **Module not found**:
   ```bash
   # Ensure build completed successfully
   ls build/cspro-poc.mjs
   # Should exist and be ~30KB+
   ```

2. **Node.js version**:
   ```bash
   node --version
   # Must be v16.0.0 or higher
   ```

3. **Wrong directory**:
   ```bash
   # Must run from poc/ directory, not build/
   pwd
   # Should end with: cspro/WASM/poc
   ```

4. **Syntax errors**:
   - Check that emmake make completed without errors
   - Try rebuilding in Debug mode for better error messages

## Expected Output

### Success Criteria
1. ✅ Clean compilation with no errors
2. ✅ Module loads in browser without exceptions
3. ✅ JavaScript can instantiate CSPro classes
4. ✅ C++ functions return correct results
5. ✅ Complex data structures can be passed between C++ and JS

### Example Console Output
```
CSPro POC Module loaded successfully
Testing Dictionary operations...
✓ Created Dictionary instance
✓ Loaded dictionary from file
✓ Record count: 5
✓ Record names: [PERSON, HOUSEHOLD, LOCATION, ...]
✓ Memory cleanup successful
All POC tests passed!
```

## Key Findings to Document

During POC testing, document:
1. **Compilation Issues**: Any Windows-specific code that needs #ifdef guards
2. **Performance**: Initial load time, execution speed
3. **Binary Size**: Uncompressed and compressed .wasm size
4. **API Usability**: How intuitive is the Embind API from JavaScript?
5. **Memory Management**: Any memory leaks or cleanup issues

## Next Steps After POC Success

1. Present findings to stakeholders
2. Document lessons learned
3. Refine CMake configuration based on POC
4. Begin Phase 2: Full engine compilation
5. Start designing comprehensive Embind API

## Troubleshooting

### Issue: Module fails to load
- Check browser console for specific error
- Verify MIME type is application/wasm
- Check CORS headers if serving from different origin

### Issue: Compilation errors
- Ensure using Emscripten environment (check `which emcc`)
- Verify all paths in CMakeLists.txt are correct
- Check for Windows-specific API calls in code

### Issue: Runtime crashes
- Build with `-sASSERTIONS=1` for better error messages
- Use `-g4` flag for source maps and debugging
- Check for memory management issues

## Resources

- [Emscripten Documentation](https://emscripten.org/docs/)
- [Embind Tutorial](https://emscripten.org/docs/porting/connecting_cpp_and_javascript/embind.html)
- [WebAssembly Debugging](https://developer.chrome.com/blog/wasm-debugging-2020/)
