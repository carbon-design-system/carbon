import { LitElement } from 'lit';
import { customElement } from 'lit/decorators.js';

@customElement('my-first')
class MyFirst extends LitElement {}

@customElement('my-second')
class MySecond extends LitElement {}

export { MyFirst, MySecond };
