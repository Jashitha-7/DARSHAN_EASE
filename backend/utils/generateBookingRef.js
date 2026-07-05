// Generates a short, human-readable, reasonably unique booking reference
// e.g. DE-8F3K2A1B
const generateBookingRef = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return `DE-${code}`;
};

module.exports = generateBookingRef;
