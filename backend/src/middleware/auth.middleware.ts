import { Request, Response, NextFunction } from 'express';
import { ClerkExpressRequireAuth, RequireAuthProp } from '@clerk/clerk-sdk-node';
import { prisma } from '../config/db';

declare global {
  namespace Express {
    interface Request extends RequireAuthProp<any> {}
  }
}

export const requireAuth = ClerkExpressRequireAuth({
  // Custom error handler or unAuth response
});

export const requireAdmin = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.auth?.userId;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    let user = await prisma.user.findUnique({ where: { id: userId } });
    
    // Auto-create/sync user on first login as ADMIN if it's the very first user
    if (!user) {
      const allUsers = await prisma.user.count();
      const role = allUsers === 0 ? 'ADMIN' : 'STUDENT';
      
      const clerkUser = await fetch(`https://api.clerk.dev/v1/users/${userId}`, {
        headers: { Authorization: `Bearer ${process.env.CLERK_SECRET_KEY}` }
      }).then(res => res.json());

      let email = "unknown@example.com";
      if (clerkUser && clerkUser.email_addresses && clerkUser.email_addresses.length > 0) {
        email = clerkUser.email_addresses[0].email_address;
      }

      user = await prisma.user.create({
        data: {
          id: userId,
          email,
          role,
        }
      });
    }

    if (user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Forbidden: Admin access only' });
    }

    next();
  } catch (error) {
    console.error('Auth Error:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

export const requireInvigilator = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.auth?.userId;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const user = await prisma.user.findUnique({ where: { id: userId } });
    
    if (!user || (user.role !== 'INVIGILATOR' && user.role !== 'ADMIN')) {
      return res.status(403).json({ error: 'Forbidden: Invigilator access required' });
    }

    next();
  } catch (error) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
};
