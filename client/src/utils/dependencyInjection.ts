import type { Config } from '../types/config.types';
import type { GlobalMapConstructor } from '../types/globalMap.types';

// To define an injectable dependency, add it to the following type.
type Dependencies = Partial<{
  config: Config;
  GlobalMap: GlobalMapConstructor;
}>;
type DependencyKey = keyof Dependencies;

const dependencies: Dependencies = new Object();

/**
 * Provides a dependency for the given key.
 * @param key The dependency key.
 * @param value The dependency to provide.
 */
export function provide<K extends DependencyKey>(key: K, value: Dependencies[K]) {
  dependencies[key] = value;
}

/**
 * Injects a dependency for the given key.
 * @param key The dependency key.
 * @returns The dependency if provided. Else, undefined.
 */
export function inject<K extends DependencyKey>(key: K) {
  return dependencies[key];
}

/**
 * Injects a dependency for the given key. If dependency is not provided, throws an error instead.
 * @param key The dependency key.
 * @returns The dependency.
 */
export function injectStrict<K extends DependencyKey>(key: K) {
  const dependency = dependencies[key];

  if (!dependency) {
    throw new Error(`Dependency "${key}" is not provided.`);
  }

  return dependency;
}
