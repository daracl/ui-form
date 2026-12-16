import type { FormField } from "@t/FormField";
import type { ValidResult } from "@t/ValidResult";
import { RULES } from "@/constants";
import * as utils from "@/util/utils";
import { validator } from "./validator";

/**
 * 숫자 유효성 체크
 *
 * @param {string} value
 * @param {FormField} field
 * @returns {(ValidResult | boolean)}
 */
export const numberValidator = (value: string, field: FormField): ValidResult | boolean => {
  if (!field.$instance.isEnableView()) {
    return true;
  }

  const result: ValidResult = { name: field.name, constraint: [] };
  const numValue = Number(value);

  if (utils.isBlank(value)) {
    if (field.required) {
      result.constraint.push(RULES.REQUIRED);
      return result;
    }
    // 필수가 아닌 필드는 빈 값을 허용한다(숫자 형식 · 범위 검사를 하지 않는다)
    return true;
  }

  if (!utils.isNumber(value)) {
    result.constraint.push(RULES.NAN);
    return result;
  }

  if (validator(value, field, result) !== true) {
    return result;
  }

  const rule = field.rule;
  if (rule) {
    const isMinimum = utils.isNumber(rule.minimum),
      isMaximum = utils.isNumber(rule.maximum);

    let minRule = false,
      minExclusive = false,
      maxRule = false,
      maxExclusive = false;

    if (isMinimum) {
      if (rule.exclusiveMinimum && numValue <= rule.minimum!) {
        minExclusive = true;
      } else if (numValue < rule.minimum!) {
        minRule = true;
      }
    }

    if (isMaximum) {
      if (rule.exclusiveMaximum && numValue >= rule.maximum!) {
        maxExclusive = true;
      } else if (numValue > rule.maximum!) {
        maxRule = true;
      }
    }

    if (isMinimum && isMaximum && (minRule || minExclusive || maxRule || maxExclusive)) {
      if (rule.exclusiveMinimum && rule.exclusiveMaximum && (minExclusive || maxExclusive)) {
        result.constraint.push(RULES.BETWEEN_EXCLUSIVE_MINMAX);
      } else if (minExclusive) {
        result.constraint.push(RULES.BETWEEN_EXCLUSIVE_MIN);
      } else if (maxExclusive) {
        result.constraint.push(RULES.BETWEEN_EXCLUSIVE_MAX);
      } else {
        result.constraint.push(RULES.BETWEEN);
      }
    } else {
      if (minExclusive) {
        result.constraint.push(RULES.EXCLUSIVE_MIN);
      }

      if (maxExclusive) {
        result.constraint.push(RULES.EXCLUSIVE_MAX);
      }

      if (minRule) {
        result.constraint.push(RULES.MIN);
      }

      if (maxRule) {
        result.constraint.push(RULES.MAX);
      }
    }
  }

  if (result.constraint.length > 0) {
    return result;
  }

  return true;
};
