import {expect,test} from '@playwright/test';

test('choose any layer to enter 3D and expand again with touch or mouse',async({page,isMobile})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/');
  const space=page.locator('#neural-space');
  const network=page.locator('#network');
  await expect(network.locator('[data-neuron]')).toHaveCount(19);
  for(const id of ['0-0','1-3','2-2','3-1']){
    const node=page.locator('[data-neuron="'+id+'"]');
    if(isMobile) await node.tap(); else await node.click();
    await expect(space).toBeVisible();
    await expect(node).toHaveAttribute('aria-expanded','true');
    await expect(page.locator('#name')).toBeVisible();
    await expect(page.locator('.scene-switch')).toBeVisible();
    expect(await page.evaluate(()=>!document.querySelector('dialog[open]'))).toBe(true);
    await expect(space).toHaveAttribute('data-origin',id);
    await expect(space).toHaveAttribute('data-depth','1');
    await expect(page.locator('.generated')).toBeVisible();
    await expect(space.locator('.space-previous')).toBeDisabled();
    const first=await page.locator('.space-count').innerText();
    const view=await space.locator('canvas').boundingBox();
    expect(view!.width).toBeLessThan(page.viewportSize()!.width);
    expect(view!.height).toBeLessThan(page.viewportSize()!.height);
    const midX=view!.x+view!.width/2, midY=view!.y+view!.height/2;
    await page.waitForFunction(()=>document.querySelector('#neural-space canvas')?.getAttribute('width'));
    if(isMobile)await page.touchscreen.tap(midX,midY);
    else await page.mouse.click(midX,midY);
    await expect(space).toHaveAttribute('data-depth','2');
    await expect(page.locator('.space-count')).not.toHaveText(first);
    await page.locator('.space-previous').click();
    await expect(space).toHaveAttribute('data-depth','1');
    await expect(page.locator('.space-count')).toHaveText(first);
    await page.keyboard.press('Escape');
    await expect(space).toBeHidden();
  }
});

test('keyboard activation and input changes update the network directly',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/');
  const input=page.locator('[data-neuron="0-0"]');
  const scores=page.locator('[data-rail] text');
  const initial=await scores.allTextContents();
  await input.focus();
  await page.keyboard.press('Home');
  await expect(page.locator('#network')).toHaveAttribute('data-input','manual');
  expect(await scores.allTextContents()).not.toEqual(initial);
  await page.keyboard.press('Enter');
  await expect(page.locator('#neural-space')).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(page.locator('#neural-space')).toHaveAttribute('data-depth','2');
  await page.locator('.space-close').click();
  await page.locator('.signal-reset').click();
  expect(await scores.allTextContents()).toEqual(initial);
});
