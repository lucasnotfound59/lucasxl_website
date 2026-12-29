import {expect,test} from '@playwright/test';

const timelineRoutes=[
  '/projects/engineering-entry',
  '/experiences/shared-entry',
  '/projects/shared-entry'
] as const;

test('header routes visitors through homepage previews',async({page})=>{
  await page.goto('/');
  const hrefs=await page.locator('.site-nav__links>a').evaluateAll(links=>
    links.map(link=>link.getAttribute('href'))
  );
  expect(hrefs).toEqual(['/#overview','/#work','/lab','/#timeline','/#about']);
  await expect(page.locator('.contact-link')).toHaveAttribute('href','/#contact');
  await expect(page.locator('.footer-links a[href="/resume"]')).toBeVisible();
});

test('contact addresses work on the homepage and contact page in both languages',async({page})=>{
  for(const route of ['/','/contact']){
    await page.goto(route);
    const links=page.locator('.contact-links');
    for(const language of ['EN','中']){
      await page.getByRole('button',{name:language,exact:true}).click();
      await expect(links.locator('a[href="mailto:lucasnotfound59@gmail.com"]')).toBeVisible();
      await expect(links.locator('a[href="mailto:lucasxinlu@outlook.com"]')).toBeVisible();
      await expect(links.locator('a[href="https://github.com/lucasnotfound59"]')).toBeVisible();
      await expect(links.locator('a[href^="tel:"]')).toHaveCount(0);
    }
  }
});

test('timeline uses a single newest-first column and jumps below the sticky month scale',async({page})=>{
  await page.goto('/#timeline');
  const cards=page.locator('[data-timeline-entry]');
  await expect(cards).toHaveCount(3);
  // Read one frame while the initial hash navigation is scrolling.
  const boxes=await cards.evaluateAll(elements=>elements.map(el=>{
    const {x,y,width,height}=el.getBoundingClientRect();
    return {x,y,width,height};
  }));
  const first=boxes[0]!;
  const second=boxes[1]!;
  expect(Math.abs(first.x-second.x)).toBeLessThan(1);
  expect(first.x+first.width).toBeLessThanOrEqual(page.viewportSize()!.width);
  expect(first.y+first.height).toBeLessThanOrEqual(second.y+.1);
  const scale=page.locator('.time-scale');
  await expect(scale.locator('button.month-tick')).toHaveCount(3);
  await scale.locator('button[data-month="2025-01"]').click();
  await expect(cards.nth(1)).toBeFocused();
  await expect(scale.locator('time')).toHaveAttribute('datetime','2025-01');
  const after=await cards.nth(1).boundingBox();
  const bar=await scale.boundingBox();
  expect(after!.y).toBeGreaterThanOrEqual(bar!.y+bar!.height-1);
});

test('preview dialogs link to full entries and keep shared slugs distinct',async({page})=>{
  await page.goto('/');
  const timeline=page.locator('#timeline');
  await expect(timeline).toBeVisible();
  await expect(timeline.locator('[data-entry-detail]')).toHaveCount(0);
  const cards=timeline.locator('[data-timeline-entry]');
  await expect(cards).toHaveCount(3);
  expect(await cards.evaluateAll(elements=>elements.map(element=>element.getAttribute('href')))).toEqual(timelineRoutes);
  for(const [i,href] of timelineRoutes.entries()){
    await cards.nth(i).click();
    const dialog=page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('heading')).toHaveText(await cards.nth(i).locator('h4').innerText());
    await expect(dialog.getByRole('link',{name:'Read full entry'})).toHaveAttribute('href',href);
    await expect(dialog.getByRole('link')).toHaveCount(i===0?2:1);
    if(i===0){
      const website=dialog.getByRole('link',{name:'Visit website'});
      await expect(website).toHaveAttribute('href','https://example.com/editor/');
      await expect(website).toHaveAttribute('target','_blank');
    }
    if(i===2){
      await dialog.getByRole('link').click();
    }else{
      await page.keyboard.press('Escape');
      await expect(cards.nth(i)).toBeFocused();
    }
  }
  await expect(page).toHaveURL('/projects/shared-entry');
  await expect(page.locator('article.research-project')).toBeVisible();
});

test('the project website remains accessible from the translated preview and article',async({page})=>{
  await page.goto('/#timeline');
  await page.locator('[data-language-choice=zh]').click();
  await page.locator('[data-entry=engineering-entry]').click();
  const website=page.getByRole('link',{name:'访问官网'});
  await expect(website).toHaveAttribute('href','https://example.com/editor/');
  await page.getByRole('link',{name:'阅读详情'}).click();
  await expect(page).toHaveURL('/projects/engineering-entry');
  await expect(website).toHaveAttribute('href','https://example.com/editor/');
  await page.locator('[data-language-choice=en]').click();
  await expect(page.getByRole('link',{name:'Visit website'})).toHaveAttribute('href','https://example.com/editor/');
});

test('timeline filters show matching entries and years in either language',async({page})=>{
  await page.goto('/');
  const timeline=page.locator('#timeline');
  const filter=(name:string)=>timeline.getByRole('button',{name,exact:true});
  const cards=timeline.getByRole('link');
  const years=timeline.getByRole('heading',{level:3});
  await expect(filter('All')).toHaveAttribute('aria-pressed','true');

  await filter('Research').focus();
  await page.keyboard.press('Enter');
  await expect(cards).toHaveCount(1);
  await expect(cards).toHaveAttribute('href',timelineRoutes[2]);
  await expect(years).toHaveCount(1);
  await expect(years).toHaveAccessibleName('2024');

  await page.getByRole('button',{name:'中',exact:true}).click();
  await expect(filter('研究')).toHaveAttribute('aria-pressed','true');
  await expect(cards).toHaveCount(1);
  await expect(cards).toHaveAttribute('href',timelineRoutes[2]);

  for(const [name,href,year] of [
    ['工程',timelineRoutes[0],'2026'],
    ['经历',timelineRoutes[1],'2025']
  ] as const){
    await filter(name).click();
    await expect(timeline.getByRole('button',{pressed:true})).toHaveCount(1);
    await expect(filter(name)).toHaveAttribute('aria-pressed','true');
    await expect(cards).toHaveCount(1);
    await expect(cards).toHaveAttribute('href',href);
    await expect(years).toHaveCount(1);
    await expect(years).toHaveAccessibleName(year);
  }

  await filter('全部').click();
  await expect(years).toHaveCount(3);
  expect(await cards.evaluateAll(links=>links.map(link=>link.getAttribute('href')))).toEqual(timelineRoutes);
});

test.describe('timeline with JavaScript disabled',()=>{
  test.use({javaScriptEnabled:false});

  test('all published entries are available as links',async({page})=>{
    await page.goto('/');
    const timeline=page.locator('#timeline');
    await expect(timeline.getByRole('button')).toHaveCount(0);
    const links=timeline.getByRole('link');
    expect(await links.evaluateAll(cards=>cards.map(card=>card.getAttribute('href')))).toEqual(timelineRoutes);
    await links.first().click();
    await expect(page).toHaveURL(timelineRoutes[0]);
  });
});

test('home composes previews and footer in the confirmed order',async({page})=>{
  await page.goto('/');
  const compositionIds=await page.locator('main#main-content>section,.site-footer').evaluateAll(elements=>
    elements.map(element=>element.id||element.className)
  );
  expect(compositionIds).toEqual(['overview','work','timeline','about','contact']);

  const about=page.locator('#about');
  await expect(about.getByRole('heading',{name:'About me',level:2})).toBeVisible();
  await expect(about.getByRole('link',{name:'Read more'})).toHaveAttribute('href','/about');

  const contact=page.locator('#contact');
  await expect(contact.getByRole('heading',{name:'Contact',level:2})).toBeVisible();
  await expect(contact.getByRole('link',{name:'Get in touch'})).toHaveAttribute('href','/contact');
});

test('generated templates preserve cross-kind navigation and Chinese fallback',async({page})=>{
  await page.goto('/experiences/shared-entry');
  await expect(page.locator('article.experience-entry')).toBeVisible();
  await expect(page.locator('a[rel="prev"]')).toHaveAttribute('href','/projects/shared-entry');
  await expect(page.locator('a[rel="next"]')).toHaveAttribute('href','/projects/engineering-entry');

  await page.getByRole('button',{name:'中'}).click();
  const fallback=page.locator('.entry-content > [data-lang="zh"]');
  await expect(fallback).toBeVisible();
  await expect(fallback).toContainText('English fallback body.');

  await page.goto('/projects/engineering-entry');
  await expect(page.locator('article.engineering-project')).toBeVisible();
});

test('resume contains a heading and no download link',async({page})=>{
  await page.goto('/resume');
  await expect(page.getByRole('heading',{level:1})).toContainText('Resume');
  await expect(page.getByRole('link',{name:/download/i})).toHaveCount(0);
});

test('approved introduction replaces the blank shell and excludes generic biography',async({page})=>{
  await page.goto('/');
  await expect(page.getByText('Student researcher and builder')).toHaveCount(0);
  await expect(page.getByText('Exploring artificial intelligence, robotics, and computational research.')).toHaveCount(0);
  await expect(page.locator('.intro-text')).toContainText('software for competition robots');
  await expect(page.locator('.about-copy')).toContainText('introductory AI workshops');
  await expect(page.locator('#welcome')).toHaveCount(1);
  await expect(page.getByRole('heading',{name:'Lucas Xin',level:1})).toBeVisible();
  await expect(page.getByRole('heading',{name:'Timeline',level:2})).toBeVisible();
});
