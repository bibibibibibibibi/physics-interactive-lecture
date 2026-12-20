import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const origin = process.env.LAB_ORIGIN || 'http://127.0.0.1:8787';
const output = new URL('../../work/classroom/verification/interactions/', import.meta.url).pathname;
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true, ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : { channel: 'chrome' }) });
const page = await browser.newPage({ viewport: { width: 1600, height: 1050 }, deviceScaleFactor: 1 });
const errors = [];
const failedRequests = [];
page.on('pageerror', error => errors.push(error.message));
page.on('console', message => { if (message.type() === 'error') errors.push(`${message.text()} (${message.location().url})`); });
page.on('response', response => { if (response.status() >= 400) failedRequests.push(`${response.status()} ${response.url()}`); });

const numeric = async selector => Number.parseFloat(await page.locator(selector).textContent());
async function drag(selector, dx, dy = 0, release = true) {
  const box = await page.locator(selector).boundingBox();
  assert.ok(box, `No pointer target for ${selector}`);
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + dx, y + dy, { steps: 14 });
  if (release) await page.mouse.up();
  return { x: x + dx, y: y + dy };
}
async function svgPoint(selector, x, y) {
  return page.locator(selector).evaluate((svg, point) => {
    const p = svg.createSVGPoint();
    p.x = point.x; p.y = point.y;
    const screen = p.matrixTransform(svg.getScreenCTM());
    return { x: screen.x, y: screen.y };
  }, { x, y });
}

const results = [];
try {
  await page.goto(`${origin}/labs/electromagnetic-induction-lab.html?view=experiment`, { waitUntil: 'networkidle' });
  await page.locator('#secCoil').waitFor();
  await page.screenshot({ path: `${output}induction-field.png`, fullPage: true });

  await page.locator('#switchControl').click();
  assert.equal(await page.locator('#switchControl').getAttribute('aria-checked'), 'true');
  assert.equal(await page.locator('#btnSwitch').textContent(), '断开开关');
  await page.waitForTimeout(1600);
  const fluxInserted = await numeric('#stPhi');
  assert.ok(fluxInserted > 0.1, `Expected energized flux, got ${fluxInserted}`);
  results.push('装置中的刀闸开关可直接点击，按钮与开关状态同步');

  await drag('#secCoil', 180, 0, false);
  const emfDuringDrag = Math.abs(await numeric('#stEps'));
  await page.mouse.up();
  const coilPosition = Number(await page.locator('#secCoil').getAttribute('aria-valuenow'));
  const fluxPulled = await numeric('#stPhi');
  assert.ok(coilPosition > 20, `Coil did not move: ${coilPosition}`);
  assert.ok(fluxPulled < fluxInserted, `Flux did not fall: ${fluxInserted} -> ${fluxPulled}`);
  assert.ok(emfDuringDrag > 0, 'No induced EMF while dragging the coil');
  results.push(`蓝色线圈可拖动，磁通链 ${fluxInserted.toFixed(3)} → ${fluxPulled.toFixed(3)} Wb，拖动中电动势非零`);

  const r1Before = Number(await page.locator('#rheoHandle').getAttribute('aria-valuenow'));
  await drag('#rheoHandle', 48);
  const r1After = Number(await page.locator('#rheoHandle').getAttribute('aria-valuenow'));
  assert.ok(r1After > r1Before, `Rheostat did not move: ${r1Before} -> ${r1After}`);
  assert.equal(Number(await page.locator('#rngR1').inputValue()), r1After);
  results.push('变阻器滑片可拖动，装置与参数滑块读数一致');

  await page.locator('#secCoil').focus();
  await page.keyboard.press('Home');
  assert.equal(await page.locator('#secCoil').getAttribute('aria-valuenow'), '0');
  await page.keyboard.press('End');
  assert.equal(await page.locator('#secCoil').getAttribute('aria-valuenow'), '100');
  await page.keyboard.press('ArrowLeft');
  assert.equal(await page.locator('#secCoil').getAttribute('aria-valuenow'), '98');
  await page.locator('#switchControl').focus();
  await page.keyboard.press('Space');
  assert.equal(await page.locator('#switchControl').getAttribute('aria-checked'), 'false');
  results.push('线圈和刀闸支持键盘操作，方向键不会误切换场景');

  await page.locator('[data-sub="area"]').click();
  const rodBefore = Number(await page.locator('#rodControl').getAttribute('aria-valuenow'));
  const areaFluxBefore = await numeric('#stPhi');
  await drag('#rodControl', 120, 0, false);
  const rodEmf = Math.abs(await numeric('#stEps'));
  await page.mouse.up();
  const rodAfter = Number(await page.locator('#rodControl').getAttribute('aria-valuenow'));
  assert.ok(rodAfter > rodBefore, `Rod did not move: ${rodBefore} -> ${rodAfter}`);
  assert.ok(await numeric('#stPhi') < areaFluxBefore, 'Rod drag did not change magnetic flux');
  assert.ok(rodEmf > 0, 'No motional EMF while dragging the rod');
  await page.screenshot({ path: `${output}induction-area.png`, fullPage: true });
  results.push('导体棒可沿导轨拖动，面积、磁通量与电动势同步变化');

  await page.locator('#btnPause1').click();
  const pausedRod = Number(await page.locator('#rodControl').getAttribute('aria-valuenow'));
  await drag('#rodControl', -70);
  assert.ok(Number(await page.locator('#rodControl').getAttribute('aria-valuenow')) < pausedRod, 'Paused apparatus cannot be repositioned');
  await page.locator('#rodControl').focus();
  await page.keyboard.press('Home');
  assert.equal(await page.locator('#rodControl').getAttribute('aria-valuenow'), '0');
  await page.keyboard.press('ArrowRight');
  assert.equal(await page.locator('#rodControl').getAttribute('aria-valuenow'), '2');
  results.push('暂停时仍可调整装置，导体棒支持键盘微调');

  await page.locator('[data-view="tube"]').click();
  const magnet = await page.locator('#magnetControl').boundingBox();
  const target = await svgPoint('#svgTube', 180, 65);
  await page.mouse.move(magnet.x + magnet.width / 2, magnet.y + magnet.height / 2);
  await page.mouse.down();
  await page.mouse.move(target.x, target.y, { steps: 16 });
  await page.mouse.up();
  await page.waitForTimeout(120);
  assert.equal(await page.locator('[data-mat="plastic"]').getAttribute('aria-pressed'), 'true');
  assert.match(await page.locator('#tubeStatus').textContent(), /塑料管/);
  results.push('磁铁可拖到指定管口，松手后按对应管材开始下落');

  assert.deepEqual(failedRequests, [], `Failed requests: ${failedRequests.join('\n')}`);
  assert.deepEqual(errors, [], `Browser errors: ${errors.join('\n')}`);
  results.push('浏览器控制台无错误，无失败资源请求');
  await writeFile(`${output}results.json`, JSON.stringify({ results, errors, failedRequests }, null, 2));
  console.log(results.map((result, index) => `${index + 1}. ${result}`).join('\n'));
} finally {
  await browser.close();
}
