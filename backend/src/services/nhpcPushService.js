const axios = require('axios');
const { getRealtimeData } = require('./realtimeService');
const { retryWithBackoff } = require('../utils/retry');

async function pushToNhpc() {
  const endpoint = process.env.NHPC_PUSH_URL;
  if (!endpoint) {
    return { pushed: false, message: 'NHPC_PUSH_URL is not configured' };
  }

  const payload = await getRealtimeData();
  let attempts = 0;

  await retryWithBackoff(async (attempt) => {
    attempts = attempt;
    try {
      await axios.post(endpoint, payload, { timeout: 15000 });
    } catch (error) {
      console.error(
        JSON.stringify({
          level: 'error',
          event: 'nhpc_push_attempt_failed',
          attempt,
          message: error.message,
        })
      );
      throw error;
    }
  }, 3, 300);

  return {
    pushed: true,
    attempts,
    count: payload.length,
  };
}

module.exports = { pushToNhpc };
