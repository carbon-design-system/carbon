import { LitElement } from 'lit';
import { customElement } from 'lit/decorators.js';
import { type Constructor } from '@carbon/web-components/lib/globals/decorators/carbon-element.js';

export const mixin = (base: Constructor<LitElement>) => base;

@customElement('my-element')
class MyElement extends LitElement {}

export default MyElement;
