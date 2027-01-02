'use strict';
// Resolve package paths from the closest enclosing module. A directory name
// alone cannot distinguish net/http from a local folder called http.
const goImports = (() => {
  const folder = path => path.slice(0, Math.max(0, path.lastIndexOf('/')));

  function read(text) {
    const imports = new Map();
    const add = spec => {
      const match = /^\s*(?:([\w.]+)\s+)?["`]([^"\x60\s]+)["`]\s*$/.exec(spec);
      if (match) imports.set(match[2], match[1]);
    };
    // Only inspect the import declarations before the first definition.
    const header = text.split(/^(?:func|type|const|var)\s/m, 1)[0]
      .replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, '');
    for (const match of header.matchAll(/^[ \t]*import\s+(?:\(([^)]*)\)|([^;\n]+))/gm)) {
      for (const entry of (match[1] ?? match[2]).split(/[;\n]/)) add(entry);
    }
    return imports;
  }

  function index(facts, manifests) {
    const roots = new Map(), packages = new Map(), imports = new Map();
    for (const [path, text] of manifests) {
      if (!/(^|\/)go\.mod$/.test(path)) continue;
      const name = /^\s*module\s+["`]?([^\s"`]+)/m.exec(text)?.[1];
      if (name) roots.set(folder(path), name);
    }
    const bySpec = new Map();
    for (const [path, f] of facts) {
      if (!f.go || f.side) continue;
      const dir = folder(path);
      if (!packages.has(dir)) {
        const pkg = { path, name: f.go.name || dir.split('/').pop(), defs: new Map() };
        packages.set(dir, pkg);
        let root = dir;
        while (root && !roots.has(root)) root = folder(root);
        if (roots.has(root)) {
          const suffix = dir.slice(root.length).replace(/^\//, '');
          const spec = [roots.get(root), suffix].filter(Boolean).join('/');
          bySpec.set(spec, bySpec.has(spec) ? null : pkg);
        }
      }
      const pkg = packages.get(dir);
      if (path < pkg.path) pkg.path = path;
      for (const def of f.defs.keys()) pkg.defs.set(def, path);
    }
    for (const [path, f] of facts) {
      if (!f.go) continue;
      const local = new Map();
      for (const [spec, alias] of f.go.imports) {
        const pkg = bySpec.get(spec);
        if (pkg) local.set(spec, { pkg, alias: alias || pkg.name });
      }
      imports.set(path, local);
    }
    return {
      uses(path) {
        return Array.from(imports.get(path)?.values() || [], item => item.pkg.path);
      },
      definition(path, name, qualifier) {
        if (!qualifier) return packages.get(folder(path))?.defs.get(name);
        for (const item of imports.get(path)?.values() || []) {
          if (item.alias === qualifier) return item.pkg.defs.get(name);
        }
      }
    };
  }
  return { read, index };
})();
if (typeof module !== 'undefined') module.exports = goImports;
