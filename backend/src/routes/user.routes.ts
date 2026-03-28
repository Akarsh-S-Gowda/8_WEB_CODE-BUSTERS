import { Router } from 'express';
import { prisma } from '../config/db';
import { ClerkExpressRequireAuth, clerkClient } from '@clerk/clerk-sdk-node';

const router = Router();

router.get('/me', ClerkExpressRequireAuth() as any, async (req: any, res) => {
  try {
    const clerkId = req.auth?.userId;
    if (!clerkId) return res.status(401).json({ error: 'Unauthorized' });

    console.log(`Checking role for user: ${clerkId}`);

    // 1. Try to find user by Clerk ID
    let user = await prisma.user.findUnique({ 
      where: { id: clerkId },
      select: { role: true, email: true }
    });

    if (user) {
      console.log(`User found by ID. Role: ${user.role}`);
      return res.status(200).json({ role: user.role });
    }

    // 2. Fetch user from Clerk SDK
    const clerkUser = await clerkClient.users.getUser(clerkId);

    const email = clerkUser.emailAddresses[0]?.emailAddress;
    if (!email) {
      console.log(`No email found for Clerk user ${clerkId}`);
      return res.status(200).json({ role: 'STUDENT' });
    }

    console.log(`Clerk email: ${email}`);

    // 3. Find placeholder user by email
    const placeholder = await prisma.user.findUnique({ 
      where: { email },
      include: { 
        student: true, 
        invigilator: true 
      }
    });

    if (placeholder) {
      console.log(`Found placeholder for ${email}. Role: ${placeholder.role}`);
      
      const role = placeholder.role;

      // ATOMIC TRANSACTION: Replace placeholder with real Clerk user
      await prisma.$transaction(async (tx) => {
        // Create new user with clerkId
        await tx.user.create({
          data: {
            id: clerkId,
            email,
            role,
          }
        });

        // Re-link Student if exists
        if (placeholder.student) {
          await tx.student.update({
            where: { id: placeholder.student.id },
            data: { userId: clerkId }
          });
        }

        // Re-link Invigilator if exists
        if (placeholder.invigilator) {
          await tx.invigilator.update({
            where: { id: placeholder.invigilator.id },
            data: { userId: clerkId }
          });
        }

        // Update any existing allocations that pointed to the placeholder ID
        await tx.allocation.updateMany({
          where: { userId: placeholder.id },
          data: { userId: clerkId }
        });

        // Finally delete the placeholder
        await tx.user.delete({ where: { id: placeholder.id } });
      });

      console.log(`Successfully linked placeholder to Clerk ID ${clerkId}`);
      return res.status(200).json({ role });
    }

    // 4. Create totally new user
    const allUsers = await prisma.user.count();
    const role = allUsers === 0 ? 'ADMIN' : 'STUDENT';
    
    await prisma.user.create({
      data: {
        id: clerkId,
        email,
        role,
      }
    });

    console.log(`Created new user record for ${email}. Role: ${role}`);
    res.status(200).json({ role });
  } catch (error) {
    console.error("Error in /me:", error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

export default router;
