import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
const UA='Mozilla/5.0 (compatible; stock-compass/1.0)';
for (const url of ['https://www.yuantaetfs.com/product/detail/0050/ratio']) {
  let html='';
  try { const r=await fetch(url,{headers:{'User-Agent':UA}}); console.log('status',r.status); html=await r.text(); }
  catch(e){ console.log('fetch err',e.cause?.code||e.message); html=execFileSync('curl',['-fsSL','-A',UA,url],{encoding:'utf8',maxBuffer:64<<20}); }
  console.log('len',html.length);
  console.log('script tags',[...html.matchAll(/<script[^>]*>/g)].map(m=>m[0]).slice(0,40));
  const m=html.match(/<script>window\.__NUXT__=(.*?)<\/script>/s);
  console.log('nuxt?',!!m, m?m[1].length:0);
  if(m){ const n=vm.runInNewContext('('+m[1].replace(/;\s*$/,'')+')',Object.create(null),{timeout:2000});
    console.log('top keys',Object.keys(n||{}));
    (n.data||[]).forEach((p,i)=>{console.log('data['+i+'] keys',Object.keys(p||{})); for(const k of Object.keys(p||{})){const v=p[k]; if(v&&typeof v==='object') console.log('  ',k,'->',JSON.stringify(v).slice(0,400));}});
    const s=JSON.stringify(n); const i=s.search(/StockWeights|FundWeights|qty/i); console.log('hit idx',i, i>=0?s.slice(Math.max(0,i-300),i+300):'');
    if(n.state) console.log('state keys',Object.keys(n.state));
  }
  for (const k of ['FundWeights','StockWeights','weightData','api/','/ratio','__NUXT_DATA__','2330']) console.log(k, html.indexOf(k));
  console.log('api urls',[...new Set(html.match(/https?:\/\/[^"' ]*api[^"' ]*/gi)||[])].slice(0,20));
  console.log('HEAD',html.slice(0,1500));
}
