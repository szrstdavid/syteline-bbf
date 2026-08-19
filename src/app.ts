/**
 * BBF 入口文件
 * 启动 Express + 注册全部路由
 */

import * as express from 'express';
import type { Request, Response } from 'express';
import { config } from './config';
import { syteLineClient } from './syteline/client';

// 路由
import customerRouter from './routes/customer.route';
import vendorRouter from './routes/vendor.route';
// v2 示例路由（演示 Adapter + DTO 返回）
import customerV2Router from './routes/customer.v2.route';
// 后续新增实体在这里 import

const app = express();

// -------------------------------------------------------
//  全局中间件
// -------------------------------------------------------
app.use(express.json({ limit: '10mb' }));

// 请求日志（简单版）
app.use((req: Request, _res: Response, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// favicon.ico 处理，避免浏览器重复请求导致 404 日志
app.get('/favicon.ico', (_req: Request, res: Response) => {
  res.status(204).end();
});

// -------------------------------------------------------
//  健康检查
// -------------------------------------------------------
app.get('/health', (_req: Request, res: Response) => {
  res.json({
    ok: true,
    syteline: {
      connected: syteLineClient.hasToken(),
      baseUrl: config.syteline.baseUrl
    }
  });
});

// -------------------------------------------------------
//  业务路由
// -------------------------------------------------------
app.use('/api/customers', customerRouter);
app.use('/api/vendors', vendorRouter);
// v2 示例路由（演示更友好的前端契约）
app.use('/api/v2/customers', customerV2Router);
// 后续新增实体在这里注册：
// app.use('/api/items', itemRouter);
// app.use('/api/pos', poRouter);

// -------------------------------------------------------
//  全局错误处理
// -------------------------------------------------------
app.use((err: Error, _req: Request, res: Response) => {
  console.error('[Unhandled Error]', err.message);
  res.status(500).json({ error: err.message });
});

// -------------------------------------------------------
//  启动
// -------------------------------------------------------
const port = config.server.port;
app.listen(port, () => {
  console.log('');
  console.log('╔══════════════════════════════════════╗');
  console.log('║     SyteLine BBF 启动成功 🚀          ║');
  console.log(`║     Port: ${String(port).padEnd(29)}║`);
  console.log(`║     SyteLine: ${config.syteline.baseUrl.padEnd(20)}║`);
  console.log('╚══════════════════════════════════════╝');
  console.log('');
  console.log('  GET  /health');
  console.log('  GET  /api/customers/page?pageSize=100');
  console.log('  GET  /api/customers/all');
  console.log('  POST /api/customers');
  console.log('  PUT  /api/customers/:itemId');
  console.log('  DELETE /api/customers/:itemId');
  console.log('');
});