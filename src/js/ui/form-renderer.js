/**
 * Dynamic field form. Builds the controls for the selected content type, marks
 * each label with its drawing, links each error message to the field it belongs
 * to, and words the capacity line that sits under the fields.
 */

import { ERROR_ICON_ID, createIcon, iconIdForField } from './icons.js';

const INPUT_TYPE_BY_KIND = {
  text: 'text',
  url: 'url',
  email: 'email',
  tel: 'tel',
  number: 'number',
  password: 'password'
};

/** Field form builder, error surface, and capacity line. */
export class FormRenderer {
  /**
   * @param {{container: HTMLElement, onFieldChange: Function, meterElement?: HTMLElement}} deps
   *   `meterElement` is the paragraph under the fields that carries the
   *   capacity line. Omit it to leave the capacity line unmanaged.
   */
  constructor({ container, onFieldChange, meterElement = null }) {
    this.container = container;
    this.onFieldChange = onFieldChange;
    this.meterElement = meterElement;
    this.renderedSchemaId = null;
    this.errorNodes = new Map();
  }

  /**
   * Rebuild the form when the content type changes.
   * @param {object} schema
   * @param {Record<string, string | boolean>} fields
   */
  render(schema, fields) {
    if (this.renderedSchemaId === schema.id) return;

    this.container.replaceChildren();
    this.errorNodes.clear();

    for (const field of schema.fields) {
      this.container.append(this.#buildField(field, fields[field.key]));
    }

    this.renderedSchemaId = schema.id;
  }

  #buildField(field, value) {
    const wrapper = document.createElement('div');
    // A switch sits beside its label rather than under it, so the label text and
    // the box share one 44 px row.
    wrapper.className = field.kind === 'bool' ? 'field field-check' : 'field';

    const label = document.createElement('label');
    const inputId = `field-${field.key}`;
    const errorId = `error-${field.key}`;
    label.htmlFor = inputId;

    // The drawing sits in front of the label text, as it does on the fixed
    // controls in the page. It carries no name, so the text still speaks.
    const icon = createIcon(iconIdForField(field.key));
    if (icon) label.append(icon);
    label.append(field.label);

    if (field.required) {
      const marker = document.createElement('span');
      marker.className = 'field-required';
      marker.textContent = ' required';
      label.append(marker);
    }

    const input = this.#buildInput(field, inputId, value);
    input.id = inputId;
    input.setAttribute('aria-describedby', errorId);

    // The drawing is a sibling of the message span, so writing a message never
    // removes it and an empty message leaves a clean row.
    const error = document.createElement('p');
    error.id = errorId;
    error.className = 'field-error';
    error.setAttribute('role', 'status');
    error.hidden = true;

    const errorIcon = createIcon(ERROR_ICON_ID, 'icon error-icon');
    if (errorIcon) error.append(errorIcon);

    const message = document.createElement('span');
    error.append(message);

    this.errorNodes.set(field.key, { error, input, message });

    wrapper.append(label, input, error);
    return wrapper;
  }

  #buildInput(field, inputId, value) {
    if (field.kind === 'textarea') {
      const textarea = document.createElement('textarea');
      textarea.rows = 3;
      textarea.className = 'field-control field-control-textarea';
      this.#bind(textarea, field, () => textarea.value);
      if (typeof value === 'string') textarea.value = value;
      if (field.placeholder) textarea.placeholder = field.placeholder;
      return textarea;
    }

    if (field.kind === 'select') {
      const select = document.createElement('select');
      select.className = 'field-control';
      for (const option of field.options ?? []) {
        const element = document.createElement('option');
        element.value = option;
        element.textContent = option;
        select.append(element);
      }
      this.#bind(select, field, () => select.value);
      if (typeof value === 'string') select.value = value;
      return select;
    }

    if (field.kind === 'bool') {
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.className = 'field-checkbox';
      checkbox.checked = Boolean(value);
      this.#bind(checkbox, field, () => checkbox.checked);
      return checkbox;
    }

    const input = document.createElement('input');
    input.type = INPUT_TYPE_BY_KIND[field.kind] ?? 'text';
    input.className = 'field-control';
    this.#bind(input, field, () => input.value);
    if (typeof value === 'string') input.value = value;
    if (field.placeholder) input.placeholder = field.placeholder;
    return input;
  }

  #bind(element, field, read) {
    const eventName = element.type === 'checkbox' || element.tagName === 'SELECT' ? 'change' : 'input';
    element.addEventListener(eventName, () => {
      this.onFieldChange(field.key, read());
    });
  }

  /** Clear every inline error message. */
  clearErrors() {
    for (const { error, input, message } of this.errorNodes.values()) {
      error.hidden = true;
      message.textContent = '';
      input.removeAttribute('aria-invalid');
    }
  }

  /**
   * Show validation messages on their fields.
   * @param {Array<{fieldKey: string, message: string}>} errors
   */
  showErrors(errors) {
    for (const { fieldKey, message } of errors) {
      const entry = this.errorNodes.get(fieldKey);
      if (!entry) continue;
      entry.message.textContent = message;
      entry.error.hidden = false;
      entry.input.setAttribute('aria-invalid', 'true');
    }
  }

  /**
   * Write the capacity line under the fields. The pipeline supplies the
   * numbers; this method only words them.
   * @param {{chars: number, limit: number, level: string}|null} meter
   *   Null when no payload can be built, which clears the line.
   */
  showMeter(meter) {
    if (!this.meterElement) return;

    if (!meter) {
      this.meterElement.textContent = '';
      this.meterElement.classList.remove('is-over');
      return;
    }

    const overLimit = meter.chars > meter.limit;
    this.meterElement.textContent = overLimit
      ? `Payload: ${meter.chars} characters. One QR code at level ${meter.level} holds ${meter.limit} at most.`
      : `Payload: ${meter.chars} characters. One QR code at level ${meter.level} holds ${meter.limit}.`;
    this.meterElement.classList.toggle('is-over', overLimit);
  }
}
