/**
 * CSPro POC Development Server
 * 
 * Simple Express server to serve the POC test files with proper MIME types
 * for WebAssembly modules.
 * 
 * Features:
 * - Serves static files from current directory
 * - Proper MIME types for .wasm and .mjs files
 * - CORS enabled for development
 * - Auto-opens browser on startup
 * - Detailed logging
 */

import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 8000;

// Enable CORS for development
app.use(cors());

// Custom middleware for MIME types and logging
app.use((req, res, next) => {
    // Log all requests
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    
    // Set proper MIME types for WebAssembly files
    if (req.url.endsWith('.wasm')) {
        res.type('application/wasm');
    } else if (req.url.endsWith('.mjs')) {
        res.type('application/javascript');
    } else if (req.url.endsWith('.js')) {
        res.type('application/javascript');
    }
    
    next();
});

// Serve static files from current directory
app.use(express.static(__dirname, {
    setHeaders: (res, path) => {
        // Additional headers for security and caching
        if (path.endsWith('.wasm')) {
            res.set('Content-Type', 'application/wasm');
            res.set('Cache-Control', 'public, max-age=3600');
        }
        if (path.endsWith('.mjs') || path.endsWith('.js')) {
            res.set('Content-Type', 'application/javascript');
        }
    }
}));

// Redirect root to test.html
app.get('/', (req, res) => {
    res.redirect('/test.html');
});

// Health check endpoint
app.get('/health', (req, res) => {
    const buildExists = existsSync(join(__dirname, 'build', 'cspro-poc.mjs'));
    const wasmExists = existsSync(join(__dirname, 'build', 'cspro-poc.wasm'));
    
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        build: {
            module: buildExists,
            wasm: wasmExists,
            ready: buildExists && wasmExists
        }
    });
});

// 404 handler
app.use((req, res) => {
    console.log(`404 - Not Found: ${req.url}`);
    res.status(404).send(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>404 - Not Found</title>
            <style>
                body {
                    font-family: Arial, sans-serif;
                    max-width: 600px;
                    margin: 100px auto;
                    padding: 20px;
                    text-align: center;
                }
                h1 { color: #dc3545; }
                .links { margin-top: 30px; }
                .links a {
                    display: inline-block;
                    margin: 10px;
                    padding: 10px 20px;
                    background: #007bff;
                    color: white;
                    text-decoration: none;
                    border-radius: 5px;
                }
                .links a:hover { background: #0056b3; }
            </style>
        </head>
        <body>
            <h1>404 - Page Not Found</h1>
            <p>The requested resource <code>${req.url}</code> was not found.</p>
            <div class="links">
                <a href="/test.html">Browser Test</a>
                <a href="/health">Health Check</a>
            </div>
        </body>
        </html>
    `);
});

// Start server
app.listen(PORT, () => {
    console.log('╔════════════════════════════════════════════════════════════╗');
    console.log('║         CSPro WebAssembly POC - Development Server        ║');
    console.log('╚════════════════════════════════════════════════════════════╝');
    console.log('');
    console.log(`📡 Server running at: http://localhost:${PORT}`);
    console.log('');
    console.log('Available endpoints:');
    console.log(`  🧪 Browser Test:  http://localhost:${PORT}/test.html`);
    console.log(`  ❤️  Health Check:  http://localhost:${PORT}/health`);
    console.log('');
    
    // Check if build exists
    const buildExists = existsSync(join(__dirname, 'build', 'cspro-poc.mjs'));
    const wasmExists = existsSync(join(__dirname, 'build', 'cspro-poc.wasm'));
    
    if (buildExists && wasmExists) {
        console.log('✅ Build files found - Ready to test!');
        console.log('');
        console.log('👉 Open your browser to: http://localhost:${PORT}/test.html');
    } else {
        console.log('⚠️  Build files not found!');
        console.log('');
        console.log('Please build the POC first:');
        console.log('  cd build');
        console.log('  emcmake cmake ..');
        console.log('  emmake make');
    }
    
    console.log('');
    console.log('Press Ctrl+C to stop the server');
    console.log('────────────────────────────────────────────────────────────');
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n\n👋 Shutting down server...');
    process.exit(0);
});

process.on('SIGTERM', () => {
    console.log('\n\n👋 Shutting down server...');
    process.exit(0);
});
