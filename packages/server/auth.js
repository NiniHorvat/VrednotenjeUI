import passport from 'passport';
import session from 'express-session';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import jwt from 'jsonwebtoken';
import { knex } from './db.js';

const {
  SESSION_SECRET,
  JWT_SECRET,
  GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET,
  GOOGLE_CALLBACK_URL
} = process.env;

export function initAuth(app) {
  app.use(
    session({
      secret: SESSION_SECRET,
      resave: false,
      saveUninitialized: false
    })
  );
  app.use(passport.initialize());
  app.use(passport.session());
}

passport.serializeUser((user, done) => done(null, user.id));
passport.deserializeUser(async (id, done) => {
  try {
    const user = await knex('users').where({ id }).first();
    done(null, user);
  } catch (err) {
    done(err, null);
  }
});

// Google OAuth2
passport.use(
  new GoogleStrategy(
    {
      clientID:     GOOGLE_CLIENT_ID,
      clientSecret: GOOGLE_CLIENT_SECRET,
      callbackURL:  GOOGLE_CALLBACK_URL
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        // 1) find by google_id
        let user = await knex('users').where({ google_id: profile.id }).first();

        if (!user) {
          // 2) find by email
          const email = profile.emails[0].value;
          user = await knex('users').where({ email }).first();

          if (user) {
            // link google_id
            await knex('users')
              .where({ id: user.id })
              .update({ google_id: profile.id });
          } else {
            // 3) create new
            const [{ id: newId }] = await knex('users')
              .insert({
                email,
                name: profile.displayName,
                google_id: profile.id
              })
              .returning('id');
            user = await knex('users').where({ id: newId }).first();
          }
        }

        return done(null, user);
      } catch (err) {
        return done(err, null);
      }
    }
  )
);

export function signToken(user) {
  // only include stable info in the JWT
  return jwt.sign(
    { sub: user.id, email: user.email },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

// Middleware to protect routes via Bearer token
export async function ensureAuth(req, res, next) {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing token' });
  }
  try {
    const payload = jwt.verify(auth.slice(7), JWT_SECRET);
    req.user = payload;  // { sub, email }
    return next();
  } catch {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

// Middleware to protect admin routes — checks database for is_admin
export async function ensureAdmin(req, res, next) {
  const userId = req.user.sub;
  try {
    const row = await knex('users')
      .where({ id: userId })
      .first('is_admin');
    if (!row || !row.is_admin) {
      return res.status(403).json({ error: 'Admin only' });
    }
    return next();
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
}

export { passport };
