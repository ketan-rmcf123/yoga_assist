export const AsanaRepository = (() => {
  let _cache = null;
  async function load() {
    if (_cache) return _cache;
    const res = await fetch('./assets/asanas/asanas.json');
    _cache = await res.json();
    return _cache;
  }

  async function getAll() {
    return await load();
  }

  async function getById(id) {
    const list = await load();
    return list.find(a => a.id === id) || null;
  }

  return { load, getAll, getById };
})();
