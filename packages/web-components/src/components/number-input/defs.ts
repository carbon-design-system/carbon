/**
 * Copyright IBM Corp. 2020
 *
 * This source code is licensed under the Apache-2.0 license found in the
 * LICENSE file in the root directory of this source tree.
 */

/**
 * Number input step direction
 */
export type NUMBER_INPUT_STEP_DIRECTION = 'down' | 'up';

/**
 * Works in conjunction with VALIDATION_STATUS
 */
export enum NUMBER_INPUT_VALIDATION_STATUS {
  EXCEEDED_MAXIMUM = 'exceeded_maximum',
  EXCEEDED_MINIMUM = 'exceeded_minimum',
}
