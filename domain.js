/* 主域名：按网站保存的设置以主域名为单位，github.com、www.github.com、docs.github.com 共用一份。
   不带完整的公共后缀列表，用一个小规则覆盖常见情况：
   - IP 地址、localhost、没有点的主机名：原样返回
   - 国家顶级域下的二级后缀（co.uk、com.cn、ac.jp…）：取最后三段。各国特有的单独列，
     免得把 ad.nl 这样的普通网站当成后缀
   - 各人各站的托管平台（xxx.github.io、xxx.vercel.app…）：取最后三段，不同用户的站点互不影响
   - 其他，以及三段里第一段是 www 的（www.gov.uk）：取最后两段
   内容脚本和 background.js（importScripts）共用 */
(() => {
  const SECOND_LEVEL = new Set(['com', 'net', 'org', 'gov', 'edu', 'ac', 'co', 'mil', 'gob']);
  const BY_COUNTRY = {
    jp: 'ad ed go gr lg ne or', kr: 'go ne or pe re', uk: 'ltd me nhs plc police sch', in: 'firm gen ind nic res',
    th: 'go in mi or', id: 'go or sch web', nz: 'geek gen govt iwi school', au: 'asn id', es: 'nom', il: 'k12 muni',
    pl: 'biz info nom waw', za: 'web', tw: 'idv', hk: 'idv', br: 'adv art blog eco ind',
  };
  const HOSTED = new Set(['github.io', 'gitlab.io', 'vercel.app', 'netlify.app', 'pages.dev', 'workers.dev',
    'web.app', 'firebaseapp.com', 'herokuapp.com', 'appspot.com', 'blogspot.com', 'azurewebsites.net',
    'cloudfront.net', 'onrender.com', 'fly.dev', 'glitch.me', 'repl.co', 'surge.sh', 'neocities.org',
    'wordpress.com', 'tumblr.com', 'substack.com', 'notion.site']);

  function glideDomain(host) {
    host = String(host || '').toLowerCase().replace(/\.$/, '');
    if (!host || host.includes(':') || /^\d+(\.\d+){3}$/.test(host) || !host.includes('.')) return host;
    const parts = host.split('.');
    const last2 = parts.slice(-2).join('.');
    const [second, tld] = parts.slice(-2);
    const suffix = HOSTED.has(last2) ||
      (tld.length === 2 && (SECOND_LEVEL.has(second) || (BY_COUNTRY[tld] || '').split(' ').includes(second)));
    return suffix && parts.at(-3) !== 'www' ? parts.slice(-3).join('.') : last2;
  }

  globalThis.glideDomain = glideDomain;
})();
