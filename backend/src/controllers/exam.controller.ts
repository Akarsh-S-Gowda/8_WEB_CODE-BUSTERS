import { Request, Response } from 'express';
import { prisma } from '../config/db';
import * as fs from 'fs';
import csvParser from 'csv-parser';

export const bulkUploadExams = async (req: Request, res: Response) => {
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
            const subject = row.subject || row.subjectname || row.name;
            const subjectCode = row.subject_code || row.subjectcode || row.code;
            const date = row.date || row.exam_date;
            const startTime = row.start_time || row.starttime || row.start;
            const endTime = row.end_time || row.endtime || row.end;
            const duration = parseInt(row.duration) || 180;
            const semester = parseInt(row.semester) || 1;
            const departmentsRaw = row.departments || row.dept || "";

            if (!subjectCode || !subject) {
              errors.push({ row, error: "Missing Subject or Subject Code" });
              continue;
            }

            const departments = departmentsRaw.split(',').map((d: string) => d.trim().replace(/^["'\[]|["'\]]$/g, ''));

            await prisma.exam.upsert({
              where: { subjectCode: subjectCode },
              update: {
                subject: subject,
                date: new Date(date),
                startTime: new Date(startTime),
                endTime: new Date(endTime),
                duration: duration,
                semester: semester,
                departments: departments
              },
              create: {
                subject: subject,
                subjectCode: subjectCode,
                date: new Date(date),
                startTime: new Date(startTime),
                endTime: new Date(endTime),
                duration: duration,
                semester: semester,
                departments: departments
              }
            });
            count++;
          } catch (e: any) {
            errors.push({ row, error: e.message });
          }
        }
        fs.unlinkSync(req.file!.path);
        res.status(200).json({ message: `Successfully imported ${count} exams`, errors });
      });
  } catch (error) {
    res.status(500).json({ error: 'Failed to process CSV' });
  }
};

export const createExam = async (req: Request, res: Response) => {
  try {
    const { subject, subjectCode, date, startTime, endTime, duration, semester, departments } = req.body;
    
    const exam = await prisma.exam.create({
      data: {
        subject,
        subjectCode,
        date: new Date(date),
        startTime: new Date(startTime),
        endTime: new Date(endTime),
        duration: Number(duration),
        semester: Number(semester),
        departments
      }
    });
    
    res.status(201).json(exam);
  } catch (error) {
    console.error("Create exam error:", error);
    res.status(500).json({ error: 'Failed to create exam' });
  }
};

export const getExams = async (req: Request, res: Response) => {
  try {
    const exams = await prisma.exam.findMany({
      orderBy: { date: 'asc' }
    });
    res.status(200).json(exams);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch exams' });
  }
};

export const deleteExam = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    
    // Decrement load for invigilators assigned to this exam
    const allocations = await prisma.allocation.findMany({ where: { examId: id } });
    for (const alloc of allocations) {
      if (alloc.invigilatorId) {
        await prisma.invigilator.update({
          where: { id: alloc.invigilatorId },
          data: { currentDays: { decrement: 1 } }
        });
      }
    }

    // Delete related seats and allocations first due to foreign key constraints
    await prisma.seat.deleteMany({ where: { examId: id } });
    await prisma.allocation.deleteMany({ where: { examId: id } });
    
    await prisma.exam.delete({
      where: { id }
    });
    
    res.status(200).json({ message: 'Exam and related data deleted successfully' });
  } catch (error) {
    console.error("Delete exam error:", error);
    res.status(500).json({ error: 'Failed to delete exam' });
  }
};
