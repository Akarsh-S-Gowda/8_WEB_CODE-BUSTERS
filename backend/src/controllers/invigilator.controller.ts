import { Request, Response } from 'express';
import { prisma } from '../config/db';
import { clerkClient } from '@clerk/clerk-sdk-node';
import * as fs from 'fs';
import csvParser from 'csv-parser';

export const bulkUploadInvigilators = async (req: Request, res: Response) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

    const results: any[] = [];
    fs.createReadStream(req.file.path)
      .pipe(csvParser({
        mapHeaders: ({ header }: any) => header.trim().toLowerCase().replace(/\s+/g, '_'),
        mapValues: ({ value }: any) => typeof value === 'string' ? value.trim() : value
      }))
      .on('data', (data) => results.push(data))
      .on('end', async () => {
        let count = 0;
        let errors = [];

        for (const row of results) {
          try {
            // Flexible header mapping
            const employeeId = row.employee_id || row.employeeid || row.id;
            const username = row.username || row.name || employeeId; // Fallback to employeeId if name missing
            let expertiseRaw = row.expertise || "";
            const maxDays = parseInt(row.max_days || row.maxdays) || 10;
            const currentDays = parseInt(row.current_days || row.currentdays) || 0;
            const availability = row.availability === 'true' || row.availability === true;

            if (!employeeId) {
              errors.push({ row, error: "Missing Employee ID" });
              continue;
            }

            // Clean expertise: handle "[AI,ML]" or "AI, ML"
            let expertise: string[] = [];
            if (expertiseRaw.startsWith('[') && expertiseRaw.endsWith(']')) {
              expertise = expertiseRaw.slice(1, -1).split(',').map((s: string) => s.trim().replace(/^["']|["']$/g, ''));
            } else {
              expertise = expertiseRaw.split(',').map((s: string) => s.trim());
            }

            const userId = `local_${employeeId}`;
            let user = await prisma.user.findUnique({ where: { id: userId } });
            
            if (!user) {
              user = await prisma.user.create({
                data: {
                  id: userId,
                  email: `${username.replace(/\s+/g, '.')}_${employeeId}@local.portal`,
                  role: 'INVIGILATOR'
                }
              });
            }

            await prisma.invigilator.upsert({
              where: { employeeId: employeeId },
              update: {
                expertise: expertise,
                maxDays: maxDays,
                currentDays: currentDays,
                availability: availability
              },
              create: {
                employeeId: employeeId,
                expertise: expertise,
                maxDays: maxDays,
                currentDays: currentDays,
                availability: availability,
                userId: user.id
              }
            });
            count++;
          } catch (e: any) {
            console.error("Row import error:", e);
            errors.push({ row, error: e.message });
          }
        }
        fs.unlinkSync(req.file!.path);
        res.status(200).json({ message: `Successfully imported ${count} invigilators`, errors });
      });
  } catch (error) {
    res.status(500).json({ error: 'Failed to process CSV' });
  }
};

export const addInvigilator = async (req: Request, res: Response) => {
  try {
    const { employeeId, expertise, maxDays, username } = req.body;
    
    // Detailed validation
    if (!employeeId) return res.status(400).json({ error: 'Employee ID is required' });
    if (!username) return res.status(400).json({ error: 'Username is required' });
    if (!expertise) return res.status(400).json({ error: 'Expertise is required' });

    console.log(`Creating invigilator: ${username}, ${employeeId}`);

    // Since we don't need login, we create a "Local" user record without Clerk
    // We'll use a predictable ID for these non-login users
    const userId = `local_${employeeId}`;

    // 1. Create or Find the User record (Satisfies the Prisma relation)
    let user = await prisma.user.findUnique({ where: { id: userId } });
    
    if (!user) {
      user = await prisma.user.create({
        data: {
          id: userId,
          email: `${username}@local.portal`, // Internal unique identifier
          role: 'INVIGILATOR'
        }
      });
    }

    // 2. Create Invigilator Profile
    const invigilator = await prisma.invigilator.create({
      data: {
        employeeId,
        expertise: Array.isArray(expertise) ? expertise : expertise.split(',').map((s: string) => s.trim()),
        maxDays: Number(maxDays) || 10,
        userId: user.id
      }
    });

    res.status(201).json(invigilator);
  } catch (error: any) {
    console.error("Add invigilator error:", error);
    res.status(500).json({ error: error.message || 'Failed to add invigilator' });
  }
};

export const updateAvailability = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).auth?.userId;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const { availability } = req.body;
    
    await prisma.invigilator.update({
      where: { userId },
      data: { availability }
    });

    res.status(200).json({ message: 'Availability updated' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update availability' });
  }
};

export const getMyDuties = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).auth?.userId;
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });

    const invigilator = await prisma.invigilator.findUnique({
      where: { userId }
    });

    if (!invigilator) return res.status(404).json({ error: 'Invigilator profile not found' });

    const duties = await prisma.allocation.findMany({
      where: { invigilatorId: invigilator.id },
      include: {
        exam: true,
        hall: true,
        invigilator: {
          include: {
            user: {
              select: { email: true }
            }
          }
        }
      }
    });

    res.status(200).json(duties);
  } catch (error) {
    console.error("Error fetching duties:", error);
    res.status(500).json({ error: 'Failed to fetch duties' });
  }
};

export const getAllInvigilators = async (req: Request, res: Response) => {
  try {
    const invigilators = await prisma.invigilator.findMany({
      include: {
        user: true
      }
    });
    
    // Return all necessary fields for the directory view
    res.status(200).json(invigilators);
  } catch (error) {
    console.error("Fetch invigilators error:", error);
    res.status(500).json({ error: 'Failed to fetch invigilators' });
  }
};

export const getInvigilatorDutiesPublic = async (req: Request, res: Response) => {
  try {
    const invigilatorId = req.params.invigilatorId as string;
    const duties = await prisma.allocation.findMany({
      where: { invigilatorId },
      include: {
        exam: true,
        hall: true,
        invigilator: {
          include: {
            user: {
              select: { email: true }
            }
          }
        }
      }
    });

    // Format for frontend display
    const formatted = duties.map(duty => ({
      id: duty.id,
      exam: {
        subject: duty.exam.subject,
        startTime: duty.exam.startTime,
        endTime: duty.exam.endTime
      },
      hall: {
        name: duty.hall.name
      },
      invigilatorName: duty.invigilator?.user.email.replace('@local.portal', '') || 'Unknown'
    }));

    res.status(200).json(formatted);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch duties' });
  }
};
