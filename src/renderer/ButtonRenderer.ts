import type { FormField } from "@t/FormField";
import type { DaraForm } from "@/DaraForm";
import { Renderer } from "./Renderer";

export default class ButtonRenderer extends Renderer {
  constructor(field: FormField, rowElement: HTMLElement, daraForm: DaraForm) {
    super(daraForm, field, rowElement);
    this.mounted();
    this.setDefaultOption();
  }

  mounted() {
    this.rowElement.querySelector(`#${this.field.$key}`)?.addEventListener("click", (evt) => {
      if (this.field.onClick) {
        this.field.onClick.call(null, this.field);
      }
    });
  }

  static isDataRenderer(): boolean {
    return false;
  }

  createField() {
    const field = this.field;

    const fieldContainerElement = this.rowElement.querySelector(".df-field-container") as HTMLElement;

    fieldContainerElement.innerHTML = `
      <button type="button" id="${field.$key}" class="df-btn">${field.label}</button> ${Renderer.getDescriptionTemplate(field)}
     `;
  }

  getValue() {
    return "";
  }

  setValue(value: any): void {}

  reset() {
    this.setDisabled(false);
  }

  getElement() {
    return null;
  }

  valid(): any {
    return true;
  }
}
