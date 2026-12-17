import { LitElement } from 'lit';
import {
  carbonElement as customElement,
  type Constructor,
} from '@carbon/web-components/lib/globals/decorators/carbon-element.js';

export const mixin = (base: Constructor<LitElement>) => base;

@customElement('my-element')
class MyElement extends LitElement {}

export default MyElement;
