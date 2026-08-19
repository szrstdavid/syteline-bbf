import { Router } from 'express';
import type { Request, Response } from 'express';
import { customerService } from '../modules/customer/customer.config';
import { ErrorParser } from '../syteline/error.parser';

const router = Router();

// GET /api/v2/customers/:custNum  - 返回单个 Customer DTO（根据 CustNum 精确匹配）
router.get('/:custNum', async (req: Request, res: Response) => {
  try {
    const custNum = String(req.params.custNum || '');
    if (!custNum) return res.status(400).json({ error: 'custNum required' });

    // 使用 IdoService 的分页接口并传入 filter（这里只取第一页）
    const filter = `CustNum = \"${custNum}\"`;
    const page = await customerService.listPaged(1, undefined, filter);

    if (!page.rows || page.rows.length === 0) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    // 返回第一个匹配的 DTO
    return res.json({ data: page.rows[0] });
  } catch (err: any) {
    // 如果是 SyteLine 返回的 Infolog 错误，尝试提取更友好的信息
    const msg = err?.message ?? 'Internal error';
    return res.status(500).json({ error: msg });
  }
});

export default router;
