import { MongoClient, Db } from 'mongodb';

const DB_NAME = 'dataxscape';
const COLLECTION_NAME = 'site_config';
const MAIN_DOC_ID = 'main';

declare global {
  // eslint-disable-next-line no-var
  var __mongoClientPromise: Promise<MongoClient> | undefined;
  // eslint-disable-next-line no-var
  var __mongoUri: string | undefined;
}

export function resolveMongoUri(
  env: Record<string, string | undefined> = process.env
): string | null {
  const uri = env.MONGODB_URI?.trim();
  return uri && uri.length > 0 ? uri : null;
}

export async function getMongoDb(
  env: Record<string, string | undefined> = process.env
): Promise<Db | null> {
  const uri = resolveMongoUri(env);
  if (!uri) return null;

  if (!globalThis.__mongoClientPromise || globalThis.__mongoUri !== uri) {
    const client = new MongoClient(uri, {
      maxPoolSize: 5,
      serverSelectionTimeoutMS: 5000,
    });
    globalThis.__mongoUri = uri;
    globalThis.__mongoClientPromise = client.connect().catch((err) => {
      globalThis.__mongoClientPromise = undefined;
      throw err;
    });
  }

  const client = await globalThis.__mongoClientPromise;
  return client.db(DB_NAME);
}

export async function getSiteDataFromDb(
  env: Record<string, string | undefined> = process.env
): Promise<Record<string, any> | null> {
  const db = await getMongoDb(env);
  if (!db) return null;

  const doc = await db
    .collection<{ _id: string; data?: Record<string, any> }>(COLLECTION_NAME)
    .findOne({ _id: MAIN_DOC_ID });

  return doc?.data ?? null;
}

export async function saveSiteDataToDb(
  data: Record<string, any>,
  env: Record<string, string | undefined> = process.env
): Promise<boolean> {
  const db = await getMongoDb(env);
  if (!db) return false;

  await db
    .collection<{ _id: string; data: Record<string, any>; updatedAt: Date }>(COLLECTION_NAME)
    .updateOne(
      { _id: MAIN_DOC_ID },
      { $set: { data, updatedAt: new Date() } },
      { upsert: true }
    );

  return true;
}
