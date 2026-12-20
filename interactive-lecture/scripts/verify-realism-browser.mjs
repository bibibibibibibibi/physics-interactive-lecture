import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const origin = process.env.LAB_ORIGIN || 'http://127.0.0.1:8787';
const output = new URL('../../work/classroom/verification/realism/', import.meta.url).pathname;
await mkdir(output, { recursive: true });
const browser = await chromium.launch({
  headless: true,
  ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : { channel: 'chrome' }),
  args: ['--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'],
});
const results = [];

async function readings(page) {
  return page.locator('#readings .lab-data-row').evaluateAll(rows => Object.fromEntries(rows.map(row => [
    row.querySelector('dt').textContent.trim(), row.querySelector('dd').textContent.trim(),
  ])));
}
async function set(page, key, value) {
  await page.locator('#setting-' + key).evaluate((element, next) => {
    element.value = String(next);
    element.dispatchEvent(new Event('input', { bubbles: true }));
    element.dispatchEvent(new Event('change', { bubbles: true }));
  }, value);
  await page.waitForTimeout(80);
}
async function range(page, selector, value) {
  await page.locator(selector).evaluate((element, next) => {
    element.value = String(next);
    element.dispatchEvent(new Event('input', { bubbles: true }));
  }, value);
  await page.waitForTimeout(80);
}
async function click(page, name) {
  await page.getByRole('button', { name, exact: true }).click();
  await page.waitForTimeout(80);
}
async function row(page, label) {
  const all = await readings(page);
  assert.ok(label in all, `Missing reading “${label}”. Available: ${Object.keys(all).join(', ')}`);
  return all[label];
}
const numeric = value => Number.parseFloat(String(value).replaceAll('−', '-').replaceAll(',', ''));
async function valueEventually(page, label, predicateSource, timeout = 15000) {
  await page.waitForFunction(({ label, predicateSource }) => {
    const predicate = eval(predicateSource);
    const element = [...document.querySelectorAll('#readings .lab-data-row')]
      .find(row => row.querySelector('dt')?.textContent.trim() === label)?.querySelector('dd');
    return element && predicate(element.textContent.trim());
  }, { label, predicateSource: predicateSource.toString() }, { timeout });
  return row(page, label);
}

const cases = [
  ['angular-momentum-conservation', async page => {
    await click(page, '测一周');
    await page.waitForFunction(() => document.querySelector('.angular-timing')?.textContent.includes('实测 T'), null, { timeout: 15000 });
    assert.match(await page.locator('.angular-timing').textContent(), /±/);
    await click(page, '记录测量');
    await click(page, '配重内移');
    await page.waitForTimeout(1500);
    await click(page, '测一周');
    await page.waitForFunction(() => document.querySelector('.angular-timing')?.textContent.includes('实测 T'), null, { timeout: 15000 });
    await click(page, '记录测量');
    assert.equal(await page.locator('.angular-records-table tbody tr').count(), 2);
    assert.match(await page.locator('.angular-records-verdict').textContent(), /2 倍不确定度内一致/);
  }, 'scene=rig'],
  ['gauss-law', async page => {
    assert.match(await row(page, '三角面数值闭合误差'), /相对残差/);
    await set(page, 'offset', 3.5);
    assert.equal(await row(page, '闭合面内电荷'), '0.00 nC');
    assert.match(await row(page, '三角面数值闭合误差'), /绝对残差/);
    await set(page, 'shape', 'ellipsoid');
    assert.ok(numeric(await row(page, '三角面数值闭合误差')) < 1e-8);
  }],
  ['magnetic-helix', async page => {
    const protonPeriod = numeric(await row(page, '真实回旋周期'));
    assert.match(await row(page, '磁力瞬时功率 F·v'), /^0 W/);
    await set(page, 'charge', 'negative');
    const electronPeriod = numeric(await row(page, '真实回旋周期'));
    assert.ok(electronPeriod < protonPeriod / 1000);
    assert.match(await row(page, '运动形态'), /电子/);
    assert.match(await row(page, '非相对论检验 v\/c'), /%/);
  }],
  ['geomagnetic-mirror', async page => {
    await page.locator('#mirror-mode-single').click();
    await page.locator('#mirror-north').click();
    assert.equal(await row(page, '当前局地俯仰角'), '90.0°');
    const electronSpeed = numeric(await row(page, '粒子速率'));
    assert.ok(numeric(await row(page, '第一绝热不变量 μ')) > 0);
    await set(page, 'particle', 'proton');
    await set(page, 'energy', 40);
    assert.match(await row(page, '粒子与动能'), /质子 · 40 keV/);
    assert.ok(numeric(await row(page, '粒子速率')) < electronSpeed);
    assert.ok(numeric(await row(page, '完整弹跳周期（换算）')) > 0);
  }],
  ['gyroscope-precession', async page => {
    await click(page, '测量 90° 进动时间');
    await page.waitForFunction(() => document.querySelector('#readings')?.textContent.includes('光电计时器读数'), null, { timeout: 10000 });
    assert.match(await row(page, '光电计时器读数（1 ms 分度）'), /±/);
    assert.match(await row(page, '本次扫过角度'), /90\.0°/);
    assert.ok(numeric(await row(page, '进动角速度 Ω（含 I₁ 修正）')) > numeric(await row(page, '快自转近似 mgl/(I₃ω)')));
  }],
  ['michelson-interferometer', async page => {
    await set(page, 'pattern', 'rings');
    await set(page, 'armOffset', 1.2);
    await set(page, 'coherence', 50);
    const short = numeric(await row(page, '测光点条纹可见度 V'));
    assert.ok(short < 0.1);
    await page.screenshot({ path: output + 'michelson-interferometer-short.png' });
    await set(page, 'coherence', 5000);
    const long = numeric(await row(page, '测光点条纹可见度 V'));
    assert.ok(long > short + 50);
    assert.ok(numeric(await row(page, '等效光谱宽度 λ²/Lc')) > 0);
  }],
  ['polarization-waveplates', async page => {
    await set(page, 'plate', 'none');
    await set(page, 'inputAngle', 0);
    await set(page, 'analyzerAngle', 90);
    await set(page, 'extinction', '1000');
    assert.equal(await row(page, '检偏器透射强度'), '0.10%');
    assert.equal(await row(page, '正交方向透射强度'), '99.90%');
    assert.equal(await row(page, '理想检偏器透射强度'), '0.00%');
  }],
  ['hydrogen-orbitals', async page => {
    assert.match(await row(page, 'r ≤ 12a₀ 内概率（解析积分）'), /%/);
    assert.match(await row(page, '点云抽样方法'), /解析径向 CDF 反演/);
    await set(page, 'view', 'probe');
    await set(page, 'probeZ', 0);
    assert.match(await row(page, '探针处概率密度 |ψ|²'), /^0 /);
    await set(page, 'probeZ', 2);
    assert.ok(numeric(await row(page, '探针处概率密度 |ψ|²')) > 0);
  }],
  ['displacement-current', async page => {
    await set(page, 'surface', 'probe');
    await set(page, 'probeRadius', 3.3);
    assert.ok(numeric(await row(page, '位移电流密度 J_d')) > 0);
    assert.ok(numeric(await row(page, '探针处磁场 Bφ（理论）')) > 0);
    assert.match(await row(page, '磁强计读数（分辨率 0.01 pT）'), /pT/);
    assert.match(await page.locator('.field-instrument-reading, .experiment-instrument-reading').allTextContents().then(x => x.join(' ')), /Bφ/);
  }],
  ['equipotential-surfaces', async page => {
    assert.ok(numeric(await row(page, '数值微分一致性 |−∇V−E| / |E|')) < 1e-7);
    await page.locator('#record-probe-a').click();
    await set(page, 'x', 0.85);
    await page.locator('#record-probe-b').click();
    assert.notEqual(await page.locator('#potential-difference').textContent(), '—');
    assert.equal(await page.locator('#potential-b').textContent(), await row(page, '2 cm 无源探头平均电势'));
  }],
  ['electrostatic-induction', async page => {
    await page.locator('.induction-ground').click();
    await page.waitForTimeout(400);
    assert.ok(numeric(await row(page, 'RC 弛豫时间')) > 0);
    assert.ok(numeric(await row(page, '导体对地电容（数值解）')) > 0);
    assert.ok(Math.abs(numeric(await row(page, '接地线电荷流 dQ/dt'))) > 0);
    assert.match(await row(page, '电子迁移'), /N|大地/);
  }],
  ['birefringence', async page => {
    await set(page, 'inputAngle', 0);
    const ordinary = numeric(await row(page, 'o 光强 / 入射光强'));
    const extraordinary = numeric(await row(page, 'e 光强 / 入射光强'));
    assert.ok(ordinary > 20 && ordinary < 30);
    assert.ok(extraordinary > 70 && extraordinary < 80);
    assert.equal(await row(page, '两束光强之和（忽略反射）'), '100.0%');
    await click(page, '标记 e 光斑');
    await set(page, 'inputAngle', 119);
    assert.equal(await row(page, 'e 光斑距标记'), '—');
    assert.equal(await row(page, '屏上两斑间距'), '仅一个光斑');
    assert.match(await page.locator('.optics-detector output').textContent(), /e 光消光/);
    assert.ok(await page.getByRole('button', { name: '标记 e 光斑', exact:true }).isDisabled());
    await set(page, 'inputAngle', 29);
    assert.equal(await row(page, 'e 光斑距标记'), '0.000 mm');
    assert.equal(await row(page, '屏上两斑间距'), '仅一个光斑');
    await set(page, 'material', 'isotropic');
    assert.equal(await row(page, '屏上两斑间距'), '光束未分离');
  }],
  ['doppler-mach-cone', async page => {
    const coolSound = numeric(await row(page, '空气声速'));
    await set(page, 'temperature', 40);
    const warmSound = numeric(await row(page, '空气声速'));
    assert.ok(warmSound > coolSound);
    assert.ok(numeric(await row(page, '飞机真实速度')) > 0);
    assert.equal(await row(page, '真实飞行高度'), '125 m');
    assert.match(await row(page, '时间尺度'), /1 模型时间/);
  }],
  ['foucault-pendulum', async page => {
    await set(page, 'length', 30);
    await set(page, 'amplitude', 14);
    const finite = numeric(await row(page, '有限摆幅周期'));
    const small = numeric(await row(page, '小角近似周期'));
    assert.ok(finite > small);
    await set(page, 'clock', '6');
    assert.match(await row(page, '刻度盘读数（分度 2°）'), /°/);
    assert.equal(await row(page, '模拟时间'), '6.00 小时');
  }],
  ['thermodynamic-zeroth-law', async page => {
    await set(page, 'initialA', 50);
    await set(page, 'initialB', 26);
    await set(page, 'thermometer', 'finite');
    await click(page, '测量 A');
    await valueEventually(page, 'C 测 A · 末次稳定值', value => value.includes('°C'), 20000);
    assert.ok(numeric(await row(page, 'A 当前温度（模型）')) < 50);
    assert.match(await row(page, '探头热容与测量扰动'), /样品温变 −/);
  }],
  ['gas-kinetic-theory', async page => {
    const measured = await valueEventually(page, '碰壁测得压强（均值 ± 标准误）', value => value.includes('kPa'), 15000);
    assert.match(measured, /±/);
    assert.ok(numeric(await row(page, '两端壁碰撞数')) > 1);
  }],
  ['molecular-speed-distribution', async page => {
    await click(page, '测量当前转速');
    assert.notEqual(await row(page, '屏上累计计数'), '待测量');
    assert.match(await row(page, '计数统计标准差（1σ）'), /^± .*s\/m/);
    assert.match(await row(page, '计数不确定度来源'), /Poisson √N/);
  }],
  ['thermodynamic-first-law', async page => {
    await range(page, '#thermo-progress', 1000);
    assert.equal(await row(page, '过程进度'), '100%');
    assert.ok(Math.abs(numeric(await row(page, '能量平衡残差 Q − W − ΔE'))) < 1e-8);
    assert.match(await row(page, '体积尺读数（0.01 L）'), /L/);
    assert.match(await row(page, '压力表读数（0.01 kPa）'), /kPa/);
  }],
  ['carnot-heat-engine', async page => {
    await range(page, '#carnot-progress', 1000);
    const work = numeric(await row(page, '累计对外做功 W'));
    const area = numeric(await row(page, 'p–V 图数值围面积'));
    assert.ok(Math.abs(work - area) < 0.2);
    assert.ok(Math.abs(numeric(await row(page, '内能变化 ΔE'))) < 1e-8);
    assert.ok(Math.abs(numeric(await row(page, '围面积 − 解析净功'))) < 0.2);
  }],
  ['andrews-isotherms', async page => {
    assert.match(await row(page, '压力表读数（分度 0.005 MPa）'), /MPa/);
    assert.match(await row(page, '体积尺读数（分度 0.01 cm³/mol）'), /cm³\/mol/);
    const pressure = numeric(await row(page, '压力表读数（分度 0.005 MPa）'));
    await set(page, 'bath', 'near');
    assert.notEqual(numeric(await row(page, '压力表读数（分度 0.005 MPa）')), pressure);
  }],
];

for (const [id, verify, query = ''] of cases) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
  const errors = { console: [], page: [], requests: [], responses: [] };
  page.on('console', message => { if (message.type() === 'error') errors.console.push(message.text()); });
  page.on('pageerror', error => errors.page.push(String(error)));
  page.on('requestfailed', request => errors.requests.push({ url: request.url(), error: request.failure()?.errorText }));
  page.on('response', response => { if (response.status() >= 400) errors.responses.push({ url: response.url(), status: response.status() }); });
  const started = Date.now();
  try {
    const suffix = query ? '&' + query : '';
    await page.goto(`${origin}/labs/experiment-3d.html?lab=${id}${suffix}`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForSelector(`[data-lab-viewport][data-experiment-ready="${id}"] canvas`, { timeout: 30000 });
    await page.waitForSelector('#readings .lab-data-row', { state: 'attached', timeout: 15000 });
    assert.equal(await page.locator('#lab-webgl-fallback').isVisible(), false);
    await verify(page);
    await page.waitForTimeout(250);
    await page.screenshot({ path: output + id + '.png' });
    assert.deepEqual(errors, { console: [], page: [], requests: [], responses: [] });
    results.push({ id, status: 'passed', milliseconds: Date.now() - started, readings: await readings(page), errors });
    console.log(`PASS ${id} (${Date.now() - started} ms)`);
  } catch (error) {
    try { await page.screenshot({ path: output + id + '-FAILED.png' }); } catch {}
    results.push({ id, status: 'failed', milliseconds: Date.now() - started, error: String(error.stack ?? error), readings: await readings(page).catch(() => ({})), errors });
    console.error(`FAIL ${id}: ${error}`);
  } finally {
    await page.close();
  }
}

await browser.close();
await writeFile(output + 'report.json', JSON.stringify({ createdAt: new Date().toISOString(), results }, null, 2));
const failed = results.filter(result => result.status === 'failed');
console.log(`\n${results.length - failed.length}/${results.length} labs passed. Report: ${output}report.json`);
if (failed.length) process.exitCode = 1;
