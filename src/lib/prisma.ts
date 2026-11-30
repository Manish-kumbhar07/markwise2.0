import { PrismaClient } from '@prisma/client';

type AnyRecord = Record<string, any>;

interface InMemoryStore {
  users: AnyRecord[];
  workspaces: AnyRecord[];
  rules: AnyRecord[];
  ruleVersions: AnyRecord[];
  facts: AnyRecord[];
  contents: AnyRecord[];
  issues: AnyRecord[];
  publishLogs: AnyRecord[];
  workspaceMembers: AnyRecord[];
  contentVersions: AnyRecord[];
  reviewAssignments: AnyRecord[];
  approvalDecisions: AnyRecord[];
  auditEvents: AnyRecord[];
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  __markwiseStore: InMemoryStore | undefined;
};

let idCounter = 1;
function genId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${(idCounter++).toString(36)}`;
}

function getInMemoryStore(): InMemoryStore {
  if (!globalForPrisma.__markwiseStore) {
    globalForPrisma.__markwiseStore = {
      workspaces: [],
      users: [],
      rules: [],
      ruleVersions: [],
      facts: [],
      contents: [],
      issues: [],
      publishLogs: [],
      workspaceMembers: [],
      contentVersions: [],
      reviewAssignments: [],
      approvalDecisions: [],
      auditEvents: [],
    };
  }
  const store = globalForPrisma.__markwiseStore;
  store.workspaces ??= [];
  store.users ??= [];
  store.rules ??= [];
  store.ruleVersions ??= [];
  store.facts ??= [];
  store.contents ??= [];
  store.issues ??= [];
  store.publishLogs ??= [];
  store.workspaceMembers ??= [];
  store.contentVersions ??= [];
  store.reviewAssignments ??= [];
  store.approvalDecisions ??= [];
  store.auditEvents ??= [];
  return store;
}

function matchesWhere(record: AnyRecord, where: AnyRecord | undefined, store: InMemoryStore): boolean {
  if (!where) return true;
  for (const [key, cond] of Object.entries(where)) {
    if (cond === undefined) continue;
    if (key === 'OR' && Array.isArray(cond)) {
      if (!cond.some((sub) => matchesWhere(record, sub, store))) return false;
      continue;
    }
    if (key === 'AND' && Array.isArray(cond)) {
      if (!cond.every((sub) => matchesWhere(record, sub, store))) return false;
      continue;
    }
    if (key === 'content' && typeof cond === 'object' && cond !== null) {
      const content = store.contents.find((c) => c.id === record.contentId);
      if (!content || !matchesWhere(content, cond, store)) return false;
      continue;
    }
    if (key === 'users' && typeof cond === 'object' && cond !== null && cond.some) {
      const wsUsers = store.users.filter((u) => u.workspaceId === record.id);
      if (!wsUsers.some((u) => matchesWhere(u, cond.some, store))) return false;
      continue;
    }
    if (typeof cond === 'object' && cond !== null && !(cond instanceof Date)) {
      if ('in' in cond && Array.isArray(cond.in)) {
        if (!cond.in.includes(record[key])) return false;
        continue;
      }
      if ('equals' in cond) {
        if (record[key] !== cond.equals) return false;
        continue;
      }
    }
    if (record[key] !== cond) return false;
  }
  return true;
}

function sortRecords(records: AnyRecord[], orderBy: AnyRecord | undefined): AnyRecord[] {
  if (!orderBy) return records;
  const entries = Object.entries(orderBy);
  if (entries.length === 0) return records;
  const [field, dir] = entries[0];
  return [...records].sort((a, b) => {
    const va = a[field];
    const vb = b[field];
    if (va === vb) return 0;
    const cmp = va < vb ? -1 : 1;
    return dir === 'desc' ? -cmp : cmp;
  });
}

function applySelect(record: AnyRecord, select: AnyRecord | undefined): AnyRecord {
  if (!select) return record;
  const out: AnyRecord = {};
  for (const [k, v] of Object.entries(select)) {
    if (v) out[k] = record[k];
  }
  return out;
}

function hydrate(model: string, record: AnyRecord, include: AnyRecord | undefined, store: InMemoryStore): AnyRecord {
  if (!record) return record;
  const copy: AnyRecord = { ...record };
  if (!include) return copy;

  if (model === 'user' && include.workspace) {
    const ws = store.workspaces.find((w) => w.id === record.workspaceId) ?? null;
    if (ws) {
      const wsSpec =
        typeof include.workspace === 'object'
          ? include.workspace.select || include.workspace.include
          : undefined;
      copy.workspace = wsSpec ? hydrate('workspace', ws, wsSpec, store) : { ...ws };
    } else {
      copy.workspace = null;
    }
  }
  if (model === 'workspace') {
    if (include._count?.select) {
      copy._count = {
        rules: store.rules.filter((r) => r.workspaceId === record.id).length,
        facts: store.facts.filter((f) => f.workspaceId === record.id).length,
        contents: store.contents.filter((c) => c.workspaceId === record.id).length,
        users: store.users.filter((u) => u.workspaceId === record.id).length,
      };
    }
    if (include.users) {
      copy.users = store.users.filter((u) => u.workspaceId === record.id);
    }
    if (include.rules) {
      copy.rules = store.rules.filter((r) => r.workspaceId === record.id);
    }
    if (include.facts) {
      copy.facts = store.facts.filter((f) => f.workspaceId === record.id);
    }
  }
  if (model === 'content') {
    if (include.issues) {
      const issueInclude = typeof include.issues === 'object' ? include.issues.include : undefined;
      const issueOrderBy = typeof include.issues === 'object' ? include.issues.orderBy : undefined;
      let issues = store.issues.filter((i) => i.contentId === record.id);
      if (issueOrderBy) issues = sortRecords(issues, issueOrderBy);
      copy.issues = issues.map((i) => hydrate('issue', i, issueInclude, store));
    }
    if (include.publishLogs) {
      const logOrderBy =
        typeof include.publishLogs === 'object' ? include.publishLogs.orderBy : undefined;
      let logs = store.publishLogs.filter((l) => l.contentId === record.id);
      if (logOrderBy) logs = sortRecords(logs, logOrderBy);
      copy.publishLogs = logs;
    }
  }
  if (model === 'rule' && include.versions) {
    const versionOrderBy =
      typeof include.versions === 'object' ? include.versions.orderBy : undefined;
    let versions = store.ruleVersions.filter((v) => v.ruleId === record.id);
    if (versionOrderBy) versions = sortRecords(versions, versionOrderBy);
    copy.versions = versions;
  }
  if (model === 'issue') {
    if (include.content) {
      copy.content = store.contents.find((c) => c.id === record.contentId) ?? null;
    }
    if (include.rule) {
      copy.rule = store.rules.find((r) => r.id === record.ruleId) ?? null;
    }
  }
  return copy;
}

function createModelDelegate(model: string, collectionKey: keyof InMemoryStore) {
  return {
    async findMany(args: AnyRecord = {}) {
      const store = getInMemoryStore();
      let list = store[collectionKey].filter((r) => matchesWhere(r, args.where, store));
      if (args.orderBy) list = sortRecords(list, args.orderBy);
      if (typeof args.take === 'number') list = list.slice(0, args.take);
      const relationSpec = args.include || args.select;
      return list.map((r) => applySelect(hydrate(model, r, relationSpec, store), args.select));
    },
    async findFirst(args: AnyRecord = {}) {
      const store = getInMemoryStore();
      let list = store[collectionKey].filter((r) => matchesWhere(r, args.where, store));
      if (args.orderBy) list = sortRecords(list, args.orderBy);
      const found = list[0] ?? null;
      const relationSpec = args.include || args.select;
      return found ? applySelect(hydrate(model, found, relationSpec, store), args.select) : null;
    },
    async findFirstOrThrow(args: AnyRecord = {}) {
      const store = getInMemoryStore();
      let list = store[collectionKey].filter((r) => matchesWhere(r, args.where, store));
      if (args.orderBy) list = sortRecords(list, args.orderBy);
      const found = list[0];
      if (!found) throw new Error(`${model} record not found`);
      const relationSpec = args.include || args.select;
      return applySelect(hydrate(model, found, relationSpec, store), args.select);
    },
    async findUnique(args: AnyRecord = {}) {
      const store = getInMemoryStore();
      const found = store[collectionKey].find((r) => matchesWhere(r, args.where, store)) ?? null;
      const relationSpec = args.include || args.select;
      return found ? applySelect(hydrate(model, found, relationSpec, store), args.select) : null;
    },
    async create(args: AnyRecord) {
      const store = getInMemoryStore();
      const data = { ...(args.data || {}) };
      const connectUserId = data.users?.connect?.id;
      if (data.users) delete data.users;
      const record: AnyRecord = {
        id: data.id || genId(model),
        createdAt: data.createdAt || new Date(),
        ...data,
      };
      if (model === 'rule') {
        record.version = record.version ?? 1;
        record.currentVersion = record.currentVersion ?? record.version;
      }
      if (model === 'fact') {
        record.status = record.status ?? 'ACTIVE';
      }
      if (model === 'issue') {
        record.status = record.status ?? 'OPEN';
        record.aiAssisted = record.aiAssisted ?? true;
      }
      store[collectionKey].push(record);
      if (model === 'workspace' && connectUserId) {
        const user = store.users.find((u) => u.id === connectUserId);
        if (user) user.workspaceId = record.id;
      }
      return applySelect(hydrate(model, record, args.include, store), args.select);
    },
    async createMany(args: AnyRecord) {
      const store = getInMemoryStore();
      const items = Array.isArray(args.data) ? args.data : [args.data];
      for (const item of items) {
        store[collectionKey].push({
          id: item.id || genId(model),
          createdAt: item.createdAt || new Date(),
          ...item,
        });
      }
      return { count: items.length };
    },
    async update(args: AnyRecord) {
      const store = getInMemoryStore();
      const idx = store[collectionKey].findIndex((r) => matchesWhere(r, args.where, store));
      if (idx === -1) throw new Error(`${model} record not found`);
      const updated = { ...store[collectionKey][idx], ...(args.data || {}) };
      store[collectionKey][idx] = updated;
      return applySelect(hydrate(model, updated, args.include, store), args.select);
    },
    async updateMany(args: AnyRecord = {}) {
      const store = getInMemoryStore();
      let count = 0;
      store[collectionKey] = store[collectionKey].map((r) => {
        if (matchesWhere(r, args.where, store)) {
          count += 1;
          return { ...r, ...(args.data || {}) };
        }
        return r;
      });
      return { count };
    },
    async upsert(args: AnyRecord) {
      const store = getInMemoryStore();
      const idx = store[collectionKey].findIndex((r) => matchesWhere(r, args.where, store));
      if (idx !== -1) {
        const updated = { ...store[collectionKey][idx], ...(args.update || {}) };
        store[collectionKey][idx] = updated;
        return applySelect(hydrate(model, updated, args.include, store), args.select);
      }
      const created: AnyRecord = {
        id: args.create?.id || genId(model),
        createdAt: new Date(),
        ...(args.create || {}),
      };
      store[collectionKey].push(created);
      return applySelect(hydrate(model, created, args.include, store), args.select);
    },
    async delete(args: AnyRecord) {
      const store = getInMemoryStore();
      const idx = store[collectionKey].findIndex((r) => matchesWhere(r, args.where, store));
      if (idx === -1) throw new Error(`${model} record not found`);
      const [removed] = store[collectionKey].splice(idx, 1);
      return removed;
    },
    async deleteMany(args: AnyRecord = {}) {
      const store = getInMemoryStore();
      const before = store[collectionKey].length;
      store[collectionKey] = store[collectionKey].filter((r) => !matchesWhere(r, args.where, store));
      return { count: before - store[collectionKey].length };
    },
    async count(args: AnyRecord = {}) {
      const store = getInMemoryStore();
      return store[collectionKey].filter((r) => matchesWhere(r, args.where, store)).length;
    },
    async groupBy(args: AnyRecord) {
      const store = getInMemoryStore();
      const field = Array.isArray(args.by) ? args.by[0] : args.by;
      const filtered = store[collectionKey].filter((r) => matchesWhere(r, args.where, store));
      const counts = new Map<string, number>();
      for (const rec of filtered) {
        const key = String(rec[field] ?? '');
        counts.set(key, (counts.get(key) || 0) + 1);
      }
      return Array.from(counts.entries()).map(([val, cnt]) => ({
        [field]: val,
        _count: { _all: cnt },
      }));
    },
  };
}

function createMockPrismaClient(): PrismaClient {
  const mock: AnyRecord = {
    user: createModelDelegate('user', 'users'),
    workspace: createModelDelegate('workspace', 'workspaces'),
    rule: createModelDelegate('rule', 'rules'),
    ruleVersion: createModelDelegate('ruleVersion', 'ruleVersions'),
    fact: createModelDelegate('fact', 'facts'),
    content: createModelDelegate('content', 'contents'),
    issue: createModelDelegate('issue', 'issues'),
    publishLog: createModelDelegate('publishLog', 'publishLogs'),
    workspaceMember: createModelDelegate('workspaceMember', 'workspaceMembers'),
    contentVersion: createModelDelegate('contentVersion', 'contentVersions'),
    reviewAssignment: createModelDelegate('reviewAssignment', 'reviewAssignments'),
    approvalDecision: createModelDelegate('approvalDecision', 'approvalDecisions'),
    auditEvent: createModelDelegate('auditEvent', 'auditEvents'),
    $transaction: async (
      arg: ((tx: AnyRecord) => Promise<any>) | Array<Promise<any>>
    ) => (Array.isArray(arg) ? Promise.all(arg) : arg(mock)),
    $disconnect: async () => {},
  };
  return mock as unknown as PrismaClient;
}

function createPrismaClient(): PrismaClient {
  if (!process.env.DATABASE_URL && process.env.NODE_ENV !== 'production') {
    console.warn('[Markwise DB] DATABASE_URL not set — using in-memory store');
    return createMockPrismaClient();
  }
  return new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  });
}

export const prisma: PrismaClient =
  globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

export default prisma;
