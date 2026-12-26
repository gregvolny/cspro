# CSPro to WebAssembly ES6 Module Transformation
## Implementation Roadmap

**Status**: Phase 1 - Proof of Concept  
**Last Updated**: 2025-10-24  
**Based on**: "Feasibility Analysis and Architectural Roadmap: Transforming the CSPro C++ Platform into a WebAssembly-Powered ES6 Module"

---

## Executive Summary

This document outlines the phased transformation of the Census and Survey Processing System (CSPro) from a Windows-only MFC desktop application into a modern, portable web-based library powered by WebAssembly and packaged as an ES6 module.

### Key Architectural Decisions

1. **Separation of Concerns**: 
   - ✅ CSPro already separates portable C++ runtime from platform-specific UI
   - ✅ Compile portable runtime to WebAssembly using Emscripten
   - ✅ Build new web UI using modern JavaScript frameworks

2. **Technology Stack**:
   - **Compiler**: Emscripten (Clang/LLVM toolchain)
   - **Build System**: CMake with Emscripten toolchain file
   - **C++/JS Bridge**: Embind for idiomatic JavaScript API
   - **Module Format**: ES6 modules with async instantiation
   - **UI Framework**: React/Vue (framework-agnostic engine)

3. **Deployment Model**:
   - Zero-install web application
   - Progressive Web App (PWA) with offline support
   - Cross-platform (Windows, macOS, Linux, mobile)
   - Reusable ES6 module for integration

---

## Phase 1: Proof of Concept (Current Phase)
**Duration**: 1-2 Sprints  
**Goal**: Validate compilation and JavaScript interop

### Objectives
- [x] Install and configure Emscripten SDK
- [ ] Select isolated test module (recommended: zDictO - Dictionary operations)
- [ ] Create standalone CMakeLists.txt with Emscripten toolchain
- [ ] Implement Embind bindings for 2-3 key functions
- [ ] Build simple HTML test page
- [ ] Validate end-to-end: C++ → WASM → JavaScript → Browser

### Deliverables
1. `poc/` directory with test module
2. `poc/CMakeLists.txt` - Emscripten configuration
3. `poc/bindings.cpp` - Embind API definitions
4. `poc/test.html` - Validation page
5. Generated: `cspro-poc.wasm`, `cspro-poc.js`

### Success Criteria
- ✅ Clean compilation with no errors
- ✅ JavaScript can instantiate module
- ✅ Successfully call C++ functions from browser console
- ✅ Correct data round-trip (C++ → JS → C++)

---

## Phase 2: Full Logic Engine Compilation
**Duration**: 3-6 Sprints  
**Goal**: Complete CSPro runtime as WebAssembly module

### Tasks

#### 2.1 Build System Integration
- Modify `cspro/WASM/CMakeLists.txt` for production use
- Add conditional Emscripten toolchain detection
- Create `build-wasm` target separate from native builds
- Handle all third-party dependencies (SQLite, yaml-cpp, zlib, etc.)

#### 2.2 Code Adaptation
- Audit for Windows-specific code in "shared" runtime
- Add `#ifdef __EMSCRIPTEN__` guards where needed
- Implement web-compatible alternatives for OS calls
- Configure Emscripten virtual filesystem (MEMFS)

#### 2.3 API Design (Critical)
```cpp
// Design principles for Embind API:
// 1. CHUNKY not CHATTY - minimize boundary crossings
// 2. Use value_object for data transfer objects
// 3. Return complete structures, not individual fields
// 4. Support both sync and async operations where appropriate

EMSCRIPTEN_BINDINGS(cspro_engine) {
    // Example: Return complete dictionary structure
    value_object<DictionaryInfo>("DictionaryInfo")
        .field("name", &DictionaryInfo::name)
        .field("recordCount", &DictionaryInfo::recordCount)
        .field("records", &DictionaryInfo::records);
    
    class_<CSProEngine>("CSProEngine")
        .constructor<>()
        .function("loadDictionary", &CSProEngine::loadDictionary)
        .function("getDictionaryInfo", &CSProEngine::getDictionaryInfo)
        .function("validateCase", &CSProEngine::validateCase);
}
```

#### 2.4 Optimization Configuration
```cmake
# Production build flags (cspro/WASM/CMakeLists.txt)
if(CMAKE_BUILD_TYPE STREQUAL "Release")
    target_link_options(${PROJECT_NAME} PRIVATE
        -O3                          # Aggressive optimization
        -flto                        # Link-time optimization
        --closure 1                  # Minify JavaScript glue
        -sEXPORT_ES6=1              # ES6 module output
        -sMODULARIZE=1              # Factory function wrapper
        -sEXPORT_NAME="createCSProModule"
        -sALLOW_MEMORY_GROWTH       # Dynamic memory
        -sMALLOC=emmalloc           # Optimized allocator
        --bind                       # Enable Embind
    )
else()
    target_link_options(${PROJECT_NAME} PRIVATE
        -O0 -g4                     # Debug symbols
        -sASSERTIONS=1              # Runtime checks
        -sEXPORT_ES6=1
        -sMODULARIZE=1
        -sEXPORT_NAME="createCSProModule"
        --bind
    )
endif()
```

#### 2.5 Testing Strategy
- Create Node.js test suite for headless WASM testing
- Test data validation logic
- Test file I/O with Emscripten FS
- Performance benchmarks vs native
- Memory leak detection

### Deliverables
1. `cspro-engine.mjs` - ES6 module
2. `cspro-engine.wasm` - Compiled runtime
3. `cspro-engine.d.ts` - TypeScript definitions
4. API documentation
5. Test suite with >80% coverage

---

## Phase 3: Web UI Development
**Duration**: 6-12 Sprints  
**Goal**: Feature-complete web application

### 3.1 Architecture

```
┌─────────────────────────────────────────┐
│         React/Vue Web Application       │
│  ┌─────────────────────────────────┐   │
│  │   UI Components (JSX/Vue)       │   │
│  │   - Forms                       │   │
│  │   - Data Grid                   │   │
│  │   - Charts                      │   │
│  │   - Dialogs                     │   │
│  └──────────────┬──────────────────┘   │
│                 │                        │
│  ┌──────────────▼──────────────────┐   │
│  │   State Management              │   │
│  │   (Redux/Zustand/Pinia)         │   │
│  └──────────────┬──────────────────┘   │
│                 │                        │
│  ┌──────────────▼──────────────────┐   │
│  │   CSPro API Layer (TypeScript)  │   │
│  └──────────────┬──────────────────┘   │
└─────────────────┼────────────────────────┘
                  │
         ┌────────▼────────┐
         │ cspro-engine.mjs│
         │  (ES6 Module)   │
         └────────┬────────┘
                  │
         ┌────────▼────────┐
         │ cspro-engine.wasm│
         │   (C++ Runtime)  │
         └─────────────────┘
```

### 3.2 Component Library

Implement web equivalents using component mapping table:

| MFC Component | Web Implementation | Library |
|---------------|-------------------|---------|
| CDialog | Modal | React Modal / Material-UI Dialog |
| CListCtrl | Data Grid | AG-Grid / TanStack Table |
| CEdit | Input | HTML5 `<input>` + validation |
| CComboBox | Select | HTML5 `<select>` / Autocomplete |
| CToolBar | AppBar | Custom Flexbox Component |
| CStatusBar | Footer | Status component |

### 3.3 Progressive Web App Features

```javascript
// service-worker.js - Offline support
const CACHE_NAME = 'cspro-v1';
const urlsToCache = [
    '/',
    '/index.html',
    '/cspro-engine.wasm',
    '/cspro-engine.mjs',
    '/styles.css',
    '/app.js'
];

self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(urlsToCache))
    );
});

self.addEventListener('fetch', event => {
    event.respondWith(
        caches.match(event.request)
            .then(response => response || fetch(event.request))
    );
});
```

```json
// manifest.json - PWA manifest
{
    "name": "CSPro Web",
    "short_name": "CSPro",
    "description": "Census and Survey Processing System",
    "start_url": "/",
    "display": "standalone",
    "background_color": "#ffffff",
    "theme_color": "#2c5aa0",
    "icons": [
        {
            "src": "/icons/icon-192.png",
            "sizes": "192x192",
            "type": "image/png"
        },
        {
            "src": "/icons/icon-512.png",
            "sizes": "512x512",
            "type": "image/png"
        }
    ]
}
```

### 3.4 Development Workflow

```bash
# Development server with hot reload
npm run dev

# Build for production
npm run build

# Test suite
npm run test

# E2E tests
npm run test:e2e
```

---

## Production Deployment

### Server Configuration

#### Nginx Configuration
```nginx
# nginx.conf
server {
    listen 80;
    server_name cspro.example.com;
    root /var/www/cspro;
    
    # Enable Brotli compression
    brotli on;
    brotli_types application/wasm application/javascript text/css;
    
    # Fallback to Gzip if Brotli not supported
    gzip on;
    gzip_types application/wasm application/javascript text/css;
    
    # CRITICAL: Correct MIME type for WASM
    location ~* \.wasm$ {
        types { application/wasm wasm; }
        add_header Content-Type application/wasm;
        # Enable streaming compilation
        add_header Cross-Origin-Embedder-Policy require-corp;
        add_header Cross-Origin-Opener-Policy same-origin;
    }
    
    # ES6 modules
    location ~* \.mjs$ {
        types { application/javascript mjs; }
        add_header Content-Type application/javascript;
    }
    
    # Cache static assets
    location ~* \.(wasm|mjs|js|css|png|jpg|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

### Build Pipeline

```yaml
# .github/workflows/build-wasm.yml
name: Build CSPro WASM

on:
  push:
    branches: [dev, main]
  pull_request:

jobs:
  build:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Emscripten
        uses: mymindstorm/setup-emsdk@v12
        with:
          version: '3.1.45'
      
      - name: Configure CMake
        run: |
          cd cspro/WASM
          emcmake cmake -B build -DCMAKE_BUILD_TYPE=Release
      
      - name: Build
        run: |
          cd cspro/WASM/build
          emmake make -j$(nproc)
      
      - name: Test
        run: |
          cd cspro/WASM/build
          node test-runner.js
      
      - name: Upload artifacts
        uses: actions/upload-artifact@v3
        with:
          name: cspro-wasm
          path: |
            cspro/WASM/build/*.wasm
            cspro/WASM/build/*.mjs
```

---

## Risk Management

### Risk 1: Performance Bottlenecks
**Mitigation**: 
- Design chunky API (return complete structures)
- Profile with Chrome DevTools Performance tab
- Use browser's `performance.measure()` API
- Optimize hot paths in C++

### Risk 2: Large Binary Size
**Mitigation**:
- Enable `-Os` and `--closure 1` in production
- Configure Brotli compression (3-4x reduction)
- Consider code splitting for future phases
- Lazy-load non-critical modules

### Risk 3: Build Complexity
**Mitigation**:
- Phase 1 POC validates approach on small scale
- Dedicated CMake/Emscripten expert on team
- Comprehensive documentation
- CI/CD pipeline for reproducible builds

---

## Success Metrics

### Phase 1 (POC)
- ✅ Successful compilation of test module
- ✅ JavaScript can call C++ functions
- ✅ Data round-trip validation

### Phase 2 (Engine)
- Bundle size <5MB (compressed)
- Load time <3 seconds on 3G
- Zero compilation errors
- Test coverage >80%

### Phase 3 (UI)
- Feature parity with desktop app
- Lighthouse score >90
- Cross-browser compatibility (Chrome, Firefox, Safari, Edge)
- Mobile-responsive design
- PWA installable

### Production
- 99.9% uptime
- <100ms p95 latency
- Positive user feedback
- Active adoption metrics

---

## Next Steps

1. ✅ Review and approve transformation plan
2. ⏳ Set up Emscripten development environment
3. ⏳ Select and isolate test module for POC
4. ⏳ Create initial Embind bindings
5. ⏳ Build and test POC
6. ⏳ Present POC results to stakeholders
7. ⏳ Begin Phase 2 if POC successful

---

## References

- Emscripten Documentation: https://emscripten.org/docs/
- WebAssembly Specification: https://webassembly.github.io/spec/
- Embind Reference: https://emscripten.org/docs/porting/connecting_cpp_and_javascript/embind.html
- CMake Documentation: https://cmake.org/documentation/
- Original Concept Paper: "CSPro to ESM6 WASM Transformation.pdf"
