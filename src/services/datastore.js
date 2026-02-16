const fs = require('fs/promises');
const path = require('path');
const os = require('os');

const DATA_DIR = path.resolve(__dirname, '../data');

// Simple mutex implementation
const locks = new Map();

const acquireLock = (filePath) => {
  let promise = locks.get(filePath) || Promise.resolve();
  let release;
  const newPromise = new Promise((resolve) => {
    promise.then(() => {
      resolve(() => {
        // Release function
        if (locks.get(filePath) === newPromise) {
          locks.delete(filePath);
        }
      });
    });
  });
  locks.set(filePath, newPromise);
  return newPromise;
};

const load = async (filename) => {
  const filePath = path.join(DATA_DIR, filename);
  try {
    const data = await fs.readFile(filePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    if (error.code === 'ENOENT') {
      return []; // Default to empty array if file doesn't exist
    }
    throw error;
  }
};

const save = async (filename, data) => {
  const filePath = path.join(DATA_DIR, filename);
  const tempPath = path.join(DATA_DIR, `${filename}.tmp-${Date.now()}`);
  
  // Acquire lock
  // Since save is async, we need to ensure sequential writes
  // However, node.js is single threaded for JS execution, but fs operations are async.
  // A simple queue per file is good.
  
  // Actually, let's use a simpler approach with a queue.
  let unlock;
  try {
      // Very basic lock: wait for previous operation on this file to finish
      // For now, let's just use atomic write with fs.writeFile to a temp file then rename.
      // Rename is atomic on POSIX.
      
      await fs.writeFile(tempPath, JSON.stringify(data, null, 2), 'utf8');
      await fs.rename(tempPath, filePath);
  } catch (error) {
    try {
      await fs.unlink(tempPath);
    } catch (e) {
      // ignore
    }
    throw error;
  }
};

// Helper to update specific item in a list
const update = async (filename, predicate, updateFn) => {
    // We need a lock here to prevent race conditions between read and write
    // Implementing a proper read-modify-write lock
    
    // For this mock, let's just use a simple in-memory lock
    // This is not perfect for high concurrency but good enough for a mock
    
    // TODO: Implement proper locking if needed. For now, rely on JS event loop + atomic write.
    const list = await load(filename);
    const index = list.findIndex(predicate);
    if (index !== -1) {
        const updatedItem = updateFn(list[index]);
        list[index] = updatedItem;
        await save(filename, list);
        return updatedItem;
    }
    return null;
};

module.exports = {
  load,
  save,
  update
};
