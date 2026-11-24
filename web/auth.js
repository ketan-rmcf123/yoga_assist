// Simple auth wrapper. By default it uses localStorage (starter). If `window.APP_BACKEND_URL` is set
// the module will attempt to use the backend endpoints instead and fall back to localStorage on errors.
export const Auth = (() => {
  const KEY = 'yoga_users_v1';
  const SESSION = 'yoga_current_user_v1';
  const BACKEND = window.APP_BACKEND_URL || null; // set this in index.html if backend is available

  function _load() {
    try {
      return JSON.parse(localStorage.getItem(KEY) || '{}');
    } catch (e) {
      return {};
    }
  }
  function _save(obj) {
    localStorage.setItem(KEY, JSON.stringify(obj));
  }

  async function init() {
    // no-op for now; placeholder for future IndexedDB migration
    return true;
  }

  async function _fetchJson(url, body) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json && json.error ? json.error : 'server error');
      return json;
    } catch (e) {
      throw e;
    }
  }

  async function signup(username, password) {
    if (BACKEND) {
      try {
        const url = `${BACKEND.replace(/\/$/, '')}/api/signup`;
        const json = await _fetchJson(url, { username, password });
        // store minimal session info
        localStorage.setItem(SESSION, JSON.stringify({ backend: true, id: json.id, username: json.username }));
        return { id: json.id, username: json.username };
      } catch (e) {
        console.warn('Backend signup failed, falling back to local:', e.message);
        // fall through to local
      }
    }

    // local fallback (demo only)
    const users = _load();
    if (users[username]) throw new Error('User exists');
    users[username] = { username, password }; // NOTE: plaintext for demo
    _save(users);
    localStorage.setItem(SESSION, JSON.stringify({ backend: false, username }));
    return users[username];
  }

  async function signin(username, password) {
    if (BACKEND) {
      try {
        const url = `${BACKEND.replace(/\/$/, '')}/api/login`;
        const json = await _fetchJson(url, { username, password });
        localStorage.setItem(SESSION, JSON.stringify({ backend: true, id: json.id, username: json.username }));
        return { id: json.id, username: json.username, last_login: json.last_login };
      } catch (e) {
        console.warn('Backend signin failed, falling back to local:', e.message);
        // fall through to local
      }
    }

    // local fallback (demo only)
    const users = _load();
    const u = users[username];
    if (!u) throw new Error('User not found');
    if (u.password !== password) throw new Error('Bad password');
    localStorage.setItem(SESSION, JSON.stringify({ backend: false, username }));
    return u;
  }

  function signout() {
    localStorage.removeItem(SESSION);
  }

  function currentUser() {
    const s = localStorage.getItem(SESSION);
    if (!s) return null;
    try {
      const obj = JSON.parse(s);
      if (obj && obj.backend) {
        return { id: obj.id, username: obj.username, backend: true };
      }
      if (obj && obj.username) return { username: obj.username, backend: false };
    } catch (e) {
      // older format: plain username
      const users = _load();
      r*/98632.
      39+eturn users[s] || { username: s };
    }
    retur-*+63
    .
    +*--*+963
     n null;
  }

  return { init, signup, signin, signout, currentUser };
})();

.0
7\4
5017847
17
