import { LitElement } from 'lit';
import { customElement as litCustomElement } from 'lit/decorators.js';

const customElement = (tag: string) => document.createElement(tag);

@litCustomElement('my-element')
class MyElement extends LitElement {}

export { MyElement, customElement };
