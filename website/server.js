require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const session = require('express-session');
const { execSync } = require('child_process');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;

// --- Team DB helper ---
function teamDb(sql) {
  const cmd = `team-db ${JSON.stringify(sql)}`;
  try {
    const out = execSync(cmd, { encoding: 'utf8', timeout: 10000 });
    return JSON.parse(out.trim());
  } catch (e) {
    console.error('team-db error:', e.message);
    return null;
  }
}

function escapeHtml(str) {
  if (typeof str !== 'string') return str;
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// Map category slugs to promo card image filenames
const categoryPromoMap = {
  'Cafe': 'promo-card-coffee.png',
  'Restaurant': 'promo-card-restaurant.png',
  'Bar': 'promo-card-restaurant.png',
  'Retail': 'promo-card-boutique.png',
  'Bookstore': 'promo-card-bookstore.png',
  'Boutique': 'promo-card-boutique.png',
  'Barber': 'promo-card-barber.png',
  'Salon': 'promo-card-barber.png',
  'Gallery': 'promo-card-gallery.png',
  'Art Gallery': 'promo-card-gallery.png',
  'Fitness': 'promo-card-wellness.png',
  'Wellness': 'promo-card-wellness.png',
  'Service': 'promo-card-template.png',
  'Bakery': 'promo-card-coffee.png',
  'Other': 'promo-card-template.png'
};

function getPromoImage(category) {
  return categoryPromoMap[category] || 'promo-card-template.png';
}

// --- Middleware ---
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));
// Serve designer's promo card assets for signage use
app.use('/promo', express.static(path.join(__dirname, '..', 'design')));
app.use(session({
  secret: process.env.SESSION_SECRET || 'localspotlight-secret',
  resave: false,
  saveUninitialized: false
}));

// --- View engine ---
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// --- Auth middleware for dashboard ---
function requireAuth(req, res, next) {
  if (req.session.authenticated) return next();
  res.redirect('/admin/login');
}

// --- Routes ---

// Landing page
app.get('/', (req, res) => {
  res.render('index', { 
    title: 'LocalSpotlight — Your Local Business, Seen by People Already Out & About',
    activePage: 'home'
  });
});

// For Venues
app.get('/venues', (req, res) => {
  res.render('venues', {
    title: 'For Venues — Host a LocalSpotlight Screen',
    activePage: 'venues'
  });
});

// Business Directory
app.get('/businesses', (req, res) => {
  const businesses = teamDb("SELECT * FROM businesses WHERE status = 'active' ORDER BY name") || [];
  res.render('businesses', {
    title: 'Discover Local Businesses — LocalSpotlight',
    activePage: 'businesses',
    businesses
  });
});

// Business Profile
app.get('/business/:id', (req, res) => {
  const results = teamDb(`SELECT * FROM businesses WHERE id = ${JSON.stringify(req.params.id)}`);
  if (!results || results.length === 0) {
    return res.status(404).render('404', { title: 'Not Found' });
  }
  const business = results[0];
  
  // Get placements
  const placements = teamDb(`
    SELECT p.*, v.name as venue_name, v.address as venue_address, v.type as venue_type
    FROM placements p
    JOIN venues v ON p.venue_id = v.id
    WHERE p.business_id = ${JSON.stringify(business.id)} AND p.status = 'active'
  `) || [];
  
  res.render('profile', {
    title: `${business.name} — LocalSpotlight`,
    activePage: 'businesses',
    business,
    placements,
    escapeHtml
  });
});

// Intake form submission
app.post('/intake', (req, res) => {
  const { name, category, location, address, phone, email, website, description, hours } = req.body;
  if (!name || !email) {
    return res.redirect('/#intake-form');
  }
  
  const id = crypto.randomUUID();
  teamDb(`
    INSERT INTO businesses (id, name, category, description, location, address, phone, email, website, hours, photo_url, subscription_tier, status)
    VALUES (${JSON.stringify(id)}, ${JSON.stringify(name)}, ${JSON.stringify(category || '')}, ${JSON.stringify(description || '')}, ${JSON.stringify(location || '')}, ${JSON.stringify(address || '')}, ${JSON.stringify(phone || '')}, ${JSON.stringify(email)}, ${JSON.stringify(website || '')}, ${JSON.stringify(hours || '')}, '', 'pending', 'lead')
  `);
  
  res.redirect('/thank-you');
});

// Thank you page
app.get('/thank-you', (req, res) => {
  res.render('thank-you', { title: 'Thank You — LocalSpotlight' });
});

// --- Admin routes ---

// Admin login
app.get('/admin/login', (req, res) => {
  res.render('admin-login', { title: 'Admin Login — LocalSpotlight', error: null });
});

app.post('/admin/login', (req, res) => {
  const { password } = req.body;
  if (password === (process.env.DASHBOARD_PASSWORD || 'admin123')) {
    req.session.authenticated = true;
    res.redirect('/admin/dashboard');
  } else {
    res.render('admin-login', { title: 'Admin Login — LocalSpotlight', error: 'Invalid password' });
  }
});

app.get('/admin/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/admin/login');
});

// Dashboard
app.get('/admin/dashboard', requireAuth, (req, res) => {
  const businesses = teamDb("SELECT * FROM businesses ORDER BY created_at DESC") || [];
  const venues = teamDb("SELECT * FROM venues ORDER BY name") || [];
  const placements = teamDb(`
    SELECT p.*, b.name as business_name, v.name as venue_name
    FROM placements p
    JOIN businesses b ON p.business_id = b.id
    JOIN venues v ON p.venue_id = v.id
    WHERE p.status = 'active'
    ORDER BY v.name
  `) || [];
  
  const stats = {
    totalBusinesses: businesses.length,
    activeSubscribers: businesses.filter(b => b.status === 'active').length,
    leads: businesses.filter(b => b.status === 'lead').length,
    totalVenues: venues.length,
    totalSlots: venues.reduce((sum, v) => sum + v.max_slots, 0),
    filledSlots: venues.reduce((sum, v) => sum + v.slots_filled, 0),
    fillRate: 0,
    totalPlacements: placements.length
  };
  stats.fillRate = stats.totalSlots > 0 ? Math.round((stats.filledSlots / stats.totalSlots) * 100) : 0;
  
  res.render('dashboard', { 
    title: 'Dashboard — LocalSpotlight Admin',
    businesses, venues, placements, stats
  });
});

// --- Promo Card / Digital Signage API ---

// GET /api/playlist/:venue_id — Returns promo card playlist for a venue
app.get('/api/playlist/:venue_id', (req, res) => {
  const venueId = req.params.venue_id;
  
  // Get venue info
  const venueResults = teamDb(`SELECT * FROM venues WHERE id = ${JSON.stringify(venueId)}`);
  if (!venueResults || venueResults.length === 0) {
    return res.status(404).json({ error: 'Venue not found' });
  }
  const venue = venueResults[0];
  
  // Get active placements with business data
  const placements = teamDb(`
    SELECT p.*, b.name as business_name, b.category, b.description, b.location, b.address, b.hours, b.phone, b.website, b.photo_url
    FROM placements p
    JOIN businesses b ON p.business_id = b.id
    WHERE p.venue_id = ${JSON.stringify(venueId)} AND p.status = 'active'
  `) || [];
  
  const playlist = placements.map((p, i) => {
    const category = p.category || 'Other';
    const promoImage = getPromoImage(category);
    return {
      id: p.business_id,
      business_name: p.business_name,
      category: category,
      tagline: p.description ? p.description.substring(0, 100) : `Visit us at ${p.location || p.address || 'downtown'}!`,
      photo_url: `/promo/${promoImage}`,
      qr_code: `/business/${p.business_id}`,
      venue_name: venue.name,
      featured_by: 'LocalSpotlight',
      location: p.location || '',
      hours: p.hours || ''
    };
  });
  
  res.json({
    venue: {
      id: venue.id,
      name: venue.name,
      type: venue.type,
      address: venue.address
    },
    total: playlist.length,
    interval_seconds: 12,
    playlist: playlist
  });
});

// GET /api/venues — List all active venues
app.get('/api/venues', (req, res) => {
  const venues = teamDb("SELECT id, name, type, address, max_slots, slots_filled FROM venues WHERE status = 'active' ORDER BY name") || [];
  res.json(venues);
});

// --- Screen Test Page (Digital Signage Simulator) ---

app.get('/screen-test/:venue_id', (req, res) => {
  const venueId = req.params.venue_id;
  
  // Get venue info
  const venueResults = teamDb(`SELECT * FROM venues WHERE id = ${JSON.stringify(venueId)}`);
  if (!venueResults || venueResults.length === 0) {
    return res.status(404).render('404', { title: 'Venue Not Found' });
  }
  
  res.render('screen-test', {
    title: `${venueResults[0].name} — Digital Signage`,
    venue: venueResults[0],
    venue_id: venueId
  });
});

// --- API: Get business data as JSON ---
app.get('/api/business/:id', (req, res) => {
  const results = teamDb(`SELECT * FROM businesses WHERE id = ${JSON.stringify(req.params.id)}`);
  if (!results || results.length === 0) return res.status(404).json({ error: 'Not found' });
  res.json(results[0]);
});

// API: List all active businesses
app.get('/api/businesses', (req, res) => {
  const businesses = teamDb("SELECT id, name, category, location, description, photo_url FROM businesses WHERE status = 'active' ORDER BY name") || [];
  res.json(businesses);
});

// --- Start server ---
app.listen(PORT, '0.0.0.0', () => {
  console.log(`LocalSpotlight running on http://0.0.0.0:${PORT}`);
  console.log(`Dashboard: http://0.0.0.0:${PORT}/admin/login`);
  console.log(`Screen Test: http://0.0.0.0:${PORT}/screen-test/{venue_id}`);
  console.log(`Playlist API: http://0.0.0.0:${PORT}/api/playlist/{venue_id}`);
});