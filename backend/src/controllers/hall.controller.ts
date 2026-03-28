import { Request, Response } from 'express';
import { prisma } from '../config/db';
import * as fs from 'fs';
import csvParser from 'csv-parser';

export const bulkUploadHalls = async (req: Request, res: Response) => {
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
            const name = row.name || row.hall_name || row.hallname;
            const rows = parseInt(row.rows || row.num_rows || row.total_rows);
            const columns = parseInt(row.columns || row.cols || row.num_cols || row.total_columns);
            const building = row.building || row.block || "Main";
            const floor = parseInt(row.floor) || 0;

            if (!name || isNaN(rows) || isNaN(columns)) {
              errors.push({ row, error: "Missing Name, Rows, or Columns" });
              continue;
            }
            
            await prisma.hall.create({
              data: {
                name: name,
                rows: rows,
                columns: columns,
                capacity: rows * columns,
                building: building,
                floor: floor
              }
            });
            count++;
          } catch (e: any) {
            errors.push({ row, error: e.message });
          }
        }
        fs.unlinkSync(req.file!.path);
        res.status(200).json({ message: `Successfully imported ${count} halls`, errors });
      });
  } catch (error) {
    res.status(500).json({ error: 'Failed to process CSV' });
  }
};

export const createHall = async (req: Request, res: Response) => {
  try {
    const { name, rows, columns, building, floor } = req.body;
    
    const numRows = Number(rows);
    const numCols = Number(columns);
    const capacity = numRows * numCols;
    
    const hall = await prisma.hall.create({
      data: {
        name,
        rows: numRows,
        columns: numCols,
        capacity,
        building,
        floor: Number(floor),
      }
    });

    res.status(201).json(hall);
  } catch (error) {
    console.error("Create hall error:", error);
    res.status(500).json({ error: 'Failed to create hall' });
  }
};

export const getHalls = async (req: Request, res: Response) => {
  try {
    const halls = await prisma.hall.findMany();
    res.status(200).json(halls);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch halls' });
  }
};
