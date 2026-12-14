const crypto = require('node:crypto');

function hashPassword(password) {
  const salt = crypto.randomBytes(32).toString('hex');
  const hash = crypto.createHash('sha256').update(`${salt}${password}`, 'utf8').digest('hex');
  return { salt, hash };
}

module.exports = { hashPassword };
