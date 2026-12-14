import {expect,test} from '@playwright/test';

test('homepage uses technical illustrations in both languages, with no personal photos',async({page})=>{
  await page.goto('/#about');
  for(const language of ['EN','中']){
    await page.getByRole('button',{name:language,exact:true}).click();
    await expect(page.locator('main img[src^="/images/photos/"]')).toHaveCount(0);
    await expect(page.locator('#about .about-copy p')).toHaveCount(2);
    await expect(page.locator('#about .about-copy p:first-child')).toContainText(
      language==='EN'?'How much can a robot learn':'机器人能学会多少'
    );
    await expect(page.locator('#network [data-neuron]')).toHaveCount(19);
    const poster=page.locator('#gearset [data-view=solid]');
    await expect.poll(()=>poster.evaluate(image=>(image as HTMLImageElement).naturalWidth)).toBeGreaterThan(1000);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
  await page.goto('/about');
  await expect(page.locator('img[src="/images/photos/about-sunset.webp"]')).toHaveCount(0);
  await expect(page.locator('main p').first()).toContainText('竞赛机器人');
});
