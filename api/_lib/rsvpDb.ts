import { MongoClient, type Collection, type Db } from 'mongodb';

export interface WalimaRsvpDocument {
  name: string;
  dua: string;
  createdAt: string;
}

export interface WalimaStatsDocument {
  _id: string;
  count: number;
}

const DB_NAME = process.env.MONGODB_DB_NAME || 'walima_invitation';
const RSVP_COLLECTION = 'walima_rsvps';
const STATS_COLLECTION = 'walima_stats';
const BLESSINGS_DOC_ID = 'walima_blessings';
const INITIAL_BLESSINGS = 100;

interface CachedMongo {
  client: MongoClient | null;
  promise: Promise<MongoClient> | null;
}

const globalCache = globalThis as unknown as {
  __walimaMongoCache?: CachedMongo;
  __walimaFallbackBlessings?: number;
  __walimaFallbackRsvps?: WalimaRsvpDocument[];
};

if (!globalCache.__walimaMongoCache) {
  globalCache.__walimaMongoCache = { client: null, promise: null };
}
if (typeof globalCache.__walimaFallbackBlessings !== 'number') {
  globalCache.__walimaFallbackBlessings = INITIAL_BLESSINGS;
}
if (!globalCache.__walimaFallbackRsvps) {
  globalCache.__walimaFallbackRsvps = [];
}

async function getDb(): Promise<Db | null> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    return null;
  }

  const cache = globalCache.__walimaMongoCache!;
  if (cache.client) {
    return cache.client.db(DB_NAME);
  }

  if (!cache.promise) {
    const client = new MongoClient(uri);
    cache.promise = client.connect();
  }

  cache.client = await cache.promise;
  return cache.client.db(DB_NAME);
}

export async function getBlessingsCount(): Promise<number> {
  const db = await getDb();
  if (!db) {
    return globalCache.__walimaFallbackBlessings ?? INITIAL_BLESSINGS;
  }

  const stats: Collection<WalimaStatsDocument> = db.collection(STATS_COLLECTION);
  const existing = await stats.findOne({ _id: BLESSINGS_DOC_ID });
  if (existing && typeof existing.count === 'number') {
    return existing.count;
  }

  await stats.updateOne(
    { _id: BLESSINGS_DOC_ID },
    { $setOnInsert: { count: INITIAL_BLESSINGS } },
    { upsert: true },
  );
  return INITIAL_BLESSINGS;
}

export async function incrementBlessingsCount(): Promise<number> {
  const db = await getDb();
  if (!db) {
    globalCache.__walimaFallbackBlessings =
      (globalCache.__walimaFallbackBlessings ?? INITIAL_BLESSINGS) + 1;
    return globalCache.__walimaFallbackBlessings;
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

  return result?.count ?? INITIAL_BLESSINGS + 1;
}

export async function getLatestRsvps(): Promise<{
  items: WalimaRsvpDocument[];
  totalCount: number;
}> {
  const db = await getDb();
  if (!db) {
    const list = globalCache.__walimaFallbackRsvps ?? [];
    return {
      items: list.slice(0, 3),
      totalCount: list.length,
    };
  }

  const rsvps: Collection<WalimaRsvpDocument> = db.collection(RSVP_COLLECTION);
  const [items, totalCount] = await Promise.all([
    rsvps.find({}, { projection: { _id: 0 } }).sort({ createdAt: -1 }).limit(3).toArray(),
    rsvps.countDocuments(),
  ]);

  return { items, totalCount };
}

export async function insertRsvp(
  name: string,
  dua: string,
): Promise<{ items: WalimaRsvpDocument[]; totalCount: number }> {
  const doc: WalimaRsvpDocument = {
    name: name.trim().slice(0, 80),
    dua: dua.trim().slice(0, 240),
    createdAt: new Date().toISOString(),
  };

  const db = await getDb();
  if (!db) {
    const list = globalCache.__walimaFallbackRsvps ?? [];
    list.unshift(doc);
    globalCache.__walimaFallbackRsvps = list;
    return {
      items: list.slice(0, 3),
      totalCount: list.length,
    };
  }

  const rsvps: Collection<WalimaRsvpDocument> = db.collection(RSVP_COLLECTION);
  await rsvps.insertOne(doc);
  return getLatestRsvps();
}
