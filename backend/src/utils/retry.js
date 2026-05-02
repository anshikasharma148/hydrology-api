async function sleep(ms) {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

async function retryWithBackoff(fn, attempts = 3, baseDelayMs = 300) {
  let lastError = null;
  for (let i = 0; i < attempts; i += 1) {
    try {
      return await fn(i + 1);
    } catch (error) {
      lastError = error;
      if (i < attempts - 1) {
        const delay = baseDelayMs * (3 ** i);
        await sleep(delay);
      }
    }
  }
  throw lastError;
}

module.exports = { retryWithBackoff };
