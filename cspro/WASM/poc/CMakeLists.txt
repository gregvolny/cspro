cmake_minimum_required(VERSION 3.13)

project(CSProPOC)

# This is a minimal POC build that demonstrates:
# 1. Compiling a CSPro module to WebAssembly
# 2. Creating JavaScript bindings with Embind
# 3. Generating an ES6 module output

# Set C++ standard
set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

# Include parent directories for dependencies
set(CSPRO_ROOT "${CMAKE_CURRENT_SOURCE_DIR}/../..")

# For POC, we'll create a minimal test wrapper around zDictO
# In a real scenario, you'd include the actual module subdirectories

# Add source files for POC
add_executable(${PROJECT_NAME}
    bindings.cpp
    # Additional test sources can be added here
)

# Include directories
target_include_directories(${PROJECT_NAME} PRIVATE
    ${CSPRO_ROOT}
    ${CSPRO_ROOT}/engine
    ${CSPRO_ROOT}/zDictO
)

# Emscripten-specific compilation settings
if(EMSCRIPTEN)
    message(STATUS "Configuring for WebAssembly with Emscripten")
    
    # Enable Embind for C++/JavaScript interop
    target_link_options(${PROJECT_NAME} PRIVATE
        --bind
    )
    
    # Enable exceptions (CSPro uses C++ exceptions)
    target_link_options(${PROJECT_NAME} PRIVATE
        -fwasm-exceptions
    )
    
    # Allow memory to grow dynamically
    target_link_options(${PROJECT_NAME} PRIVATE
        -sALLOW_MEMORY_GROWTH=1
    )
    
    # ES6 Module Configuration (Critical for modern web apps)
    target_link_options(${PROJECT_NAME} PRIVATE
        -sMODULARIZE=1                    # Wrap in factory function
        -sEXPORT_ES6=1                    # Use ES6 export syntax
        -sEXPORT_NAME="createCSProModule" # Name the factory function
    )
    
    # Environment
    target_link_options(${PROJECT_NAME} PRIVATE
        -sENVIRONMENT=web,node            # Support both browser and Node.js
    )
    
    # Debug vs Release settings
    if(CMAKE_BUILD_TYPE STREQUAL "Debug")
        message(STATUS "Debug build: Enabling assertions and debug symbols")
        
        target_link_options(${PROJECT_NAME} PRIVATE
            -O0                           # No optimization for fast builds
            -g4                           # Full debug info with source maps
            -sASSERTIONS=1                # Enable runtime checks
            -sSTACK_OVERFLOW_CHECK=2      # Detect stack overflows
        )
        
    else()
        message(STATUS "Release build: Enabling optimizations")
        
        target_link_options(${PROJECT_NAME} PRIVATE
            -O3                           # Maximum optimization
            -flto                         # Link-time optimization
            # --closure 1                 # Uncomment for production (slow build)
        )
    endif()
    
    # Set output name
    set_target_properties(${PROJECT_NAME} PROPERTIES
        OUTPUT_NAME "cspro-poc"
        SUFFIX ".mjs"                     # ES6 module extension
    )
    
    # Preload any necessary data files (example)
    # target_link_options(${PROJECT_NAME} PRIVATE
    #     --preload-file ${CMAKE_CURRENT_SOURCE_DIR}/data@/data
    # )
    
else()
    message(FATAL_ERROR "This POC must be built with Emscripten. Use: emcmake cmake ..")
endif()

# Link against required CSPro libraries (for full build)
# For POC, we'll start minimal and add dependencies as needed
# target_link_libraries(${PROJECT_NAME}
#     zDictO
#     zUtilO
#     engine
# )

message(STATUS "POC Configuration Complete")
message(STATUS "Build with: emmake make")
message(STATUS "Output will be: cspro-poc.mjs and cspro-poc.wasm")
