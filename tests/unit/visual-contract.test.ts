import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {expect,it} from 'vitest';

function luminance(hex:string):number {
  const channels=hex.match(/[0-9a-f]{2}/gi)?.map(value=>parseInt(value,16)/255)??[];
  const linear=channels.map(value=>value<=0.04045?value/12.92:((value+0.055)/1.055)**2.4);
  return 0.2126*(linear[0]??0)+0.7152*(linear[1]??0)+0.0722*(linear[2]??0);
}

function contrast(first:string,second:string):number {
  const firstLuminance=luminance(first);
  const secondLuminance=luminance(second);
  return (Math.max(firstLuminance,secondLuminance)+0.05)/(Math.min(firstLuminance,secondLuminance)+0.05);
}

const css=readFileSync(resolve('src/styles/global.css'),'utf8');

for(const [theme,selector] of [['light',':root'],['dark','[data-theme="dark"]']] as const){
  it('keeps small text at WCAG AA contrast in '+theme+' mode',()=>{
    const tokens=css.split(selector+' {')[1]?.split('}')[0]??'';
    const value=(key:string)=>{
      const hex=tokens.match(new RegExp('--'+key+':\\s*#([0-9a-f]{6})','i'))?.[1];
      expect(hex,key).toBeDefined();
      return hex??'';
    };
    for(const foreground of ['ink','muted','low','focus']){
      expect(contrast(value(foreground),value('paper')),foreground).toBeGreaterThanOrEqual(4.5);
    }
    expect(contrast('101418',value('signal'))).toBeGreaterThanOrEqual(4.5);
  });
}

it('lets the viewer sleep when motion is paused, hidden, or offscreen',()=>{
  const source=readFileSync(resolve('src/scripts/gears/viewer.js'),'utf8');
  expect(source).toMatch(/running\s*&&\s*visible\s*&&\s*!document\.hidden/);
  expect(source).toContain('new IntersectionObserver');
  expect(source).toContain('prefers-reduced-motion: reduce');
  expect(source).toContain('webglcontextlost');
});

it('offsets anchors with the actual header height on desktop and mobile',()=>{
  expect(css).toMatch(/html\s*\{[^}]*scroll-padding-top:\s*var\(--h\)/s);
  expect(css).toMatch(/\.bar\s*\{[^}]*height:\s*var\(--h\)/s);
  expect(css).toMatch(/@media\s*\(max-width:\s*760px\)\s*\{\s*:root\s*\{\s*--h:\s*64px/);
  const timeline=readFileSync(resolve('src/styles/timeline.css'),'utf8');
  expect(timeline).toContain('scroll-margin-top:calc(var(--scale-h) + 2px)');
});
