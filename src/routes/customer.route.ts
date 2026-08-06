/**
 * Customer 路由
 * GET    /page      分页查询（BookMark）
 * GET    /all       查询全部
 * POST   /          新增客户
 * PUT    /:itemId   更新客户
 * DELETE /:itemId   删除客户
 */

import { Router } from 'express';
import type { Request, Response } from 'express';
import { customerService } from '../modules/customer/customer.config';
import { ErrorParser } from '../syteline/error.parser';

const router = Router();

// -------------------------------------------------------
//  GET /page?pageSize=100&bookmark=xxx&filter=xxx
// -------------------------------------------------------
router.get('/page', async (req: Request, res: Response) => {
  try {
    const pageSize = Number(req.query.pageSize ?? 100);
    const bookmark = req.query.bookmark as string | undefined;
    const filter = req.query.filter as string | undefined;

    const result = await customerService.listPaged(pageSize, bookmark, filter);
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// -------------------------------------------------------
//  GET /all?filter=xxx
// -------------------------------------------------------
router.get('/all', async (req: Request, res: Response) => {
  try {
    const filter = req.query.filter as string | undefined;
    const rows = await customerService.listAll(filter);
    res.json({ rows, total: rows.length });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// -------------------------------------------------------
//  POST /  （新增客户）
// -------------------------------------------------------
router.post('/', async (req: Request, res: Response) => {
  try {
    const excludeKeys = ['ItemId', 'RowPointer', 'RecordDate'];
    const result = await customerService.insert(req.body, excludeKeys);

    if (!result.Success) {
      const msg = ErrorParser.extractErrorMessage(result.Message);
      return res.status(400).json({ error: msg ?? 'Insert failed' });
    }

    res.status(201).json({
      message: 'Customer created',
      refresh: result.RefreshItems ?? null
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// -------------------------------------------------------
//  PUT /:itemId
// -------------------------------------------------------
router.put('/:itemId', async (req: Request, res: Response) => {
  try {
    const modifiedKeys = Object.keys(req.body);
    const result = await customerService.update(req.params.itemId, req.body, modifiedKeys);

    if (!result.Success) {
      const msg = ErrorParser.extractErrorMessage(result.Message);
      return res.status(400).json({ error: msg ?? 'Update failed' });
    }

    res.json({
      message: 'Customer updated',
      refresh: result.RefreshItems ?? null
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// -------------------------------------------------------
//  DELETE /:itemId
// -------------------------------------------------------
router.delete('/:itemId', async (req: Request, res: Response) => {
  try {
    const result = await customerService.remove(req.params.itemId);

    if (!result.Success) {
      const msg = ErrorParser.extractErrorMessage(result.Message);
      return res.status(400).json({ error: msg ?? 'Delete failed' });
    }

    res.json({ message: 'Customer deleted' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ✅✅✅ 关键：必须导出 default ✅✅✅
export default router;