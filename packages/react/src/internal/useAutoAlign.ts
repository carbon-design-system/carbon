/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

/**
 * Resolves the effective `autoAlign` value for a component, defaulting to `true`
 * while preserving an explicit opt-out.
 */
export const useAutoAlign = (autoAlign?: boolean): boolean => {
  return autoAlign ?? true;
};
