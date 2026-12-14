import {defineConfig} from 'astro/config';

export default defineConfig({
  site:'https://lucasxl.com',
  output:'static',
  trailingSlash:'never',
  vite:{
    build:{
      rolldownOptions:{
        output:{
          codeSplitting:{groups:[
            {name:'three-core',test:/\/three\/build\/three\.core\.js$/}
          ]}
        }
      }
    }
  }
});
