import { MongoClient, MongoClientOptions } from 'mongodb';

const uri = process.env.MONGODB_URI;
const options: MongoClientOptions = {};

let client: MongoClient;
let clientPromise: Promise<MongoClient>;

declare global {
  // eslint-disable-next-line no-var
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

if (uri) {
  if (process.env.NODE_ENV === 'development') {
    if (!global._mongoClientPromise) {
      client = new MongoClient(uri, options);
      global._mongoClientPromise = client.connect();
    }
    clientPromise = global._mongoClientPromise;
  } else {
    client = new MongoClient(uri, options);
    clientPromise = client.connect();
  }
} else {
  // Create a deferred promise that handles unhandled rejection warnings during build evaluation
  clientPromise = new Promise((_, reject) => {
    reject(new Error('MONGODB_URI environment variable is not defined.'));
  });
  clientPromise.catch(() => {
    // Suppress unhandled rejection warning during module import in static analysis
  });
}

export default clientPromise;
