import {expect,test} from '@playwright/test';

test('homepage footer links directly to both experiments and the archive',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/#lab-links');
  const shortcuts=page.locator('.site-footer #lab-links');
  const links=shortcuts.getByRole('link');
  await expect(shortcuts).toHaveAccessibleName('Experiments and failure archive');
  await expect(links).toHaveText(['Control delay','Confidence calibration','Failure archive'],{useInnerText:true});
  await page.locator('[data-language-choice=zh]').click();
  await expect(shortcuts).toHaveAccessibleName('互动实验与失败档案');
  await expect(links).toHaveText(['控制延迟实验','信心校准实验','失败档案'],{useInnerText:true});
  for(const [index,path] of ['/lab','/lab/confidence','/failures'].entries()){
    const link=links.nth(index);
    await expect(link).toHaveAttribute('href',path);
    await link.click();
    await expect(page).toHaveURL(path);
    await expect(page.locator('html')).toHaveAttribute('lang','zh-CN');
    await expect(shortcuts).toHaveCount(0);
    await page.goBack();
  }
});

test('lab navigation, delayed control, reset and language changes',async({page,isMobile})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/');
  if(isMobile)await page.locator('.hamburger').click();
  await page.getByRole('link',{name:'Lab',exact:true}).click();
  await expect(page).toHaveURL('/lab');
  const lab=page.locator('#delay');
  await expect(lab).toHaveAttribute('data-status','ready');
  await page.getByRole('button',{name:'400 ms',exact:true}).click();
  await page.getByRole('button',{name:'Watch a run'}).click();
  await expect(lab).toHaveAttribute('data-mode','demo');
  await expect(page.locator('#robot-piece')).not.toHaveAttribute('transform','translate(120 300)');
  await page.locator('.reset-drive').click();
  await expect(lab).toHaveAttribute('data-status','ready');
  await expect(page.locator('#robot-piece')).toHaveAttribute('transform','translate(120 300)');
  await page.getByRole('button',{name:'0 ms',exact:true}).click();
  await page.locator('.arena').focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#command-crosshair')).toHaveAttribute('transform','translate(132 300)');
  await expect(lab).toHaveAttribute('data-mode','manual');
  await page.locator('[data-language-choice=zh]').click();
  await expect(page.locator('#pilot-mode')).toHaveText('手动');
  await expect(page.getByRole('button',{name:'0 ms',exact:true})).toHaveAttribute('aria-pressed','true');
  await page.locator('.lab-nav a[href="/lab/confidence"]').click();
  await expect(page.locator('#confidence-title')).toContainText('几成把握');
});

test('changing the verbal mapping reverses the example and rescores the same answers',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/lab/confidence');
  const assign=async(value:string)=>page.locator('.map-presets button[value="'+value+'"]').click();
  await assign('75');
  await expect(page.locator('#winner')).toContainText('Group A');
  await assign('80');
  await expect(page.locator('#winner')).toContainText('tie');
  await assign('90');
  await expect(page.locator('#winner')).toContainText('Group B');
  await page.locator('a[href="#your-turn"]').click();
  await expect(page.locator('#check-answer')).toBeDisabled();
  for(const [index,answer] of [false,true,true,false,false,true].entries()){
    await page.locator('.answer-set button[value="'+String(answer)+'"]').click();
    await page.locator('.certainty-set button[value="3"]').click();
    if(index===2){
      await page.locator('[data-language-choice=zh]').click();
      const selected=page.locator('.certainty-set button[aria-pressed=true]');
      await expect(selected).toHaveText('比较确定',{useInnerText:true});
      await expect(selected).toHaveAccessibleName('比较确定');
      await expect(selected.locator('[data-lang=en]')).toBeHidden();
      await page.locator('[data-language-choice=en]').click();
    }
    await page.locator('#check-answer').click();
    await expect(page.locator('.feedback')).toContainText('Correct.');
    await page.locator('#next-question').click();
  }
  await expect(page.locator('#result-title')).toHaveText('6 out of 6 correct');
  await expect(page.locator('.score-text')).toContainText('10 percentage points');
  await page.locator('#result-scale').focus();
  await page.keyboard.press('Home');
  await expect(page.locator('.score-text')).toContainText('25 percentage points');
  await expect(page.locator('.bin-table')).toContainText('6 / 6');
  await page.locator('#again').click();
  await expect(page.locator('#result-title')).toBeHidden();
  await expect(page.locator('#progress')).toHaveText('01 / 06');
  await expect(page.locator('.answer-set button[aria-pressed=true]')).toHaveCount(0);
});
