// api/admin-login.js
// Runs on Vercel's server — never sent to the browser.
// Checks the submitted password against an environment variable.

export default function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  const { password } = req.body || {};
  const correctPassword = process.env.ADMIN_PASSWORD;

  if (!correctPassword) {
    // Env var not set on Vercel yet
    return res.status(500).json({ success: false, message: 'Server not configured' });
  }

  if (password && password === correctPassword) {
    return res.status(200).json({ success: true });
  }

  return res.status(401).json({ success: false, message: 'Incorrect password' });
}
