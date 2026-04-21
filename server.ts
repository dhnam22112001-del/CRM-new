import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import cors from 'cors';
import morgan from 'morgan';
import multer from 'multer';
import * as xlsx from 'xlsx';
import { prisma } from './src/lib/db';
import { z } from 'zod';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());
  app.use(morgan('dev'));

  const upload = multer({ storage: multer.memoryStorage() });

  // --- API ROUTES ---

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  // CUSTOMERS
  app.get('/api/customers', async (req, res) => {
    try {
      const customers = await prisma.customer.findMany({
        include: { interactions: true },
        orderBy: { createdAt: 'desc' },
      });
      res.json(customers);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch customers' });
    }
  });

  const customerSchema = z.object({
    full_name: z.string().min(1),
    phone: z.string().min(1),
    email: z.string().email().optional().or(z.literal('')),
    age: z.number().optional(),
    gender: z.string().optional(),
    status: z.string().optional(),
    note: z.string().optional(),
  });

  app.post('/api/customers', async (req, res) => {
    try {
      const data = customerSchema.parse(req.body);
      const customer = await prisma.customer.create({
        data,
      });
      res.json(customer);
    } catch (error: any) {
      if (error.code === 'P2002') {
        return res.status(400).json({ error: 'Phone number already exists' });
      }
      res.status(400).json({ error: error.message || 'Invalid data' });
    }
  });

  app.put('/api/customers/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const data = customerSchema.partial().parse(req.body);
      const customer = await prisma.customer.update({
        where: { id },
        data,
      });
      res.json(customer);
    } catch (error) {
      res.status(400).json({ error: 'Failed to update customer' });
    }
  });

  app.delete('/api/customers/:id', async (req, res) => {
    try {
      const { id } = req.params;
      await prisma.customer.delete({ where: { id } });
      res.json({ success: true });
    } catch (error) {
      res.status(400).json({ error: 'Failed to delete customer' });
    }
  });

  // INTERACTIONS
  app.post('/api/interactions', async (req, res) => {
    try {
      const { customerId, type, content } = req.body;
      const interaction = await prisma.interaction.create({
        data: { customerId, type, content },
      });
      res.json(interaction);
    } catch (error) {
      res.status(400).json({ error: 'Failed to create interaction' });
    }
  });

  // EXCEL IMPORT
  app.post('/api/import', upload.single('file'), async (req: any, res) => {
    try {
      if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

      const workbook = xlsx.read(req.file.buffer, { type: 'buffer' });
      const sheetName = workbook.SheetNames[0];
      const data: any[] = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);

      const results = {
        success: 0,
        errors: [] as string[],
        duplicates: 0,
      };

      for (const row of data) {
        try {
          const name = row.full_name || row.Name || row['Full Name'];
          const phone = String(row.phone || row.Phone || '');

          if (!name || !phone) {
            results.errors.push(`Missing name or phone for: ${JSON.stringify(row)}`);
            continue;
          }

          const existing = await prisma.customer.findUnique({ where: { phone } });
          if (existing) {
            results.duplicates++;
            continue;
          }

          await prisma.customer.create({
            data: {
              full_name: name,
              phone,
              email: row.email || row.Email || null,
              age: row.age ? parseInt(row.age) : (row.Age ? parseInt(row.Age) : null),
              gender: row.gender || row.Gender || null,
              status: 'new',
              note: `Imported from Excel on ${new Date().toLocaleDateString()}`,
            },
          });
          results.success++;
        } catch (e: any) {
          results.errors.push(e.message);
        }
      }

      res.json(results);
    } catch (error) {
      res.status(500).json({ error: 'Import failed' });
    }
  });

  // DASHBOARD STATS
  app.get('/api/stats', async (req, res) => {
    try {
      const total = await prisma.customer.count();
      const statusCounts = await prisma.customer.groupBy({
        by: ['status'],
        _count: true,
      });
      
      const stats = {
        total,
        new: statusCounts.find(s => s.status === 'new')?._count || 0,
        contacted: statusCounts.find(s => s.status === 'contacted')?._count || 0,
        converted: statusCounts.find(s => s.status === 'converted')?._count || 0,
        lost: statusCounts.find(s => s.status === 'lost')?._count || 0,
      };
      
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch stats' });
    }
  });

  // --- VITE MIDDLEWARE ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
