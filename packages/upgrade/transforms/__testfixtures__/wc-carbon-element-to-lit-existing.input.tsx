import { LitElement } from 'lit';
import { customElement } from 'lit/decorators.js';
import { carbonElement as define } from '../../globals/decorators/carbon-element';

@customElement('my-first')
class MyFirst extends LitElement {}

@define('my-second')
class MySecond extends LitElement {}

export { MyFirst, MySecond };
