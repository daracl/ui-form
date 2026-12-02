import { FormOptions } from "@t/FormOptions";
import { FieldStyle, FormField } from "@t/FormField";
import * as utils from "./util/utils";
import FieldInfoMap from "@/FieldInfoMap";

import { resolveFieldStyle, resolveLabelAlignClass } from "./util/styleUtils";
import { DaraForm } from "./DaraForm";
import TabRenderer from "./renderer/TabRenderer";
import GridRenderer from "./renderer/GridRenderer";

/**
 * form template
 *
 * @class FormTemplate
 * @typedef {FormTemplate}
 */
export default class FormTemplate {
  private readonly options: FormOptions;
  private readonly formElement;

  private fieldInfoMap;

  private daraform: DaraForm;

  private addRowFields: string[] = [];

  constructor(daraform: DaraForm, formElement: Element, fieldInfoMap: FieldInfoMap) {
    this.daraform = daraform;
    this.options = daraform.getOptions();
    this.formElement = formElement;

    this.fieldInfoMap = fieldInfoMap;
  }

  /**
   * field row 추가.
   *
   * @param field
   */
  public addRow(field: FormField) {
    if (this.checkHiddenField(field)) {
      return;
    }

    this.addRowFields = [];

    this.addRowTemplate(field);
  }

  /**
   * 그룹 템플릿
   *
   * @param {FormField} field
   * @returns {string} row template
   */
  public addRowTemplate(field: FormField): void {
    let labelHideFlag = this.isLabelHide(field);

    let fieldStyle: FieldStyle = resolveFieldStyle(this.options, field, null, labelHideFlag);

    this.addRowFieldInfo(field);

    const rowElement = utils.templateToElement(`
        <div class="df-row df-form-group ${utils.escapeHtml(fieldStyle.fieldClass)}" id="${field.$key}">
          ${labelHideFlag ? "" : `<div class="df-label ${utils.escapeHtml(fieldStyle.labelClass)} ${utils.escapeHtml(fieldStyle.labelAlignClass)}" title="${field.label ?? ""}" style="${utils.escapeHtml(fieldStyle.labelStyle)}">${this.getLabelTemplate(field)}</div>`}

          <div class="df-field-container ${utils.escapeHtml(fieldStyle.valueClass)} ${field.required ? "required" : ""}" style="${utils.escapeHtml(fieldStyle.valueStyle)}"></div>
        </div>
    `);

    if (rowElement) {
      this.createField(field, rowElement);
      this.formElement.append(rowElement);

      if (field.children) {
        this.childTemplate(field, fieldStyle);
      }
    }
  }

  public createField(field: FormField, element: Element): void {
    field.$instance = new (field.$renderType as any)(field, element, this.daraform);
    const label = Array.from(element.children).find((child) => child.classList.contains("df-label") && !child.classList.contains("df-empty"));
    if (label) {
      label.classList.remove("df-label-v-top", "df-label-v-center", "df-label-v-bottom", "df-label-h-left", "df-label-h-center", "df-label-h-right");
      label.classList.add(...resolveLabelAlignClass(field.labelAlign ?? field.$instance.getLabelAlign()).split(" "));
    }
  }

  /**
   * child template
   *
   * @param {FormField} field
   * @param {FieldStyle} parentFieldStyle
   * @returns {*}
   */
  public childTemplate(field: FormField, parentFieldStyle: FieldStyle): void {
    let beforeField: FormField = null as any;
    let firstFlag = true;
    let isEmptyLabel = false;

    if (!(field.$renderType as any).isChildrenCreate()) {
      return;
    }

    const rowElement = document.createElement("div");
    rowElement.classList.add("df-row", parentFieldStyle.rowStyleClass ?? "");
    const equalChildWidth = field.orientation === "horizontal" && field.style?.equalChildWidth !== false;
    if (equalChildWidth) rowElement.classList.add("df-equal-child-width");

    let idx = 0;

    for (const childField of field.children ?? []) {
      if (utils.isEmpty(childField)) {
        throw new Error(`parent field :[${field.$validName}], children index ${idx},  empty [${childField}]`);
      }

      childField.$parent = field;
      ++idx;

      if (this.checkHiddenField(childField)) {
        continue;
      }

      this.addRowFieldInfo(childField);

      if (firstFlag) {
        beforeField = childField;
      }

      let labelHideFlag = this.isLabelHide(childField);

      let childFieldStyle;

      let labelTemplate = "";
      if (labelHideFlag) {
        childFieldStyle = resolveFieldStyle(this.options, childField, beforeField, !isEmptyLabel);
        labelTemplate = isEmptyLabel ? `<span class="df-label df-empty ${utils.escapeHtml(childFieldStyle.labelClass)}" style="${utils.escapeHtml(childFieldStyle.labelStyle)}"></span>` : "";
      } else {
        childFieldStyle = resolveFieldStyle(this.options, childField, beforeField, false);
        labelTemplate = `<span class="df-label ${utils.escapeHtml(childFieldStyle.labelClass)} ${utils.escapeHtml(childFieldStyle.labelAlignClass)}" title="${childField.label ?? ""}" style="${utils.escapeHtml(childFieldStyle.labelStyle)}">${this.getLabelTemplate(childField)}</span>`;
      }

      const widthClass = equalChildWidth ? (childField.style?.width ? "df-child-fixed-width" : "df-child-flex-width") : "";
      const groupElement = utils.templateToElement(`<div class="df-form-group ${utils.escapeHtml(childFieldStyle.fieldClass)} ${widthClass}" style="${utils.escapeHtml(childFieldStyle.fieldStyle)}" id="${childField.$key}">
        ${labelTemplate}
        <span class="df-field-container ${utils.escapeHtml(childFieldStyle.valueClass)} ${childField.required ? "required" : ""}" style="${utils.escapeHtml(childFieldStyle.valueStyle)}"></span>
      </div>`);

      if (groupElement) {
        this.createField(childField, groupElement);
        rowElement.append(groupElement);

        if (childField.children) {
          this.childTemplate(childField, childField.children ? childFieldStyle : parentFieldStyle);
        }
      }
      if (!labelHideFlag) {
        isEmptyLabel = true;
      }

      firstFlag = false;
    }

    field.$instance.addChildField(rowElement);
  }

  /**
   * label template
   *
   * @param {FormField} field form field
   * @returns {string} template string
   */
  public getLabelTemplate(field: FormField) {
    const requiredTemplate = field.required ? `<span class="required"></span>` : "";
    const tooltipTemplate = utils.isBlank(field.tooltip) ? "" : `<span class="df-tooltip">?<span class="df-tooltip-text">${utils.escapeHtml(field.tooltip)}</span></span>`;

    return `<span class="df-label-text">${field.label ?? ""}</span> ${tooltipTemplate} ${requiredTemplate}`;
  }

  /**
   * label 숨김 여부
   *
   * @param field formfield
   * @returns
   */
  public isLabelHide(field: FormField): boolean {
    return field.style?.labelHide || utils.isUndefined(field.label);
  }

  public checkHiddenField(field: FormField) {
    if (utils.isHiddenField(field)) {
      this.fieldInfoMap.addField(field);
      field.$instance = new (field.$renderType as any)(field, null, this.daraform);

      return true;
    }

    return false;
  }

  /**
   * add row file map
   *
   * @param {FormField} field
   */
  public addRowFieldInfo(field: FormField) {
    if (!utils.isBlank(field.name) && this.fieldInfoMap.hasFieldName(field.name)) {
      throw new Error(`Duplicate field name "${field.name}"`);
    }

    this.fieldInfoMap.addField(field);
    this.addRowFields.push(field.$key);
  }
}
