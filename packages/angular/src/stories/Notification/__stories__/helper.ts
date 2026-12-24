/**
 * Copyright IBM Corp. 2026
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

export const kindValues = {
  error: 'error',
  info: 'info',
  infoSquare: 'info-square',
  success: 'success',
  warning: 'warning',
  warningAlt: 'warning-alt',
};

export const kindOptions = Object.values(kindValues);

export const kindLabels: Record<string, string> = {
  error: 'Error (error)',
  info: 'Info (info)',
  'info-square': 'Info (info-square)',
  success: 'Success (success)',
  warning: 'Warning (warning)',
  'warning-alt': 'Warning Alt (warning-alt)',
};
