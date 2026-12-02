import { FormField } from "@t/FormField";
import { Renderer } from "./Renderer";
import { DaraForm } from "@/DaraForm";

export default class HiddenRenderer extends Renderer {
  constructor(field: FormField, rowElement: HTMLElement, daraForm: DaraForm) {
    super(daraForm, field, rowElement);
    this.field.$value = field.defaultValue ?? "";
  }

  mounted() {}

  createField() {
    return ``;
  }

  getValue() {
    return this.field.$value;
  }

  setValue(value: any): void {
    this.field.$value = value;
  }

  reset() {
    this.setValue(this.field.defaultValue);
  }

  getElement() {
    return;
  }

  valid(): any {
    return true;
  }
}
