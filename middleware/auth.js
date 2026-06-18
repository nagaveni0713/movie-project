function requireAuth(req, res, next) {
  if (req.session.user) return next();

  return res.status(401).json({ message: "Authentication required." });
}

function redirectIfAuthenticated(req, res, next) {
  if (req.session.user) return res.status(409).json({ message: "Already authenticated." });
  return next();
}

module.exports = { requireAuth, redirectIfAuthenticated };
