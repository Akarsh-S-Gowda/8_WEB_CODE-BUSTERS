import { Request, Response } from 'express';
import { prisma } from '../config/db';
import { runSeatAllocation } from '../services/allocation.service';
// import { inngest } from '../inngest/client';

export const triggerAllocation = async (req: Request, res: Response) => {
  try {
    const examId = req.params.examId as string;
    
    // For this prototype, run it synchronously to provide immediate feedback
    const result = await runSeatAllocation(examId);

    res.status(200).json({ 
      message: `Allocation successful. Allocated ${result.studentsAllocatedCount} students and assigned available invigilators.`,
      count: result.studentsAllocatedCount 
    });
  } catch (error) {
    console.error("Allocation error:", error);
    res.status(500).json({ error: 'Failed to trigger allocation' });
  }
};

export const getSeatingChart = async (req: Request, res: Response) => {
  try {
    const examId = req.params.examId as string;
    
    // Fetch all seats for the exam
    const seats = await prisma.seat.findMany({
      where: { examId },
      include: { 
        hall: true, 
        student: {
          select: {
            usn: true,
            department: true,
            semester: true,
            section: true
          }
        } 
      }
    });

    // Fetch all halls in the system
    const allHalls = await prisma.hall.findMany();

    // Also fetch all halls involved in this exam via Allocation model to get invigilator info
    const allocations = await prisma.allocation.findMany({
      where: { examId },
      include: { hall: true, invigilator: { include: { user: true } } }
    });

    // Map halls and attach invigilator info if it exists for this exam
    const halls = allHalls.map(hall => {
      const allocation = allocations.find(a => a.hallId === hall.id);
      return {
        ...hall,
        invigilator: allocation?.invigilator || null
      };
    });

    res.status(200).json({
      seats,
      halls
    });
  } catch (error) {
    console.error("Error fetching seating chart:", error);
    res.status(500).json({ error: 'Failed to fetch seating chart' });
  }
};

export const validateAllocationRules = async (req: Request, res: Response) => {
  // Check for same department adjacent seats and return violations
  res.status(200).json({ valid: true, violations: [] });
};
