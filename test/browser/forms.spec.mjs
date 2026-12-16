import { expect, test } from '@playwright/test';

for (const example of ['basic', 'renderer', 'selectbox-multi', 'sub-group', 'tab', 'grid', 'radio-half']) {
  test(`${example}: renders and supports value, validation and reset APIs`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(`/uitest/${example}.html`);
    await expect.poll(async () => errors.length ? errors.join('\n') : page.evaluate(() => window.formBuilder ? 'ready' : 'waiting')).toBe('ready');
    expect(await page.locator('.daracl-form').count()).toBeGreaterThan(0);
    expect(await page.locator('.df-row').count()).toBeGreaterThan(0);
    const result = await page.evaluate(() => {
      const form = window.formBuilder;
      const values = form.getValue();
      form.setValue(values, false);
      const valid = form.isValidForm();
      form.resetForm();
      return { validType: typeof valid, valueType: typeof form.getValue() };
    });
    expect(result).toEqual({ validType: 'boolean', valueType: 'object' });
    expect(errors).toEqual([]);
  });
}

test('basic example fits a narrow screen and its value controls work', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/uitest/basic.html');
  await page.waitForFunction(() => window.formBuilder);
  await page.setViewportSize({ width: 1600, height: 900 });
  const desktopWidth = await page.evaluate(() => ({
    available: document.documentElement.clientWidth - 48,
    shell: document.querySelector('.example-shell').getBoundingClientRect().width,
    formPanel: document.querySelector('#formArea').parentElement.getBoundingClientRect().width,
  }));
  expect(desktopWidth.shell).toBeGreaterThan(1180);
  expect(desktopWidth.shell).toBeCloseTo(desktopWidth.available, 0);
  expect(desktopWidth.formPanel).toBeCloseTo(desktopWidth.available, 0);
  await page.setViewportSize({ width: 390, height: 900 });

  const layout = await page.evaluate(() => {
    const addressField = window.formBuilder.getField('newAddress');
    const addressRow = document.getElementById(addressField.$key);
    const label = addressRow.querySelector('.df-label-text');
    const firstRadio = addressRow.querySelector('input[type="radio"]');
    return {
      pageFits: document.documentElement.scrollWidth <= window.innerWidth,
      labelsFit: [...document.querySelectorAll('#formArea .df-label-text')].every((item) => item.scrollWidth <= item.clientWidth + 1),
      addressUsesLegacyWidth: !addressRow.querySelector('.df-row.df-horizontal').classList.contains('df-equal-child-width'),
      addressLabelAboveRadio: label.getBoundingClientRect().top <= firstRadio.getBoundingClientRect().top,
      addressDescription: addressRow.querySelector('.df-description')?.textContent,
      addressButtonHasNoLabel: ![...addressRow.querySelectorAll('.df-label-text')].some((item) => item.textContent.trim() === '버튼'),
    };
  });
  expect(layout).toEqual({
    pageFits: true,
    labelsFit: true,
    addressUsesLegacyWidth: true,
    addressLabelAboveRadio: true,
    addressDescription: '추가할 주소를 입력하세요.',
    addressButtonHasNoLabel: true,
  });

  await page.getByRole('button', { name: 'setValue()', exact: true }).click();
  expect(await page.evaluate(() => window.formBuilder.getFieldValue('uname'))).toBe('예제 텍스트');
  await page.getByRole('button', { name: 'setFieldItems', exact: true }).click();
  await page.getByRole('button', { name: 'Reset', exact: true }).click();
  expect(await page.evaluate(() => window.formBuilder.getFieldValue('uname'))).toBe('');
  expect(errors).toEqual([]);
});

test('example catalog searches and previews form examples', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/uitest/index.html');
  await expect(page.locator('#fileList a')).toHaveCount(8);
  await expect(page.locator('#currentFile')).toHaveText('basic.html');
  await expect.poll(() => page.locator('#exampleFrame').evaluate((frame) => frame.contentWindow?.formBuilder ? 'ready' : 'waiting')).toBe('ready');
  expect(await page.locator('#exampleFrame').evaluate((frame) => frame.contentDocument.querySelector('.example-topbar'))).toBeNull();
  const previewLayout = await page.locator('#exampleFrame').evaluate((frame) => {
    const example = frame.contentDocument;
    return {
      headerHeight: example.querySelector('.example-shell').getBoundingClientRect().height,
      formTop: example.querySelector('#formArea').getBoundingClientRect().top,
    };
  });
  expect(previewLayout.headerHeight).toBeLessThan(120);
  expect(previewLayout.formTop).toBeLessThan(250);

  await page.locator('#fileSearch').fill('radio-half');
  await expect(page.locator('#fileList a')).toHaveCount(1);
  await page.locator('#fileList a').click();
  await expect(page.locator('#currentFile')).toHaveText('radio-half.html');
  await expect(page.locator('#openPage')).toHaveAttribute('href', /radio-half\.html$/);
  await expect.poll(() => page.locator('#exampleFrame').evaluate((frame) => frame.contentWindow?.location.pathname)).toBe('/uitest/radio-half.html');
  await page.locator('#reload').click();
  await expect.poll(() => page.locator('#exampleFrame').evaluate((frame) => frame.contentWindow?.formBuilder ? 'ready' : 'waiting')).toBe('ready');

  await page.setViewportSize({ width: 390, height: 900 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});

test('radio-half example splits two radio fields equally and returns both selected values', async ({ page }) => {
  await page.goto('/uitest/radio-half.html');
  await expect(page.locator('#formArea .df-equal-child-width > .df-form-group')).toHaveCount(2);

  const bounds = await page.locator('#formArea .df-equal-child-width > .df-form-group').evaluateAll((items) => items.map((item) => {
    const rect = item.getBoundingClientRect();
    return { x: rect.x, y: rect.y, width: rect.width };
  }));
  expect(bounds[0].width).toBeCloseTo(bounds[1].width, 0);
  expect(bounds[0].y).toBeCloseTo(bounds[1].y, 0);
  expect(bounds[0].x).toBeLessThan(bounds[1].x);

  await page.getByText('빠른', { exact: true }).click();
  await page.getByText('택배', { exact: true }).click();
  await page.getByRole('button', { name: '선택 값 확인' }).click();
  await expect(page.locator('#result')).toContainText('express');
  await expect(page.locator('#result')).toContainText('courier');

  await page.setViewportSize({ width: 390, height: 900 });
  const mobile = await page.locator('#formArea .df-equal-child-width > .df-form-group').evaluateAll((items) => ({
    rows: items.map((item) => item.getBoundingClientRect().y),
    labelsFit: items.every((item) => {
      const text = item.querySelector('.df-label-text');
      return text.scrollWidth <= text.clientWidth + 1;
    }),
    pageFits: document.documentElement.scrollWidth <= window.innerWidth,
  }));
  expect(mobile.rows[1]).toBeGreaterThan(mobile.rows[0]);
  expect(mobile.labelsFit).toBe(true);
  expect(mobile.pageFits).toBe(true);
});
