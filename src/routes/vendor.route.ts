import { Router } from 'express';
import type { Request, Response } from 'express';
import { vendorService } from '../modules/vendor/vendor.config';
import { ErrorParser } from '../syteline/error.parser';

const router = Router();

router.get('/page', async (req: Request, res: Response) => {
  try {
    const result = await vendorService.listPaged(
      Number(req.query.pageSize ?? 100),
      req.query.bookmark as string | undefined,
      req.query.filter as string | undefined
    );
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/all', async (req: Request, res: Response) => {
  try {
    const rows = await vendorService.listAll(req.query.filter as string | undefined);
    res.json({ rows, total: rows.length });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req: Request, res: Response) => {
  try {
    const result = await vendorService.insert(req.body, ['ItemId']);
    if (!result.Success) {
      return res.status(400).json({ error: ErrorParser.extractErrorMessage(result.Message) });
    }
    res.status(201).json({ message: 'Vendor created', refresh: result.RefreshItems });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:itemId', async (req: Request, res: Response) => {
  try {
    const result = await vendorService.update(req.params.itemId, req.body, Object.keys(req.body));
    if (!result.Success) {
      return res.status(400).json({ error: ErrorParser.extractErrorMessage(result.Message) });
    }
    res.json({ message: 'Vendor updated', refresh: result.RefreshItems });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:itemId', async (req: Request, res: Response) => {
  try {
    const result = await vendorService.remove(req.params.itemId);
    if (!result.Success) {
      return res.status(400).json({ error: ErrorParser.extractErrorMessage(result.Message) });
    }
    res.json({ message: 'Vendor deleted' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;