function writeLog(level, message, meta = {}) {
  const safeMeta = { ...meta };
  delete safeMeta.password;
  delete safeMeta.token;

  const entry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...safeMeta,
  };
  console.log(JSON.stringify(entry));
}

export const logger = {
  info: (msg, meta) => writeLog('info', msg, meta),
  warn: (msg, meta) => writeLog('warn', msg, meta),
  error: (msg, meta) => writeLog('error', msg, meta),
};