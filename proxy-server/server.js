const express = require('express');
const puppeteer = require('puppeteer');
const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3001;

// ============================================
// DATABASE SETUP
// ============================================

const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'data', 'listings.db');

// Ensure data directory exists
const dataDir = path.dirname(DB_PATH);
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

const db = new Database(DB_PATH);

// Enable WAL mode for better concurrent access
db.pragma('journal_mode = WAL');

// Create listings table if it doesn't exist
db.exec(`
    CREATE TABLE IF NOT EXISTS listings (
        id TEXT PRIMARY KEY,
        data TEXT NOT NULL,
        notes TEXT DEFAULT '',
        status TEXT DEFAULT 'new',
        negotiation_percent REAL,
        rating_location INTEGER,
        rating_layout INTEGER,
        rating_vibe INTEGER,
        investment_cost REAL,
        location_override TEXT,
        viewing_details TEXT,
        linked_mortgage_id TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
    )
`);

// Add viewing_details column if it doesn't exist (migration for existing DBs)
try {
    db.exec(`ALTER TABLE listings ADD COLUMN viewing_details TEXT`);
    console.log('Added viewing_details column');
} catch (e) {
    // Column already exists, ignore
};

// Create index on status for filtering
db.exec(`
    CREATE INDEX IF NOT EXISTS idx_listings_status ON listings(status)
`);

console.log('Database initialized at:', DB_PATH);

// ============================================
// BROWSER SETUP (for scraping)
// ============================================

let browser = null;

async function getBrowser() {
    if (!browser) {
        browser = await puppeteer.launch({
            headless: 'new',
            executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || undefined,
            args: [
                '--no-sandbox',
                '--disable-setuid-sandbox',
                '--disable-dev-shm-usage',
                '--disable-accelerated-2d-canvas',
                '--disable-gpu',
                '--window-size=1920x1080',
            ],
        });
    }
    return browser;
}

// ============================================
// MIDDLEWARE
// ============================================

// JSON body parser
app.use(express.json());

// CORS middleware
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        return res.sendStatus(200);
    }
    next();
});

// ============================================
// LISTINGS API ENDPOINTS
// ============================================

// Helper: Convert DB row to listing object
function rowToListing(row) {
    return {
        id: row.id,
        data: JSON.parse(row.data),
        notes: row.notes || '',
        status: row.status,
        negotiationPercent: row.negotiation_percent,
        ratingLocation: row.rating_location,
        ratingLayout: row.rating_layout,
        ratingVibe: row.rating_vibe,
        investmentCost: row.investment_cost,
        locationOverride: row.location_override ? JSON.parse(row.location_override) : undefined,
        viewingDetails: row.viewing_details ? JSON.parse(row.viewing_details) : undefined,
        linkedMortgageId: row.linked_mortgage_id,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
    };
}

// GET /api/listings - Get all listings
app.get('/api/listings', (req, res) => {
    try {
        const rows = db.prepare('SELECT * FROM listings ORDER BY created_at DESC').all();
        const listings = rows.map(rowToListing);
        res.json(listings);
    } catch (error) {
        console.error('Error fetching listings:', error);
        res.status(500).json({ error: 'Failed to fetch listings' });
    }
});

// GET /api/listings/:id - Get a single listing
app.get('/api/listings/:id', (req, res) => {
    try {
        const row = db.prepare('SELECT * FROM listings WHERE id = ?').get(req.params.id);
        if (!row) {
            return res.status(404).json({ error: 'Listing not found' });
        }
        res.json(rowToListing(row));
    } catch (error) {
        console.error('Error fetching listing:', error);
        res.status(500).json({ error: 'Failed to fetch listing' });
    }
});

// POST /api/listings - Create a new listing
app.post('/api/listings', (req, res) => {
    try {
        const { data, notes = '', negotiationPercent } = req.body;

        if (!data || !data.url) {
            return res.status(400).json({ error: 'Listing data with URL is required' });
        }

        // Check if listing with same URL already exists (fetch all and check in JS)
        const allListings = db.prepare('SELECT * FROM listings').all();
        const existing = allListings.find(row => {
            try {
                const rowData = JSON.parse(row.data);
                return rowData.url === data.url;
            } catch {
                return false;
            }
        });

        const now = new Date().toISOString();

        if (existing) {
            // Update existing listing
            const stmt = db.prepare(`
                UPDATE listings 
                SET data = ?, negotiation_percent = ?, updated_at = ?
                WHERE id = ?
            `);
            stmt.run(JSON.stringify(data), negotiationPercent || null, now, existing.id);

            const updated = db.prepare('SELECT * FROM listings WHERE id = ?').get(existing.id);
            return res.json(rowToListing(updated));
        }

        // Create new listing
        const id = `listing_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

        const stmt = db.prepare(`
            INSERT INTO listings (id, data, notes, status, negotiation_percent, created_at, updated_at)
            VALUES (?, ?, ?, 'new', ?, ?, ?)
        `);
        stmt.run(id, JSON.stringify(data), notes, negotiationPercent || null, now, now);

        const newRow = db.prepare('SELECT * FROM listings WHERE id = ?').get(id);
        res.status(201).json(rowToListing(newRow));
    } catch (error) {
        console.error('Error creating listing:', error);
        res.status(500).json({ error: 'Failed to create listing' });
    }
});

// PUT /api/listings/:id - Update a listing
app.put('/api/listings/:id', (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;

        // Check if listing exists
        const existing = db.prepare('SELECT * FROM listings WHERE id = ?').get(id);
        if (!existing) {
            return res.status(404).json({ error: 'Listing not found' });
        }

        const now = new Date().toISOString();

        // Build update query dynamically
        const fields = [];
        const values = [];

        if (updates.data !== undefined) {
            fields.push('data = ?');
            values.push(JSON.stringify(updates.data));
        }
        if (updates.notes !== undefined) {
            fields.push('notes = ?');
            values.push(updates.notes);
        }
        if (updates.status !== undefined) {
            fields.push('status = ?');
            values.push(updates.status);
        }
        if (updates.negotiationPercent !== undefined) {
            fields.push('negotiation_percent = ?');
            values.push(updates.negotiationPercent);
        }
        if (updates.ratingLocation !== undefined) {
            fields.push('rating_location = ?');
            values.push(updates.ratingLocation);
        }
        if (updates.ratingLayout !== undefined) {
            fields.push('rating_layout = ?');
            values.push(updates.ratingLayout);
        }
        if (updates.ratingVibe !== undefined) {
            fields.push('rating_vibe = ?');
            values.push(updates.ratingVibe);
        }
        if (updates.investmentCost !== undefined) {
            fields.push('investment_cost = ?');
            values.push(updates.investmentCost);
        }
        if (updates.locationOverride !== undefined) {
            fields.push('location_override = ?');
            values.push(updates.locationOverride ? JSON.stringify(updates.locationOverride) : null);
        }
        if (updates.viewingDetails !== undefined) {
            fields.push('viewing_details = ?');
            values.push(updates.viewingDetails ? JSON.stringify(updates.viewingDetails) : null);
        }
        if (updates.linkedMortgageId !== undefined) {
            fields.push('linked_mortgage_id = ?');
            values.push(updates.linkedMortgageId);
        }

        fields.push('updated_at = ?');
        values.push(now);
        values.push(id);

        const stmt = db.prepare(`UPDATE listings SET ${fields.join(', ')} WHERE id = ?`);
        stmt.run(...values);

        const updated = db.prepare('SELECT * FROM listings WHERE id = ?').get(id);
        res.json(rowToListing(updated));
    } catch (error) {
        console.error('Error updating listing:', error);
        res.status(500).json({ error: 'Failed to update listing' });
    }
});

// DELETE /api/listings/:id - Delete a listing
app.delete('/api/listings/:id', (req, res) => {
    try {
        const { id } = req.params;

        const existing = db.prepare('SELECT * FROM listings WHERE id = ?').get(id);
        if (!existing) {
            return res.status(404).json({ error: 'Listing not found' });
        }

        db.prepare('DELETE FROM listings WHERE id = ?').run(id);
        res.json({ success: true });
    } catch (error) {
        console.error('Error deleting listing:', error);
        res.status(500).json({ error: 'Failed to delete listing' });
    }
});

// ============================================
// PROXY ENDPOINT (existing scraping functionality)
// ============================================

app.get('/api/proxy', async (req, res) => {
    const { url } = req.query;

    console.log('Proxy request received for URL:', url);

    if (!url) {
        return res.status(400).json({ error: 'URL parameter is required' });
    }

    // Validate URL
    let urlObj;
    try {
        urlObj = new URL(url);
    } catch {
        return res.status(400).json({ error: 'Invalid URL' });
    }

    console.log('Parsed hostname:', urlObj.hostname);

    // Only allow specific domains
    const allowedDomains = [
        'otodom.pl',
        'www.otodom.pl',
        'adresowo.pl',
        'www.adresowo.pl',
    ];

    if (!allowedDomains.includes(urlObj.hostname)) {
        console.log('Domain not in allowed list:', urlObj.hostname);
        return res.status(403).json({ error: 'Domain not allowed: ' + urlObj.hostname });
    }

    let page = null;
    try {
        const browserInstance = await getBrowser();
        page = await browserInstance.newPage();

        await page.setViewport({ width: 1920, height: 1080 });
        await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');

        await page.setExtraHTTPHeaders({
            'Accept-Language': 'pl-PL,pl;q=0.9,en-US;q=0.8,en;q=0.7',
        });

        console.log('Navigating to URL...');

        await page.goto(url, {
            waitUntil: 'networkidle2',
            timeout: 30000
        });

        await page.waitForSelector('script[type="application/ld+json"]', { timeout: 10000 }).catch(() => {
            console.log('JSON-LD script not found, continuing anyway');
        });

        const html = await page.content();
        console.log('Received HTML length:', html.length);

        await page.close();
        res.type('text/html').send(html);
    } catch (error) {
        console.error('Proxy error:', error);
        if (page) {
            await page.close().catch(() => { });
        }
        res.status(500).json({
            error: 'Failed to fetch the page',
            details: error.message
        });
    }
});

// ============================================
// HEALTH CHECK & SHUTDOWN
// ============================================

app.get('/health', (req, res) => {
    res.json({ status: 'ok', database: 'connected' });
});

process.on('SIGINT', async () => {
    console.log('Shutting down...');
    if (browser) {
        await browser.close();
    }
    db.close();
    process.exit(0);
});

process.on('SIGTERM', async () => {
    console.log('Received SIGTERM, shutting down...');
    if (browser) {
        await browser.close();
    }
    db.close();
    process.exit(0);
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`API server running on port ${PORT}`);
});
