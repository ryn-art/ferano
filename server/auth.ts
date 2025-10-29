import passport from 'passport';
import { Strategy as LocalStrategy } from 'passport-local';
import * as bcrypt from 'bcryptjs';
import session from 'express-session';
import connectPgSimple from 'connect-pg-simple';
import type { Express, Request } from 'express';
import { storage } from './storage';
import { db } from './db';
import type { SupplierBranding } from '@shared/schema';

// Extend Express User type
declare global {
  namespace Express {
    interface User extends SupplierBranding {}
  }
}

export function setupAuth(app: Express) {
  // PostgreSQL session store for production persistence
  const PgSession = connectPgSimple(session);
  
  // Session configuration
  app.use(
    session({
      store: new PgSession({
        conObject: {
          connectionString: process.env.DATABASE_URL,
          ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : undefined,
        },
        tableName: 'session',
        createTableIfMissing: true,
      }),
      secret: process.env.SESSION_SECRET || 'dev-secret-change-in-production',
      resave: false,
      saveUninitialized: false,
      cookie: {
        secure: process.env.NODE_ENV === 'production',
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000, // 24 hours
        sameSite: 'lax',
      },
    })
  );

  // Initialize Passport
  app.use(passport.initialize());
  app.use(passport.session());

  // Passport Local Strategy for supplier login
  passport.use(
    'supplier-local',
    new LocalStrategy(
      {
        usernameField: 'email',
        passwordField: 'password',
      },
      async (email, password, done) => {
        try {
          const supplier = await storage.getSupplierBrandingByLoginEmail(email);
          
          if (!supplier) {
            return done(null, false, { message: 'Invalid email or password' });
          }

          if (!supplier.isActive) {
            return done(null, false, { message: 'Account has been deactivated' });
          }

          if (!supplier.passwordHash) {
            return done(null, false, { message: 'Account not configured for login' });
          }

          const isValid = await bcrypt.compare(password, supplier.passwordHash);
          
          if (!isValid) {
            return done(null, false, { message: 'Invalid email or password' });
          }

          return done(null, supplier);
        } catch (error) {
          return done(error);
        }
      }
    )
  );

  // Serialize user
  passport.serializeUser((user, done) => {
    done(null, user.id);
  });

  // Deserialize user
  passport.deserializeUser(async (id: string, done) => {
    try {
      const supplier = await storage.getSupplierBrandingById(id);
      done(null, supplier || null);
    } catch (error) {
      done(error);
    }
  });
}

// Middleware to check if supplier is authenticated
export function isAuthenticated(req: Request, res: any, next: any) {
  if (req.isAuthenticated()) {
    return next();
  }
  res.status(401).json({ message: 'Not authenticated' });
}

// Middleware to get current supplier
export function getCurrentSupplier(req: Request) {
  return req.user;
}
