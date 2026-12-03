import { LitElement } from 'lit';
import { carbonElement } from '@carbon/web-components/lib/globals/decorators/carbon-element.js';

const customElement = (tag: string) => document.createElement(tag);

@carbonElement('my-element')
class MyElement extends LitElement {}

export { MyElement, customElement };
