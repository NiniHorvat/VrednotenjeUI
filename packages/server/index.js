import { config } from 'dotenv';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

import express from 'express';
import cors from 'cors';
import bcrypt from 'bcrypt';

import airportRoutes from './routes/airports.js';
import planeRoutes from './routes/planes.js';
import reservationRoutes from './routes/reservations.js';
import adminRoutes from './routes/admin.js';

import { knex } from './db.js';
import {
  initAuth,
  passport,
  signToken,
  ensureAuth,
  ensureAdmin
} from './auth.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
config({ path: resolve(__dirname, '../../.env') });

knex.raw('SELECT 1+1 AS result')
  .then(() => console.log('Database connected'))
  .catch(err => console.error('DB connection error', err));

const app = express();
app.use(cors({ origin: 'http://localhost:3000' }));
app.use(express.json());

initAuth(app);

app.use('/airports', airportRoutes);
app.use('/planes', planeRoutes);
app.use('/me', reservationRoutes);
app.use('/admin', adminRoutes);

app.get('/', (_req, res) => {
  res.send('Log2Fly server is up and running!');
});

// User registration (email/password)
app.post('/auth/register', async (req, res) => {
  const { email, password, name } = req.body;
  const hash = await bcrypt.hash(password, 12);
  try {
    const [id] = await knex('users')
      .insert({ email, password_hash: hash, name })
      .returning('id');
    res.status(201).json({ id });
  } catch {
    res.status(400).json({ error: 'Email already in use' });
  }
});

// User login (email/password)
app.post('/auth/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await knex('users').where({ email }).first();
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  const token = signToken(user);
  res.json({ token });
});

// Google OAuth
app.get('/auth/google', passport.authenticate('google', { scope: ['profile','email'] }));
app.get(
  '/auth/google/callback',
  passport.authenticate('google', { failureRedirect: '/' }),
  (req, res) => {
    const token = signToken(req.user);
    res.redirect(`http://localhost:3000/oauth-success?token=${token}`);
  }
);

// Protected example
app.get('/protected', ensureAuth, (req, res) => {
  res.json({ secret: `Hello, user #${req.user.sub}` });
});

// List future events, with registered + (if admin) registrants
app.get('/events', ensureAuth, async (req, res) => {
  const userId = req.user.sub;
  const { is_admin: isAdmin } = await knex('users')
    .where({ id: userId })
    .first('is_admin');

  const events = await knex('events')
    .where('starts_at', '>', knex.fn.now())
    .orderBy('starts_at', 'asc');

  const regs = await knex('event_registrations').select('event_id','user_id');

  let userMap = {};
  if (isAdmin) {
    const users = await knex('users').select('id','email');
    userMap = Object.fromEntries(users.map(u => [u.id, u.email]));
  }

  const enriched = events.map(ev => {
    const evRegs = regs.filter(r => r.event_id === ev.id);
    return {
      id: ev.id,
      title: ev.title,
      description: ev.description,
      starts_at: ev.starts_at,
      registered: evRegs.some(r => r.user_id === userId),
      registrants: isAdmin
        ? evRegs.map(r => ({ id: r.user_id, email: userMap[r.user_id] }))
        : undefined
    };
  });

  res.json(enriched);
});

// Create a new event — admin only
app.post('/events', ensureAuth, ensureAdmin, async (req, res) => {
  const { title, description, starts_at } = req.body;
  try {
    const [{ id }] = await knex('events')
      .insert({ title, description, starts_at })
      .returning('id');
    res.status(201).json({ id });
  } catch {
    res.status(400).json({ error: 'Could not create event' });
  }
});

// Sign the current user up for an event
app.post('/events/:id/register', ensureAuth, async (req, res) => {
  const userId = req.user.sub;
  const eventId = Number(req.params.id);
  try {
    await knex('event_registrations').insert({ user_id: userId, event_id: eventId });
    res.status(201).json({ success: true });
  } catch {
    res.status(400).json({ error: 'Already registered or invalid event' });
  }
});

// Admin: add someone by email
app.post('/events/:id/registrations', ensureAuth, ensureAdmin, async (req, res) => {
  const eventId = Number(req.params.id);
  const { email } = req.body;
  const user = await knex('users').where({ email }).first();
  if (!user) return res.status(404).json({ error: 'User not found' });
  try {
    await knex('event_registrations').insert({ event_id: eventId, user_id: user.id });
    res.status(201).json({ id: user.id, email: user.email });
  } catch {
    res.status(400).json({ error: 'Already registered or invalid event' });
  }
});

// Admin: remove someone
app.delete('/events/:id/registrations/:userId', ensureAuth, ensureAdmin, async (req, res) => {
  const eventId = Number(req.params.id);
  const userId = Number(req.params.userId);
  const count = await knex('event_registrations')
    .where({ event_id: eventId, user_id: userId })
    .del();
  if (count) res.json({ success: true });
  else res.status(404).json({ error: 'Registration not found' });
});

// Return the currently-authenticated user's profile
app.get('/me', ensureAuth, async (req, res) => {
  const user = await knex('users')
    .where({ id: req.user.sub })
    .first('id','email','is_admin');
  res.json(user);
});

// Start the server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
