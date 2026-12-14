import {expect,test} from '@playwright/test';

test('a running network is the default and gears are one click away',async({page})=>{
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto('/');
  const network=page.locator('#network');
  const gears=page.locator('#gearset');
  await expect(network).toHaveAttribute('data-running','true');
  await expect(gears).toBeHidden();
  const initial=await network.getAttribute('data-input');
  await expect(network).not.toHaveAttribute('data-input',initial!,{timeout:10000});
  await network.getByRole('button',{name:'Pause'}).click();
  await expect(network).toHaveAttribute('data-running','false');
  await page.locator('.signal-reset').click();
  await expect(network.locator('[data-byte]')).toHaveCount(3);
  const line='Hello, World!';
  for(const [index,char] of Array.from(line).entries()){
    await expect(network.locator('[data-byte="1"]')).toHaveText('0x'+char.charCodeAt(0).toString(16).toUpperCase());
    await network.getByRole('button',{name:'Step'}).click();
    expect(await network.locator('.generated').textContent()).toBe(line.slice(0,index+1));
  }
  await page.locator('[data-scene=gears]').click();
  await expect(network).toBeHidden();
  await expect(gears).toBeVisible();
  await gears.locator('button[data-mode=explode]').click();
  await expect(gears).toHaveAttribute('data-mode','explode');
  await page.getByRole('button',{name:'中',exact:true}).click();
  await page.getByRole('button',{name:'神经网络',exact:true}).click();
  await expect(network).toBeVisible();
  await expect(network.getByRole('button',{name:'下一字'})).toBeVisible();
  await page.getByRole('button',{name:'齿轮',exact:true}).click();
  await expect(gears).toHaveAttribute('data-mode','explode');
  await page.reload();
  await expect(network).toBeVisible();
  await expect(gears).toBeHidden();
});
