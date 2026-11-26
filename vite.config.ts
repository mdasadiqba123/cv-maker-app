import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, Plugin} from 'vite';

function stripOfflineFallback(html: string): string {
  return html.replace(
    /<!-- OFFLINE_FALLBACK_START -->[\s\S]*?<!-- OFFLINE_FALLBACK_END -->\s*/g,
    ''
  );
}

function singleFileOfflinePlugin(): Plugin {
  let latestCss = '';
  let latestJsB64 = '';

  return {
    name: 'single-file-offline-html',
    apply: 'build',
    enforce: 'post',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        return stripOfflineFallback(html);
      },
    },
    generateBundle(_options, bundle) {
      const htmlAsset = bundle['index.html'];
      if (!htmlAsset || htmlAsset.type !== 'asset') return;

      let html =
        typeof htmlAsset.source === 'string'
          ? htmlAsset.source
          : Buffer.from(htmlAsset.source).toString('utf8');

      const cssPieces: string[] = [];
      const jsPieces: string[] = [];

      for (const [fileName, item] of Object.entries(bundle)) {
        if (fileName.endsWith('.css') && item.type === 'asset') {
          const css =
            typeof item.source === 'string'
              ? item.source
              : Buffer.from(item.source).toString('utf8');
          cssPieces.push(css);
          delete bundle[fileName];
        } else if (fileName.endsWith('.js') && item.type === 'chunk') {
          jsPieces.push(item.code);
          delete bundle[fileName];
        }
      }

      latestCss = cssPieces.join('\n').replace(/<\/style/gi, '\\3c/style');
      latestJsB64 = Buffer.from(jsPieces.join('\n'), 'utf8').toString('base64');

      // Remove external stylesheet links and module script tags emitted by Vite
      html = html.replace(/<link[^>]*rel=["']stylesheet["'][^>]*>\s*/gi, '');
      html = html.replace(
        /<script[^>]*type=["']module["'][^>]*src=["'][^"']*["'][^>]*><\/script>\s*/gi,
        ''
      );
      html = html.replace(/<link[^>]*rel=["']modulepreload["'][^>]*>\s*/gi, '');

      const inlineStyle = `<style id="pm-inline-css">${latestCss}</style>`;
      const inlineScript = [
        `<script id="pm-app-js" type="text/plain">${latestJsB64}</script>`,
        `<script>(function(){var e=document.getElementById('pm-app-js');if(!e)return;var b=atob(e.textContent.trim()),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);var s=document.createElement('script');s.textContent=new TextDecoder('utf-8').decode(u);document.body.appendChild(s);})();</script>`,
      ].join('\n    ');

      html = html.replace('</head>', `    ${inlineStyle}\n  </head>`);
      html = html.replace('</body>', `    ${inlineScript}\n  </body>`);

      htmlAsset.source = html;
    },
    closeBundle(error?: Error) {
      if (error || !latestJsB64) return;
      const rootHtmlPath = path.resolve(import.meta.dirname, 'index.html');
      if (!fs.existsSync(rootHtmlPath)) return;
      const rootHtml = fs.readFileSync(rootHtmlPath, 'utf8');
      const markerRe =
        /<!-- OFFLINE_FALLBACK_START -->[\s\S]*?<!-- OFFLINE_FALLBACK_END -->/;
      if (!markerRe.test(rootHtml)) return;

      const cssB64 = Buffer.from(latestCss, 'utf8').toString('base64');
      const replacement = [
        '<!-- OFFLINE_FALLBACK_START -->',
        `    <script id="pm-offline-css" type="text/plain">${cssB64}</script>`,
        `    <script id="pm-offline-js" type="text/plain">${latestJsB64}</script>`,
        `    <script id="pm-offline-boot">(function(){var isFile=window.location.protocol==='file:';function boot(){if(window.__PM_BOOTED__||window.__PM_OFFLINE_BOOTED__)return;window.__PM_OFFLINE_BOOTED__=true;function dec(id){var e=document.getElementById(id);if(!e||!e.textContent)return'';var b=atob(e.textContent.trim()),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new TextDecoder('utf-8').decode(u);}var css=dec('pm-offline-css');if(css){var st=document.createElement('style');st.id='pm-offline-style';st.textContent=css;document.head.appendChild(st);}var js=dec('pm-offline-js');if(js){var sc=document.createElement('script');sc.textContent=js;document.body.appendChild(sc);}}if(isFile){if(document.body)boot();else document.addEventListener('DOMContentLoaded',boot);}else{window.addEventListener('load',function(){if(!document.querySelector('script[src*="@vite/client"]')&&!window.__PM_BOOTED__)boot();});}})();</script>`,
        '    <!-- OFFLINE_FALLBACK_END -->',
      ].join('\n');

      const updated = rootHtml.replace(markerRe, replacement);
      if (updated !== rootHtml) {
        fs.writeFileSync(rootHtmlPath, updated, 'utf8');
      }
    },
  };
}

export default defineConfig(() => {
  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      singleFileOfflinePlugin(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(import.meta.dirname, 'dist');
          const srcAssets = path.resolve(import.meta.dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    build: {
      assetsInlineLimit: 2_000_000,
      cssCodeSplit: false,
      rollupOptions: {
        output: {
          format: 'iife' as const,
          name: 'PortfolioMakerApp',
        },
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
