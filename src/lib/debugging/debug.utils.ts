import { Logger } from '@nestjs/common';
import type { Request } from 'express';
import { performance } from 'perf_hooks';

interface DebugOptions {
  label?: string;
  maxDepth?: number;
  includeHeaders?: boolean;
  includeBody?: boolean;
  includeEnv?: boolean;
  includeProcess?: boolean;
  includeMemory?: boolean;
  includeStack?: boolean;
  headerAllowlist?: string[];
}

const DEFAULT_HEADER_ALLOWLIST = [
  'host',
  'user-agent',
  'content-type',
  'authorization',
  'x-request-id',
  'x-correlation-id',
  'x-forwarded-for',
  'x-real-ip',
];

function safeSerialize(value: any, maxDepth: number): any {
  const seen = new WeakSet();

  const walk = (v: any, depth: number): any => {
    if (depth > maxDepth) {
      return '[MaxDepth]';
    }
    if (v === null || v === undefined) {
      return v;
    }

    const t = typeof v;
    if (t === 'string' || t === 'number' || t === 'boolean') {
      return v;
    }
    if (t === 'bigint') {
      return v.toString();
    }
    if (t === 'function') {
      return `[Function ${v.name || 'anonymous'}]`;
    }
    if (t !== 'object') {
      return String(v);
    }

    if (seen.has(v)) {
      return '[Circular]';
    }
    seen.add(v);

    if (Array.isArray(v)) {
      return v.map(x => walk(x, depth + 1));
    }

    const out: Record<string, any> = {};
    for (const k of Object.keys(v)) {
      out[k] = walk(v[k], depth + 1);
    }
    return out;
  };

  return walk(value, 0);
}

function pickHeaders(req: Request, allowlist: string[]): Record<string, any> {
  const headers: Record<string, any> = {};
  for (const key of allowlist) {
    const v = req.headers[key.toLowerCase()];
    if (v !== undefined) {
      headers[key] = v;
    }
  }
  return headers;
}

export function debugStart(label = 'DEBUG'): { label: string; t0: number } {
  const t0 = performance.now();
  return { label, t0 };
}

export function debugDump(params: {
  instance: any;
  req?: Request;
  label?: string;
  extra?: any;
  result?: any;
  error?: any;
  timing?: { t0: number; label?: string };
  options?: DebugOptions;
}): any {
  const { instance, req, extra, result, error, timing, options = {} } = params;

  const {
    label = params.label ?? timing?.label ?? 'DEBUG',
    maxDepth = 6,
    includeHeaders = true,
    includeBody = false,
    includeEnv = false,
    includeProcess = true,
    includeMemory = true,
    includeStack = true,
    headerAllowlist = DEFAULT_HEADER_ALLOWLIST,
  } = options;

  const logger = new Logger(instance?.constructor?.name ?? 'Debug');

  const proto = instance ? Object.getPrototypeOf(instance) : null;
  const prototypeMethods = proto
    ? Object.getOwnPropertyNames(proto).filter(m => m !== 'constructor')
    : [];

  const ms =
    timing?.t0 !== undefined
      ? Math.round(performance.now() - timing.t0)
      : undefined;

  const report: any = {
    label,
    timestamp: new Date().toISOString(),
    durationMs: ms,
    controllerOrClass: {
      className: instance?.constructor?.name ?? null,
      instanceKeys: instance ? Object.keys(instance) : [],
      prototypeMethods,
    },
    request: req
      ? {
          method: req.method,
          originalUrl: (req as any).originalUrl ?? req.url,
          path: req.path,
          ip: req.ip,
          ips: (req as any).ips,
          params: req.params,
          query: req.query,
          headers: includeHeaders
            ? pickHeaders(req, headerAllowlist)
            : undefined,
          body: includeBody ? req.body : undefined,
        }
      : undefined,
    extra: extra !== undefined ? safeSerialize(extra, maxDepth) : undefined,
    result: result !== undefined ? safeSerialize(result, maxDepth) : undefined,
    error: error
      ? {
          name: error?.name ?? null,
          message: error?.message ?? String(error),
          stack: includeStack ? (error?.stack ?? null) : undefined,
        }
      : undefined,
    runtime: {
      node: includeProcess ? process.version : undefined,
      pid: includeProcess ? process.pid : undefined,
      env: includeEnv ? process.env : undefined,
      memory: includeMemory ? process.memoryUsage() : undefined,
    },
  };

  const line = JSON.stringify(safeSerialize(report, maxDepth));
  logger.debug(line);

  return report;
}
