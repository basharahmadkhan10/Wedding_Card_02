import { MongoClient, type Collection, type Db } from 'mongodb';

export interface WalimaRsvpDocument {
  id?: string;
  name: string;
  dua: string;
  createdAt: string;
}

export interface WalimaStatsDocument {
  _id: string;
  count: number;
}

export interface PaginatedRsvpResult {
  items: WalimaRsvpDocument[];
  totalCount: number;
  page: number;
  totalPages: number;
  dbConnected: boolean;
  dbName: string;
  dbReason: string;
}

const RSVP_COLLECTION = 'walima_rsvps';
const STATS_COLLECTION = 'walima_stats';
const BLESSINGS_DOC_ID = 'walima_blessings';
const INITIAL_BLESSINGS = 100;
export const RSVP_PAGE_SIZE = 3;

interface CachedMongo {
  client: MongoClient | null;
  promise: Promise<MongoClient> | null;
  indexed: boolean;
  lastReason: string;
}

const globalCache = globalThis as unknown as {
  __walimaMongoCache?: CachedMongo;
  __walimaFallbackBlessings?: number;
  __walimaFallbackRsvps?: WalimaRsvpDocument[];
};

if (!globalCache.__walimaMongoCache) {
  globalCache.__walimaMongoCache = {
    client: null,
    promise: null,
    indexed: false,
    lastReason: 'uninitialized',
  };
}
if (typeof globalCache.__walimaFallbackBlessings !== 'number') {
  globalCache.__walimaFallbackBlessings = INITIAL_BLESSINGS;
}
if (!globalCache.__walimaFallbackRsvps) {
  globalCache.__walimaFallbackRsvps = [];
}

function cleanEnvValue(raw: string | undefined): string {
  if (!raw) return '';
  return raw.trim().replace(/^["']+|["']+$/g, '');
}

function resolveDbName(): string {
  const cleaned = cleanEnvValue(process.env.MONGODB_DB_NAME);
  return cleaned || 'walima_invitation';
}

function resolveMongoUri(): { uri: string; reason: string } {
  const raw =
    cleanEnvValue(process.env.MONGODB_URI) ||
    cleanEnvValue(process.env.MONGO_URI) ||
    cleanEnvValue(process.env.MONGODB_URL) ||
    cleanEnvValue(process.env.DATABASE_URL);

  if (!raw) {
    return { uri: '', reason: 'missing_uri' };
  }
  if (raw.includes('<cluster>') || raw.includes('<password>') || raw.includes('<username>')) {
    return { uri: '', reason: 'placeholder_uri' };
  }
  if (!raw.startsWith('mongodb://') && !raw.startsWith('mongodb+srv://')) {
    return { uri: '', reason: 'invalid_uri_scheme' };
  }
  return { uri: raw, reason: 'ok' };
}

function classifyMongoError(err: unknown): string {
  const msg = err instanceof Error ? `${err.name}: ${err.message}` : String(err);
  const lower = msg.toLowerCase();
  if (lower.includes('authentication failed') || lower.includes('bad auth') || lower.includes('auth')) {
    return 'auth_failed_check_credentials';
  }
  if (
    lower.includes('serverselection') ||
    lower.includes('timed out') ||
    lower.includes('econnrefused') ||
    lower.includes('enotfound') ||
    lower.includes('whitelist')
  ) {
    return 'atlas_network_or_ip_blocked_allow_0_0_0_0';
  }
  if (lower.includes('tls') || lower.includes('ssl')) {
    return 'tls_error';
  }
  return `db_error:${err instanceof Error ? err.name : 'unknown'}`;
}

async function getDb(): Promise<{ db: Db | null; dbName: string; dbReason: string }> {
  const dbName = resolveDbName();
  const { uri, reason } = resolveMongoUri();

  if (!uri) {
    return { db: null, dbName, dbReason: reason };
  }

  const cache = globalCache.__walimaMongoCache!;
  if (cache.client) {
    return { db: cache.client.db(dbName), dbName, dbReason: 'ok' };
  }

  try {
    if (!cache.promise) {
      const client = new MongoClient(uri, {
        serverSelectionTimeoutMS: 6000,
        connectTimeoutMS: 6000,
        maxPoolSize: 5,
      });
      cache.promise = client.connect();
    }

    cache.client = await cache.promise;
    const db = cache.client.db(dbName);
    cache.lastReason = 'ok';

    if (!cache.indexed) {
      try {
        // Ensure both Walima collections & index exist immediately in Atlas schema
        await Promise.all([
          db
            .collection<WalimaStatsDocument>(STATS_COLLECTION)
            .updateOne(
              { _id: BLESSINGS_DOC_ID },
              { $setOnInsert: { count: INITIAL_BLESSINGS } },
              { upsert: true },
            ),
          db.collection(RSVP_COLLECTION).createIndex({ createdAt: -1, _id: -1 }),
        ]);
        cache.indexed = true;
      } catch (indexErr) {
        cache.indexed = false;
        console.warn('[walima-db] Schema/index bootstrap warning:', indexErr);
      }
    }

    return { db, dbName, dbReason: 'ok' };
  } catch (err) {
    cache.promise = null;
    cache.client = null;
    const classified = classifyMongoError(err);
    cache.lastReason = classified;
    console.error('[walima-db] MongoDB connection failed:', classified, err);
    return { db: null, dbName, dbReason: classified };
  }
}

export async function getBlessingsCount(): Promise<{
  count: number;
  dbConnected: boolean;
  dbName: string;
  dbReason: string;
}> {
  const { db, dbName, dbReason } = await getDb();
  if (!db) {
    return {
      count: globalCache.__walimaFallbackBlessings ?? INITIAL_BLESSINGS,
      dbConnected: false,
      dbName,
      dbReason,
    };
  }

  try {
    const stats: Collection<WalimaStatsDocument> = db.collection(STATS_COLLECTION);
    const existing = await stats.findOne({ _id: BLESSINGS_DOC_ID });
    if (existing && typeof existing.count === 'number') {
      return { count: existing.count, dbConnected: true, dbName, dbReason: 'ok' };
    }

    await stats.updateOne(
      { _id: BLESSINGS_DOC_ID },
      { $setOnInsert: { count: INITIAL_BLESSINGS } },
      { upsert: true },
    );
    return { count: INITIAL_BLESSINGS, dbConnected: true, dbName, dbReason: 'ok' };
  } catch (err) {
    const reason = classifyMongoError(err);
    console.error('[walima-db] getBlessingsCount error:', reason, err);
    return {
      count: globalCache.__walimaFallbackBlessings ?? INITIAL_BLESSINGS,
      dbConnected: false,
      dbName,
      dbReason: reason,
    };
  }
}

export async function incrementBlessingsCount(): Promise<{
  count: number;
  dbConnected: boolean;
  dbName: string;
  dbReason: string;
}> {
  const { db, dbName, dbReason } = await getDb();
  if (!db) {
    globalCache.__walimaFallbackBlessings =
      (globalCache.__walimaFallbackBlessings ?? INITIAL_BLESSINGS) + 1;
    return {
      count: globalCache.__walimaFallbackBlessings,
      dbConnected: false,
      dbName,
      dbReason,
    };
  }

  const stats: Collection<WalimaStatsDocument> = db.collection(STATS_COLLECTION);
  await stats.updateOne(
    { _id: BLESSINGS_DOC_ID },
    { $setOnInsert: { count: INITIAL_BLESSINGS } },
    { upsert: true },
  );

  const result = await stats.findOneAndUpdate(
    { _id: BLESSINGS_DOC_ID },
    { $inc: { count: 1 } },
    { returnDocument: 'after' },
  );

  return {
    count: result?.count ?? INITIAL_BLESSINGS + 1,
    dbConnected: true,
    dbName,
    dbReason: 'ok',
  };
}

export async function getLatestRsvps(page = 1): Promise<PaginatedRsvpResult> {
  const safePage = Math.max(1, Math.floor(page) || 1);
  const { db, dbName, dbReason } = await getDb();

  if (!db) {
    const list = globalCache.__walimaFallbackRsvps ?? [];
    const totalCount = list.length;
    const totalPages = Math.max(1, Math.ceil(totalCount / RSVP_PAGE_SIZE));
    const currentPage = Math.min(safePage, totalPages);
    const start = (currentPage - 1) * RSVP_PAGE_SIZE;
    return {
      items: list.slice(start, start + RSVP_PAGE_SIZE),
      totalCount,
      page: currentPage,
      totalPages,
      dbConnected: false,
      dbName,
      dbReason,
    };
  }

  try {
    const rsvps: Collection<WalimaRsvpDocument> = db.collection(RSVP_COLLECTION);
    const totalCount = await rsvps.countDocuments();
    const totalPages = Math.max(1, Math.ceil(totalCount / RSVP_PAGE_SIZE));
    const currentPage = Math.min(safePage, totalPages);
    const skip = (currentPage - 1) * RSVP_PAGE_SIZE;

    const docs = await rsvps
      .find({})
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(RSVP_PAGE_SIZE)
      .toArray();

    return {
      items: docs.map((d) => ({
        id: String(d._id),
        name: String(d.name ?? ''),
        dua: String(d.dua ?? ''),
        createdAt: String(d.createdAt ?? new Date().toISOString()),
      })),
      totalCount,
      page: currentPage,
      totalPages,
      dbConnected: true,
      dbName,
      dbReason: 'ok',
    };
  } catch (err) {
    const reason = classifyMongoError(err);
    console.error('[walima-db] getLatestRsvps error:', reason, err);
    return {
      items: [],
      totalCount: 0,
      page: 1,
      totalPages: 1,
      dbConnected: false,
      dbName,
      dbReason: reason,
    };
  }
}

export async function insertRsvp(name: string, dua: string): Promise<PaginatedRsvpResult> {
  const doc: WalimaRsvpDocument = {
    name: name.trim().slice(0, 80),
    dua: dua.trim().slice(0, 240),
    createdAt: new Date().toISOString(),
  };

  const { db } = await getDb();
  if (!db) {
    const list = globalCache.__walimaFallbackRsvps ?? [];
    list.unshift({ ...doc, id: `local-${Date.now()}` });
    globalCache.__walimaFallbackRsvps = list;
    return getLatestRsvps(1);
  }

  const rsvps: Collection<WalimaRsvpDocument> = db.collection(RSVP_COLLECTION);
  await rsvps.insertOne(doc);
  return getLatestRsvps(1);
}
