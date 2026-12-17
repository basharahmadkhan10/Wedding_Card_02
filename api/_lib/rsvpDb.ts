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
}

const DB_NAME = process.env.MONGODB_DB_NAME || 'walima_invitation';
const RSVP_COLLECTION = 'walima_rsvps';
const STATS_COLLECTION = 'walima_stats';
const BLESSINGS_DOC_ID = 'walima_blessings';
const INITIAL_BLESSINGS = 100;
export const RSVP_PAGE_SIZE = 3;

interface CachedMongo {
  client: MongoClient | null;
  promise: Promise<MongoClient> | null;
  indexed: boolean;
}

const globalCache = globalThis as unknown as {
  __walimaMongoCache?: CachedMongo;
  __walimaFallbackBlessings?: number;
  __walimaFallbackRsvps?: WalimaRsvpDocument[];
};

if (!globalCache.__walimaMongoCache) {
  globalCache.__walimaMongoCache = { client: null, promise: null, indexed: false };
}
if (typeof globalCache.__walimaFallbackBlessings !== 'number') {
  globalCache.__walimaFallbackBlessings = INITIAL_BLESSINGS;
}
if (!globalCache.__walimaFallbackRsvps) {
  globalCache.__walimaFallbackRsvps = [];
}

function hasValidMongoUri(uri: string | undefined): uri is string {
  if (!uri) return false;
  const trimmed = uri.trim();
  if (!trimmed || trimmed.includes('<cluster>') || trimmed.includes('<password>')) {
    return false;
  }
  return trimmed.startsWith('mongodb://') || trimmed.startsWith('mongodb+srv://');
}

async function getDb(): Promise<Db | null> {
  const uri = process.env.MONGODB_URI;
  if (!hasValidMongoUri(uri)) {
    return null;
  }

  const cache = globalCache.__walimaMongoCache!;
  if (cache.client) {
    return cache.client.db(DB_NAME);
  }

  try {
    if (!cache.promise) {
      const client = new MongoClient(uri, {
        serverSelectionTimeoutMS: 5000,
        connectTimeoutMS: 5000,
        maxPoolSize: 5,
      });
      cache.promise = client.connect();
    }

    cache.client = await cache.promise;
    const db = cache.client.db(DB_NAME);

    if (!cache.indexed) {
      cache.indexed = true;
      void db
        .collection(RSVP_COLLECTION)
        .createIndex({ createdAt: -1, _id: -1 })
        .catch(() => {
          cache.indexed = false;
        });
    }

    return db;
  } catch (err) {
    // Clear rejected connection promise so future requests can retry cleanly
    cache.promise = null;
    cache.client = null;
    console.error('[walima-db] MongoDB connection failed:', err);
    return null;
  }
}

export async function getBlessingsCount(): Promise<{ count: number; dbConnected: boolean }> {
  const db = await getDb();
  if (!db) {
    return {
      count: globalCache.__walimaFallbackBlessings ?? INITIAL_BLESSINGS,
      dbConnected: false,
    };
  }

  const stats: Collection<WalimaStatsDocument> = db.collection(STATS_COLLECTION);
  const existing = await stats.findOne({ _id: BLESSINGS_DOC_ID });
  if (existing && typeof existing.count === 'number') {
    return { count: existing.count, dbConnected: true };
  }

  await stats.updateOne(
    { _id: BLESSINGS_DOC_ID },
    { $setOnInsert: { count: INITIAL_BLESSINGS } },
    { upsert: true },
  );
  return { count: INITIAL_BLESSINGS, dbConnected: true };
}

export async function incrementBlessingsCount(): Promise<{ count: number; dbConnected: boolean }> {
  const db = await getDb();
  if (!db) {
    globalCache.__walimaFallbackBlessings =
      (globalCache.__walimaFallbackBlessings ?? INITIAL_BLESSINGS) + 1;
    return {
      count: globalCache.__walimaFallbackBlessings,
      dbConnected: false,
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
  };
}

export async function getLatestRsvps(page = 1): Promise<PaginatedRsvpResult> {
  const safePage = Math.max(1, Math.floor(page) || 1);
  const db = await getDb();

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
    };
  }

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
  };
}

export async function insertRsvp(name: string, dua: string): Promise<PaginatedRsvpResult> {
  const doc: WalimaRsvpDocument = {
    name: name.trim().slice(0, 80),
    dua: dua.trim().slice(0, 240),
    createdAt: new Date().toISOString(),
  };

  const db = await getDb();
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
