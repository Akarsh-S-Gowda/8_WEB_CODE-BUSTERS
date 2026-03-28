import { Router } from 'express';
import { prisma } from '../config/db';

const router = Router();

router.get('/stats', async (req, res) => {
  try {
    const [totalStudents, totalHalls, totalExams, totalInvigilators, totalSeats] = await Promise.all([
      prisma.student.count(),
      prisma.hall.count(),
      prisma.exam.count(),
      prisma.invigilator.count(),
      prisma.seat.count({ where: { studentId: { not: null } } })
    ]);

    // Calculate hall utilization (total seats allocated / total capacity)
    const halls = await prisma.hall.findMany({ select: { capacity: true } });
    const totalCapacity = halls.reduce((sum, h) => sum + h.capacity, 0);
    const utilization = totalCapacity > 0 ? Math.round((totalSeats / totalCapacity) * 100) : 0;

    res.json({
      totalStudents,
      totalHalls,
      totalExams,
      totalInvigilators,
      totalSeats,
      utilization
    });
  } catch (error) {
    console.error("Error fetching stats:", error);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

export default router;
