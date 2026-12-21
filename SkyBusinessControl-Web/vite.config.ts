import {defineConfig} from 'vite';
import {appendFileSync} from 'node:fs';
import {join} from 'node:path';
const cacheHashedAssets={name:'sbc-cache-hashed',apply:'build' as const,writeBundle(options:any,bundle:Record<string,unknown>){
 const lines=Object.keys(bundle).filter(k=>/^assets\/[^/]+-[A-Za-z0-9_-]{8,}\.(js|css)$/.test(k)).map(k=>'/'+k+'\n  Cache-Control: public, max-age=31536000, immutable\n');
 if(lines.length)appendFileSync(join(options.dir,'_headers'),'\n'+lines.join('\n'));
}};

export default defineConfig({plugins:[cacheHashedAssets],build:{outDir:'dist',emptyOutDir:true,target:'es2020',modulePreload:false,rollupOptions:{output:{manualChunks(id){if(id.includes('/node_modules/react/')||id.includes('/node_modules/react-dom/')||id.includes('/node_modules/scheduler/'))return 'react';if(id.includes('/node_modules/@tanstack/'))return 'query';},entryFileNames:'assets/[name]-[hash].js',chunkFileNames:'assets/[name]-[hash].js',assetFileNames:'assets/[name]-[hash][extname]'}}}});
