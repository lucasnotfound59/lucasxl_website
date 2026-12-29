import {describe,expect,it} from 'vitest';
import {metaSchema} from '../../src/lib/content-schema';

function publishedEntryWith(url:string){
  return {
    slug:'safe-links',
    kind:'project',
    template:'research',
    startDate:'2026-09-03',
    category:'Research',
    status:'published',
    cover:'/images/default-cover.svg',
    order:0,
    links:[{label:'Project site',url}]
  };
}

describe('published entry external links',()=>{
  it('accepts unknown dates without inventing a start date',()=>{
    const entry={...publishedEntryWith('https://example.com'),startDate:undefined};
    expect(metaSchema.safeParse(entry).success).toBe(true);
    expect(metaSchema.safeParse({...entry,endDate:'2026-09-01'}).success).toBe(false);
  });
  it('accepts HTTPS links',()=>{
    expect(metaSchema.safeParse(publishedEntryWith('https://example.com/project')).success)
      .toBe(true);
  });
  it('keeps the optional website URL and requires HTTPS for it',()=>{
    const entry=publishedEntryWith('https://example.com');
    const website='https://example.com/editor/';
    expect(metaSchema.parse({...entry,website}).website).toBe(website);
    expect(metaSchema.safeParse({...entry,website:'http://example.com/editor/'}).success).toBe(false);
    expect(metaSchema.safeParse({...entry,website:'javascript:alert(1)'}).success).toBe(false);
  });

  it.each(['javascript:alert(1)','data:text/html,unsafe','ftp://example.com/file'])(
    'rejects the unsafe scheme in %s',
    url=>{
      expect(metaSchema.safeParse(publishedEntryWith(url)).success).toBe(false);
    }
  );
});
