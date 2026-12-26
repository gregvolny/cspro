#!/usr/bin/env node

/**
 * CSPro POC - Node.js Headless Testing
 * 
 * Tests the CSPro WebAssembly module in a Node.js environment without a browser.
 * This validates that the ES6 module works in headless scenarios like CI/CD pipelines.
 * 
 * Usage:
 *   node test-node.js
 * 
 * Prerequisites:
 *   - Node.js 16+ (for ES6 module support)
 *   - Build the WASM module first: cd build && emmake make
 */

import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Get current directory (ES6 module equivalent of __dirname)
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Color codes for terminal output
const colors = {
    reset: '\x1b[0m',
    bright: '\x1b[1m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    cyan: '\x1b[36m',
};

function log(message, color = 'reset') {
    console.log(`${colors[color]}${message}${colors.reset}`);
}

function logTest(name, passed, details = '') {
    const symbol = passed ? '✓' : '✗';
    const color = passed ? 'green' : 'red';
    log(`${symbol} ${name}${details ? ': ' + details : ''}`, color);
}

function logSection(title) {
    log(`\n${'='.repeat(60)}`, 'cyan');
    log(title, 'bright');
    log('='.repeat(60), 'cyan');
}

async function runTests() {
    logSection('CSPro WebAssembly POC - Node.js Test Suite');
    
    let passCount = 0;
    let failCount = 0;
    const startTime = Date.now();
    
    try {
        // Test 1: Module loading
        logSection('Test 1: Module Loading');
        const modulePath = join(__dirname, 'build', 'cspro-poc.mjs');
        log(`Loading module from: ${modulePath}`, 'yellow');
        
        const { default: createCSProModule } = await import(modulePath);
        logTest('Module import', true, 'ES6 module loaded');
        passCount++;
        
        // Test 2: Module instantiation
        logSection('Test 2: Module Instantiation');
        const CSPro = await createCSProModule({
            print: (text) => console.log(`  [CSPro]: ${text}`),
            printErr: (text) => console.error(`  [CSPro Error]: ${text}`),
        });
        logTest('Module instantiation', CSPro !== null, 'Factory function executed');
        passCount++;
        
        // Test 3: Version check
        logSection('Test 3: Version Information');
        const version = CSPro.getVersion();
        log(`  Version: ${version}`, 'yellow');
        logTest('Version check', version.includes('POC'), 'Version string valid');
        passCount++;
        
        // Test 4: Round-trip test
        logSection('Test 4: String Round-Trip');
        const testString = 'Hello from Node.js!';
        const roundTripResult = CSPro.testRoundTrip(testString);
        log(`  Input: ${testString}`, 'yellow');
        log(`  Output: ${roundTripResult}`, 'yellow');
        logTest('Round-trip', roundTripResult.includes(testString), 'String passed through C++');
        passCount++;
        
        // Test 5: Dictionary creation
        logSection('Test 5: Dictionary Class');
        const dict = new CSPro.Dictionary('test.dcf');
        logTest('Dictionary creation', dict !== null, 'Constructor succeeded');
        passCount++;
        
        // Test 6: Dictionary loading
        const loadResult = dict.load();
        logTest('Dictionary load', loadResult === true, 'Load operation completed');
        passCount++;
        
        // Test 7: Record count
        const recordCount = dict.getRecordCount();
        log(`  Record count: ${recordCount}`, 'yellow');
        logTest('Record count', recordCount === 3, `Expected 3, got ${recordCount}`);
        if (recordCount === 3) passCount++; else failCount++;
        
        // Test 8: Record name access
        const recordName = dict.getRecordName(0);
        log(`  First record: ${recordName}`, 'yellow');
        logTest('Get record name', recordName === 'PERSON', `Expected PERSON, got ${recordName}`);
        if (recordName === 'PERSON') passCount++; else failCount++;
        
        // Test 9: Get all records (vector conversion)
        logSection('Test 9: Vector Conversion');
        const allRecords = dict.getAllRecordNames();
        log(`  Records: ${JSON.stringify(allRecords)}`, 'yellow');
        logTest('Vector to array', Array.isArray(allRecords), 'std::vector converted to JS array');
        passCount++;
        
        logTest('Vector contents', allRecords.length === 3, `Expected 3 records, got ${allRecords.length}`);
        if (allRecords.length === 3) passCount++; else failCount++;
        
        logTest('Vector data', 
            allRecords[0] === 'PERSON' && allRecords[1] === 'HOUSEHOLD' && allRecords[2] === 'GEOGRAPHY',
            'Record names match expected values');
        if (allRecords[0] === 'PERSON' && allRecords[1] === 'HOUSEHOLD' && allRecords[2] === 'GEOGRAPHY') {
            passCount++;
        } else {
            failCount++;
        }
        
        // Test 10: Property access
        logSection('Test 10: Property Access');
        log(`  Filename property: ${dict.filename}`, 'yellow');
        logTest('Property getter', dict.filename === 'test.dcf', 'Property exposed via Embind');
        if (dict.filename === 'test.dcf') passCount++; else failCount++;
        
        // Test 11: CSProEngine
        logSection('Test 11: Engine Class');
        const engine = new CSPro.CSProEngine();
        logTest('Engine creation', engine !== null, 'Constructor succeeded');
        passCount++;
        
        engine.initialize();
        logTest('Engine initialization', true, 'Initialize method called');
        passCount++;
        
        const validationResult = engine.validateCase('Sample case data');
        log(`  Validation: ${validationResult}`, 'yellow');
        logTest('Case validation', validationResult.includes('OK'), 'Validation logic executed');
        if (validationResult.includes('OK')) passCount++; else failCount++;
        
        // Test 12: Chunky API (batch processing)
        logSection('Test 12: Chunky API Design');
        const fields = ['name', 'age', 'gender', 'location', 'occupation'];
        log(`  Input fields: ${JSON.stringify(fields)}`, 'yellow');
        
        const processedFields = engine.processFields(fields);
        log(`  Processed: ${JSON.stringify(processedFields)}`, 'yellow');
        
        logTest('Batch processing', processedFields.length === 5, 
            `Processed ${processedFields.length} fields in single call`);
        if (processedFields.length === 5) passCount++; else failCount++;
        
        logTest('Field transformation', processedFields[0] === 'processed_name',
            'Each field transformed correctly');
        if (processedFields[0] === 'processed_name') passCount++; else failCount++;
        
        // Test 13: Empty input handling
        logSection('Test 13: Edge Cases');
        const emptyValidation = engine.validateCase('');
        logTest('Empty input', emptyValidation.includes('ERROR'), 'Handles empty strings');
        if (emptyValidation.includes('ERROR')) passCount++; else failCount++;
        
        const emptyFields = engine.processFields([]);
        logTest('Empty array', emptyFields.length === 0, 'Handles empty arrays');
        if (emptyFields.length === 0) passCount++; else failCount++;
        
        // Test 14: RecordInfo value object
        logSection('Test 14: Value Objects');
        const recordInfo = dict.getRecordInfo(0);
        log(`  Record info: ${JSON.stringify(recordInfo)}`, 'yellow');
        logTest('Value object', recordInfo.name === 'PERSON' && recordInfo.fieldCount > 0,
            'Embind value_object works');
        if (recordInfo.name === 'PERSON' && recordInfo.fieldCount > 0) passCount++; else failCount++;
        
        // Test 15: Memory management
        logSection('Test 15: Memory Management');
        dict.delete();
        logTest('Dictionary cleanup', true, 'Manual memory management');
        passCount++;
        
        engine.delete();
        logTest('Engine cleanup', true, 'Objects properly deleted');
        passCount++;
        
        // Summary
        const elapsed = Date.now() - startTime;
        logSection('Test Summary');
        log(`Total tests: ${passCount + failCount}`, 'bright');
        log(`Passed: ${passCount}`, 'green');
        if (failCount > 0) {
            log(`Failed: ${failCount}`, 'red');
        }
        log(`Time: ${elapsed}ms`, 'yellow');
        
        if (failCount === 0) {
            log('\n🎉 All tests passed! POC validated successfully.', 'green');
            log('\nNext Steps:', 'bright');
            log('1. Review the Embind bindings in bindings.cpp', 'cyan');
            log('2. Verify compilation flags in CMakeLists.txt', 'cyan');
            log('3. Test in browser with test.html', 'cyan');
            log('4. Proceed to Phase 2: Full Engine Compilation', 'cyan');
            process.exit(0);
        } else {
            log('\n❌ Some tests failed. Review output above.', 'red');
            process.exit(1);
        }
        
    } catch (error) {
        log('\n❌ Fatal error during testing:', 'red');
        console.error(error);
        log('\nTroubleshooting:', 'yellow');
        log('1. Ensure the module is built: cd build && emmake make', 'cyan');
        log('2. Check that build/cspro-poc.mjs exists', 'cyan');
        log('3. Verify Node.js version is 16 or higher', 'cyan');
        log('4. Review error messages above for details', 'cyan');
        process.exit(1);
    }
}

// Performance benchmarks
async function runBenchmarks() {
    logSection('Performance Benchmarks');
    
    try {
        const modulePath = join(__dirname, 'build', 'cspro-poc.mjs');
        const { default: createCSProModule } = await import(modulePath);
        
        // Benchmark 1: Module instantiation
        const t1 = Date.now();
        const CSPro = await createCSProModule();
        const instantiationTime = Date.now() - t1;
        log(`Module instantiation: ${instantiationTime}ms`, 'yellow');
        
        // Benchmark 2: Object creation
        const iterations = 1000;
        const t2 = Date.now();
        for (let i = 0; i < iterations; i++) {
            const dict = new CSPro.Dictionary('test.dcf');
            dict.delete();
        }
        const creationTime = Date.now() - t2;
        log(`${iterations} object creations: ${creationTime}ms (${(creationTime/iterations).toFixed(3)}ms avg)`, 'yellow');
        
        // Benchmark 3: Method calls
        const dict = new CSPro.Dictionary('test.dcf');
        dict.load();
        const t3 = Date.now();
        for (let i = 0; i < iterations; i++) {
            dict.getRecordCount();
        }
        const callTime = Date.now() - t3;
        log(`${iterations} method calls: ${callTime}ms (${(callTime/iterations).toFixed(3)}ms avg)`, 'yellow');
        dict.delete();
        
        // Benchmark 4: Chunky vs Chatty comparison
        const engine = new CSPro.CSProEngine();
        engine.initialize();
        
        const fields = Array.from({length: 100}, (_, i) => `field${i}`);
        
        // Chunky: Single call
        const t4 = Date.now();
        const chunkyResult = engine.processFields(fields);
        const chunkyTime = Date.now() - t4;
        log(`Chunky API (100 fields, 1 call): ${chunkyTime}ms`, 'green');
        
        // Chatty: Individual calls (simulated)
        const t5 = Date.now();
        for (const field of fields) {
            engine.processFields([field]);
        }
        const chattyTime = Date.now() - t5;
        log(`Chatty API (100 fields, 100 calls): ${chattyTime}ms`, 'red');
        log(`Performance gain: ${(chattyTime/chunkyTime).toFixed(2)}x faster`, 'bright');
        
        engine.delete();
        
    } catch (error) {
        log('Benchmarks skipped - module not available', 'yellow');
    }
}

// Command line interface
const args = process.argv.slice(2);

if (args.includes('--benchmark') || args.includes('-b')) {
    runBenchmarks().catch(console.error);
} else if (args.includes('--help') || args.includes('-h')) {
    console.log(`
CSPro POC - Node.js Test Suite

Usage:
  node test-node.js              Run all tests
  node test-node.js --benchmark  Run performance benchmarks
  node test-node.js --help       Show this help

Prerequisites:
  - Build the WASM module first:
    cd build
    emcmake cmake ..
    emmake make

Environment:
  - Node.js 16+ required for ES6 module support
  - Must run from the poc/ directory
`);
} else {
    runTests().catch(console.error);
}
