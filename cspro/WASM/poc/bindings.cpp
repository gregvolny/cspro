/**
 * CSPro POC - Embind Bindings
 * 
 * This file demonstrates how to expose C++ classes and functions to JavaScript
 * using Emscripten's Embind library.
 * 
 * Based on: "Feasibility Analysis and Architectural Roadmap: Transforming the 
 * CSPro C++ Platform into a WebAssembly-Powered ES6 Module"
 */

#include <emscripten/bind.h>
#include <string>
#include <vector>
#include <memory>

using namespace emscripten;

// ============================================================================
// PROOF OF CONCEPT CLASSES
// ============================================================================

/**
 * Simple Dictionary class for POC
 * In the full implementation, this would bind to the real zDictO classes
 */
class Dictionary {
public:
    Dictionary(const std::string& filename) 
        : filename_(filename), loaded_(false), recordCount_(0) {
    }
    
    /**
     * Load dictionary from file
     * Returns true on success
     */
    bool load() {
        // POC: Simulate loading
        // Real implementation would use CSPro's dictionary loading code
        loaded_ = true;
        recordCount_ = 3;
        recordNames_ = {"PERSON_REC", "HOUSEHOLD_REC", "LOCATION_REC"};
        return true;
    }
    
    /**
     * Get the number of records in the dictionary
     */
    int getRecordCount() const {
        return recordCount_;
    }
    
    /**
     * Get the name of a specific record
     */
    std::string getRecordName(int index) const {
        if (index >= 0 && index < static_cast<int>(recordNames_.size())) {
            return recordNames_[index];
        }
        return "";
    }
    
    /**
     * Get all record names
     * Demonstrates returning std::vector which Embind converts to JS array
     */
    std::vector<std::string> getAllRecordNames() const {
        return recordNames_;
    }
    
    /**
     * Check if dictionary is loaded
     */
    bool isLoaded() const {
        return loaded_;
    }
    
    /**
     * Get filename
     */
    std::string getFilename() const {
        return filename_;
    }

private:
    std::string filename_;
    bool loaded_;
    int recordCount_;
    std::vector<std::string> recordNames_;
};

/**
 * Data structure for demonstrating value_object
 * This shows how to pass complex structures between C++ and JavaScript
 * without manual memory management
 */
struct RecordInfo {
    std::string name;
    int itemCount;
    bool required;
    std::string type;
};

/**
 * Engine class demonstrating chunky API design
 * Following the concept paper's recommendation: make fewer, larger calls
 * instead of many small calls across the JS/WASM boundary
 */
class CSProEngine {
public:
    CSProEngine() : initialized_(false) {
    }
    
    /**
     * Initialize the engine
     */
    bool initialize() {
        initialized_ = true;
        return true;
    }
    
    /**
     * Validate a complete case (demonstration)
     * Returns validation results as a structure
     */
    std::string validateCase(const std::string& caseData) {
        // POC: Simple validation simulation
        if (caseData.empty()) {
            return "ERROR: Case data is empty";
        }
        return "OK: Case is valid";
    }
    
    /**
     * Process data with chunky API
     * Instead of calling getField() 100 times, call processFields() once
     */
    std::vector<std::string> processFields(const std::vector<std::string>& fields) {
        std::vector<std::string> results;
        for (const auto& field : fields) {
            results.push_back("Processed: " + field);
        }
        return results;
    }

private:
    bool initialized_;
};

// ============================================================================
// EMBIND API DEFINITIONS
// ============================================================================

EMSCRIPTEN_BINDINGS(cspro_poc_api) {
    // ========================================================================
    // Dictionary Class Binding
    // ========================================================================
    class_<Dictionary>("Dictionary")
        // Constructor: JavaScript can do: new Module.Dictionary("file.dcf")
        .constructor<const std::string&>()
        
        // Member functions
        .function("load", &Dictionary::load)
        .function("getRecordCount", &Dictionary::getRecordCount)
        .function("getRecordName", &Dictionary::getRecordName)
        .function("getAllRecordNames", &Dictionary::getAllRecordNames)
        .function("isLoaded", &Dictionary::isLoaded)
        
        // Properties (read-only in this case)
        .property("filename", &Dictionary::getFilename)
        .property("recordCount", &Dictionary::getRecordCount)
        ;
    
    // ========================================================================
    // RecordInfo Value Object
    // ========================================================================
    // value_object: Embind automatically converts to/from plain JS objects
    // JavaScript can receive: {name: "PERSON", itemCount: 10, required: true, type: "record"}
    value_object<RecordInfo>("RecordInfo")
        .field("name", &RecordInfo::name)
        .field("itemCount", &RecordInfo::itemCount)
        .field("required", &RecordInfo::required)
        .field("type", &RecordInfo::type)
        ;
    
    // ========================================================================
    // CSProEngine Class Binding
    // ========================================================================
    class_<CSProEngine>("CSProEngine")
        .constructor<>()
        .function("initialize", &CSProEngine::initialize)
        .function("validateCase", &CSProEngine::validateCase)
        .function("processFields", &CSProEngine::processFields)
        ;
    
    // ========================================================================
    // Standard Library Containers
    // ========================================================================
    // Register std::vector<std::string> so it can be passed to/from JavaScript
    register_vector<std::string>("VectorString");
    
    // ========================================================================
    // Utility Functions (standalone, not in a class)
    // ========================================================================
    function("getVersion", optional_override([]() {
        return std::string("CSPro POC v0.1.0");
    }));
    
    function("testRoundTrip", optional_override([](const std::string& input) {
        // Test data round-trip: JS -> C++ -> JS
        return "Received: " + input;
    }));
}

// ============================================================================
// NOTES FOR FULL IMPLEMENTATION
// ============================================================================

/*
In Phase 2, the full engine bindings would include:

1. Complete Dictionary API:
   - Dictionary, Level, Record, Item, ValueSet classes
   - Full metadata access
   - Validation rules

2. Case/Data Management:
   - Case, CaseData classes
   - CRUD operations
   - Data iteration

3. Logic Engine:
   - Expression evaluation
   - Built-in function access
   - Variable manipulation

4. File I/O:
   - Virtual filesystem integration
   - Import/Export functionality

5. Validation:
   - Comprehensive validation API
   - Error reporting structures

Design Principles for Full API:
- Use value_object for data transfer objects (DTOs)
- Return complete structures, not individual fields
- Minimize boundary crossings (chunky not chatty)
- Provide both sync and async variants where appropriate
- Use smart pointers for ownership semantics
- Comprehensive error handling with exceptions
*/
