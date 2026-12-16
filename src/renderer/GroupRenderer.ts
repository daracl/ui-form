import type { FormField } from "@t/FormField";
import type { DaraForm } from "@/DaraForm";
import { Renderer } from "./Renderer";

export default class GroupRenderer extends Renderer {
  constructor(field: FormField, rowElement: HTMLElement, daraForm: DaraForm) {
    super(daraForm, field, rowElement);
  }

  public mounted() {}

  static isDataRenderer(): boolean {
    return false;
  }

  createField() {
    return "";
  }

  getValue() {
    return null;
  }

  setValue(value: any): void {}

  reset() {}

  getElement(): HTMLElement {
    return this.rowElement;
  }

  valid(): any {
    return true;
  }

  public addChildField(element: Element) {
    const addContainer = this.rowElement.querySelector(".df-field-container");

    if (addContainer) {
      addContainer.append(element);
    } else {
      this.rowElement.append(element);
    }
  }

  focus(): void {}
}
