import { Request, Response } from 'express';
import { prisma } from '../config/db';
import * as csv from 'csv-parser';
import * as fs from 'fs';

export const bulkUploadStudents = async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const results: any[] = [];
    const csvParser = require('csv-parser');
    fs.createReadStream(req.file.path)
      .pipe(csvParser({
        mapHeaders: ({ header }: any) => header.trim().toLowerCase().replace(/\s+/g, '_'),
        mapValues: ({ value }: any) => typeof value === 'string' ? value.trim() : value
      }))
      .on('data', (data: any) => results.push(data))
      .on('end', async () => {
        let count = 0;
        let errors = [];
        for (const row of results) {
          try {
            // Flexible header mapping
            const usn = row.usn || row.student_usn || row.id;
            const semester = parseInt(row.semester || row.sem) || 1;
            const section = row.section || row.sec || "A";
            const department = row.department || row.dept || "Unknown";
            const email = row.email || row.user_id || `${usn.toLowerCase()}@local.student`;

            if (!usn) {
              errors.push({ row, error: "Missing USN or ID" });
              continue;
            }

            // Find or create user
            let user = await prisma.user.findUnique({ where: { email: email } });
            if (!user) {
              // Use provided userId if available, otherwise generate a unique one
              const userId = row.userid || row.user_id || crypto.randomUUID();
              
              // Check if a user with this ID already exists (in case userId was provided)
              const existingUser = await prisma.user.findUnique({ where: { id: userId } });
              
              if (existingUser) {
                user = existingUser;
              } else {
                user = await prisma.user.create({
                  data: { id: userId, email: email, role: 'STUDENT' }
                });
              }
            }

            await prisma.student.upsert({
              where: { usn: usn },
              update: {
                semester: semester,
                section: section,
                department: department,
              },
              create: {
                usn: usn,
                semester: semester,
                section: section,
                department: department,
                userId: user.id
              }
            });
            count++;
          } catch (e: any) {
            errors.push({ row, error: e.message });
            console.error('Error importing row:', row, e.message);
          }
        }
        
        fs.writeFileSync('import-errors.log', JSON.stringify(errors, null, 2));
        
        // Remove tmp file
        fs.unlinkSync(req.file!.path);
        
        res.status(200).json({ message: `Successfully imported ${count} students`, errors });
      });
  } catch (error) {
    res.status(500).json({ error: 'Failed to process CSV' });
  }
};

export const getMyExams = async (req: Request, res: Response) => {
  // Student exams logic here
  res.status(200).json([]);
};

export const getStudents = async (req: Request, res: Response) => {
  try {
    const students = await prisma.student.findMany({
      include: {
        user: {
          select: { email: true }
        }
      }
    });
    res.status(200).json(students);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch students' });
  }
};
