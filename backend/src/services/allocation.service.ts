import { prisma } from "../config/db";

export const runSeatAllocation = async (examId: string) => {
  console.log(`Starting allocation for exam: ${examId}`);
  const exam = await prisma.exam.findUnique({
    where: { id: examId },
    include: { seats: true }
  });

  if (!exam) throw new Error("Exam not found");

  // Get all active students for the departments in this exam
  console.log(`Searching students for departments: ${exam.departments} and semester: ${exam.semester}`);
  const students = await prisma.student.findMany({
    where: {
      department: { in: exam.departments },
      semester: exam.semester
    }
  });

  console.log(`Found ${students.length} students matching criteria`);

  // Group students by department
  const deptGroups: Record<string, any[]> = {};
  students.forEach(s => {
    if (!deptGroups[s.department]) deptGroups[s.department] = [];
    deptGroups[s.department].push(s);
  });

  const allHalls = await prisma.hall.findMany();
  console.log(`Found ${allHalls.length} halls available`);
  
  // Clean existing allocation
  const existingAllocations = await prisma.allocation.findMany({ where: { examId } });
  for (const alloc of existingAllocations) {
    if (alloc.invigilatorId) {
      await prisma.invigilator.update({
        where: { id: alloc.invigilatorId },
        data: { currentDays: { decrement: 1 } }
      });
    }
  }
  await prisma.seat.deleteMany({ where: { examId } });
  await prisma.allocation.deleteMany({ where: { examId } });

  let studentsAllocatedCount = 0;
  let currentStudentIdx = Object.keys(deptGroups).reduce((acc, k) => ({...acc, [k]: 0}), {} as Record<string, number>);

  const depts = Object.keys(deptGroups);
  
  // Fetch available invigilators for assignment
  const invigilators = await prisma.invigilator.findMany({
    where: { availability: true },
    include: { user: true }
  });

  // Filter invigilators whose expertise does NOT include the exam subject
  const suitableInvigilators = invigilators.filter(inv => 
    !inv.expertise.some(exp => exp.toLowerCase().includes(exam.subject.toLowerCase()))
  );

  let invigilatorIdx = 0;
  
  for (const hall of allHalls) {
    // Break if all students are allocated
    const totalRemaining = depts.reduce((sum, d) => sum + (deptGroups[d].length - currentStudentIdx[d]), 0);
    if (totalRemaining === 0) {
      console.log(`All students allocated. Skipping remaining halls.`);
      break;
    }

    console.log(`Allocating for hall: ${hall.name} (Rows: ${hall.rows}, Cols: ${hall.columns}). Students remaining: ${totalRemaining}`);
    // Generate empty seating grid
    const grid: any[][] = Array(hall.rows).fill(null).map(() => Array(hall.columns).fill(null));
    const seatCreates: any[] = [];

    for (let r = 0; r < hall.rows; r++) {
      // Zig-zag parsing
      const isLeftToRight = r % 2 === 0;
      for (let c = 0; c < hall.columns; c++) {
        const colIdx = isLeftToRight ? c : (hall.columns - 1 - c);
        
        // Find best department student that doesn't conflict
        // Check Top & Left adjacent cells
        const topDept = r > 0 ? grid[r-1][colIdx]?.department : null;
        let leftDept = null;
        let rightDept = null;
        if (colIdx > 0) leftDept = grid[r][colIdx - 1]?.department;
        if (colIdx < hall.columns - 1) rightDept = grid[r][colIdx + 1]?.department;

        // Try to place a student
        let placed = false;
        
        // Sort depts by remaining students to balance
        const remainingDepts = depts.sort((a, b) => {
          return (deptGroups[b].length - currentStudentIdx[b]) - (deptGroups[a].length - currentStudentIdx[a]);
        });

        for (const dept of remainingDepts) {
          if (dept === topDept || dept === leftDept || dept === rightDept) continue;
          
          if (currentStudentIdx[dept] < deptGroups[dept].length) {
            const student = deptGroups[dept][currentStudentIdx[dept]];
            grid[r][colIdx] = student;
            currentStudentIdx[dept]++;
            studentsAllocatedCount++;
            
            seatCreates.push({
              row: r,
              column: colIdx,
              seatNumber: `${hall.name}-R${r+1}C${colIdx+1}`,
              hallId: hall.id,
              examId: exam.id,
              studentId: student.id
            });
            placed = true;
            break;
          }
        }
      }
    }

    if (seatCreates.length > 0) {
      console.log(`Created ${seatCreates.length} seats in hall ${hall.name}`);
      // Batch create seats
      await prisma.seat.createMany({ data: seatCreates });
      
      // Assign an invigilator if available
      let assignedInvigilatorId = null;
      if (suitableInvigilators.length > 0) {
        const selectedInv = suitableInvigilators[invigilatorIdx % suitableInvigilators.length];
        assignedInvigilatorId = selectedInv.id;
        invigilatorIdx++;

        // Update invigilator's current days load
        await prisma.invigilator.update({
          where: { id: assignedInvigilatorId },
          data: { currentDays: { increment: 1 } }
        });
      }

      // We will also allocate this hall to the exam
      await prisma.allocation.create({
        data: {
          examId: exam.id,
          hallId: hall.id,
          invigilatorId: assignedInvigilatorId,
          status: "CONFIRMED"
        }
      });
    }
  }

  console.log(`Total students allocated: ${studentsAllocatedCount}`);

  // Set Exam to ALLOCATED
  await prisma.exam.update({
    where: { id: exam.id },
    data: { status: 'ALLOCATED' }
  });

  return { studentsAllocatedCount };
};
