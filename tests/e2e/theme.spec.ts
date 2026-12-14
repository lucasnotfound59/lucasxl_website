import AxeBuilder from '@axe-core/playwright';
import {expect,test} from '@playwright/test';

test('system default follows the OS and dark persists',async({page})=>{
  await page.emulateMedia({colorScheme:'light'});
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
  await expect(page.getByRole('button',{name:'Use system colour theme'})).toHaveAttribute('aria-pressed','true');

  await page.getByRole('button',{name:'Use dark theme'}).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content','#141719');
  await expect(page.locator('#network')).toBeVisible();
  await expect(page.locator('#gearset')).not.toHaveAttribute('data-renderer',/webgl|static/);
  await page.locator('[data-scene=gears]').click();
  await expect(page.locator('#gearset')).toHaveAttribute('data-renderer',/webgl|static/);
  await expect(page.getByRole('button',{name:'Use light theme'})).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-theme-mode','dark');

  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  await expect(page.locator('#network')).toBeVisible();
});

test('system mode follows OS changes without reload',async({page})=>{
  await page.emulateMedia({colorScheme:'light'});
  await page.goto('/');
  await page.getByRole('button',{name:'Use system colour theme'}).click();

  await page.emulateMedia({colorScheme:'dark'});
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  await expect(page.locator('#network')).toBeVisible();

  await page.emulateMedia({colorScheme:'light'});
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content','#f5f6f4');
});

test('dark home and entry pages have no serious axe violations',async({page})=>{
  await page.goto('/');
  await page.getByRole('button',{name:'Use dark theme'}).click();

  for(const path of ['/','/projects/engineering-entry','/about','/contact']){
    await page.goto(path);
    await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
    const results=await new AxeBuilder({page}).analyze();
    const serious=results.violations.filter(
      violation=>violation.impact==='serious'||violation.impact==='critical'
    );
    expect(serious).toEqual([]);
  }
});

test('reduced motion keeps the gearset still until the visitor starts it',async({page})=>{
  await page.emulateMedia({colorScheme:'light',reducedMotion:'reduce'});
  await page.goto('/');
  await page.getByRole('button',{name:'Use dark theme'}).click();
  await expect(page.locator('#network')).toBeVisible();
  await expect(page.locator('#network')).toHaveAttribute('data-running','false');
  await page.getByRole('button',{name:'Gears',exact:true}).click();
  await expect(page.locator('#gearset')).toBeVisible();
  await expect(page.locator('#gearset')).toHaveAttribute('data-settled','true');

  // Keep full-resolution pixel comparisons in the browser, avoiding repeated large transfers.
  const canvas=page.locator('#gearset canvas');
  const initial=await canvas.evaluateHandle((el:HTMLCanvasElement)=>({pixels:el.toDataURL()}));
  const unchanged=()=>canvas.evaluate((el:HTMLCanvasElement,baseline)=>el.toDataURL()===baseline.pixels,initial);
  await page.waitForTimeout(600);
  expect(await unchanged()).toBe(true);
  const gear=page.locator('#gearset');
  await gear.getByRole('button',{name:'Run',exact:true}).click();
  await expect(gear.getByRole('button',{name:'Pause',exact:true})).toBeVisible();
  await expect.poll(unchanged).toBe(false);
  await gear.locator('.reset').click();
  await expect(gear).toHaveAttribute('data-settled','true');
  expect(await unchanged()).toBe(true);
  await initial.dispose();
});
