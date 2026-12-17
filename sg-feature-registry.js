(function (global) {
  function validateFeature(definition) {
    if (!definition || typeof definition !== 'object') throw new Error('Feature definition must be an object');
    if (!definition.id || typeof definition.id !== 'string') throw new Error('Feature id is required');
    if (!definition.name || typeof definition.name !== 'string') throw new Error('Feature name is required');
    if (definition.needs != null && !Array.isArray(definition.needs)) throw new Error('Feature needs must be an array');
    if (definition.targets != null && !Array.isArray(definition.targets)) throw new Error('Feature targets must be an array');
    if (definition.cost != null && !['low', 'medium', 'high'].includes(definition.cost)) throw new Error('Invalid feature cost');
    return true;
  }

  function createRegistry(initialFeatures) {
    const features = new Map();
    let enabled = new Map();

    function register(definition) {
      validateFeature(definition);
      if (features.has(definition.id)) throw new Error('Duplicate feature id: ' + definition.id);
      const normalized = {
        description: '',
        needs: [],
        targets: [],
        cost: 'low',
        default: false,
        permissions: [],
        settingsSchema: {},
        ...definition,
        needs: [...(definition.needs || [])],
        targets: [...(definition.targets || [])],
        permissions: [...(definition.permissions || [])]
      };
      features.set(definition.id, normalized);
      if (!enabled.has(definition.id)) enabled.set(definition.id, normalized.default === true);
      return normalized;
    }

    function dependencyOrder() {
      const visiting = new Set();
      const visited = new Set();
      const ordered = [];
      function visit(id, stack) {
        if (visited.has(id)) return;
        if (visiting.has(id)) throw new Error('Feature dependency cycle: ' + [...stack, id].join(' -> '));
        const feature = features.get(id);
        if (!feature) throw new Error('Unknown feature dependency: ' + id);
        visiting.add(id);
        for (const dependency of feature.needs) visit(dependency, [...stack, id]);
        visiting.delete(id);
        visited.add(id);
        ordered.push(feature);
      }
      for (const id of features.keys()) visit(id, []);
      return ordered;
    }

    function enabledWithDependencies(id) {
      const required = new Set();
      function collect(featureId) {
        if (required.has(featureId)) return;
        const feature = features.get(featureId);
        if (!feature) throw new Error('Unknown feature: ' + featureId);
        required.add(featureId);
        for (const dependency of feature.needs) collect(dependency);
      }
      collect(id);
      return dependencyOrder().filter(feature => required.has(feature.id));
    }

    for (const feature of initialFeatures || []) register(feature);

    return {
      register,
      get: id => features.get(id),
      list: () => [...features.values()],
      isEnabled: id => enabled.get(id) === true,
      setEnabled(id, value) {
        if (!features.has(id)) throw new Error('Unknown feature: ' + id);
        enabled.set(id, value === true);
        return enabled.get(id);
      },
      setEnabledWithDependencies(id, value) {
        if (value === true) {
          for (const feature of enabledWithDependencies(id)) enabled.set(feature.id, true);
        } else {
          enabled.set(id, false);
          const disabled = new Set([id]);
          let changed = true;
          while (changed) {
            changed = false;
            for (const feature of features.values()) {
              if (enabled.get(feature.id) !== true) continue;
              if (!feature.needs.some(dependency => disabled.has(dependency))) continue;
              enabled.set(feature.id, false);
              disabled.add(feature.id);
              changed = true;
            }
          }
        }
      },
      enabledFeatures: () => dependencyOrder().filter(feature => enabled.get(feature.id) === true),
      dependencyOrder,
      enabledWithDependencies
    };
  }

  const api = { createRegistry, validateFeature };
  global.SGFeatureRegistry = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
