/* =====================================================================
   canvas-render.js — ตัวแสดงผลเทมเพลต "แคนวาสอิสระ" (Free Canvas) v2
   ใช้ร่วมกันทั้งหน้าแก้ไข (canvas-editor) และหน้าทีวี (tv-display)
   พิกัดบล็อกเป็น % ของจอ (x,y,w,h) / ขนาดตัวอักษรเป็นหน่วย u (1% ความกว้างจอ)
   ===================================================================== */
(function () {
  'use strict';

  /* ---------- ข้อมูลคงที่ ---------- */
  const FONT_LIST = [["montserrat", "Montserrat", "sans-serif", "Montserrat (อังกฤษ โมเดิร์น)", "wght@300;400;500;600;700;800", 0],["poppins", "Poppins", "sans-serif", "Poppins (อังกฤษ กลมสะอาด)", "wght@300;400;500;600;700", 0],["josefin", "Josefin Sans", "sans-serif", "Josefin Sans (อังกฤษ เรียวหรู)", "wght@300;400;600;700", 0],["barlowc", "Barlow Condensed", "sans-serif", "Barlow Condensed (อังกฤษ แคบ)", "wght@400;500;600;700", 0],["cormorant", "Cormorant Garamond", "serif", "Cormorant Garamond (อังกฤษ หรูคลาสสิก)", "wght@400;500;600;700", 0],["bodoni", "Bodoni Moda", "serif", "Bodoni Moda (อังกฤษ แฟชั่น)", "wght@400;500;600;700", 0],["dmserif", "DM Serif Display", "serif", "DM Serif Display (อังกฤษ หัวข้อ)", "", 0],["lora", "Lora", "serif", "Lora (อังกฤษ อ่านง่าย)", "wght@400;500;600;700", 0],["cinzel", "Cinzel", "serif", "Cinzel (อังกฤษ โรมัน)", "wght@400;600;700", 0],["italiana", "Italiana", "serif", "Italiana (อังกฤษ เส้นบางหรู)", "", 0],["greatvibes", "Great Vibes", "cursive", "Great Vibes (อังกฤษ ลายเซ็น)", "", 0],["archivo", "Archivo Black", "sans-serif", "Archivo Black (อังกฤษ หนาหนัก)", "", 0],["prompt", "Prompt", "sans-serif", "Prompt (มาตรฐาน)", "wght@300;400;500;600;700", 1], ["kanit", "Kanit", "sans-serif", "Kanit (หนาเรียบ)", "wght@300;400;500;600;700", 1], ["mitr", "Mitr", "sans-serif", "Mitr (กลมเด่น)", "wght@300;400;500;600;700", 1], ["sarabun", "Sarabun", "sans-serif", "Sarabun (ทางการ)", "wght@300;400;500;600;700;800", 1], ["anuphan", "Anuphan", "sans-serif", "Anuphan (โมเดิร์นอ่านง่าย)", "wght@300;400;500;600;700", 1], ["ibmthai", "IBM Plex Sans Thai", "sans-serif", "IBM Plex Sans Thai (เทคโนโลยี)", "wght@300;400;500;600;700", 1], ["notothai", "Noto Sans Thai", "sans-serif", "Noto Sans Thai (เรียบสะอาด)", "wght@300;400;500;600;700;800", 1], ["notolooped", "Noto Sans Thai Looped", "sans-serif", "Noto Sans Thai Looped (มีหัว)", "wght@300;400;500;600;700", 1], ["bai", "Bai Jamjuree", "sans-serif", "Bai Jamjuree (โมเดิร์น)", "wght@300;400;500;600;700", 1], ["k2d", "K2D", "sans-serif", "K2D (เหลี่ยมมนทันสมัย)", "wght@300;400;500;600;700;800", 1], ["krub", "Krub", "sans-serif", "Krub (บาง นุ่ม)", "wght@300;400;500;600;700", 1], ["niramit", "Niramit", "sans-serif", "Niramit (แคบ อ่านง่าย)", "wght@300;400;500;600;700", 1], ["athiti", "Athiti", "sans-serif", "Athiti (กลมเล็ก)", "wght@300;400;500;600;700", 1], ["chakra", "Chakra Petch", "sans-serif", "Chakra Petch (ไซไฟ/เกม)", "wght@300;400;500;600;700", 1], ["koho", "KoHo", "sans-serif", "KoHo (เหลี่ยมเท่)", "wght@300;400;500;600;700", 1], ["kodchasan", "Kodchasan", "sans-serif", "Kodchasan (เด็ก ใจดี)", "wght@300;400;500;600;700", 1], ["thasadith", "Thasadith", "sans-serif", "Thasadith (แคบหรู)", "wght@400;700", 1], ["pridi", "Pridi", "serif", "Pridi (มีหัว/เชิง)", "wght@300;400;500;600;700", 1], ["taviraj", "Taviraj", "serif", "Taviraj (มีหัว สง่า)", "wght@300;400;500;600;700", 1], ["trirong", "Trirong", "serif", "Trirong (มีหัว คลาสสิก)", "wght@300;400;500;600;700", 1], ["maitree", "Maitree", "serif", "Maitree (มีหัว อบอุ่น)", "wght@300;400;500;600;700", 1], ["fahkwang", "Fahkwang", "serif", "Fahkwang (หรู วินเทจ)", "wght@300;400;500;600;700", 1], ["notoserif", "Noto Serif Thai", "serif", "Noto Serif Thai (มีหัว ทางการ)", "wght@300;400;500;600;700;800", 1], ["chonburi", "Chonburi", "serif", "Chonburi (โปสเตอร์หนา)", "", 1], ["charm", "Charm", "cursive", "Charm (ลายมือสวย)", "wght@400;700", 1], ["charmonman", "Charmonman", "cursive", "Charmonman (อักษรประดิษฐ์)", "wght@400;700", 1], ["srisakdi", "Srisakdi", "cursive", "Srisakdi (พู่กันเส้นหนา)", "wght@400;700", 1], ["sriracha", "Sriracha", "cursive", "Sriracha (พู่กัน)", "", 1], ["itim", "Itim", "cursive", "Itim (ลายมือ)", "", 1], ["mali", "Mali", "cursive", "Mali (น่ารัก)", "wght@300;400;500;600;700", 1], ["pattaya", "Pattaya", "sans-serif", "Pattaya (ป้ายร้านสนุก)", "", 1], ["anton", "Anton", "sans-serif", "Anton (อังกฤษหนาแคบ)", "", 0], ["bebas", "Bebas Neue", "sans-serif", "Bebas Neue (อังกฤษพาดหัว)", "", 0], ["oswald", "Oswald", "sans-serif", "Oswald (อังกฤษแคบ)", "wght@400;500;600;700", 0], ["righteous", "Righteous", "sans-serif", "Righteous (อังกฤษเรโทร)", "", 0], ["lobster", "Lobster", "cursive", "Lobster (อังกฤษเขียนมือ)", "", 0], ["pacifico", "Pacifico", "cursive", "Pacifico (อังกฤษสบายๆ)", "", 0], ["dancing", "Dancing Script", "cursive", "Dancing Script (อังกฤษลายมือหวาน)", "wght@400;600;700", 0], ["caveat", "Caveat", "cursive", "Caveat (อังกฤษโน้ตเขียนมือ)", "wght@400;600;700", 0], ["playfair", "Playfair Display", "serif", "Playfair (อังกฤษหรู)", "wght@400;600;700", 0], ["abril", "Abril Fatface", "serif", "Abril Fatface (อังกฤษโปสเตอร์หรู)", "", 0]];
  const FONTS = {}, FONT_LABELS = {};
  FONT_LIST.forEach(f => { FONTS[f[0]] = "'" + f[1] + "'" + (f[5] ? '' : ", 'Prompt'") + ", 'Prompt', " + f[2]; FONT_LABELS[f[0]] = f[3]; });
  /* โหลดฟ้อนจาก Google Fonts ครั้งเดียวต่อหน้า (แยก <link> ต่อฟ้อน เพื่อให้ตัวไหนโหลดไม่ได้ ไม่ลากตัวอื่นพังไปด้วย) */
  function ensureFonts() {
    if (window.__srFontsLoaded || typeof document === 'undefined') return; window.__srFontsLoaded = true;
    const pc = document.createElement('link'); pc.rel = 'preconnect'; pc.href = 'https://fonts.gstatic.com'; pc.crossOrigin = ''; document.head.appendChild(pc);
    FONT_LIST.forEach(f => { const l = document.createElement('link'); l.rel = 'stylesheet';
      l.href = 'https://fonts.googleapis.com/css2?family=' + encodeURIComponent(f[1]).replace(/%20/g, '+') + (f[4] ? ':' + f[4] : '') + '&display=swap'; document.head.appendChild(l); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { try { window.dispatchEvent(new Event('resize')); } catch (_) {} });
  }
  ensureFonts();

  const SR_CSS = `
.cb-menu-in img{transform:scale(var(--is,1)) rotate(var(--ir,0deg))}
.cb-menu-in .cb-cell-pic img{border-radius:var(--imr,0)}
.cb-menu-in .cb-cell-name{font-size:calc(var(--u)*1.3*var(--ns,1))}
.cb-menu-in .cb-cell-price{font-size:calc(var(--u)*1.4*var(--ps,1))}
.cb-menu-in .cb-row-nm{font-size:calc(var(--u)*1.8*var(--ns,1))}
.cb-menu-in .cb-row-pr{font-size:calc(var(--u)*1.9*var(--ps,1))}
.cb-menu-in .cb-menu-grid{gap:calc(var(--u)*.8*var(--gs,1))}
.cb-menu-in .cb-row{padding:calc(var(--u)*.45*var(--gs,1)) 0}
.cb-menu-in.m3d-soft img{filter:drop-shadow(0 .22em .3em rgba(0,0,0,.45))}
.cb-menu-in.m3d-float img{filter:drop-shadow(0 .55em .45em rgba(0,0,0,.5));transform:translateY(-.12em) scale(var(--is,1)) rotate(-4deg)}
.cb-menu-in.m3d-plate .cb-cell-pic img{border-radius:50%;object-fit:cover;aspect-ratio:1;height:100%;width:auto;box-shadow:0 .45em .9em rgba(0,0,0,.5),0 0 0 .2em rgba(255,255,255,.9),0 0 0 .38em rgba(0,0,0,.12)}
.cb-hero-in{display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff}
.cb-hero-in.hero-h{flex-direction:row;gap:.6em}
.hero-stage{position:relative;flex:1;min-height:0;min-width:0;width:100%;display:flex;align-items:center;justify-content:center;container-type:size}
.hero-h .hero-stage{flex:1.1}
.hero-plate{position:absolute;left:50%;top:50%;width:92cqmin;height:92cqmin;transform:translate(-50%,-50%);border-radius:50%}
.hero-plate.hp-disc{background:radial-gradient(circle at 34% 28%,#fff 0,var(--pc) 48%,var(--pc2) 100%);box-shadow:inset 0 0 0 3cqmin rgba(255,255,255,.28),inset 0 -3cqmin 6cqmin rgba(0,0,0,.18),0 4cqmin 7cqmin rgba(0,0,0,.4)}
.hero-plate.hp-ring{border:5cqmin solid var(--pc);box-shadow:0 3cqmin 6cqmin rgba(0,0,0,.35),inset 0 0 6cqmin rgba(0,0,0,.25)}
.hero-plate.hp-glow{background:radial-gradient(circle,var(--pc) 0,transparent 68%);opacity:.85;filter:blur(.5em)}
.hero-plate.hp-board{border-radius:9cqmin;width:96cqmin;height:80cqmin;background:linear-gradient(135deg,var(--pc),var(--pc2));box-shadow:0 4cqmin 7cqmin rgba(0,0,0,.45),inset 0 0 0 1.2cqmin rgba(255,255,255,.2)}
.hero-ground{position:absolute;left:50%;top:50%;width:66cqmin;height:9cqmin;transform:translate(-50%,36cqmin);background:radial-gradient(ellipse,rgba(0,0,0,.6),transparent 70%);filter:blur(.35em)}
.hero-pic{position:relative;width:76cqmin;height:76cqmin;display:flex;align-items:center;justify-content:center;filter:drop-shadow(0 1.4cqmin 1.6cqmin rgba(0,0,0,.45))}
.hero-pic img{width:100%;height:100%;object-fit:contain}
.hero-pic img.hero-circ{width:100%;height:100%;border-radius:50%;object-fit:cover}
.hero-pic svg{width:80%;height:80%}
.hero-price{position:absolute;font-weight:800;display:flex;align-items:center;justify-content:center;text-align:center;line-height:1;padding:.5em .75em;box-shadow:0 .25em .7em rgba(0,0,0,.4)}
.hero-price.hpb-pill{border-radius:999px}
.hero-price.hpb-circle{border-radius:50%;aspect-ratio:1;padding:.6em}
.hero-price.hpb-burst{aspect-ratio:1;padding:.9em;box-shadow:none;filter:drop-shadow(0 .2em .4em rgba(0,0,0,.45))}
.hero-tag{position:absolute;left:4%;top:5%;padding:.25em .7em;border-radius:.3em;font-weight:700;font-size:.8em;box-shadow:0 .15em .4em rgba(0,0,0,.35)}
.hero-text{text-align:center;width:100%;padding:0 .3em}
.hero-h .hero-text{text-align:left;flex:1}
.hero-name{font-weight:800;line-height:1.15;text-shadow:0 .08em .3em rgba(0,0,0,.35)}
.hero-desc{opacity:.85;margin-top:.25em;line-height:1.3}
.hero-cal{display:inline-block;margin-top:.35em;padding:.1em .6em;border-radius:99px;border:.08em solid currentColor;font-size:.7em;opacity:.9}
.shf-in{display:flex;flex-direction:column;justify-content:flex-end;align-items:stretch;width:100%;height:100%;position:relative}
.shf-row{display:flex;align-items:flex-end;justify-content:space-around;gap:.8em;padding:0 .5em;position:relative;z-index:1;margin-bottom:-.3em}
.shf-cell{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;text-align:center}
.shf-pic{position:relative;width:100%;aspect-ratio:1;container-type:size}
.shf-nm{font-weight:700;line-height:1.15;margin-top:.1em;text-shadow:0 .08em .25em rgba(0,0,0,.35)}
.shf-pr{font-weight:800}
.shf-plank{height:8%;min-height:.9em;border-radius:.3em;background:repeating-linear-gradient(90deg,rgba(0,0,0,.14) 0 2px,transparent 2px 40px),linear-gradient(180deg,rgba(255,255,255,.28),transparent 30%,rgba(0,0,0,.28)),var(--wc,#8A5A33);box-shadow:0 .6em 1em rgba(0,0,0,.45)}
.cmb-in{display:flex;flex-direction:column;align-items:stretch;justify-content:flex-start;width:100%;height:100%;overflow:hidden;position:relative;box-sizing:border-box}
.cmb-head{padding:.35em .8em;font-weight:800;text-align:center;position:relative}
.cmb-tag{position:absolute;right:.4em;top:.3em;padding:.05em .55em;border-radius:99px;background:#FFD54A;color:#3A1D00;font-size:.5em}
.cmb-body{flex:1;min-height:0;padding:.5em .8em;position:relative;display:flex;flex-direction:column;justify-content:center;gap:.25em}
.cmb-line{display:flex;gap:.4em;line-height:1.25;position:relative;z-index:1}
.cmb-line:before{content:'\\2713';font-weight:800;color:var(--acc)}
.cmb-pic{position:absolute;right:.5em;bottom:.2em;width:36%;aspect-ratio:1;z-index:0}
.cmb-pic img{width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 .4em .5em rgba(0,0,0,.4))}
.cmb-foot{display:flex;align-items:baseline;justify-content:center;gap:.5em;padding:.3em .6em .5em;background:rgba(0,0,0,.06);flex-wrap:wrap}
.cmb-old{text-decoration:line-through;opacity:.6}
.cmb-pr{font-weight:900;line-height:1}
.cmb-save{padding:.05em .6em;border-radius:99px;background:var(--acc);color:#fff;font-size:.55em;font-weight:700}
.ptg-in{container-type:size;display:flex;align-items:center;justify-content:center}
.ptg-sh{width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;line-height:1.02;position:relative;box-sizing:border-box}
.ptg-sh.tag{clip-path:polygon(0 50%,14% 0,100% 0,100% 100%,14% 100%);padding-left:12%}
.ptg-sh.ribbon{clip-path:polygon(0 0,100% 0,92% 50%,100% 100%,0 100%,8% 50%);padding:0 10%}
.ptg-sh.circle{border-radius:50%}
.ptg-sh.sign{border-radius:12%;box-shadow:inset 0 0 0 1.6cqmin rgba(255,255,255,.85)}
.ptg-lab{font-size:min(15cqh,7cqw);font-weight:700}
.ptg-pr{font-size:min(40cqh,22cqw);font-weight:900}
.ptg-un{font-size:min(14cqh,6cqw);opacity:.9}
.tbs-row{width:100%;display:flex;gap:.5em;align-items:center;height:100%;flex-wrap:nowrap;overflow:hidden}
.tbs-t{white-space:nowrap;font-weight:700;padding:.25em .9em;transition:all .35s}
.lgd-row{width:100%;display:flex;flex-wrap:wrap;gap:.5em;align-items:center;height:100%;overflow:hidden}
.lgd-c{white-space:nowrap;padding:.15em .8em;border-radius:99px;font-weight:600}
.ptb-in{display:flex;flex-direction:column;width:100%;box-sizing:border-box}
.ptb-title{font-weight:800;margin-bottom:.25em}
.ptb-row{display:flex;align-items:baseline;padding:.2em 0}
.ptb-nm{flex:1;min-width:0;display:flex;align-items:baseline;overflow:hidden;white-space:nowrap}
.ptb-nm span{overflow:hidden;text-overflow:ellipsis}
.ptb-dot{flex:1;border-bottom:.12em dotted currentColor;opacity:.4;margin:0 .45em;transform:translateY(-.25em);min-width:.6em}
.ptb-c{width:3.1em;text-align:right;font-weight:800;flex:0 0 auto}
.ptb-head .ptb-c{opacity:.95}
.wav-in svg{width:100%;height:100%;display:block}

.pht-in{position:relative;display:flex;flex-direction:column;align-items:stretch;justify-content:flex-start;overflow:hidden;width:100%;height:100%;box-sizing:border-box}
.pht-pic{position:relative;flex:1;min-height:0;background:linear-gradient(135deg,#f3e6d0,#dcc29a)}
.pht-pic>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.pht-fb{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#B58B5A}
.pht-fb svg{width:38%;height:38%}
.pht-bar{display:flex;align-items:center;justify-content:space-between;gap:.5em;padding:.4em .75em}
.pht-bar.col{flex-direction:column;justify-content:center;gap:.05em;text-align:center;padding:.35em .5em .5em}
.pht-nm{font-weight:700;line-height:1.15;min-width:0}
.pht-pr{font-weight:900;white-space:nowrap}
.pht-ov{position:absolute;left:0;right:0;bottom:0;padding:2.2em .75em .6em;background:linear-gradient(0deg,rgba(0,0,0,.8),rgba(0,0,0,0));display:flex;justify-content:space-between;align-items:flex-end;gap:.5em;color:#fff}

.ml-in{display:flex;flex-direction:column;justify-content:stretch;align-items:stretch;width:100%;height:100%;box-sizing:border-box}
.ml-grid{display:grid;width:100%;height:100%;align-content:space-evenly;box-sizing:border-box}
.ml-row{display:flex;align-items:center;gap:calc(var(--u)*.8*var(--mls,1));min-width:0}
.ml-row.line{border-bottom:1px solid var(--ml-line,rgba(255,255,255,.2));padding-bottom:calc(var(--u)*.5*var(--mls,1))}
.ml-idx{font-weight:600;opacity:.85;min-width:1.7em}
.ml-th{width:var(--ml-th,3em);height:var(--ml-th,3em);border-radius:50%;object-fit:cover;flex:0 0 auto;box-shadow:0 .15em .4em rgba(0,0,0,.35)}
.ml-txt{min-width:0;display:flex;flex-direction:column;justify-content:center}
.ml-nm{font-weight:600;line-height:1.15;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ml-sb{line-height:1.2;margin-top:.12em;opacity:.78;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ml-lead{flex:1;min-width:1em;height:0;border-bottom:.14em dotted var(--ml-line,rgba(255,255,255,.4));align-self:flex-end;margin-bottom:.45em;opacity:.85}
.ml-pr{font-weight:700;white-space:nowrap;margin-left:auto}
.ti-in{display:flex;flex-direction:column;justify-content:center;width:100%;height:100%;box-sizing:border-box}
.ti-eb{text-transform:uppercase;font-weight:600}
.ti-h{line-height:1.02}
.ti-sb{margin-top:.35em}
.ti-ln{display:flex;align-items:center;gap:.7em;margin:.55em 0 .1em}
.ti-ln i{display:block;height:1px;width:3.2em;background:currentColor;opacity:.9}
.ti-ln b{display:block;width:.5em;height:.5em;transform:rotate(45deg);background:currentColor}
.ib-in{display:flex;align-items:center;justify-content:center;gap:1.6em;width:100%;height:100%;box-sizing:border-box;padding:0 2em;white-space:nowrap;overflow:hidden}
.ib-seg{font-weight:600;text-transform:uppercase;letter-spacing:.14em}
.ib-dot{width:.42em;height:.42em;transform:rotate(45deg);flex:0 0 auto}
.pht-sub{font-weight:500;opacity:.8;margin-top:.1em;line-height:1.15}
@keyframes cv-shine-r{0%{transform:translateX(-140%) skewX(-18deg)}16%,100%{transform:translateX(340%) skewX(-18deg)}}
@keyframes cv-shine-l{0%{transform:translateX(340%) skewX(-18deg)}16%,100%{transform:translateX(-140%) skewX(-18deg)}}
@keyframes cv-shine-b{0%{transform:translateX(-140%) skewX(-18deg)}8%{transform:translateX(340%) skewX(-18deg)}50%{transform:translateX(340%) skewX(-18deg)}58%{transform:translateX(-140%) skewX(-18deg)}100%{transform:translateX(-140%) skewX(-18deg)}}
@keyframes cv-sm-r{0%{-webkit-mask-position:var(--p0) 0;mask-position:var(--p0) 0}16%,100%{-webkit-mask-position:var(--p1) 0;mask-position:var(--p1) 0}}
@keyframes cv-sm-l{0%{-webkit-mask-position:var(--p1) 0;mask-position:var(--p1) 0}16%,100%{-webkit-mask-position:var(--p0) 0;mask-position:var(--p0) 0}}
@keyframes cv-sm-b{0%{-webkit-mask-position:var(--p0) 0;mask-position:var(--p0) 0}8%{-webkit-mask-position:var(--p1) 0;mask-position:var(--p1) 0}50%{-webkit-mask-position:var(--p1) 0;mask-position:var(--p1) 0}58%{-webkit-mask-position:var(--p0) 0;mask-position:var(--p0) 0}100%{-webkit-mask-position:var(--p0) 0;mask-position:var(--p0) 0}}
.shine-img{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:contain;pointer-events:none;z-index:2;filter:brightness(2.6) saturate(.5);opacity:var(--so,.75);-webkit-mask-image:linear-gradient(100deg,transparent 0,#000 50%,transparent 100%);mask-image:linear-gradient(100deg,transparent 0,#000 50%,transparent 100%);-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;-webkit-mask-size:var(--sw,38%) 100%;mask-size:var(--sw,38%) 100%;-webkit-mask-position:var(--p0) 0;mask-position:var(--p0) 0;animation-duration:var(--si,7s);animation-delay:var(--sd,1s);animation-timing-function:ease-in-out;animation-iteration-count:infinite}
.shine-img.hero-circ{border-radius:50%;object-fit:cover}
.cb-shine{position:absolute;inset:0;overflow:hidden;pointer-events:none;border-radius:inherit;z-index:6}
.cb-shine.circ{inset:3%;border-radius:50%}
.cb-shine i{position:absolute;top:-12%;bottom:-12%;left:0;width:var(--sw,38%);background:linear-gradient(90deg,transparent 0,var(--sc,rgba(255,255,255,.7)) 50%,transparent 100%);transform:translateX(-140%) skewX(-18deg);animation-duration:var(--si,7s);animation-delay:var(--sd,1s);animation-timing-function:ease-in-out;animation-iteration-count:infinite;filter:blur(.2em)}
`;
  (function () { if (typeof document === 'undefined' || document.getElementById('sr-css')) return; const s = document.createElement('style'); s.id = 'sr-css'; s.textContent = SR_CSS; document.head.appendChild(s); })();
  const BLOCK_LABELS = {
    text: 'ข้อความ', logo: 'โลโก้ร้าน', image: 'รูปภาพ', video: 'วิดีโอ', menu: 'เมนู', shape: 'กล่องสี',
    sticker: 'สติกเกอร์', badge: 'ป้าย/ป้ายโปร', clock: 'นาฬิกา/วันที่', ticker: 'ข้อความวิ่ง', countdown: 'นับถอยหลัง',
    slideshow: 'สไลด์รูป', qr: 'QR Code', hero: 'โชว์สินค้า (มีมิติ)', photo: 'การ์ดรูปสินค้า', menulist: 'รายการเมนูพรีเมียม', title: 'หัวข้อมืออาชีพ', infobar: 'แถบข้อมูลร้าน', shelf: 'ชั้นวางสินค้า', pricetable: 'ตารางราคาหลายขนาด', wave: 'แถบคลื่น/หยดน้ำ', combo: 'กล่องคอมโบ', pricetag: 'ป้ายราคาใหญ่', tabs: 'แถบหมวดหมู่', legend: 'สัญลักษณ์อาหาร',
    frame: 'กรอบตกแต่ง', divider: 'เส้นคั่นลวดลาย', chalk: 'ป้ายกระดานชอล์ก', wifi: 'การ์ด Wi-Fi', hours: 'เวลาเปิด-ปิด',
    heading: 'หัวข้อตกแต่ง', card: 'การ์ดข้อความ', glass: 'แผ่นกระจกฝ้า', glow: 'แสงเรืองรอง', arrow: 'ลูกศรชี้', hang: 'ป้ายห้อยเชือก', curve: 'ตัวอักษรโค้ง',
    banner: 'ริบบิ้นป้าย', steamcup: 'ถ้วยกาแฟมีไอ', seal: 'ตราประทับวงกลม', note: 'โน้ตกระดาษแปะ', band: 'แถบลายสติกเกอร์', stars: 'ดาวรีวิว'
  };
  const BLOCK_INFO = [
    ['pricetable', '▦', 'ตารางราคาหลายขนาด', 'ชื่อเมนู + ราคา S / M / L มีเส้นจุดไข่ปลา'],
    ['wave', '〰', 'แถบคลื่น / หยดน้ำ', 'แถบตกแต่งขอบจอแบบคลื่น หยดน้ำ หรือขอบหยัก'],
    ['menulist', '☷', 'รายการเมนูพรีเมียม', 'ชื่ออังกฤษเด่น + ไทยตัวเล็ก + ราคา (จุดไข่ปลา/เส้น/เลขลำดับ) ย่อพอดีกรอบเอง'],
    ['title', 'Aa', 'หัวข้อมืออาชีพ', 'หัวเรื่อง ตัวเล็กเว้นวรรค + ชื่อใหญ่ + เส้นประดับ + คำบรรยาย'],
    ['infobar', '▬', 'แถบข้อมูลร้าน', 'แถบล่าง เช่น OPEN DAILY | FREE WI-FI | โทร'],
    ['photo', '▦', 'การ์ดรูปสินค้า', 'ช่องรูปมุมโค้ง พร้อมชื่อ-ราคา (แถบล่าง / ซ้อนบนรูป / การ์ดขาว)'],
    ['shelf', '▤', 'ชั้นวางสินค้า', 'สินค้า 2-6 ชิ้นเรียงบนชั้นไม้ มีจานรองและเงา'],
    ['combo', '▣', 'กล่องคอมโบ', 'ชื่อชุด รายการ ราคาเดิมขีดฆ่า ราคาใหม่ และป้ายประหยัด'],
    ['pricetag', '◈', 'ป้ายราคาใหญ่', 'ป้ายราคาทรงแท็ก ริบบิ้น วงกลม หรือป้ายเย็บขอบ'],
    ['tabs', '☰', 'แถบหมวดหมู่', 'แถบ กาแฟ | ชา | เบเกอรี่ ไฮไลต์สลับอัตโนมัติ'],
    ['legend', '☺', 'สัญลักษณ์อาหาร', 'ป้ายเล็ก เผ็ด / มังสวิรัติ / ขายดี / เมนูใหม่'],
    ['hero', '★', 'โชว์สินค้า (มีมิติ)', 'สินค้าเด่นพร้อมจานรอง เงา ป้ายราคา และป้ายแนะนำ'],
    ['text', 'T', 'ข้อความ', 'พาดหัว คำบรรยาย ใส่ขอบ/เงา/ไล่สีได้'],
    ['badge', '★', 'ป้ายโปรโมชัน', 'ดาวระเบิด ริบบิ้น ป้ายราคา ฟองคำพูด'],
    ['sticker', '✿', 'สติกเกอร์', 'ภาพอาหาร เครื่องดื่ม ต้นไม้ ตกแต่งร้าน'],
    ['image', '▣', 'รูปภาพ', 'อัปโหลด ใส่ฟิลเตอร์ กรอบรูปทรงต่างๆ'],
    ['slideshow', '▦', 'สไลด์รูป', 'หลายรูปเปลี่ยนอัตโนมัติ'],
    ['video', '▶', 'วิดีโอ', 'เลือกจากคลังวิดีโอของร้าน'],
    ['menu', '☰', 'เมนู', 'เลือกรายการ แสดงแบบช่อง/บรรทัด'],
    ['logo', 'L', 'โลโก้ร้าน', 'ดึงจากหน้าตั้งค่า'],
    ['ticker', '↔', 'ข้อความวิ่ง', 'แถบประกาศวิ่งซ้าย-ขวา'],
    ['countdown', '◔', 'นับถอยหลัง', 'โปรโมชันหมดเวลาใน...'],
    ['clock', '◷', 'นาฬิกา/วันที่', 'เวลาสดและวันที่ภาษาไทย'],
    ['qr', '▩', 'QR Code', 'ลิงก์ LINE/Facebook/เมนู'],
    ['shape', '■', 'กล่องสี', 'แผ่นพื้นหลัง กรอบ ไล่สี'],
    ['frame', '▢', 'กรอบตกแต่ง', 'เส้นคู่ มุม เย็บ นีออน คูปอง'],
    ['divider', '―', 'เส้นคั่นลวดลาย', 'เส้น คลื่น ซิกแซก ลายเมล็ดกาแฟ'],
    ['chalk', '▤', 'ป้ายกระดานชอล์ก', 'เขียนข้อความสไตล์ร้านคาเฟ่'],
    ['wifi', '≋', 'การ์ด Wi-Fi', 'ชื่อไวไฟ รหัสผ่าน + QR สแกนต่อ'],
    ['hours', '◐', 'เวลาเปิด-ปิด', 'บอกเวลา + สถานะเปิดอยู่ตอนนี้'],
    ['banner', '▭', 'ริบบิ้นป้าย', 'ริบบิ้นพับปลายสำหรับหัวข้อ'],
    ['note', '▤', 'โน้ตกระดาษแปะ', 'โพสต์อิทติดเทป เขียนโปรสั้นๆ'],
    ['heading', 'H', 'หัวข้อตกแต่ง', 'หัวข้อพร้อมเส้นประดับ 5 แบบ'],
    ['card', '▣', 'การ์ดข้อความ', 'กล่องหัวข้อ+รายละเอียด มีแถบสี'],
    ['glass', '◫', 'แผ่นกระจกฝ้า', 'แผ่นโปร่งแสงเบลอพื้นหลัง'],
    ['glow', '✺', 'แสงเรืองรอง', 'ลำแสง/สปอตไลต์ สีปรับได้'],
    ['arrow', '➜', 'ลูกศรชี้', 'ลูกศรโค้ง/ตรง/ประ ชี้จุดเด่น'],
    ['hang', '⌂', 'ป้ายห้อยเชือก', 'ป้ายไม้ห้อยพร้อมข้อความ'],
    ['curve', '⌒', 'ตัวอักษรโค้ง', 'ข้อความโค้งแบบโลโก้ร้าน']
  ];
  const MASKS = (function () {
    const star = [];
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 20 : 50, a = -Math.PI / 2 + i * Math.PI / 5;
      star.push((50 + r * Math.cos(a)).toFixed(1) + '% ' + (50 + r * Math.sin(a)).toFixed(1) + '%');
    }
    return {
      none: '', ellipse: 'ellipse(50% 50% at 50% 50%)', diamond: 'polygon(50% 0,100% 50%,50% 100%,0 50%)',
      hexagon: 'polygon(25% 5%,75% 5%,100% 50%,75% 95%,25% 95%,0 50%)', triangle: 'polygon(50% 0,100% 100%,0 100%)',
      pentagon: 'polygon(50% 0,100% 38%,82% 100%,18% 100%,0 38%)', star: 'polygon(' + star.join(',') + ')',
      arrow: 'polygon(0 20%,60% 20%,60% 0,100% 50%,60% 100%,60% 80%,0 80%)'
    };
  })();
  const MASK_LABELS = { none: 'ไม่มี (สี่เหลี่ยม)', ellipse: 'วงกลม/วงรี', diamond: 'เพชร', hexagon: 'หกเหลี่ยม', triangle: 'สามเหลี่ยม', pentagon: 'ห้าเหลี่ยม', star: 'ดาว', arrow: 'ลูกศร' };
  const ANIM_GROUPS = [
    ['วนลูป', [['pulse', 'เต้นตุบๆ'], ['bounce', 'เด้ง'], ['float', 'ลอยขึ้นลง'], ['shake', 'สั่น'], ['swing', 'แกว่ง'], ['spin', 'หมุนรอบตัว'], ['blink', 'กะพริบ'], ['heartbeat', 'หัวใจเต้น'], ['wiggle', 'ส่ายไปมา'], ['glowpulse', 'สว่างวาบ']]],
    ['เข้าฉาก (เล่นครั้งเดียว)', [['fadeIn', 'ค่อยๆ ชัด'], ['zoomIn', 'ซูมเข้า'], ['popIn', 'เด้งเข้า'], ['slideLeft', 'เลื่อนจากซ้าย'], ['slideRight', 'เลื่อนจากขวา'], ['slideUp', 'เลื่อนจากล่าง'], ['slideDown', 'เลื่อนจากบน'], ['flipIn', 'พลิกเข้า']]]
  ];
  /* ---------- สติกเกอร์แบบภาพ (SVG ลายเส้นเข้ม + สีเรียบ) ---------- */
  const STK = (function () {
    const OL = '#3B2A1E', LT = '#F3ECE2';
    const ell = (cx, cy, rx, ry, fill, rot, pv) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}"${rot ? ` transform="rotate(${rot} ${pv ? pv[0] : cx} ${pv ? pv[1] : cy})"` : ''}/>`;
    const circ = (cx, cy, r, fill, extra) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"${extra || ''}/>`;
    const star = (cx, cy, R, r, n) => { const p = []; for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, d = i % 2 ? r : R; p.push((cx + d * Math.cos(a)).toFixed(1) + ',' + (cy + d * Math.sin(a)).toFixed(1)); } return p.join(' '); };
    const beanG = (x, y, s, rot) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" stroke-width="${(3.5 / s).toFixed(2)}"><ellipse rx="22" ry="34" fill="#8B4A1F"/><path d="M0 -30 Q15 -10 0 0 Q-15 10 0 30" stroke="#4A2610" stroke-width="${(5 / s).toFixed(2)}" fill="none"/></g>`;
    const thick = (d, outer, inner, w1, w2) => `<path d="${d}" stroke="${outer}" stroke-width="${w1}" fill="none"/><path d="${d}" stroke="${inner}" stroke-width="${w2}" fill="none"/>`;
    const line = (inner) => `<g stroke="${LT}" stroke-width="4.5" fill="none">${inner}</g>`;
    const sprinkles = (pts, cols) => pts.map((p, i) => `<path d="M${p[0]} ${p[1]} l${p[2]} ${p[3]}" stroke="${cols[i % cols.length]}" stroke-width="3.5"/>`).join('');

    const wreath = () => {
      let s = '';
      for (const side of [-1, 1]) for (let i = 0; i < 10; i++) {
        const a = 18 + i * 16, rad = a * Math.PI / 180, R = 35 + (i % 2 ? 4 : -4);
        const x = 50 + side * R * Math.sin(rad), y = 52 - R * Math.cos(rad);
        const ang = side * a + (i % 2 ? 28 : -28);
        s += ell(x.toFixed(1), y.toFixed(1), 9, 4.6, i % 2 ? '#4FAE5A' : '#7CC76B', ang);
      }
      return s;
    };
    const fern = () => {
      let s = '<path d="M50 92 V8" stroke="#2F7D3A" stroke-width="4"/>';
      for (let i = 0; i < 9; i++) {
        const y = 84 - i * 8.4, len = 28 - i * 2.6, c = i % 2 ? '#3FA34D' : '#5CBF63';
        s += ell(50 - len / 2, y, len / 2, 3.8, c, 28, [50, y]) + ell(50 + len / 2, y, len / 2, 3.8, c, -28, [50, y]);
      }
      return s + ell(50, 10, 3.5, 7, '#5CBF63');
    };
    const wheat = () => {
      let s = '<path d="M50 94 V30" stroke="#B8872E" stroke-width="4"/>';
      for (let y = 72, i = 0; y >= 30; y -= 14, i++) s += ell(41, y, 5.5, 10, '#E3B341', -28) + ell(59, y, 5.5, 10, '#E3B341', 28);
      return s + ell(50, 16, 5.5, 11, '#E3B341');
    };
    const branch = () => {
      let s = '<path d="M12 90 L88 14" stroke="#5E6B25" stroke-width="4.5"/>';
      for (let i = 0; i < 6; i++) {
        const px = 22 + i * 11.5, py = 80 - i * 11.5, c = i % 2 ? '#8FA33C' : '#A9BE4F';
        s += ell(px + 10, py, 10, 4.6, c) + ell(px, py - 10, 10, 4.6, c, 90) + '';
      }
      return s + ell(92, 10, 9, 4.2, '#A9BE4F', -45);
    };
    const daisy = () => { let s = ''; for (let k = 0; k < 10; k++) s += ell(50, 29, 8, 18, '#FFFFFF', k * 36, [50, 50]); return s + circ(50, 50, 13, '#FFC107'); };
    const succ = () => {
      let s = ''; for (let k = 0; k < 8; k++) s += ell(50, 27, 11, 21, '#5FBF9A', k * 45, [50, 50]);
      for (let k = 0; k < 6; k++) s += ell(50, 36, 9, 14, '#86DDB5', k * 60 + 20, [50, 50]);
      for (let k = 0; k < 5; k++) s += ell(50, 43, 6, 8, '#B5F0D0', k * 72, [50, 50]);
      return s;
    };

    const I = {
      cupcake: `<path d="M26 54 H74 L68 90 H32 Z" fill="#F29A2E"/><path d="M42 58 L44 86 M58 58 L56 86" stroke="#B86A12" stroke-width="3"/><path d="M20 54 C14 42 26 36 32 36 C30 26 42 20 50 24 C56 18 70 24 68 36 C76 36 86 42 80 54 Z" fill="#F78FB3"/>${circ(50, 15, 6, '#E03131')}`,
      donut: `<path fill-rule="evenodd" d="M14 50 a36 36 0 1 0 72 0 a36 36 0 1 0 -72 0 M40 50 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0" fill="#F2A65A"/><path fill-rule="evenodd" d="M20 50 a30 30 0 1 0 60 0 a30 30 0 1 0 -60 0 M38 50 a12 12 0 1 0 24 0 a12 12 0 1 0 -24 0" fill="#F78FB3"/>${sprinkles([[30, 34, 6, -3], [64, 26, 5, 5], [72, 50, 6, 2], [60, 72, -5, 6], [30, 64, 5, 4], [44, 22, 6, 0]], ['#FFFFFF', '#FFE066', '#6EC6FF'])}`,
      cookie: `<circle cx="50" cy="50" r="38" fill="#D9A066"/>${[[34, 34, 6], [60, 30, 5], [70, 54, 6], [44, 60, 6], [28, 56, 5], [58, 74, 5], [50, 46, 4]].map(p => circ(p[0], p[1], p[2], '#5A3A22', ' stroke-width="2.5"')).join('')}`,
      icecream: `<path d="M28 52 L50 94 L72 52 Z" fill="#E9B766"/><path d="M38 58 L58 76 M50 54 L60 66 M36 72 L52 56 M64 58 L48 76" stroke="#B9822F" stroke-width="2.5"/><path d="M24 54 C16 28 34 10 50 10 C66 10 84 28 76 54 Z" fill="#F9A8C9"/><path d="M24 54 q6 8 13 0 q6 8 13 0 q6 8 13 0 q6 8 13 0" fill="#F9A8C9"/>${circ(50, 8, 5, '#E03131', ' ')}`,
      pancake: `<rect x="16" y="62" width="68" height="16" rx="8" fill="#E8A94F"/><rect x="18" y="48" width="64" height="16" rx="8" fill="#F0B965"/><rect x="16" y="34" width="68" height="16" rx="8" fill="#E8A94F"/><path d="M20 38 Q20 28 50 28 Q80 28 80 38 Q74 36 70 46 Q66 38 60 48 Q54 38 46 46 Q40 38 34 46 Q28 38 20 38Z" fill="#A5551D"/><rect x="42" y="16" width="16" height="11" rx="2" fill="#FFE066"/>`,
      macaron: `<path d="M16 46 Q16 22 50 22 Q84 22 84 46 Z" fill="#F7A8C4"/><rect x="18" y="46" width="64" height="12" rx="4" fill="#FFF3D6"/><path d="M16 58 Q16 80 50 80 Q84 80 84 58 Z" fill="#F7A8C4"/>`,
      candy: `<path d="M34 50 L8 32 V68 Z" fill="#FFD23F"/><path d="M66 50 L92 32 V68 Z" fill="#FFD23F"/>${circ(50, 50, 20, '#F2545B')}<path d="M36 42 Q50 52 64 40 M36 58 Q50 66 64 56" stroke="#FFFFFF" stroke-width="4" fill="none"/>`,
      burger: `<path d="M16 44 Q16 16 50 16 Q84 16 84 44 Z" fill="#E9A64B"/>${[[36, 28], [52, 24], [64, 32], [46, 36]].map(p => `<path d="M${p[0]} ${p[1]} l3 -2" stroke="#FFF3D6" stroke-width="3"/>`).join('')}<path d="M12 50 q9 9 19 0 q9 9 19 0 q9 9 19 0 q9 9 19 0 V44 H12 Z" fill="#59B94F"/><rect x="16" y="54" width="68" height="12" rx="6" fill="#7B4A2A"/><path d="M16 70 H84 V74 Q84 86 72 86 H28 Q16 86 16 74 Z" fill="#E9A64B"/>`,
      pizza: `<path d="M12 26 Q50 8 88 26 L50 92 Z" fill="#FFD36B"/><path d="M12 26 Q50 8 88 26 L83 35 Q50 18 17 35 Z" fill="#E39A3F"/>${circ(38, 46, 7, '#E03131')}${circ(62, 46, 7, '#E03131')}${circ(50, 66, 7, '#E03131')}`,
      fries: `${[[26, 14, 8], [36, 8, 8], [46, 12, 8], [56, 6, 8], [66, 12, 8], [74, 18, 8]].map((r, i) => `<rect x="${r[0]}" y="${r[1]}" width="9" height="46" rx="2" fill="${i % 2 ? '#FFD94A' : '#FFC928'}"/>`).join('')}<path d="M22 46 H78 L72 92 H28 Z" fill="#E03131"/><rect x="36" y="60" width="28" height="14" rx="3" fill="#FFFFFF"/>`,
      hotdog: `<g transform="rotate(-22 50 50)"><rect x="8" y="40" width="84" height="30" rx="15" fill="#F2B25B"/><rect x="4" y="34" width="92" height="22" rx="11" fill="#C4472B"/><path d="M12 45 q6 -8 12 0 t12 0 t12 0 t12 0 t12 0 t12 0" stroke="#FFD23F" stroke-width="4.5" fill="none"/></g>`,
      ramen: `<path d="M18 40 Q50 16 82 40 Z" fill="#FFE9B8"/><path d="M26 38 q6 -10 12 0 t12 0 t12 0" stroke="#E8A94F" stroke-width="3" fill="none"/><path d="M62 8 L44 40 M74 12 L54 42" stroke="#8B5A2B" stroke-width="4.5"/>${circ(34, 34, 8, '#FFFFFF')}${circ(34, 34, 4, '#FFB000', ' stroke-width="0"')}<path d="M12 46 H88 Q88 82 50 82 Q12 82 12 46Z" fill="#E03131"/><rect x="34" y="82" width="32" height="8" rx="3" fill="#8B5A2B"/>`,
      sushi: `<rect x="14" y="48" width="72" height="34" rx="14" fill="#FFFFFF"/><path d="M12 52 Q12 26 50 26 Q88 26 88 52 Q50 44 12 52Z" fill="#F56C7C"/><path d="M28 34 L38 48 M52 30 L60 46 M70 34 L78 46" stroke="#FFD2D8" stroke-width="3"/><rect x="42" y="30" width="16" height="52" fill="#2E2E2E"/>`,
      taco: `<path d="M12 52 Q12 24 28 28 Q36 14 48 24 Q58 14 68 26 Q84 22 88 52 Z" fill="#59B94F"/>${circ(34, 36, 4.5, '#E03131', ' stroke-width="2"')}${circ(60, 34, 4.5, '#E03131', ' stroke-width="2"')}<path d="M10 80 Q10 48 50 48 Q90 48 90 80 Z" fill="#FFC83D"/>`,
      egg: `<path d="M18 42 Q14 18 42 20 Q60 8 78 24 Q94 38 82 58 Q88 80 62 84 Q44 94 28 80 Q8 68 18 42Z" fill="#FFFFFF"/>${circ(50, 52, 17, '#FFB000')}<path d="M42 46 Q46 40 54 42" stroke="#FFF3C4" stroke-width="3.5" fill="none"/>`,
      bread: `<path d="M16 46 Q8 20 34 18 H66 Q92 20 84 46 V82 Q84 88 78 88 H22 Q16 88 16 82 Z" fill="#E8A94F"/><path d="M36 38 Q42 52 36 68 M50 36 Q56 52 50 68 M64 38 Q70 52 64 68" stroke="#A86A1E" stroke-width="3.5" fill="none"/>`,
      drumstick: `${thick('M46 56 L24 78', OL, '#FFF3D6', 13, 6)}${circ(20, 76, 7, '#FFF3D6')}${circ(26, 84, 7, '#FFF3D6')}<path d="M62 14 Q90 18 86 46 Q82 64 58 60 Q40 56 38 38 Q40 12 62 14Z" fill="#D9822B"/><path d="M56 30 Q66 24 74 32" stroke="#F4B46B" stroke-width="4" fill="none"/>`,
      strawberry: `<path d="M50 92 Q14 64 14 42 Q14 24 32 24 Q42 24 50 28 Q58 24 68 24 Q86 24 86 42 Q86 64 50 92Z" fill="#E83A4B"/><path d="M28 26 L38 12 L50 22 L62 12 L72 26 L50 34Z" fill="#4CAF50"/>${[[34, 46], [50, 46], [66, 46], [42, 60], [58, 60], [50, 74], [30, 58], [70, 58]].map(p => ell(p[0], p[1], 2.2, 3.4, '#FFE08A', 0).replace('<ellipse', '<ellipse stroke-width="0"')).join('')}`,
      lemon: `<circle cx="50" cy="50" r="40" fill="#FFD21F"/><circle cx="50" cy="50" r="32" fill="#FFE766"/>${[0, 1, 2, 3, 4, 5, 6, 7].map(k => `<path d="M50 50 L50 20" stroke="#FFF7CC" stroke-width="4" transform="rotate(${k * 45} 50 50)"/>`).join('')}${circ(50, 50, 5, '#FFF7CC', ' stroke-width="0"')}`,
      cherry: `<path d="M32 56 Q38 26 60 14 M70 56 Q66 30 60 14" fill="none"/><path d="M60 14 Q76 4 88 16 Q74 28 60 14Z" fill="#4CAF50"/>${circ(32, 72, 17, '#E03131')}${circ(70, 72, 17, '#E03131')}<path d="M24 66 Q27 60 33 60 M62 66 Q65 60 71 60" stroke="#FF9AA2" stroke-width="3.5" fill="none"/>`,
      bean: beanG(50, 50, 1.12, 35),
      watermelon: `<g transform="translate(0 -8)"><path d="M8 40 H92 Q92 88 50 88 Q8 88 8 40Z" fill="#3F9E4D"/><path d="M15 40 H85 Q85 80 50 80 Q15 80 15 40Z" fill="#FF5A6A"/><rect x="8" y="34" width="84" height="8" rx="4" fill="#FFF3D6"/>${[[32, 54], [50, 62], [68, 54], [42, 72], [60, 72]].map(p => ell(p[0], p[1], 2.6, 4.2, '#3B2A1E', 0).replace('<ellipse', '<ellipse stroke-width="0"')).join('')}</g>`,
      apple: `<path d="M50 30 Q36 20 24 30 Q10 44 18 66 Q28 90 44 88 Q50 86 56 88 Q72 90 82 66 Q90 44 76 30 Q64 20 50 30Z" fill="#E53935"/><path d="M50 30 Q50 20 56 12" stroke="${OL}" stroke-width="4.5" fill="none"/><path d="M54 22 Q66 8 80 16 Q72 32 54 22Z" fill="#4CAF50"/><path d="M26 46 Q24 56 28 64" stroke="#FF8A80" stroke-width="3.5" fill="none"/>`,
      sprout: `<path d="M50 92 V52" stroke="#7CB342" stroke-width="5" fill="none"/><path d="M50 56 Q22 58 14 30 Q44 22 50 56Z" fill="#4CAF50"/><path d="M50 52 Q54 16 88 12 Q88 46 50 52Z" fill="#8BC34A"/>`,
      croissant: `<path d="M10 66 Q8 38 34 26 Q50 18 66 26 Q92 38 90 66 Q84 78 74 68 Q70 52 50 50 Q30 52 26 68 Q16 78 10 66Z" fill="#E9A24A"/><path d="M36 28 Q44 42 34 58 M50 20 V48 M64 28 Q56 42 66 58 M20 44 Q28 50 26 64 M80 44 Q72 50 74 64" stroke="#A8651B" stroke-width="3" fill="none"/>`,
      wreath: wreath(),
      beans: beanG(30, 32, 0.52, -30) + beanG(70, 28, 0.52, 40) + beanG(50, 52, 0.52, 80) + beanG(28, 72, 0.52, 15) + beanG(72, 72, 0.52, -50),
      latte: `<circle cx="48" cy="52" r="42" fill="#FFF3DC"/><rect x="74" y="44" width="16" height="16" rx="8" fill="#FFFFFF"/><circle cx="48" cy="52" r="31" fill="#FFFFFF"/><circle cx="48" cy="52" r="25" fill="#B2733A"/><path d="M48 68 C32 58 32 42 41 42 Q48 42 48 49 Q48 42 55 42 C64 42 64 58 48 68Z" fill="#FFF3DC" stroke-width="0"/>`,
      takeaway: `<rect x="22" y="12" width="56" height="12" rx="4" fill="#3B2A1E"/><path d="M27 24 H73 L67 90 H33 Z" fill="#FFFFFF"/><path d="M29 42 H71 L69 70 H31 Z" fill="#8B5A2B"/><path d="M50 62 C42 56 42 48 47 48 Q50 48 50 52 Q50 48 53 48 C58 48 58 56 50 62Z" fill="#FFFFFF" stroke-width="0"/>`,
      moka: `<path d="M64 24 H82 Q88 24 88 32 V46 Q88 52 82 52 H62" fill="none" stroke="${OL}" stroke-width="12"/><path d="M64 24 H82 Q88 24 88 32 V46 Q88 52 82 52 H62" fill="none" stroke="#5A3A22" stroke-width="5"/><path d="M30 18 H62 L68 46 H24 Z" fill="#C3CCD6"/><path d="M30 18 L20 22 L30 26" fill="#C3CCD6"/>${circ(46, 12, 4, '#3B2A1E', ' stroke-width="0"')}<rect x="25" y="44" width="42" height="9" rx="2" fill="#8E9BA8"/><path d="M28 53 L22 88 H70 L64 53Z" fill="#C3CCD6"/>`,
      dripper: `<path d="M68 28 H84 Q90 28 90 36 Q90 44 82 44 H62" fill="none" stroke="${OL}" stroke-width="3.5"/><path d="M14 20 H72 L56 52 H32 Z" fill="#F2A33A"/><rect x="38" y="52" width="14" height="6" fill="#F2A33A"/><path d="M30 58 H60 L66 84 Q66 90 60 90 H30 Q24 90 24 84 Z" fill="#7B4A2A"/><path d="M32 68 V82" stroke="#B2733A" stroke-width="3.5"/>`,
      press: `${circ(47, 11, 6, '#E03131')}<path d="M47 16 V28" stroke-width="4"/><path d="M62 40 H78 Q86 40 86 48 V64 Q86 72 78 72 H62" fill="none" stroke="${OL}" stroke-width="3.5"/><rect x="26" y="34" width="40" height="52" rx="3" fill="#E1EEF6"/><rect x="26" y="54" width="40" height="32" fill="#7B4A2A"/><rect x="22" y="26" width="48" height="9" rx="3" fill="#3B2A1E"/><rect x="22" y="84" width="48" height="8" rx="3" fill="#3B2A1E"/>`,
      bag: `<path d="M24 24 H76 L80 88 Q80 90 78 90 H22 Q20 90 20 88Z" fill="#8B5A2B"/><rect x="24" y="12" width="52" height="14" rx="3" fill="#A8703A"/><rect x="33" y="42" width="34" height="34" rx="6" fill="#FFF3DC"/>${beanG(50, 59, 0.38, 35)}`,
      jar: `<rect x="26" y="12" width="48" height="16" rx="4" fill="#F7B6B0"/><rect x="22" y="28" width="56" height="62" rx="10" fill="#E8473D"/><rect x="30" y="46" width="40" height="30" rx="3" fill="#FFE9B8"/><path d="M36 56 H64 M36 66 H56" stroke="#B8793A" stroke-width="3"/>`,
      syrup: `<rect x="40" y="6" width="20" height="9" rx="2" fill="#D7A441"/><path d="M42 15 H58 V30 Q72 36 72 54 V84 Q72 91 65 91 H35 Q28 91 28 84 V54 Q28 36 42 30Z" fill="#5A3A22"/><rect x="33" y="52" width="34" height="28" rx="3" fill="#FFF3DC"/><path d="M38 61 H62 M38 70 H56" stroke="#B8793A" stroke-width="3"/>`,
      sugar: `<g transform="rotate(-10 30 30)"><rect x="30" y="12" width="36" height="36" rx="7" fill="#FFFFFF"/></g><rect x="12" y="50" width="36" height="36" rx="7" fill="#FFFFFF" transform="rotate(-6 30 68)"/><rect x="50" y="52" width="36" height="36" rx="7" fill="#FFFFFF" transform="rotate(8 68 70)"/><path d="M20 60 Q22 56 26 55 M58 62 Q60 58 64 57 M40 22 Q42 18 46 17" stroke="#BFD0DC" stroke-width="3" fill="none"/>`,
      chalkboard: `<path d="M28 72 L18 94 H27 L38 72Z M72 72 L82 94 H73 L62 72Z" fill="#B8793A"/><rect x="14" y="8" width="72" height="66" rx="4" fill="#C98B45"/><rect x="21" y="15" width="58" height="52" rx="2" fill="#2F4538"/><path d="M29 28 H71 M29 40 H71 M29 52 H56" stroke="#F3ECE2" stroke-width="3.5" fill="none"/>`,
      woodsign: `<path d="M30 40 L50 12 L70 40" fill="none" stroke-width="3"/>${circ(50, 12, 3.5, '#FFF3DC')}<rect x="8" y="38" width="84" height="30" rx="4" fill="#D79B58"/><path d="M16 48 H50 M60 48 H84 M16 58 H36 M46 58 H84" stroke="#A9692B" stroke-width="3" fill="none"/>${circ(14, 53, 2.5, '#3B2A1E', ' stroke-width="0"')}${circ(86, 53, 2.5, '#3B2A1E', ' stroke-width="0"')}`,
      open: `<path d="M26 32 L32 8 M74 32 L68 8" stroke-width="3"/><rect x="6" y="30" width="88" height="42" rx="6" fill="#1E1E1E"/><rect x="12" y="36" width="76" height="30" rx="4" fill="none" stroke="#F5B82E" stroke-width="3"/><text x="50" y="60" text-anchor="middle" font-size="24" font-weight="900" fill="#F5B82E" stroke="none" font-family="Anton,Impact,'Arial Black',sans-serif" letter-spacing="1">OPEN</text>`,
      wifi: `<path d="M12 42 A54 54 0 0 1 88 42 M27 58 A33 33 0 0 1 73 58 M40 72 A15 15 0 0 1 60 72" stroke="${OL}" stroke-width="15" fill="none"/><path d="M12 42 A54 54 0 0 1 88 42 M27 58 A33 33 0 0 1 73 58 M40 72 A15 15 0 0 1 60 72" stroke="#2F6BFF" stroke-width="8" fill="none"/>${circ(50, 84, 7, '#2F6BFF')}`,
      seal: `<circle cx="50" cy="50" r="42" fill="#D8A867"/><circle cx="50" cy="50" r="34" fill="none" stroke="#8B5A2B" stroke-width="3" stroke-dasharray="1 5"/><polygon points="${star(50, 52, 20, 8.5, 5)}" fill="#8B5A2B"/>`,
      tape: `<defs><clipPath id="stkw"><rect x="8" y="32" width="84" height="36"/></clipPath></defs><rect x="8" y="32" width="84" height="36" fill="#FFC0D9"/><g clip-path="url(#stkw)" stroke="#F06292" stroke-width="6">${[0, 1, 2, 3, 4, 5, 6, 7].map(k => `<path d="M${k * 14 - 6} 70 L${k * 14 + 14} 30"/>`).join('')}</g><rect x="8" y="32" width="84" height="36" fill="none"/>`,
      pin: `<path d="M50 44 V92" stroke="${OL}" stroke-width="9"/><path d="M50 44 V90" stroke="#C7CED6" stroke-width="3.5"/>${circ(50, 30, 20, '#E8283A')}<path d="M40 22 Q43 16 49 15" stroke="#FFB3B8" stroke-width="4" fill="none"/>`,
      clip: thick('M64 22 V64 Q64 86 46 86 Q28 86 28 64 V26 Q28 10 42 10 Q56 10 56 26 V62 Q56 72 46 72 Q36 72 36 62 V32', OL, '#B7C0CA', 11, 5),
      cupline: line('<path d="M22 48 H62 V62 Q62 78 42 78 Q22 78 22 62 Z"/><path d="M62 54 H70 Q78 54 78 62 Q78 70 68 70 H60"/><path d="M12 88 H72"/><path d="M31 38 Q27 32 31 26 Q35 20 31 14 M43 38 Q39 32 43 26 Q47 20 43 14 M55 38 Q51 32 55 26 Q59 20 55 14"/>'),
      icedline: line('<path d="M24 34 H76 L70 90 H30 Z"/><path d="M20 34 H80"/><path d="M52 34 L64 8 H74"/><rect x="38" y="48" width="14" height="14" rx="3" transform="rotate(-10 45 55)"/><rect x="52" y="62" width="14" height="14" rx="3" transform="rotate(12 59 69)"/>'),
      croissantline: line('<path d="M10 66 Q8 38 34 26 Q50 18 66 26 Q92 38 90 66 Q84 78 74 68 Q70 52 50 50 Q30 52 26 68 Q16 78 10 66Z"/><path d="M36 28 Q44 42 34 58 M50 20 V48 M64 28 Q56 42 66 58"/>'),
      cakeline: line('<path d="M14 54 Q14 46 22 46 H78 Q86 46 86 54 V84 H14Z"/><path d="M14 62 Q26 72 38 62 Q50 72 62 62 Q74 72 86 62"/>' + '<circle cx="50" cy="34" r="6"/><path d="M50 28 Q52 22 58 18"/>'),
      donutline: line('<circle cx="50" cy="50" r="38"/><circle cx="50" cy="50" r="12"/><path d="M26 36 l6 -3 M66 24 l4 5 M74 50 l6 2 M60 74 l-3 6 M28 64 l5 4 M44 22 l6 0"/>'),
      beanline: line('<g transform="rotate(35 50 50)"><ellipse cx="50" cy="50" rx="24" ry="38"/><path d="M50 14 Q66 36 50 50 Q34 64 50 86"/></g>'),
      leafline: line('<path d="M18 82 Q12 32 66 18 Q86 14 84 34 Q80 82 18 82Z"/><path d="M16 86 Q46 56 74 26"/>'),
      heartline: line('<path d="M50 86 C8 58 12 20 36 20 Q46 20 50 32 Q54 20 64 20 C88 20 92 58 50 86Z"/>'),
      starline: line(`<polygon points="${star(44, 56, 32, 14, 5)}"/><path d="M82 10 V32 M71 21 H93 M84 66 V86 M74 76 H94"/>`),
      daisy: daisy(),
      tulip: `<path d="M50 62 V92" stroke="#2F7D3A" stroke-width="5" fill="none"/><path d="M50 90 Q22 82 26 54 Q48 62 50 90Z" fill="#4CAF50"/><path d="M28 28 L39 18 L50 28 L61 18 L72 28 Q76 60 50 66 Q24 60 28 28Z" fill="#F06292"/><path d="M50 28 Q46 48 50 64" stroke="#C2185B" stroke-width="3" fill="none"/>`,
      branch: branch(),
      fern: fern(),
      cactus: `${thick('M38 54 H26 V36', OL, '#4CAF50', 15, 8.5)}${thick('M62 46 H74 V28', OL, '#4CAF50', 15, 8.5)}<rect x="36" y="20" width="28" height="52" rx="14" fill="#4CAF50"/>${circ(50, 14, 7, '#F06292')}<path d="M44 38 V56 M56 38 V56" stroke="#2F7D3A" stroke-width="3" fill="none"/><path d="M28 70 H72 L67 92 H33 Z" fill="#D96C3B"/><rect x="26" y="64" width="48" height="9" rx="3" fill="#E5824F"/>`,
      wheat: wheat(),
      succulent: succ()
    };
    const NAMES = {
      cupcake: 'คัพเค้ก', donut: 'โดนัท', cookie: 'คุกกี้ช็อกชิป', icecream: 'ไอศกรีมโคน', pancake: 'แพนเค้ก', macaron: 'มาการอง', candy: 'ลูกอม',
      burger: 'เบอร์เกอร์', pizza: 'พิซซ่าชิ้น', fries: 'เฟรนช์ฟรายส์', hotdog: 'ฮอตดอก', ramen: 'ก๋วยเตี๋ยว/ราเมน', sushi: 'ซูชิ', taco: 'ทาโก้', egg: 'ไข่ดาว',
      bread: 'ขนมปังก้อน', drumstick: 'ไก่ทอด', strawberry: 'สตรอว์เบอร์รี่', lemon: 'เลมอนผ่าซีก', cherry: 'เชอร์รี่', bean: 'เมล็ดกาแฟ', watermelon: 'แตงโมชิ้น',
      apple: 'แอปเปิ้ล', sprout: 'ใบอ่อน', croissant: 'ครัวซองต์', wreath: 'พวงใบไม้ล้อมรอบ', beans: 'เมล็ดกาแฟโปรย', latte: 'ลาเต้อาร์ต', takeaway: 'แก้วกาแฟกระดาษ',
      moka: 'ไมคาพอต', dripper: 'กาดริปกาแฟ', press: 'เฟรนช์เพรส', bag: 'ถุงเมล็ดกาแฟ', jar: 'ขวดโหล', syrup: 'ขวดไซรัป', sugar: 'ก้อนน้ำตาล',
      chalkboard: 'ป้ายกระดานดำ', woodsign: 'ป้ายไม้แขวน', open: 'ป้าย OPEN', wifi: 'ไวไฟ', seal: 'ตราประทับ', tape: 'เทปวาชิ', pin: 'หมุดปักกระดาน', clip: 'คลิปหนีบกระดาษ',
      cupline: 'ถ้วยกาแฟ (เส้น)', icedline: 'แก้วเครื่องดื่มเย็น (เส้น)', croissantline: 'ครัวซองต์ (เส้น)', cakeline: 'เค้กชิ้น (เส้น)', donutline: 'โดนัท (เส้น)',
      beanline: 'เมล็ดกาแฟ (เส้น)', leafline: 'ใบไม้ (เส้น)', heartline: 'หัวใจ (เส้น)', starline: 'ดาวและประกาย (เส้น)', daisy: 'ดอกเดซี่', tulip: 'ทิวลิป',
      branch: 'กิ่งมะกอก', fern: 'ใบเฟิร์น', cactus: 'กระบองเพชร', wheat: 'รวงข้าวสาลี', succulent: 'ซัคคิวเลนต์'
    };
    const CATS = [
      ['ขนม', 'cupcake donut cookie icecream pancake macaron candy bread croissant'],
      ['อาหาร', 'burger pizza fries hotdog ramen sushi taco egg drumstick'],
      ['ผลไม้', 'strawberry lemon cherry watermelon apple'],
      ['กาแฟ', 'bean beans latte takeaway moka dripper press bag jar syrup sugar'],
      ['ป้ายและของตกแต่งร้าน', 'chalkboard woodsign open wifi seal tape pin clip wreath'],
      ['ไอคอนเส้น', 'cupline icedline croissantline cakeline donutline beanline leafline heartline starline'],
      ['ต้นไม้/ดอกไม้', 'sprout daisy tulip branch fern cactus wheat succulent']
    ].map(([n, s]) => [n, s.split(' ')]);
    /* ข้อมูลเก่าที่บันทึกไว้เป็นอิโมจิ → แปลงเป็นสติกเกอร์ภาพที่ใกล้เคียงที่สุด */
    const LEGACY = (function () {
      const m = {}, add = (key, cps) => cps.forEach(c => { m[String.fromCodePoint(c)] = key; });
      add('starline', [0x2B50, 0x1F31F, 0x2728, 0x1F4A5, 0x1F4AF, 0x1F195, 0x1F389, 0x1F38A, 0x1F381, 0x1F3F7, 0x1F514, 0x1F4E2, 0x1F451, 0x26A1, 0x1F388, 0x1F3C6, 0x1F44D, 0x1F525, 0x1F3B5]);
      add('heartline', [0x2764, 0x1F496, 0x1F60B, 0x1F924, 0x1F973, 0x1F929]);
      add('latte', [0x2615, 0x1F375]); add('moka', [0x1FAD6]); add('takeaway', [0x1F9CB, 0x1F964, 0x1F9C3]); add('icedline', [0x1F379, 0x1F378, 0x1F377, 0x1F37A, 0x1F942, 0x1F9CA, 0x1F376, 0x1F37E, 0x1F37C, 0x1F95B]);
      add('cupcake', [0x1F9C1, 0x1F382, 0x1F36C, 0x1F36D, 0x1F36B, 0x1F36F, 0x1F36E]); add('cakeline', [0x1F370, 0x1F967]); add('croissant', [0x1F950, 0x1F968, 0x1F96F]);
      add('donut', [0x1F369]); add('cookie', [0x1F36A]); add('icecream', [0x1F366, 0x1F368, 0x1F367]); add('bread', [0x1F35E]); add('pancake', [0x1F95E, 0x1F9C7]);
      add('burger', [0x1F354, 0x1F96A]); add('fries', [0x1F35F]); add('pizza', [0x1F355]); add('hotdog', [0x1F32D]); add('taco', [0x1F32E, 0x1F32F]);
      add('ramen', [0x1F35C, 0x1F35D, 0x1F372, 0x1F958, 0x1F35B, 0x1F35A, 0x1F957]); add('sushi', [0x1F363, 0x1F371, 0x1F364, 0x1F95F, 0x1F361]); add('egg', [0x1F373]); add('drumstick', [0x1F357, 0x1F356, 0x1F969, 0x1F953]);
      add('strawberry', [0x1F353, 0x1F351, 0x1F34D, 0x1F96D, 0x1FAD0, 0x1F965]); add('cherry', [0x1F352, 0x1F347]); add('lemon', [0x1F34B, 0x1F34A, 0x1F34C, 0x1F95D, 0x1F348]); add('apple', [0x1F34E]); add('watermelon', [0x1F349]); add('wheat', [0x1F33D]);
      add('tulip', [0x1F338, 0x1F33A]); add('daisy', [0x1F33B]); add('sprout', [0x1F33F, 0x1F340, 0x1F334, 0x1F384]); add('wifi', [0x1F4F6, 0x1F310]);
      add('open', [0x2705, 0x1F4CD, 0x1F4DE, 0x1F697, 0x1F17F]); add('seal', [0x274C, 0x267B, 0x1F6AD, 0x1F4AC, 0x1F4F7, 0x1F54A]);
      return m;
    })();
    const resolve = (k) => { k = String(k == null ? '' : k).replace(/\uFE0F/g, ''); return I[k] ? k : (LEGACY[k] || 'starline'); };
    const svg = (k, style) => `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" style="${style || 'width:100%;height:100%;display:block;overflow:visible;'}" aria-hidden="true"><g fill="none" stroke="${OL}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">${I[resolve(k)]}</g></svg>`;
    const raw = (k) => `<g fill="none" stroke="${OL}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">${I[resolve(k)]}</g>`;
    return { svg, raw, OL, CATS, NAMES, resolve };
  })();
  const STICKER_CATS = STK.CATS;
  const BADGE_PRESETS = [
    { name: 'ลดราคา!', o: { kind: 'burst', text: 'ลดราคา!', fill: '#FFD400', fgrad: false, color: '#D90429', font: 'chonburi', size: 2.6, anim: 'pulse', animSpeed: 1.2 } },
    { name: 'NEW', o: { kind: 'circle', text: 'NEW', fill: '#22C55E', fill2: '#15803D', fgrad: true, color: '#FFFFFF', font: 'anton', size: 3.4, sw: 0.3, sc: '#FFFFFF', anim: 'bounce', animSpeed: 1.2 } },
    { name: 'HOT', o: { kind: 'burst', text: 'HOT', fill: '#FF7A00', fill2: '#E11D48', fgrad: true, color: '#FFFFFF', font: 'anton', size: 3.6, anim: 'heartbeat', animSpeed: 1.1 } },
    { name: '-50%', o: { kind: 'ribbon', text: '-50%', fill: '#E11D48', color: '#FFFFFF', font: 'anton', size: 4, sw: 0.25, sc: '#FFFFFF' } },
    { name: '1 แถม 1', o: { kind: 'pill', text: '1 แถม 1', fill: '#7C3AED', fill2: '#DB2777', fgrad: true, color: '#FFFFFF', font: 'mitr', size: 2.4, anim: 'wiggle', animSpeed: 1.6 } },
    { name: 'แนะนำ', o: { kind: 'ribbon', text: 'เมนูแนะนำ', fill: '#F59E0B', fill2: '#B45309', fgrad: true, color: '#FFFFFF', font: 'mitr', size: 2.2 } },
    { name: 'ราคาพิเศษ', o: { kind: 'tag', text: 'ราคา\n59.-', fill: '#FFFFFF', color: '#B91C1C', font: 'chonburi', size: 2.6, sw: 0.3, sc: '#B91C1C', rot: -8 } },
    { name: 'อร่อยมาก!', o: { kind: 'bubble', text: 'อร่อยมาก!', fill: '#FDE68A', color: '#9A3412', font: 'pattaya', size: 2.4, sw: 0.3, sc: '#9A3412', anim: 'float', animSpeed: 2.2 } }
  ];

  const assetFiles = ['Blueberry Soda.jpg', 'Cappuccino.jpg', 'Cocoa.jpg', 'Green Tea.jpg', 'Latte.jpg', 'Lemon Soda.jpg', 'Matcha Latte.jpg', 'Pink Milk.jpg', 'Red Soda.jpg', 'Thai Tea.jpg'];
  const nameToFile = {
    'ลาเต้เย็น': 'Latte.jpg', 'คาปูชิโน่': 'Cappuccino.jpg', 'มัทฉะลาเต้': 'Matcha Latte.jpg', 'มัทฉะครีม': 'Matcha Latte.jpg',
    'ชาไทย': 'Thai Tea.jpg', 'โกโก้': 'Cocoa.jpg', 'ชาเขียว': 'Green Tea.jpg', 'เลมอนโซดา': 'Lemon Soda.jpg',
    'นมชมพูสตรอว์เบอร์รี่': 'Pink Milk.jpg', 'บลูเบอร์รี่โซดา': 'Blueberry Soda.jpg', 'แดงโซดา': 'Red Soda.jpg', 'สตรอว์เบอร์รี่โซดา': 'Red Soda.jpg'
  };
  const ICON_CUP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6h12l-1.5 13h-9L6 6z"/><path d="M5 6h14"/><path d="M9 10h6"/></svg>';
  const ICON_CAKE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8"/><path d="M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1"/><path d="M2 21h20"/><path d="M12 8v3"/></svg>';

  /* ---------- ตัวช่วย ---------- */
  function productImageUrl(item) {
    const name = String((item && item.name) || '').trim();
    let f = nameToFile[name] || '';
    if (!f && item && item.image) f = String(item.image).split('/').pop();
    if (!f) { for (const [k, v] of Object.entries(nameToFile)) { if (name.includes(k)) { f = v; break; } } }
    return f && assetFiles.includes(f) ? encodeURI('../assets/' + f) : '';
  }
  function uid() { return 'b' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function mk(tag, cls) { const e = document.createElement(tag); if (cls) e.className = cls; return e; }
  function num(v, d) { const n = Number(v); return isFinite(n) && v !== '' && v != null ? n : d; }
  const U = (n) => `calc(var(--u) * ${num(n, 0)})`;
  function safeColor(c, d) {
    c = String(c == null ? '' : c).trim();
    return (/^#[0-9a-fA-F]{3,8}$/.test(c) || /^rgba?\([\d\s.,%]+\)$/.test(c)) ? c : d;
  }
  function rgba(c, a) {
    let h = safeColor(c, '#000000');
    if (h[0] !== '#') return h;
    h = h.slice(1);
    if (h.length === 3) h = h.split('').map(x => x + x).join('');
    const n = parseInt(h.slice(0, 6), 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  }
  function hex6(c, d) { c = safeColor(c, d); if (c[0] !== '#') return d.replace('#', ''); c = c.slice(1); if (c.length === 3) c = c.split('').map(x => x + x).join(''); return c.slice(0, 6); }
  const jc = (a) => a === 'center' ? 'center' : (a === 'right' ? 'flex-end' : 'flex-start');
  const ai = (v) => v === 'top' ? 'flex-start' : (v === 'bottom' ? 'flex-end' : 'center');
  const cssUrl = (s) => String(s).replace(/["\\\n\r]/g, '');

  /* ---------- ค่าเริ่มต้นของบล็อก ---------- */
  function newBlock(type, ctx) {
    const ar = (ctx && ctx.ar) || 16 / 9;
    const sq = (w) => Math.round(w * ar * 10) / 10; // สูง % ให้เป็นจัตุรัส
    const base = { id: uid(), type, opacity: 100 };
    switch (type) {
      case 'text': return { ...base, x: 30, y: 40, w: 40, h: 14, text: 'ข้อความใหม่', size: 3.5, color: '#FFFFFF', weight: 600, align: 'center', valign: 'middle', font: 'prompt', tshadow: 'none' };
      case 'logo': return { ...base, x: 3, y: 4, w: 20, h: 16, size: 4, color: '#FFFFFF' };
      case 'image': return { ...base, x: 30, y: 25, w: 30, h: 45, src: '', fit: 'cover', radius: 1.2 };
      case 'video': { const v = ((ctx && ctx.videos) || [])[0]; return { ...base, x: 62, y: 20, w: 34, h: 40, videoId: v ? v.id : '', radius: 1.2, vfit: 'cover' }; }
      case 'menu': { const ids = ((ctx && ctx.products) || []).slice(0, 6).map(p => p.id);
        return { ...base, x: 4, y: 24, w: 54, h: 62, title: 'เมนูแนะนำ', titleColor: '#F6D9A8', textColor: '#FFFFFF', priceColor: '#F6D9A8', cell: 'dark', showPrice: true, items: ids, layout: 'grid' }; }
      case 'shape': return { ...base, x: 35, y: 30, w: 30, h: 30, color: '#FFFFFF', color2: '#FFD27A', fgrad: false, angle: 135, opacity: 15, radius: 1.5 };
      case 'sticker': return { ...base, x: 44, y: 30, w: 12, h: sq(12), emoji: 'starline' };
      case 'badge': return { ...base, x: 40, y: 25, w: 18, h: sq(18), kind: 'burst', text: 'SALE', size: 3.2, color: '#FFFFFF', fill: '#E11D48', fill2: '#F97316', fgrad: false, sw: 0, sc: '#FFFFFF', font: 'anton', weight: 700, align: 'center', valign: 'middle' };
      case 'clock': return { ...base, x: 70, y: 3, w: 27, h: 12, mode: 'both', size: 4, color: '#FFFFFF', font: 'prompt', weight: 600, align: 'right', seconds: false, h24: true, lang: 'th', tshadow: 'soft' };
      case 'ticker': return { ...base, x: 0, y: 90, w: 100, h: 8, text: 'ยินดีต้อนรับ • โปรโมชันพิเศษวันนี้ • ขอบคุณที่มาอุดหนุน', size: 3, color: '#FFFFFF', bg: '#B91C1C', speed: 4, font: 'prompt', weight: 600, dir: 'left' };
      case 'countdown': { const d = new Date(Date.now() + 3 * 86400000); const p = (n) => String(n).padStart(2, '0');
        return { ...base, x: 55, y: 62, w: 42, h: 24, target: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`, label: 'โปรโมชันหมดเวลาใน', endText: 'หมดเวลาแล้ว', size: 4, color: '#FFFFFF', boxColor: '#B91C1C', font: 'kanit' }; }
      case 'slideshow': return { ...base, x: 30, y: 22, w: 36, h: 52, images: [], interval: 4, trans: 'fade', fit: 'cover', radius: 1.2 };
      case 'qr': return { ...base, x: 84, y: 66, w: 12, h: sq(12), data: '', fg: '#000000', bg: '#FFFFFF', pad: 0.8, label: '', radius: 0.8 };
      case 'heading': return { ...base, x: 25, y: 40, w: 50, h: 7, text: 'หัวข้อของคุณ', hstyle: 'both', color: '#FFFFFF', lc: '#F2C98A', th: 0.25, size: 2.6, font: 'mitr', ls: 0, align: 'left' };
      case 'card': return { ...base, x: 30, y: 30, w: 38, h: 28, title: 'โปรวันนี้', text: 'รายละเอียดโปรโมชัน\nเพิ่มได้หลายบรรทัด', bg: '#000000', bgOp: 45, color: '#FFFFFF', tcolor: '#F2C98A', acc: '#F2C98A', accSide: 'left', cbc: '#F2C98A', cbw: 0.15, radius: 1.4, size: 2, font: 'prompt', align: 'left', shadow: true };
      case 'glass': return { ...base, x: 20, y: 25, w: 60, h: 50, tint: '#FFFFFF', tintOp: 14, blur: 8, radius: 2, gbc: '#FFFFFF', gbcOp: 40, gbw: 0.12, shadow: true };
      case 'glow': return { ...base, x: 25, y: 20, w: 50, h: 60, color: '#FFB347', op: 55, hard: 0, shape: 'ellipse', blend: true, pulse: false, speed: 1 };
      case 'arrow': return { ...base, x: 40, y: 40, w: 16, h: 16, astyle: 'curve', color: '#FFE600', th: 1.2, head: 'arrow', dash: false };
      case 'hang': return { ...base, x: 35, y: 10, w: 30, h: 36, text: 'วันนี้มีอะไร\nอร่อยบ้าง', board: '#B9803F', color: '#FFF6E5', rope: '#6B4A25', size: 2.6, font: 'itim', align: 'center', radius: 1, grain: true };
      case 'curve': return { ...base, x: 25, y: 10, w: 50, h: 24, text: ((ctx && ctx.store && (ctx.store.brandMain || ctx.store.name)) || 'YOUR CAFE').toUpperCase(), bend: 50, fs: 30, color: '#F2C98A', oc: '', ow: 1, font: 'mitr', ls: 1, weight: 700 };
      case 'banner': return { ...base, x: 30, y: 40, w: 40, h: 12, text: 'เมนูแนะนำ', fill: '#B5446E', color: '#FFFFFF', size: 3, font: 'mitr', ls: 0 };
      case 'steamcup': return { ...base, x: 42, y: 30, w: 14, h: 25, cup: '#FFFFFF', coffee: '#6B3F1D', steam: '#FFFFFF', speed: 1 };
      case 'seal': return { ...base, x: 70, y: 30, w: 18, h: sq(18), text: 'FRESH ROASTED • HAND MADE', orn: 'bean', fill: '#2B170D', color: '#F2C98A', font: 'prompt', spin: true };
      case 'note': return { ...base, x: 60, y: 30, w: 24, h: 28, text: 'เมนูพิเศษวันนี้\nลาเต้เย็น 65.-\nเค้กชิ้นละ 59.-', paper: '#FFE680', color: '#4A3B12', size: 2.2, font: 'itim', align: 'center', tape: true, rot: 3 };
      case 'band': return { ...base, x: 0, y: 90, w: 100, h: 8, orn: 'bean', orn2: 'beans', gap: 0.6, speed: 3, scroll: true };
      case 'pricetable': return { ...base, x: 4, y: 20, w: 44, h: 36, title: 'Boba tea', cols: 'S|M|L', rows: 'Boba milk tea|50|60|70\nBoba mocha tea|55|65|75\nBoba chocolate tea|65|75|85\nBoba cream cheese tea|75|85|95', color: '#3A2415', acc: '#C2410C', priceColor: '#3A2415', size: 1.9, dots: true, rowLine: false, font: 'kanit' };
      case 'wave': return { ...base, x: 0, y: 0, w: 100, h: 20, fill: '#F5A343', wstyle: 'drip', pos: 'top', shadow: true };
      case 'menulist': return { ...base, x: 6, y: 25, w: 40, h: 60, items: ((ctx && ctx.products) || []).slice(0, 7).map(p => p.id), lang: 'both', cols: 1, style: 'dots', nameSize: 1.8, subRatio: 0.62, color: '#FFFFFF', subColor: '#CFC6B8', priceColor: '#D9B26A', lineColor: '#FFFFFF', lineOp: 35, font: 'montserrat', priceFont: 'montserrat', caps: false, thumb: false, showPrice: true, spread: true };
      case 'title': return { ...base, x: 6, y: 6, w: 40, h: 20, eyebrow: 'SPECIALTY COFFEE', text: 'Our Menu', sub: 'Freshly crafted every day', size: 5, font: 'playfair', color: '#FFFFFF', accent: '#D9B26A', line: 'dual', align: 'left', subColor: '#E8DCC8', subSize: 1.6 };
      case 'infobar': return { ...base, x: 0, y: 93, w: 100, h: 7, text: 'OPEN DAILY 08:00 – 22:00 | FREE WI-FI | THANK YOU FOR VISITING', size: 1.1, font: 'montserrat', color: '#FFFFFF', bg: '#000000', bgOp: 55, accent: '#D9B26A' };
      case 'photo': return { ...base, x: 30, y: 20, w: 22, h: 40, pid: ((ctx && ctx.products && ctx.products[0]) || {}).id || '', label: 'bottom', radius: 1.8, bg: '#FFFFFF', barColor: '#FFFFFF', barOp: 95, color: '#2B1B10', priceColor: '#C2410C', nameSize: 1.6, font: 'kanit', showPrice: true, pshadow: true, pbadge: 'none', pbColor: '#E11D48', pbText: '#FFFFFF', pbpos: 'tr', anim: '' };
      case 'shelf': return { ...base, x: 4, y: 48, w: 92, h: 46, items: ((ctx && ctx.products) || []).slice(0, 4).map(p => p.id), plate: 'disc', plateColor: '#FFFFFF', plateColor2: '#D9D2C5', plank: true, plankColor: '#8A5A33', tilt: -4, showPrice: true, nameSize: 1.6, color: '#FFFFFF', priceColor: '#FFD27A', font: 'kanit' };
      case 'combo': return { ...base, x: 5, y: 18, w: 28, h: 62, title: 'คอมโบ A', text: 'กาแฟร้อน 1 แก้ว\nเค้กชิ้นโปรด 1 ชิ้น\nน้ำเปล่า 1 ขวด', price: '฿129', oldPrice: '฿159', save: 'ประหยัด 30.-', tag: '', pid: '', bg: '#FFFFFF', color: '#2B1B10', acc: '#C8924B', headColor: '#FFFFFF', priceColor: '#C2410C', size: 2.4, radius: 2, font: 'mitr' };
      case 'pricetag': return { ...base, x: 40, y: 30, w: 22, h: 22, label: 'เมนูแนะนำ', price: '฿59', unit: '/ แก้ว', shape: 'tag', fill: '#E11D48', color: '#FFFFFF', font: 'mitr', anim: '' };
      case 'tabs': return { ...base, x: 4, y: 3, w: 60, h: 7, text: 'กาแฟ|ชา|เบเกอรี่|น้ำผลไม้', style: 'pill', acc: '#C8924B', color: '#FFFFFF', actColor: '#2B1B10', size: 2, auto: true, interval: 4, active: 0, font: 'kanit', align: 'left' };
      case 'legend': return { ...base, x: 4, y: 91, w: 70, h: 6, text: '🌶 เผ็ด|🌱 มังสวิรัติ|⭐ ขายดี|🆕 เมนูใหม่|🥜 มีถั่ว', color: '#FFFFFF', chip: '#FFFFFF', chipOp: 14, size: 1.5, font: 'kanit', align: 'left' };
      case 'hero': return { ...base, x: 30, y: 15, w: 34, h: 66, pid: ((ctx && ctx.products && ctx.products[0]) || {}).id || '', hlay: 'v', plate: 'disc', plateColor: '#FFFFFF', plateColor2: '#D9D2C5', fit: 'contain', pscale: 1, tilt: -5, showPrice: true, pbadge: 'burst', pbColor: '#E11D48', pbText: '#FFFFFF', pbpos: 'tr', pbSize: 2.2, name: '', desc: '', cal: '', tag: '', nameSize: 2.4, color: '#FFFFFF', font: 'mitr', anim: '', shine: 'ltr', shineEvery: 8, shineDelay: 1.5 };
      case 'stars': return { ...base, x: 30, y: 40, w: 40, h: 7, rating: 4.9, size: 3, color: '#FFC107', label: 'รีวิวจากลูกค้า', tcolor: '#FFFFFF', font: 'prompt', align: 'left' };
      case 'frame': return { ...base, x: 1.5, y: 2.5, w: 97, h: 95, fstyle: 'double', fc: '#F2C98A', fw: 0.35, fr: 1.5, flen: 5, fill: '#000000', fillOp: 0 };
      case 'divider': return { ...base, x: 20, y: 40, w: 60, h: 7, dstyle: 'ornament', orn: 'bean', color: '#F2C98A', th: 0.3 };
      case 'chalk': return { ...base, x: 62, y: 25, w: 32, h: 40, text: 'เมนูแนะนำวันนี้\nลาเต้เย็น 65.-\nมัทฉะลาเต้ 85.-\nขนมปังเนยสด 45.-', size: 2.2, font: 'itim', color: '#F5F1E4', board: '#27382E', wood: '#A9743A', fw: 0.9, align: 'center', head: true };
      case 'wifi': return { ...base, x: 62, y: 66, w: 34, h: 20, label: 'FREE WI-FI', ssid: ((ctx && ctx.store && (ctx.store.brandMain || ctx.store.name)) || 'MyCafe').replace(/[^A-Za-z0-9_-]/g, '') || 'MyCafe', pass: '12345678', bg: '#FFFFFF', bgOp: 92, color: '#3B2A1E', accent: '#2F6BFF', size: 1.6, qr: false, radius: 1.2 };
      case 'hours': return { ...base, x: 58, y: 22, w: 38, h: 40, title: 'เวลาเปิด-ปิด', open: '08:00', close: '20:00', note: '', live: true, color: '#FFFFFF', accent: '#F2C98A', bg: '#000000', bgOp: 30, size: 1.9, radius: 1.2 };
      default: return base;
    }
  }
  function makeBadge(i, ctx) {
    const p = BADGE_PRESETS[i]; const b = newBlock('badge', ctx);
    return { ...b, ...p.o };
  }

  /* ---------- แบบสำเร็จรูปทั้งหน้า ---------- */
  function presetStateBase(id, ctx) {
    const nb = (t, o) => ({ ...newBlock(t, ctx), ...o });
    const prods = ((ctx && ctx.products) || []);
    const firstIds = (n, type) => prods.filter(p => !type || p.type === type).slice(0, n).map(p => p.id);
    const hasVid = ((ctx && ctx.videos) || []).length > 0;
    if (id === 'promo') {
      return { kind: 'free-canvas', v: 2,
        bg: { type: 'gradient', color: '#FF512F', color2: '#DD2476', angle: 135, animate: true, pattern: 'rays', patColor: '#FFFFFF', patOp: 10, patSize: 6, patSpin: true, vig: 35 },
        blocks: [
          nb('text', { x: 4, y: 3, w: 52, h: 38, text: 'ลดใหญ่\nสุดคุ้ม!!', size: 8.5, font: 'chonburi', color: '#FFE600', oc: '#7A0F2E', ow: 0.3, tshadow: 'hard', tsc: '#4A0A1D', align: 'left', lh: 1.2, anim: 'popIn', animSpeed: 0.9 }),
          nb('badge', { x: 66, y: 6, w: 28, h: 50, kind: 'burst', text: 'ลด\n30%', fill: '#FFE600', color: '#D90429', font: 'chonburi', size: 5.2, anim: 'pulse', animSpeed: 1.1, rot: 10, fx: 'soft' }),
          nb('text', { x: 4, y: 38, w: 55, h: 10, text: 'ทุกเมนูเครื่องดื่ม วันนี้ - สิ้นเดือน', size: 3.2, color: '#FFFFFF', align: 'left', font: 'mitr', tshadow: 'soft' }),
          nb('menu', { x: 4, y: 52, w: 54, h: 34, title: '', items: firstIds(4, 'drink'), cell: 'light', textColor: '#FFFFFF', priceColor: '#FFE600' }),
          nb('countdown', { x: 62, y: 58, w: 34, h: 24, size: 3.2, boxColor: '#4A0A1D', label: 'โปรโมชันหมดเวลาใน' }),
          nb('sticker', { x: 57, y: 4, w: 8, h: Math.round(8 * ((ctx && ctx.ar) || 16 / 9) * 10) / 10, emoji: 'starline', anim: 'bounce', animSpeed: 1 }),
          nb('sticker', { x: 52, y: 40, w: 9, h: Math.round(9 * ((ctx && ctx.ar) || 16 / 9) * 10) / 10, emoji: 'latte', anim: 'float', animSpeed: 2.4, rot: -12 }),
          nb('ticker', { text: 'ลดใหญ่ประจำเดือน • 1 แถม 1 ทุกวันพุธ • สั่งก่อนหมด • ขอบคุณที่มาอุดหนุน', bg: '#4A0A1D' })
        ] };
    }
    if (id === 'welcome') {
      return { kind: 'free-canvas', v: 2,
        bg: { type: 'gradient', color: '#0F2027', color2: '#2C5364', angle: 160, pattern: 'dots', patColor: '#FFFFFF', patOp: 8, patSize: 3, vig: 40 },
        blocks: [
          nb('logo', { x: 4, y: 5, w: 18, h: 14 }),
          nb('clock', { x: 66, y: 4, w: 30, h: 16 }),
          nb('text', { x: 8, y: 30, w: 84, h: 20, text: 'ยินดีต้อนรับ', size: 11, font: 'mitr', color: '#F6D9A8', tshadow: 'soft', anim: 'fadeIn', animSpeed: 1.2 }),
          nb('text', { x: 15, y: 52, w: 70, h: 10, text: 'Welcome • สั่งได้ที่เคาน์เตอร์ ได้เลยค่ะ', size: 3.2, font: 'prompt', weight: 400, color: '#FFFFFF' }),
          nb('sticker', { x: 8, y: 66, w: 9, h: Math.round(9 * ((ctx && ctx.ar) || 16 / 9) * 10) / 10, emoji: 'latte', anim: 'float', animSpeed: 2.6 }),
          nb('sticker', { x: 83, y: 66, w: 9, h: Math.round(9 * ((ctx && ctx.ar) || 16 / 9) * 10) / 10, emoji: 'cupcake', anim: 'float', animSpeed: 3, animDelay: 0.6 }),
          nb('ticker', { bg: '#0B3C49' })
        ] };
    }

    const ar = (ctx && ctx.ar) || 16 / 9, sqr = (w) => Math.round(w * ar * 10) / 10;
    if (id === 'coffee') {
      return { kind: 'free-canvas', v: 2,
        bg: { type: 'gradient', color: '#2B170D', color2: '#0F0704', angle: 160, pattern: 'dots', patColor: '#F2C98A', patOp: 5, patSize: 2.5, vig: 45, fx: 'beans', fxCount: 9, fxSize: 3, fxSpeed: 2, fxOp: 35 },
        blocks: [
          nb('frame', { x: 1.2, y: 2.1, w: 97.6, h: 95.8, fstyle: 'double', fc: '#C8924B', fw: 0.3, fr: 1.5 }),
          nb('logo', { x: 4, y: 5, w: 16, h: 11 }),
          nb('text', { x: 22, y: 3.5, w: 56, h: 17, text: 'COFFEE MENU', size: 7, font: 'bebas', color: '#F2C98A', ls: 0.4, tshadow: 'soft', anim: 'fadeIn', animSpeed: 1.2 }),
          nb('text', { x: 22, y: 19, w: 56, h: 6, text: 'FRESHLY ROASTED • เมล็ดคั่วสดทุกวัน', size: 1.9, font: 'prompt', weight: 400, color: '#E8D2B5', ls: 0.2 }),
          nb('clock', { x: 76, y: 5, w: 19, h: 12, size: 2.6, color: '#F2C98A' }),
          nb('divider', { x: 33, y: 26, w: 30, h: 5, dstyle: 'ornament', orn: 'bean', color: '#C8924B' }),
          nb('menu', { x: 4.5, y: 33, w: 57, h: 55, title: 'กาแฟและเครื่องดื่ม', items: firstIds(6, 'drink'), cell: 'dark', titleColor: '#F2C98A', priceColor: '#F2C98A' }),
          nb('chalk', { x: 65, y: 26, w: 30.5, h: 31, text: 'เมนูแนะนำวันนี้\nสั่ง 2 แก้ว ลด 10.-\nเพิ่มช็อตกาแฟ +15.-\nถามบาริสต้าได้เลย', size: 1.9, align: 'center', rot: 1.5 }),
          nb('wifi', { x: 65, y: 58.5, w: 30.5, h: 16, size: 1.4, accent: '#B4651F', ssid: ((ctx && ctx.store && (ctx.store.brandMain || ctx.store.name)) || 'MyCafe').replace(/[^A-Za-z0-9_-]/g, '') || 'MyCafe', pass: '12345678' }),
          nb('sticker', { x: 66, y: 76, w: 6.5, h: sqr(6.5), emoji: 'moka', anim: 'float', animSpeed: 2.6 }),
          nb('sticker', { x: 76, y: 76, w: 6.5, h: sqr(6.5), emoji: 'press', anim: 'float', animSpeed: 3, animDelay: 0.5 }),
          nb('sticker', { x: 86, y: 76, w: 6.5, h: sqr(6.5), emoji: 'bag', anim: 'float', animSpeed: 2.8, animDelay: 1 }),
          nb('ticker', { x: 2.4, y: 89, w: 95.2, h: 6, size: 1.8, bg: '#1A0E07', color: '#F2C98A', text: 'เปิดทุกวัน 08:00–20:00 • กาแฟสดคั่วเอง • Free Wi-Fi • ขอบคุณที่มาอุดหนุน' })
        ] };
    }
    if (id === 'dessert') {
      const bake = firstIds(8, 'bakery');
      return { kind: 'free-canvas', v: 2,
        bg: { type: 'gradient', color: '#FFF3E8', color2: '#FAD2DE', angle: 160, pattern: 'dots', patColor: '#E88AA8', patOp: 10, patSize: 3, vig: 10, fx: 'hearts', fxCount: 10, fxSize: 2.6, fxSpeed: 2.5, fxOp: 55 },
        blocks: [
          nb('frame', { x: 1.2, y: 2.1, w: 97.6, h: 95.8, fstyle: 'stitch', fc: '#D9628B', fw: 0.25, fr: 2 }),
          nb('text', { x: 6, y: 4, w: 56, h: 16, text: 'DESSERT MENU', size: 5.2, font: 'lobster', color: '#B5446E', align: 'left', tshadow: 'hard', tsc: '#FFFFFF', anim: 'fadeIn', animSpeed: 1.2 }),
          nb('text', { x: 6.5, y: 20, w: 50, h: 6, text: 'ขนมอบสดใหม่ทุกวัน • หวานละมุน', size: 2, font: 'prompt', weight: 500, color: '#8A4B63', align: 'left' }),
          nb('divider', { x: 6.5, y: 27, w: 30, h: 4, dstyle: 'wave', color: '#E88AA8', th: 0.35 }),
          nb('shape', { x: 4, y: 32, w: 58, h: 57, color: '#FFFFFF', opacity: 72, radius: 2.5 }),
          nb('menu', { x: 5, y: 33, w: 56, h: 55, title: 'เบเกอรี่และของหวาน', items: bake.concat(firstIds(8).filter(i => !bake.includes(i))).slice(0, 8), cell: 'none', titleColor: '#B5446E', textColor: '#6B2D45', priceColor: '#C2410C' }),
          nb('hours', { x: 66, y: 8, w: 29, h: 36, color: '#6B2D45', accent: '#B5446E', bg: '#FFFFFF', bgOp: 75, size: 2 }),
          nb('badge', { x: 70, y: 47, w: 24, h: 12, kind: 'bubble', text: 'อร่อยมาก!', fill: '#B5446E', color: '#FFFFFF', font: 'chonburi', size: 2.6, rot: -4, anim: 'wiggle', animSpeed: 2.4 }),
          nb('sticker', { x: 66, y: 62, w: 9, h: sqr(9), emoji: 'cupcake', anim: 'float', animSpeed: 2.6 }),
          nb('sticker', { x: 77, y: 64, w: 9, h: sqr(9), emoji: 'donut', anim: 'float', animSpeed: 3, animDelay: 0.5 }),
          nb('sticker', { x: 87, y: 62, w: 8, h: sqr(8), emoji: 'macaron', anim: 'float', animSpeed: 2.8, animDelay: 1 }),
          nb('ticker', { x: 2.4, y: 89, w: 95.2, h: 6, size: 1.8, bg: '#B5446E', color: '#FFFFFF', text: 'ขนมอบใหม่ทุกวัน • สั่งเค้กวันเกิดล่วงหน้า 1 วัน • ขอบคุณที่มาอุดหนุน' })
        ] };
    }
    if (id === 'menuvideo') return defaultState(ctx);
    // เมนูบอร์ดแบบบรรทัด
    return { kind: 'free-canvas', v: 2,
      bg: { type: 'color', color: '#1B1B1B', pattern: 'stripes', patColor: '#FFFFFF', patOp: 4, patSize: 3, vig: 30 },
      blocks: [
        nb('text', { x: 4, y: 4, w: 60, h: 12, text: 'MENU', size: 8, font: 'bebas', color: '#FFD27A', align: 'left', ls: 0.4, tshadow: 'none' }),
        nb('shape', { x: 4, y: 17, w: 20, h: 1, color: '#FFD27A', opacity: 100, radius: 0.4 }),
        nb('menu', { x: 4, y: 22, w: 44, h: 68, title: 'เครื่องดื่ม', layout: 'list', items: firstIds(8, 'drink'), cell: 'none', priceColor: '#FFD27A', titleFont: 'pattaya' }),
        nb('menu', { x: 52, y: 22, w: 44, h: 40, title: 'เบเกอรี่', layout: 'list', items: firstIds(5, 'bakery'), cell: 'none', priceColor: '#FFD27A', titleFont: 'pattaya' }),
        nb('badge', { x: 76, y: 66, w: 20, h: Math.round(20 * ((ctx && ctx.ar) || 16 / 9) * 10) / 10 * 0.9, kind: 'tag', text: 'แนะนำ!', fill: '#FFD27A', color: '#5A2D0C', font: 'chonburi', size: 2.8, rot: -6 })
      ] };
  }
  const PRESETS = [
    { id: 'promo', name: 'โปรโมชันบิลบอร์ด', desc: 'พาดหัวใหญ่ + ป้ายลด + นับถอยหลัง + ข้อความวิ่ง' },
    { id: 'welcome', name: 'ต้อนรับ + นาฬิกา', desc: 'โลโก้ นาฬิกา ข้อความต้อนรับ ข้อความวิ่ง' },
    { id: 'menuboard', name: 'เมนูบอร์ดแบบบรรทัด', desc: 'รายการเมนูพร้อมราคา สไตล์เมนูร้านอาหาร' },
    { id: 'menuvideo', name: 'เมนู + วิดีโอ', desc: 'โลโก้ เมนูช่อง วิดีโอ ข้อความท้าย' },
    { id: 'coffee', name: 'Coffee Menu (โทนเข้ม)', desc: 'กรอบทอง เมล็ดกาแฟลอย ป้ายชอล์ก Wi-Fi' },
    { id: 'dessert', name: 'Dessert Menu (โทนหวาน)', desc: 'พาสเทล หัวใจลอย เวลาเปิด-ปิด สติกเกอร์ขนม' }
  ];
  /* ---------- เทมเพลตสำเร็จรูป (แสดงในหน้าเลือกเทมเพลต) ---------- */
  const TEMPLATES = [
    { id: 'pr-noir', preset: 'pr-noir', name: 'Noir Espresso', desc: 'คาเฟ่พรีเมียมโทนเข้ม รูปคาเฟ่เบลอ เส้นทอง ชื่ออังกฤษเด่น + ไทยตัวเล็ก', tools: ['หัวข้อมืออาชีพ', 'รายการเมนูพรีเมียม', 'โชว์สินค้า', 'แถบข้อมูลร้าน'] },
    { id: 'pr-ivory', preset: 'pr-ivory', name: 'Ivory Marble', desc: 'หินอ่อนสว่าง ตัวอักษรหรูแบบ Cormorant เส้นบางสีทอง สองคอลัมน์สมมาตร', tools: ['พื้นหินอ่อน', 'เส้นคั่น', 'โชว์สินค้า'] },
    { id: 'pr-grid', preset: 'pr-grid', name: 'Signature Grid', desc: 'การ์ดรูป 6 ช่องบนพื้นดำเรียบ ชื่ออังกฤษ ราคา และชื่อไทยซ้อนบนรูป', tools: ['การ์ดรูปสินค้า', 'หัวข้อมืออาชีพ'] },
    { id: 'pr-bistro', preset: 'pr-bistro', name: 'Green Bistro', desc: 'เขียวเข้มตัดทองเหลือง กรอบมุมคลาสสิก หัวข้อกลาง รายการสองข้างและสินค้าเด่นตรงกลาง', tools: ['กรอบมุม', 'รายการเมนูพรีเมียม', 'โชว์สินค้า'] },
    { id: 'pr-sunrise', preset: 'pr-sunrise', name: 'Sunrise Brunch', desc: 'โทนครีมส้มสดใส รูปใหญ่ซ้ายเต็มความสูง หัวข้อและรายการสองคอลัมน์ขวา', tools: ['การ์ดรูปสินค้า', 'รายการเมนูพรีเมียม'] },
    { id: 'pr-burger', preset: 'pr-burger', name: 'Burger & Co.', desc: 'ร้านเบอร์เกอร์/ฟาสต์ฟู้ด พื้นดำเน้นแดง-เหลือง คอมโบ 3 ชุด รายการด้านขวา', tools: ['โชว์สินค้า', 'รายการเมนูพรีเมียม', 'แถบข้อมูลร้าน'] },
    { id: 'pr-matcha', preset: 'pr-matcha', name: 'Matcha Atelier', desc: 'เขียวซาจอ่อนมินิมอล สินค้าเด่นในวงแหวนเขียว รายการสองคอลัมน์เส้นบาง', tools: ['โชว์สินค้า', 'รายการเมนูพรีเมียม'] },
    { id: 'pr-thai', preset: 'pr-thai', name: 'Thai Kitchen', desc: 'ครัวไทยโทนมาร์ูนทอง รูปตลาดกลางคืนเบลอ 3 การ์ดรูปเด่น พร้อมรายการสองชื่อ', tools: ['การ์ดรูปสินค้า', 'รายการเมนูพรีเมียม'] },
    { id: 'pr-boba', preset: 'pr-boba', name: 'Boba Bar', desc: 'พาสเทลชมพู-พีช สินค้าเด่น 4 แก้ววงกลม และรายการแถวล่าง 3 คอลัมน์', tools: ['โชว์สินค้า', 'รายการเมนูพรีเมียม'] },
    { id: 'pr-craft', preset: 'pr-craft', name: 'Craft Board', desc: 'ป้ายดำมินิมอลบนผนังคาเฟ่เบลอ ตัวอักษรแคบเว้นวรรค 3 คอลัมน์ กรอบรูปสินค้า', tools: ['รายการเมนูพรีเมียม', 'การ์ดรูปสินค้า'] },
    { id: 'pr-rose', preset: 'pr-rose', name: 'Pâtisserie Rose', desc: 'โทนชมพูครีมหินอ่อน รูปสูงด้านซ้าย หัวข้อ Bodoni รายการสองคอลัมน์เส้นบาง', tools: ['การ์ดรูปสินค้า', 'หัวข้อมืออาชีพ'] },
    { id: 'pr-split', preset: 'pr-split', name: 'Photo & Menu Split', desc: 'รูปเต็มความสูงซ้ายซ้อนชื่อร้าน เมนูพื้นดำสองคอลัมน์มีเลขลำดับ', tools: ['การ์ดรูปสินค้า', 'รายการเมนูพรีเมียม'] },
    { hidden: true, id: 'rf-boba', preset: 'rf-boba', name: 'Boba Promo (ซื้อ 1 แถม 1)', desc: 'พื้นครีมขอบส้มหยดน้ำเชื่อม ป้ายโปรใหญ่ รูปสินค้ากลมวงแหวนส้ม QR และเวลาเปิดร้าน', tools: ['คลื่นขอบ', 'ป้ายระเบิด', 'QR', 'โชว์สินค้า'] },
    { hidden: true, id: 'rf-coffee', preset: 'rf-coffee', name: 'Coffee Cream Menu', desc: 'การ์ดรายการกาแฟโทนครีมซ้าย และการ์ดรูปสินค้ามุมโค้ง 4 ช่องขวา', tools: ['การ์ดรูปสินค้า', 'เมนูรายการ', 'พื้นผ้าลินิน'] },
    { hidden: true, id: 'rf-kfc', preset: 'rf-kfc', name: 'Lightbox 3 Panels', desc: 'ป้ายไฟ 3 แผงพื้นขาว หัวข้อแถบแดง สินค้าเด่นวงแหวน และรายการราคาด้านล่าง', tools: ['โชว์สินค้า', 'เมนูรายการ', 'แสงสะท้อน'] },
    { hidden: true, id: 'rf-burger', preset: 'rf-burger', name: 'Chalk Burger Board', desc: 'กระดานดำกรอบขาว หัวข้อใหญ่กลางจอ รายการซ้าย-ขวา และแถวรูปสินค้ากลมด้านล่าง', tools: ['กระดานดำ', 'ชั้นวางสินค้า', 'โชว์สินค้า'] },
    { hidden: true, id: 'rf-combo', preset: 'rf-combo', name: 'Make it a Combo', desc: 'กรอบเหลืองบนพื้นดำ ชุดคอมโบสองแถว รายการท็อปปิ้ง และการ์ดรูปด้านล่าง', tools: ['ชั้นวางสินค้า', 'การ์ดรูปสินค้า', 'กรอบ'] },
    { hidden: true, id: 'rf-orange', preset: 'rf-orange', name: 'Photo Grid (เหลือง-ส้ม)', desc: 'พื้นเหลืองส้มเต็มไปด้วยการ์ดรูปสินค้า รูปใหญ่ซ้าย ตารางรูปขวา และแถวรูปล่าง', tools: ['การ์ดรูปสินค้า', 'ลายจุด'] },
    { hidden: true, id: 'rf-craft', preset: 'rf-craft', name: 'Craft Wall Board', desc: 'ป้ายดำมินิมอลบนผนังคาเฟ่เบลอ 3 คอลัมน์ พร้อมกรอบรูปสินค้า', tools: ['พื้นหลังรูปเบลอ', 'เมนูรายการ', 'การ์ดรูปสินค้า'] },
    { hidden: true, id: 'rf-bake', preset: 'rf-bake', name: 'Bakery Showcase', desc: 'รูปเบเกอรี่เบลอเต็มจอ แผงครีมซ้ายมีการ์ดสินค้า ป้ายส่วนลดมุมขวา แถบโปรด้านล่าง', tools: ['คลื่นขอบ', 'การ์ดรูปสินค้า', 'ป้ายระเบิด'] },
    { hidden: true, id: 'cf-collage', preset: 'cf-collage', name: 'Fast Food Collage', desc: 'พื้นส้ม-เหลืองแบบร้านฟาสต์ฟู้ด ช่องรูปสินค้าเรียงเป็นแผง มีป้ายราคาติดทุกช่อง (ตามตัวอย่างบอร์ดไก่ทอด/เบอร์เกอร์)', tools: ['โชว์สินค้า', 'ป้ายราคา', 'ข้อความวิ่ง'] },
    { hidden: true, id: 'cf-creamcafe', preset: 'cf-creamcafe', name: 'Cream Coffee Menu', desc: 'ครีมอบอุ่น แผงรายการกาแฟกรอบทองด้านซ้าย รูปสินค้าบนจานรองในช่องสีพีชด้านขวา', tools: ['กรอบลายหรู', 'เมนูรายการ', 'จานรอง'] },
    { hidden: true, id: 'cf-chalkburger', preset: 'cf-chalkburger', name: 'Chalkboard Burger', desc: 'กระดานดำชอล์กแบ่ง 3 คอลัมน์ ชื่อเมนูใหญ่กลางจอ และแถวเครื่องดื่มด้านล่าง', tools: ['กระดานดำ', 'หัวข้อหมวด', 'ชั้นวางสินค้า'] },
    { hidden: true, id: 'cf-craftboard', preset: 'cf-craftboard', name: 'Craft Wall Board', desc: 'กระดานดำบนผนังอิฐ 3 คอลัมน์ ตัวอักษรเรียบๆ แบบคาเฟ่สมัยใหม่ มีรูปเด่นด้านล่าง', tools: ['ผนังอิฐ', 'เมนูรายการ', 'โชว์สินค้า'] },
    { hidden: true, id: 'cf-boba', preset: 'cf-boba', name: 'Boba Promo', desc: 'พื้นครีมขอบหยดสีส้ม ป้ายโปรใหญ่ รูปสินค้าคู่ QR และเวลาเปิด-ปิด', tools: ['แถบหยดน้ำ', 'ป้ายระเบิด', 'QR Code', 'เวลาเปิด-ปิด'] },
    { hidden: true, id: 'cf-bobatable', preset: 'cf-bobatable', name: 'Size Price Table', desc: 'ตารางราคาแยกขนาด S / M / L เส้นจุดไข่ปลา พร้อมรูปสินค้าเด่น', tools: ['ตารางราคาหลายขนาด', 'แถบหยดน้ำ', 'โชว์สินค้า'] },
    { hidden: true, id: 'cf-kfcduo', preset: 'cf-kfcduo', name: 'Double Outdoor Board', desc: 'จอคู่พื้นขาวหัวข้อป้ายแดง รูปสินค้าใหญ่ และตารางราคาแบบชุดมีลำดับ', tools: ['หัวข้อหมวด', 'ตารางราคาหลายขนาด', 'โชว์สินค้า'] },
    { hidden: true, id: 'cf-lcdgrid', preset: 'cf-lcdgrid', name: 'Counter Grid Menu', desc: 'แผงเมนูแน่นๆ แบบหน้าเคาน์เตอร์ แถบหมวดหมู่ด้านบน รูปแก้วเรียงตาราง', tools: ['แถบหมวดหมู่', 'เมนูตาราง', 'สัญลักษณ์อาหาร'] },
    { hidden: true, id: 'cf-redfeast', preset: 'cf-redfeast', name: 'Red Feast Menu', desc: 'พื้นแดง-ส้มไล่สี เบอร์เกอร์ใหญ่กลางจอ ป้ายลดราคาและส่งฟรี', tools: ['ป้ายระเบิด', 'โชว์สินค้า', 'ริบบิ้น'] },
    { hidden: true, id: 'cf-combogold', preset: 'cf-combogold', name: 'Combo Black & Gold', desc: 'พื้นดำกรอบทอง กล่องคอมโบ เมนูเสริม และรายการท็อปปิ้งด้านขวา', tools: ['กรอบทอง', 'กล่องคอมโบ', 'เมนูรายการ'] },
    { hidden: true, id: 'cf-lightbox', preset: 'cf-lightbox', name: 'Light Box Trio', desc: 'สามแผงกล่องไฟสว่าง แผงซ้ายชุดเครื่องดื่ม แผงกลางสินค้าเด่น แผงขวาโทนเข้ม', tools: ['แผงกล่องไฟ', 'โชว์สินค้า', 'ป้ายราคา'] },
    { hidden: true, id: 'cf-coffeebar', preset: 'cf-coffeebar', name: 'Coffee Bar Board', desc: 'บอร์ดกาแฟไม้เข้ม แบ่ง 3 โซนแบบร้านกาแฟเชน: เอสเพรสโซ / เย็น+เบเกอรี่ / เมนูเด่น', tools: ['พื้นไม้', 'แผงกระจก', 'เมนูรายการ', 'โชว์สินค้า'] },
    { hidden: true, id: 'cf-mccafe', preset: 'cf-mccafe', name: 'Café Panel + Value', desc: 'แผงเครื่องดื่มแยกเฉพาะ + แถบเมนูราคาคุ้ม + สินค้าเด่นประจำวันพร้อมนับถอยหลัง', tools: ['พื้นผ้าลินิน', 'เมนูการ์ด', 'นับถอยหลัง', 'โชว์สินค้า'] },
    { hidden: true, id: 'cf-bucket', preset: 'cf-bucket', name: 'Red Combo Bucket', desc: 'กันสาดแดง-ขาว คอมโบใหญ่กลางจอในกรอบสีขาว ล้อมด้วยเมนูแนะนำซ้าย-ขวา', tools: ['กันสาดลายริ้ว', 'ป้ายราคาระเบิด', 'โชว์สินค้า', 'ข้อความวิ่ง'] },
    { hidden: true, id: 'cf-chalk', preset: 'cf-chalk', name: 'Chalkboard Menu', desc: 'กระดานดำชอล์กคลาสสิก เมนูแบบมีเส้นจุดไข่ปลา ตัวอักษรโค้ง และโน้ตแนะนำ', tools: ['กระดานดำ', 'ตัวอักษรโค้ง', 'โน้ต', 'โชว์สินค้า'] },
    { hidden: true, id: 'cf-bakery', preset: 'cf-bakery', name: 'Bakery Marble', desc: 'พื้นหินอ่อนสว่าง ขนมเด่นบนจานใหญ่ 2 ชิ้น และเมนูตารางด้านขวา', tools: ['หินอ่อน', 'จานขาวเงา', 'กลีบซากุระ', 'เมนูตาราง'] },
    { hidden: true, id: 'cf-combo', preset: 'cf-combo', name: 'Fast Combo Board', desc: 'คอมโบ 3 ชุดป้ายราคาตัวใหญ่ + เมนูคุ้มค่าสองคอลัมน์ + แถบข้อความวิ่งสีเหลือง', tools: ['ป้ายราคา', 'โชว์สินค้า', 'เมนูรายการ', 'ข้อความวิ่ง'] },
    { hidden: true, id: 'cf-thai', preset: 'cf-thai', name: 'Thai Kitchen Night', desc: 'ผนังอิฐโทนอุ่น แสงไฟและถ่านลอย โชว์ 3 จานเด่น พร้อมเมนูจัดอันดับและเวลาเปิด', tools: ['ผนังอิฐ', 'ถ่านไฟลอย', 'วงแหวนทอง', 'เวลาเปิด-ปิด'] },
    { hidden: true, id: 'cf-matcha', preset: 'cf-matcha', name: 'Matcha Brunch', desc: 'พื้นเทอราซโซเขียวอ่อน สินค้าเด่นในวงแหวนเขียว เมนูตารางรูปจานกลม Wi-Fi และโปร', tools: ['เทอราซโซ', 'จานกลมขอบขาว', 'Wi-Fi', 'การ์ดโปร'] },
    { hidden: true, id: 'lada-cafe', preset: 'splitmenu', name: 'Classic Split Menu (วิดีโอ + เมนู)', desc: 'เทมเพลตเมนูเดิม: วิดีโอโปรโมตฝั่งซ้าย เมนูเครื่องดื่มและเบเกอรี่ฝั่งขวา ตอนนี้แก้ไขได้ทุกชิ้นแล้ว', tools: ['วิดีโอ', 'เมนูสองกลุ่ม', 'ป้ายชื่อร้าน', 'ข้อความวิ่ง', 'เมล็ดกาแฟร่วง'] },
    { hidden: true, id: 'tpl-sakura', preset: 'sakura', name: 'Sakura Pastel', desc: 'พาสเทลชมพูกลีบซากุระปลิว เมนูภาพวงกลม ป้ายห้อยน่ารัก', tools: ['กลีบซากุระ', 'ป้ายห้อยเชือก', 'เส้นคั่นดอกเดซี่', 'กรอบเย็บ', 'การ์ด'] },
    { hidden: true, id: 'tpl-boba', preset: 'boba', name: 'Boba Pop', desc: 'ชานมไข่มุกสีสดใส ฟองลอย ป้ายราคาใหญ่ เมนูแบบเลื่อนวน', tools: ['ฟองอากาศ', 'ป้ายระเบิด', 'ริบบิ้น', 'ข้อความวิ่ง', 'ลูกศร'] },
    { hidden: true, id: 'tpl-bistro', preset: 'bistro', name: 'Green Bistro', desc: 'เขียวเข้มตัดทองสไตล์บิสโทร เมนูจัดอันดับ ตัวอักษรโค้งหรู', tools: ['กรอบลายหรู', 'ตัวอักษรโค้ง', 'เส้นคั่นรวงข้าว', 'การ์ดมืดทอง', 'เวลาเปิด-ปิด'] },
    { hidden: true, id: 'tpl-happyhour', preset: 'happyhour', name: 'Happy Hour Countdown', desc: 'โปรช่วงเวลาพร้อมนับถอยหลัง ประกายดาว ป้ายลดและข้อความวิ่ง', tools: ['นับถอยหลัง', 'ป้ายระเบิด', 'ประกายดาว', 'แสงเรืองรอง', 'ข้อความวิ่ง'] },
    { hidden: true, id: 'tpl-grandopen', preset: 'grandopen', name: 'Grand Opening', desc: 'ป้ายเปิดร้านใหม่ คอนเฟตติร่วง หลอดไฟกะพริบ นาฬิกาและ QR', tools: ['คอนเฟตติ', 'กรอบหลอดไฟ', 'ริบบิ้น', 'QR Code', 'นาฬิกา'] },
    { hidden: true, id: 'tpl-vintage', preset: 'vintage', name: 'Vintage Paper', desc: 'กระดาษเก่าโทนซีเปีย ตัวอักษรประดิษฐ์ เมนูแบบใบรายการ', tools: ['ตราประทับ', 'กรอบสองชั้น', 'โน้ตแปะ', 'เส้นคั่นเมล็ดกาแฟ', 'ฟอนต์ Charmonman'] },
    { hidden: true, id: 'tpl-videofull', preset: 'videofull', name: 'Video Full + Ticker', desc: 'วิดีโอเต็มจอ ป้ายชื่อร้านมุมจอ ข้อความวิ่งและเวลาด้านล่าง', tools: ['วิดีโอเต็มจอ', 'แผ่นกระจกฝ้า', 'ข้อความวิ่ง', 'นาฬิกา'] },
    { hidden: true, id: 'tpl-nightmarket', preset: 'nightmarket', name: 'Street Food Night', desc: 'อาหารริมทางกลางคืน แสงไฟอุ่น เมนูราคาตัวใหญ่ อ่านง่ายไกลๆ', tools: ['ป้ายราคา', 'ถ่านไฟลอย', 'ริบบิ้น', 'การ์ด', 'แสงเรืองรอง'] },
    { hidden: true, id: 'coffee-menu', preset: 'coffee', name: 'Coffee Menu', desc: 'โทนน้ำตาลเข้มสไตล์บาร์กาแฟ เมนูกาแฟและเครื่องดื่ม', tools: ['กรอบทอง', 'เส้นคั่น', 'ป้ายชอล์ก', 'Wi-Fi', 'แสงเรืองรอง'] },
    { hidden: true, id: 'dessert-menu', preset: 'dessert', name: 'DESSERT MENU', desc: 'ป้ายห้อยเชือกชมพู ภาพขนมแบบโพลารอยด์ โปรและเวลาเปิด-ปิด', tools: ['ป้ายห้อยเชือก', 'การ์ดโปร', 'เวลาเปิด-ปิด', 'กรอบเย็บ', 'เส้นคลื่น'] },
    { hidden: true, id: 'tpl-promo', preset: 'promo', name: 'โปรโมชันบิลบอร์ด', desc: 'พาดหัวใหญ่ ป้ายลดราคา นับถอยหลัง ข้อความวิ่ง', tools: ['กรอบหลอดไฟ', 'แสงเรืองรอง', 'ลูกศรชี้', 'ประกายลอย'] },
    { hidden: true, id: 'tpl-welcome', preset: 'welcome', name: 'ต้อนรับ + นาฬิกา', desc: 'หน้าจอต้อนรับ โลโก้ นาฬิกา Wi-Fi สำหรับลูกค้า', tools: ['กรอบมุม', 'แผ่นกระจกฝ้า', 'แสงเรืองรอง', 'การ์ด Wi-Fi', 'ไอน้ำลอย'] },
    { hidden: true, id: 'tpl-chalk', preset: 'chalk', name: 'Chalkboard Classic', desc: 'กระดานดำเขียนชอล์กแบบคาเฟ่ดั้งเดิม', tools: ['กรอบไม้', 'ป้ายชอล์ก', 'ริบบิ้น', 'เวลาเปิด-ปิด', 'หัวข้อจุดไข่ปลา'] },
    { hidden: true, id: 'tpl-matcha', preset: 'matcha', name: 'Matcha Green', desc: 'ชื่อร้านโค้งกลางจอ เมนูภาพวงกลมแถวเดียว โทนเขียวสดชื่น', tools: ['กรอบลายหรู', 'ตัวอักษรโค้ง', 'หัวข้อ', 'การ์ดข้อความ', 'การ์ด Wi-Fi'] },
    { hidden: true, id: 'tpl-brunch', preset: 'brunch', name: 'Brunch & Bakery', desc: 'ป้ายไม้ห้อย โน้ตโปร และการ์ดเมนูใหญ่ 2 ใบสลับหน้า', tools: ['ป้ายห้อยเชือก', 'โน้ตแปะ', 'ริบบิ้น', 'กรอบเย็บ', 'เส้นซิกแซก'] },
    { hidden: true, id: 'tpl-summer', preset: 'summer', name: 'Cool Summer Drinks', desc: 'แถบเมนูเลื่อนวนบนแผ่นกระจกฝ้า การ์ดโปรซัมเมอร์ ลูกศรชี้', tools: ['ตัวอักษรโค้ง', 'แผ่นกระจกฝ้า', 'การ์ดข้อความ', 'ลูกศรชี้', 'กรอบนีออน'] },
    { hidden: true, id: 'tpl-minimal', preset: 'minimal', name: 'Minimal White', desc: 'ขาวสะอาด สไลด์เมนูใหญ่ทีละอย่าง การ์ดโปรและเวลาเปิดปิด', tools: ['หัวข้อแถบสี', 'การ์ดข้อความ', 'เวลาเปิด-ปิด', 'เส้นคั่น'] },
    { hidden: true, id: 'tpl-retro', preset: 'retro', name: 'Retro Diner', desc: 'โทนแดงครีมสไตล์ร้านอาหารย้อนยุค เมนูแบบใบเสร็จ ป้ายห้อย', tools: ['กรอบสองชั้น', 'ริบบิ้น', 'ตัวอักษรโค้ง', 'ป้ายห้อยเชือก', 'ลูกศรชี้', 'โน้ตแปะ'] },
    { hidden: true, id: 'tpl-night', preset: 'night', name: 'Night Bar Neon', desc: 'นีออนม่วงชมพู เมนูจัดอันดับ การ์ดโปรกลางคืน เวลาเปิดเลยเที่ยงคืน', tools: ['กรอบนีออน', 'แผ่นกระจกฝ้า', 'แสงเรืองรอง', 'หัวข้อ', 'การ์ดข้อความ'] }
  ];
  const CANVAS_TPL_IDS = ['free-canvas', 'tpl-menuboard', 'tpl-menuvideo'].concat(TEMPLATES.map(t => t.id));
  const isCanvasTpl = (id) => CANVAS_TPL_IDS.includes(id);
  const templatePreset = (id) => { const t = TEMPLATES.find(x => x.id === id); return t ? t.preset : ({ 'tpl-menuboard': 'menuboard', 'tpl-menuvideo': 'menuvideo' }[id] || null); };

  function templateState(id, ctx) {
    const nb = (t, o) => ({ ...newBlock(t, ctx), ...o });
    const prods = ((ctx && ctx.products) || []);
    const ids = (n, type) => prods.filter(p => !type || p.type === type).slice(0, n).map(p => p.id);
    const ar = (ctx && ctx.ar) || 16 / 9, sqr = (w) => Math.round(w * ar * 10) / 10;
    const st = (x, y, w, emoji, o) => nb('sticker', { x, y, w, h: sqr(w), emoji, ...o });
    const mkS = (bg, blocks) => ({ kind: 'free-canvas', v: 2, bg, blocks });
    const brand = ((ctx && ctx.store && (ctx.store.brandMain || ctx.store.name)) || 'YOUR CAFE');
    const wifiName = brand.replace(/[^A-Za-z0-9_-]/g, '') || 'MyCafe';
    const P = ((ctx && ctx.products) || []);
    const pidAt = (i) => (P[i % Math.max(1, P.length)] || {}).id || '';
    const idr = (a, z, type) => { const r = P.filter(p => !type || p.type === type).slice(a, z).map(p => p.id); return r.length ? r : ids(z - a, type); };
    const H = (i, o) => nb('hero', { pid: pidAt(i), anim: '', shine: 'ltr', shineEvery: 7, shineDelay: 1 + (i % 4) * 1.7, ...o });
    const UPH = 'https://images.unsplash.com/photo-';
    const IMG = { counter: UPH + '1421622548261-c45bfe178854?auto=format&fit=crop&w=1920&q=70', bright: UPH + '1750124662229-47a8e16b8f14?auto=format&fit=crop&w=1920&q=70', bakery: UPH + '1738036968926-fbcd5ee11e9c?auto=format&fit=crop&w=1920&q=70', night: UPH + '1767022705205-f7b4b6336fab?auto=format&fit=crop&w=1920&q=70' };

    const eod = (() => { const d = new Date(); d.setHours(23, 59, 0, 0); const p2 = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}T${p2(d.getHours())}:${p2(d.getMinutes())}`; })();
    const SH = (x, y, w, h, o) => nb('shape', { opacity: 100, x, y, w, h, ...o });
    const TX = (x, y, w, h, text, o) => nb('text', { x, y, w, h, text, ...o });
    const HD = (x, y, w, h, text, o) => nb('heading', { x, y, w, h, text, ...o });
    const LST = (x, y, w, h, items, o) => nb('menu', { x, y, w, h, title: '', layout: 'list', items, ...o });
    if (id === 'cf-collage') {
      const gx = 2, gap = 1.2, cw = (96 - 3 * gap) / 4, y0 = 4, rh = (88 - 2 * gap) / 3;
      const cx = (c) => gx + c * (cw + gap), cy = (r) => y0 + r * (rh + gap);
      const tiles = [[0, 0, 2, 2], [2, 0, 1, 1], [3, 0, 1, 1], [2, 1, 1, 1], [3, 1, 1, 1], [0, 2, 1, 1], [1, 2, 1, 1], [2, 2, 1, 1], [3, 2, 1, 1]];
      const bl = [];
      tiles.forEach((tl, k) => {
        const x = cx(tl[0]), y = cy(tl[1]), w = tl[2] * cw + (tl[2] - 1) * gap, h = tl[3] * rh + (tl[3] - 1) * gap, big = k === 0;
        bl.push(SH(x, y, w, h, { color: '#FFF4DA', radius: 1.6 }));
        bl.push(H(k, { x: x + 0.4, y: y + 0.4, w: w - 0.8, h: h - 0.8, plate: big ? 'board' : 'none', ground: true, plateColor: '#FFFFFF', plateColor2: '#E9D6AA', color: '#3A2108', pbadge: 'pill', pbpos: 'br', pbColor: '#D71920', pbSize: big ? 2.6 : 1.5, nameSize: big ? 2.8 : 1.5, font: 'mitr', tag: big ? 'ขายดี' : '', showDesc: false }));
      });
      bl.push(nb('ticker', { x: 0, y: 94, w: 100, h: 6, bg: '#C2410C', color: '#FFFFFF', size: 2.2, text: 'ร้อนๆ กรอบๆ ทุกชิ้น • สั่งเป็นชุดคุ้มกว่า • ขอบคุณที่ไว้วางใจ' }));
      return mkS({ type: 'gradient', color: '#F9B233', color2: '#E8801C', angle: 160, pattern: 'dots', patColor: '#FFFFFF', patOp: 10, patSize: 2.4, vig: 12 }, bl);
    }
    if (id === 'cf-creamcafe') {
      const bl = [
        SH(2, 4, 36, 92, { color: '#FFF9EE', radius: 1.2 }),
        nb('frame', { x: 2.8, y: 5.5, w: 34.4, h: 89, fstyle: 'ornate', fc: '#B08850', fw: 0.22, fr: 0.8 }),
        TX(4, 7, 32, 12, 'Coffee', { size: 6, font: 'charmonman', color: '#8A4B2A' }),
        nb('divider', { x: 8, y: 19, w: 24, h: 3, dstyle: 'ornament', orn: 'bean', color: '#B08850', th: 0.25 }),
        LST(5, 23, 30, 70, idr(0, 8), { textColor: '#5A3A22', priceColor: '#B5503A', font: 'kanit', gs: 1.25, pad: 0.4 })];
      [[40, 4], [69.5, 4], [40, 52], [69.5, 52]].forEach((p, k) => {
        bl.push(SH(p[0], p[1], 28.5, 44, { color: '#F6D5C0', radius: 2 }));
        bl.push(H(k, { x: p[0] + 0.5, y: p[1] + 1, w: 27.5, h: 42, plate: 'disc', plateColor: '#FFFFFF', plateColor2: '#E8E0D6', color: '#5A3A22', pbadge: 'pill', pbpos: 'tr', pbColor: '#8A4B2A', pbSize: 1.6, nameSize: 1.8, font: 'mitr', showDesc: false }));
      });
      return mkS({ type: 'color', color: '#F6EBDC', texture: 'linen', vig: 8 }, bl);
    }
    if (id === 'cf-chalkburger') {
      const WC = '#EDE6D2', GC = '#FFD24A';
      return mkS({ type: 'color', color: '#222726', texture: 'chalk', texSize: 1, vig: 40 }, [
        nb('frame', { x: 1.2, y: 2, w: 97.6, h: 96, fstyle: 'double', fc: '#EDE6D2', fw: 0.2, fr: 0.6 }),
        HD(3, 4, 28, 6, 'SANDWICH MENU', { hstyle: 'both', color: WC, lc: WC, size: 1.9, font: 'bebas' }),
        LST(3, 12, 28, 44, idr(0, 5), { textColor: WC, priceColor: GC, font: 'itim', gs: 1.4, pad: 0.4 }),
        TX(31, 3, 38, 14, 'Burger', { size: 8.5, font: 'charmonman', color: '#FFFFFF' }),
        TX(31, 15, 38, 18, 'MENU', { size: 13, font: 'anton', color: '#EDE6D2', oc: '#8D8A7C', ow: 0.2, ls: 0.04 }),
        H(5, { x: 33, y: 33, w: 34, h: 32, plate: 'glow', plateColor: '#FFB347', color: '#EDE6D2', tag: 'NEW', pbpos: 'br', pbSize: 2, nameSize: 2.2, font: 'itim' }),
        HD(71, 4, 26, 6, 'PIZZA MENU', { hstyle: 'both', color: WC, lc: WC, size: 1.9, font: 'bebas' }),
        LST(71, 12, 26, 22, idr(5, 8), { textColor: WC, priceColor: GC, font: 'itim', gs: 1.3, pad: 0.3 }),
        HD(71, 36, 26, 6, 'DESSERT', { hstyle: 'both', color: WC, lc: WC, size: 1.9, font: 'bebas' }),
        LST(71, 44, 26, 20, idr(0, 3, 'bakery'), { textColor: WC, priceColor: GC, font: 'itim', gs: 1.3, pad: 0.3 }),
        nb('frame', { x: 3, y: 67, w: 94, h: 28, fstyle: 'simple', fc: '#EDE6D2', fw: 0.18, fr: 0.5 }),
        HD(30, 66, 40, 5, 'HOT COFFEE', { hstyle: 'plain', color: GC, size: 2.1, font: 'bebas' }),
        nb('shelf', { x: 5, y: 72, w: 90, h: 22, items: idr(0, 6, 'drink'), plate: 'none', plank: false, nameSize: 1.2, color: WC, priceColor: GC, font: 'itim', shine: 'ltr', shineEvery: 9 })
      ]);
    }
    if (id === 'cf-craftboard') {
      const col = '#E9E9E9';
      return mkS({ type: 'image', image: IMG.counter, color: '#7A4A34', blur: 1.8, dim: 35, vig: 35, texture: 'brick', texOp: 55 }, [
        SH(5, 5, 90, 90, { color: '#141414', radius: 0.6, borderW: 0.35, borderColor: '#2A2A2A' }),
        TX(8, 8, 24, 5, 'COFFEE', { size: 1.7, font: 'chakra', color: col, align: 'left', ls: 0.12 }),
        nb('divider', { x: 8, y: 13, w: 24, h: 2, dstyle: 'line', color: '#7A7A7A', th: 0.15 }),
        LST(8, 15, 24, 40, idr(0, 7, 'drink'), { textColor: col, priceColor: col, font: 'chakra', ns: 0.8, ps: 0.8, gs: 1.1, pad: 0.3 }),
        H(0, { x: 8, y: 57, w: 24, h: 34, plate: 'board', plateColor: '#2B2B2B', plateColor2: '#1C1C1C', fit: 'circle', showName: false, showPrice: false, pscale: 0.82 }),
        TX(36, 8, 34, 5, 'BREAKFAST & LUNCH', { size: 1.7, font: 'chakra', color: col, align: 'left', ls: 0.12 }),
        nb('divider', { x: 36, y: 13, w: 34, h: 2, dstyle: 'line', color: '#7A7A7A', th: 0.15 }),
        LST(36, 15, 34, 66, idr(0, 8), { textColor: col, priceColor: col, font: 'chakra', ns: 0.8, ps: 0.8, gs: 1.7, pad: 0.3 }),
        TX(36, 84, 34, 7, brand.toUpperCase(), { size: 2.2, font: 'chakra', color: col, ls: 0.2 }),
        TX(73, 8, 20, 5, 'TREATS', { size: 1.7, font: 'chakra', color: col, align: 'left', ls: 0.12 }),
        nb('divider', { x: 73, y: 13, w: 20, h: 2, dstyle: 'line', color: '#7A7A7A', th: 0.15 }),
        LST(73, 15, 20, 28, idr(0, 4, 'bakery'), { textColor: col, priceColor: col, font: 'chakra', ns: 0.8, ps: 0.8, gs: 1.2, pad: 0.3 }),
        H(1, { x: 73, y: 46, w: 20, h: 45, plate: 'board', plateColor: '#2B2B2B', plateColor2: '#1C1C1C', fit: 'circle', showName: false, showPrice: false, pscale: 0.85 })
      ]);
    }
    if (id === 'cf-boba') {
      return mkS({ type: 'color', color: '#F8EFE2', vig: 6 }, [
        nb('wave', { x: 0, y: 0, w: 100, h: 24, fill: '#F5A343', wstyle: 'drip' }),
        nb('badge', { x: 5, y: 8, w: 36, h: sqr(36), kind: 'burst', text: 'BUY 1\nFREE 1', fill: '#FFC21A', color: '#E11D48', font: 'anton', size: 5.2, rot: -6 }),
        TX(4, 62, 40, 6, 'LIMITED TIME ONLY!', { size: 2, font: 'mitr', color: '#C2410C' }),
        nb('qr', { x: 6, y: 71, w: 11, h: sqr(11), label: 'สแกนสมัครสมาชิก' }),
        nb('hours', { x: 20, y: 72, w: 26, h: 22, size: 1.2, color: '#3A2415', accent: '#C2410C', bg: '#FFFFFF', bgOp: 60 }),
        H(0, { x: 46, y: 14, w: 28, h: 80, plate: 'none', ground: true, color: '#3A2415', pbadge: 'circle', pbColor: '#E11D48', pbpos: 'br', pbSize: 2.4, nameSize: 2.6, font: 'mitr', pscale: 1.05 }),
        H(1, { x: 70, y: 22, w: 28, h: 72, plate: 'none', ground: true, color: '#3A2415', pbadge: 'circle', pbColor: '#E11D48', pbpos: 'bl', pbSize: 2.4, nameSize: 2.6, font: 'mitr' }),
        TX(76, 3, 21, 8, brand, { size: 2.6, font: 'mitr', color: '#FFFFFF', align: 'right' })
      ]);
    }
    if (id === 'cf-bobatable') {
      const rows = (a, z, type) => { const L = P.filter(p => !type || p.type === type).slice(a, z); return (L.length ? L : [{ name: 'เมนูตัวอย่าง', price: '60' }]).map(p => `${p.name}|${String(p.price || '').replace(/[^0-9]/g, '') || '0'}|${(parseInt(String(p.price || '0').replace(/[^0-9]/g, ''), 10) || 0) + 10}|${(parseInt(String(p.price || '0').replace(/[^0-9]/g, ''), 10) || 0) + 20}`).join('\n'); };
      return mkS({ type: 'color', color: '#F8EFE2', vig: 5 }, [
        nb('wave', { x: 0, y: 0, w: 100, h: 17, fill: '#F5A343', wstyle: 'drip' }),
        TX(4, 3, 40, 8, brand, { size: 3.4, font: 'mitr', color: '#FFFFFF', align: 'left' }),
        nb('badge', { x: 78, y: 4, w: 17, h: sqr(17), kind: 'burst', text: 'BUY 1\nFREE 1', fill: '#FFC21A', color: '#E11D48', font: 'anton', size: 2.2, rot: 8 }),
        nb('pricetable', { x: 4, y: 21, w: 46, h: 36, title: 'Boba tea', cols: 'S|M|L', rows: rows(0, 4, 'drink'), size: 1.75, color: '#3A2415', acc: '#C2410C', priceColor: '#3A2415' }),
        nb('pricetable', { x: 4, y: 58, w: 46, h: 36, title: 'Boba Milk', cols: 'S|M|L', rows: rows(4, 8), size: 1.75, color: '#3A2415', acc: '#C2410C', priceColor: '#3A2415' }),
        H(1, { x: 54, y: 20, w: 42, h: 74, plate: 'none', ground: true, color: '#3A2415', tag: 'MUST TRY!', tagColor: '#F5A343', tagText: '#FFFFFF', pbadge: 'burst', pbColor: '#E11D48', pbpos: 'br', pbSize: 2.6, nameSize: 3, font: 'mitr', pscale: 1.05 })
      ]);
    }
    if (id === 'cf-kfcduo') {
      const RED = '#D71920', DK = '#2A1A10';
      const rows = (a, z) => (P.slice(a, z).map(p => `${p.name}|${String(p.price || '')}`).join('\n')) || 'ชุดตัวอย่าง|฿199';
      return mkS({ type: 'gradient', color: '#EDEDED', color2: '#CFCFCF', angle: 170, vig: 8 }, [
        SH(1, 2, 98, 96, { color: '#1B1B1B', radius: 0.8 }),
        SH(2.5, 4.5, 46.5, 91, { color: '#FFFFFF', radius: 0.3 }), SH(51, 4.5, 46.5, 91, { color: '#FFFFFF', radius: 0.3 }),
        HD(4, 6, 24, 6, 'BURGERS', { hstyle: 'bar', lc: RED, color: DK, size: 2.4, font: 'anton' }),
        H(0, { x: 4, y: 13, w: 43, h: 33, plate: 'none', ground: true, color: DK, pbadge: 'pill', pbColor: RED, pbpos: 'br', pbSize: 2, nameSize: 2.2, font: 'mitr', showDesc: false }),
        LST(4, 47, 43, 14, idr(1, 4), { textColor: DK, priceColor: RED, font: 'kanit', ns: 0.85, ps: 0.85, gs: 0.7 }),
        HD(4, 62, 24, 6, 'RICE', { hstyle: 'bar', lc: RED, color: DK, size: 2.4, font: 'anton' }),
        H(4, { x: 4, y: 69, w: 22, h: 26, plate: 'disc', plateColor: '#FFFFFF', plateColor2: '#E6E0D8', color: DK, pbadge: 'pill', pbColor: RED, pbpos: 'br', pbSize: 1.5, nameSize: 1.5, font: 'mitr', showDesc: false }),
        LST(27, 70, 20, 24, idr(4, 7), { textColor: DK, priceColor: RED, font: 'kanit', ns: 0.8, ps: 0.8, gs: 1.0 }),
        HD(52.5, 6, 24, 6, 'CHICKEN', { hstyle: 'bar', lc: RED, color: DK, size: 2.4, font: 'anton' }),
        H(2, { x: 53, y: 13, w: 43, h: 36, plate: 'ring', plateColor: RED, color: DK, pbadge: 'burst', pbColor: RED, pbpos: 'tr', pbSize: 2.4, nameSize: 2.2, font: 'mitr', showDesc: false }),
        nb('pricetable', { x: 53, y: 52, w: 43, h: 30, title: 'MEALS', cols: 'ชุด|เซต', rows: rows(0, 4).split('\n').map(l => l + '|' + ((parseInt(String(l.split('|')[1] || '0').replace(/[^0-9]/g, ''), 10) || 0) + 40)).join('\n'), size: 1.45, color: DK, acc: RED, priceColor: DK, rowLine: true }),
        nb('pricetag', { x: 81, y: 80, w: 14, h: sqr(14), label: 'SAVE', price: '30%', unit: '', shape: 'circle', fill: RED, color: '#FFFFFF', font: 'anton' })
      ]);
    }
    if (id === 'cf-lcdgrid') {
      return mkS({ type: 'gradient', color: '#FFE69A', color2: '#F6B73C', angle: 160, pattern: 'dots', patColor: '#FFFFFF', patOp: 14, patSize: 2, vig: 10 }, [
        TX(2, 1.5, 22, 8, brand, { size: 3, font: 'mitr', color: '#7A3B00', align: 'left' }),
        nb('tabs', { x: 26, y: 2, w: 72, h: 7, text: 'MILK TEA|FRUIT TEA|COFFEE|SODA|TOPPING', style: 'pill', acc: '#D71920', color: '#7A3B00', actColor: '#FFFFFF', size: 1.7, interval: 5, font: 'mitr', align: 'right' }),
        SH(2, 11, 96, 79, { color: '#FFFBEF', radius: 1.2 }),
        nb('menu', { x: 3, y: 12, w: 94, h: 77, title: '', layout: 'grid', items: ids(12), cell: 'light', textColor: '#3A2108', priceColor: '#D71920', font: 'kanit', ns: 0.85, ps: 0.9, pad: 0.5, gs: 0.7 }),
        nb('legend', { x: 2, y: 91.5, w: 96, h: 6, text: '⭐ ขายดี|🆕 เมนูใหม่|🥛 ไม่ใส่นม|🍯 หวานน้อยได้|🧊 เพิ่มน้ำแข็งได้', color: '#7A3B00', chip: '#FFFFFF', chipOp: 55, size: 1.5, font: 'kanit', align: 'center' })
      ]);
    }
    if (id === 'cf-redfeast') {
      return mkS({ type: 'gradient', color: '#8E0F0A', color2: '#E4491F', angle: 135, pattern: 'rays', patColor: '#FFFFFF', patOp: 7, patSize: 6, vig: 35 }, [
        TX(2, 3, 28, 16, 'MENU', { size: 11, font: 'anton', color: '#FFD24A', align: 'left', tshadow: 'hard', tsc: '#5A0A06' }),
        nb('banner', { x: 2, y: 19, w: 24, h: 7, text: 'RESTAURANT', fill: '#2A0A06', color: '#FFD24A', size: 2, font: 'anton' }),
        LST(2, 30, 24, 60, idr(0, 6), { textColor: '#FFF3E0', priceColor: '#FFD24A', font: 'mitr', gs: 1.5, pad: 0.4 }),
        H(0, { x: 24, y: 6, w: 46, h: 88, plate: 'glow', plateColor: '#FFC21A', color: '#FFFFFF', pbadge: 'burst', pbColor: '#FFD24A', pbText: '#8E0F0A', pbpos: 'tr', pbSize: 3.4, nameSize: 3.4, font: 'mitr', pscale: 1.1, tag: 'เมนูแนะนำ' }),
        TX(72, 3, 26, 9, 'Delicious', { size: 4.6, font: 'charmonman', color: '#FFFFFF' }),
        TX(72, 12, 26, 9, 'DESSERTS', { size: 4.2, font: 'anton', color: '#FFD24A' }),
        LST(72, 24, 26, 36, idr(0, 4, 'bakery'), { textColor: '#FFF3E0', priceColor: '#FFD24A', font: 'mitr', gs: 1.4, pad: 0.3 }),
        nb('badge', { x: 74, y: 62, w: 18, h: sqr(18), kind: 'burst', text: 'UP TO\n70%\nOFF', fill: '#FFD24A', color: '#8E0F0A', font: 'anton', size: 2.6, rot: -8 }),
        nb('banner', { x: 70, y: 86, w: 28, h: 8, text: 'FREE DELIVERY', fill: '#2A0A06', color: '#FFD24A', size: 1.9, font: 'anton' })
      ]);
    }
    if (id === 'cf-combogold') {
      const G = '#F2B632', WH = '#FFFFFF';
      return mkS({ type: 'image', image: IMG.night, color: '#161616', blur: 1.6, dim: 80, vig: 45, texture: 'chalk', texOp: 30 }, [
        nb('frame', { x: 1.2, y: 2, w: 97.6, h: 96, fstyle: 'double', fc: G, fw: 0.22, fr: 0.5 }),
        nb('frame', { x: 3, y: 9, w: 62, h: 41, fstyle: 'simple', fc: G, fw: 0.25, fr: 0.4 }),
        TX(16, 4, 38, 9, 'Make it a Combo', { size: 3.6, font: 'anton', color: WH, ls: 0.02 }),
        TX(26, 11, 18, 6, '฿' + ((P[0] && parseInt(String(P[0].price || '0').replace(/[^0-9]/g, ''), 10)) || 99), { size: 2.6, font: 'anton', color: G }),
        H(0, { x: 23, y: 16, w: 21, h: 32, plate: 'none', ground: true, showName: false, showPrice: false }),
        H(1, { x: 5, y: 16, w: 17, h: 32, plate: 'none', ground: true, color: WH, pbadge: 'pill', pbColor: G, pbText: '#1A1A1A', pbpos: 'br', pbSize: 1.4, nameSize: 1.4, font: 'itim', showDesc: false }),
        H(2, { x: 45, y: 16, w: 18, h: 32, plate: 'none', ground: true, color: WH, pbadge: 'pill', pbColor: G, pbText: '#1A1A1A', pbpos: 'bl', pbSize: 1.4, nameSize: 1.4, font: 'itim', showDesc: false }),
        H(3, { x: 3, y: 52, w: 21, h: 43, plate: 'none', ground: true, color: WH, pbadge: 'pill', pbColor: G, pbText: '#1A1A1A', pbpos: 'br', pbSize: 1.6, nameSize: 1.7, font: 'itim', showDesc: false }),
        H(4, { x: 25, y: 52, w: 21, h: 43, plate: 'none', ground: true, color: WH, pbadge: 'pill', pbColor: G, pbText: '#1A1A1A', pbpos: 'br', pbSize: 1.6, nameSize: 1.7, font: 'itim', showDesc: false }),
        H(5, { x: 47, y: 52, w: 19, h: 43, plate: 'none', ground: true, color: WH, pbadge: 'pill', pbColor: G, pbText: '#1A1A1A', pbpos: 'br', pbSize: 1.6, nameSize: 1.7, font: 'itim', showDesc: false }),
        HD(69, 5, 27, 6, 'TOP IT', { hstyle: 'plain', color: G, size: 2.2, font: 'anton' }),
        LST(69, 12, 27, 38, idr(0, 8), { textColor: WH, priceColor: G, font: 'itim', ns: 0.75, ps: 0.75, gs: 0.8, pad: 0.2 }),
        HD(69, 52, 27, 6, 'BUNS', { hstyle: 'plain', color: G, size: 2.2, font: 'anton' }),
        LST(69, 59, 27, 12, idr(0, 2, 'bakery'), { textColor: WH, priceColor: G, font: 'itim', ns: 0.75, ps: 0.75, gs: 0.8, pad: 0.2 }),
        nb('combo', { x: 68, y: 73, w: 28, h: 23, title: 'Burger Build up!', text: 'เพิ่มเนื้อ  +฿30\nเพิ่มชีส  +฿15', price: '฿49', oldPrice: '', save: '', bg: '#1E1E1E', color: WH, acc: G, headColor: '#1A1A1A', priceColor: G, size: 1.6, radius: 1, font: 'itim' })
      ]);
    }
    if (id === 'cf-lightbox') {
      const PAN = { color: '#EAF6FF', color2: '#B8DDF5', fgrad: true, angle: 180, radius: 0.4 };
      return mkS({ type: 'image', image: IMG.counter, color: '#1A1A1A', blur: 2.2, dim: 72, vig: 50 }, [
        nb('glow', { x: 0, y: 0, w: 66, h: 100, color: '#BFE3FF', op: 22, pulse: false }),
        SH(2, 4, 31, 92, PAN), SH(34.5, 4, 31, 92, PAN), SH(67, 4, 31, 92, { color: '#2A2A2C', radius: 0.4 }),
        H(0, { x: 3, y: 6, w: 14, h: 38, plate: 'none', ground: true, color: '#1B3A52', pbadge: 'pill', pbColor: '#2F9E44', pbpos: 'br', pbSize: 1.2, nameSize: 1.2, font: 'mitr', showDesc: false }),
        H(1, { x: 17, y: 6, w: 14, h: 38, plate: 'none', ground: true, color: '#1B3A52', pbadge: 'pill', pbColor: '#2F9E44', pbpos: 'br', pbSize: 1.2, nameSize: 1.2, font: 'mitr', showDesc: false }),
        TX(3, 46, 28, 7, 'Egg Tart', { size: 3.2, font: 'charmonman', color: '#1B3A52', align: 'left' }),
        H(2, { x: 3, y: 53, w: 28, h: 41, plate: 'board', plateColor: '#C79A62', plateColor2: '#85592F', fit: 'circle', color: '#1B3A52', pbadge: 'circle', pbColor: '#D71920', pbpos: 'tr', pbSize: 1.8, nameSize: 1.6, font: 'mitr', showDesc: false }),
        H(3, { x: 35, y: 6, w: 30, h: 66, plate: 'none', ground: true, color: '#1B3A52', pbadge: 'burst', pbColor: '#D71920', pbpos: 'br', pbSize: 3.6, nameSize: 2.6, font: 'mitr', pscale: 1.05, tag: 'เมนูใหม่' }),
        H(4, { x: 35, y: 72, w: 30, h: 23, plate: 'none', ground: true, color: '#1B3A52', pbadge: 'pill', pbColor: '#2F9E44', pbpos: 'br', pbSize: 1.8, nameSize: 1.8, font: 'mitr', showDesc: false }),
        TX(68, 6, 29, 8, 'Soft Serve', { size: 3.6, font: 'charmonman', color: '#FFFFFF', align: 'left' }),
        H(5, { x: 68, y: 15, w: 9.5, h: 36, plate: 'none', ground: true, color: '#FFFFFF', pbadge: 'pill', pbColor: '#FFFFFF', pbText: '#222', pbpos: 'br', pbSize: 1, nameSize: 0.9, showName: false }),
        H(6, { x: 78, y: 15, w: 9.5, h: 36, plate: 'none', ground: true, color: '#FFFFFF', pbadge: 'pill', pbColor: '#FFFFFF', pbText: '#222', pbpos: 'br', pbSize: 1, nameSize: 0.9, showName: false }),
        H(7, { x: 88, y: 15, w: 9.5, h: 36, plate: 'none', ground: true, color: '#FFFFFF', pbadge: 'pill', pbColor: '#FFFFFF', pbText: '#222', pbpos: 'br', pbSize: 1, nameSize: 0.9, showName: false }),
        TX(68, 55, 29, 7, 'Kream Ball', { size: 3.2, font: 'charmonman', color: '#FFFFFF', align: 'left' }),
        H(8, { x: 68, y: 63, w: 29, h: 31, plate: 'none', ground: true, color: '#FFFFFF', tag: 'Best seller', tagColor: '#D71920', tagText: '#FFFFFF', pbadge: 'pill', pbColor: '#FFD24A', pbText: '#222', pbpos: 'br', pbSize: 1.6, nameSize: 1.5, font: 'mitr', showDesc: false })
      ]);
    }
    const Ph = (i, o) => nb('photo', { pid: pidAt(i), ...o });
    const WHITEBAR = { bg: '#FFFFFF', barColor: '#FFFFFF', color: '#2B1B10', priceColor: '#C2410C' };
    const Ti = (x, y, w, h, o) => nb('title', { x, y, w, h, sub: '', eyebrow: '', ...o });
    const ML = (x, y, w, h, items, o) => nb('menulist', { x, y, w, h, items, ...o });
    const IB = (o) => nb('infobar', { ...o });
    const veil = (o) => nb('shape', { opacity: 70, x: 0, y: 0, w: 100, h: 100, radius: 0, fgrad: true, color: '#0B0705', color2: '#26140A', angle: 110, ...o });
    const GOLD = { accent: '#D9B26A' };
    if (id === 'pr-noir') {
      return mkS({ type: 'image', image: IMG.counter, color: '#1A100A', blur: 1.7, dim: 52, vig: 35 }, [
        veil({ opacity: 60 }),
        Ti(6, 7, 38, 26, { eyebrow: 'SPECIALTY COFFEE', text: brand, size: 4.1, font: 'playfair', sub: 'Freshly roasted · Crafted daily', line: 'dual', ...GOLD }),
        ML(6, 36, 36, 53, idr(0, 7), { style: 'dots', lang: 'both', color: '#F4EBDD', subColor: '#BDB19E', priceColor: '#E2B866', nameSize: 1.65, font: 'montserrat' }),
        H(0, { x: 45.5, y: 9, w: 27, h: 74, plate: 'ring', plateColor: '#D9B26A', fit: 'circle', color: '#F4EBDD', nameSize: 2.2, font: 'playfair', pbadge: 'circle', pbColor: '#D9B26A', pbText: '#1A100A', pbSize: 1.7, tag: "CHEF'S PICK", tagColor: '#D9B26A', tagText: '#1A100A' }),
        Ti(75, 7, 20, 12, { text: 'Signature', size: 2.6, font: 'cormorant', align: 'left', line: 'line', eyebrow: 'FROM OUR BAR', eyeSize: 0.95, ...GOLD }),
        ML(75, 22, 20, 67, idr(7, 13), { style: 'dots', lang: 'both', color: '#F4EBDD', subColor: '#BDB19E', priceColor: '#E2B866', nameSize: 1.18, font: 'montserrat' }),
        IB({ y: 93, h: 7, text: 'OPEN DAILY 08:00 – 22:00 | FREE WI-FI | THANK YOU FOR VISITING', bg: '#000000', bgOp: 62, size: 1 })
      ]);
    }
    if (id === 'pr-ivory') {
      return mkS({ type: 'color', color: '#F6F3EE', texture: 'marble', texSize: 1.1, texOp: 28, vig: 0 }, [
        Ti(25, 4, 50, 20, { eyebrow: 'ESTABLISHED 2024', text: 'Coffee & Tea', size: 5.2, font: 'cormorant', color: '#2B2622', accent: '#B08D57', line: 'dual', sub: 'Single-origin beans · Slowly hand-poured', subColor: '#6B6258', align: 'center', weight: 600 }),
        ML(6, 28, 31, 60, idr(0, 7), { style: 'line', lang: 'both', color: '#2B2622', subColor: '#7A6F63', priceColor: '#8A6A3B', lineColor: '#B08D57', lineOp: 55, nameSize: 1.7, font: 'josefin', priceFont: 'cormorant' }),
        H(1, { x: 39.5, y: 26, w: 21, h: 60, plate: 'ring', plateColor: '#B08D57', fit: 'circle', color: '#2B2622', nameSize: 1.9, font: 'cormorant', pbadge: 'circle', pbColor: '#2B2622', pbText: '#F6F3EE', pbSize: 1.5, shine: 'none' }),
        ML(63, 28, 31, 60, idr(7, 14), { style: 'line', lang: 'both', color: '#2B2622', subColor: '#7A6F63', priceColor: '#8A6A3B', lineColor: '#B08D57', lineOp: 55, nameSize: 1.7, font: 'josefin', priceFont: 'cormorant' }),
        IB({ y: 93, h: 7, text: 'OPEN DAILY 08:00 – 22:00 | FREE WI-FI | ENJOY YOUR MOMENT', bg: '#2B2622', bgOp: 95, color: '#F6F3EE', accent: '#B08D57', size: 1 })
      ]);
    }
    if (id === 'pr-grid') {
      const out = [Ti(5, 4.5, 60, 16, { eyebrow: "CHEF'S SELECTION", text: 'Signature Menu', size: 3.8, font: 'playfair', color: '#FFFFFF', accent: '#E2B866', line: 'dual', align: 'left' })];
      [5, 35.2, 65.4].forEach((x, c) => [23, 58.5].forEach((y, r) => out.push(Ph(c * 2 + r, { x, y, w: 29.6, h: 33.5, radius: 0.8, label: 'overlay', lang: 'both', nameSize: 1.55, pshadow: false, ovPrice: '#E2B866' }))));
      out.push(IB({ y: 94, h: 6, text: 'OPEN DAILY 08:00 – 22:00 | FREE WI-FI', bg: '#000000', bgOp: 70, size: 0.95, accent: '#E2B866' }));
      return mkS({ type: 'gradient', color: '#17191C', color2: '#08090B', angle: 165, vig: 20 }, out);
    }
    if (id === 'pr-bistro') {
      return mkS({ type: 'gradient', color: '#14382D', color2: '#06130E', angle: 165, vig: 40 }, [
        nb('frame', { x: 1.5, y: 2.6, w: 97, h: 94.8, fstyle: 'corners', fc: '#C6A25E', fw: 0.28, flen: 5 }),
        Ti(28, 4.5, 44, 21, { eyebrow: 'BISTRO & KITCHEN', text: brand, size: 3.9, font: 'cormorant', color: '#F3E9D0', accent: '#C6A25E', line: 'dual', sub: 'Seasonal ingredients · Cooked with care', subColor: '#BFD0C4', align: 'center', weight: 600 }),
        ML(6, 29, 31, 60, idr(0, 6), { style: 'dots', lang: 'both', color: '#F3E9D0', subColor: '#9FB5A8', priceColor: '#D8B866', nameSize: 1.65, font: 'lora', priceFont: 'cormorant' }),
        H(2, { x: 39, y: 27, w: 22, h: 60, plate: 'ring', plateColor: '#C6A25E', fit: 'circle', color: '#F3E9D0', nameSize: 1.9, font: 'cormorant', pbadge: 'circle', pbColor: '#C6A25E', pbText: '#06130E', pbSize: 1.5, tag: 'HOUSE FAVOURITE', tagColor: '#C6A25E', tagText: '#06130E' }),
        ML(63, 29, 31, 60, idr(6, 12), { style: 'dots', lang: 'both', color: '#F3E9D0', subColor: '#9FB5A8', priceColor: '#D8B866', nameSize: 1.65, font: 'lora', priceFont: 'cormorant' })
      ]);
    }
    if (id === 'pr-sunrise') {
      return mkS({ type: 'gradient', color: '#FFF8EC', color2: '#FFE7CC', angle: 160, vig: 0 }, [
        Ph(0, { x: 4, y: 6, w: 36, h: 87, radius: 2.6, label: 'overlay', lang: 'both', nameSize: 2.2, font: 'playfair', ovPrice: '#FFD08A' }),
        Ti(45, 6, 50, 19, { eyebrow: 'GOOD MORNING', text: 'Brunch Menu', size: 5, font: 'dmserif', color: '#3A2312', accent: '#F28A30', line: 'line', sub: 'Served daily until 3 pm', subColor: '#7A5A3C', align: 'left', weight: 400 }),
        ML(45, 29, 23, 58, idr(1, 7), { style: 'line', lang: 'both', color: '#3A2312', subColor: '#8A6B4B', priceColor: '#E2731B', lineColor: '#E2A46A', lineOp: 55, nameSize: 1.4, font: 'poppins' }),
        ML(72, 29, 23, 58, idr(7, 13), { style: 'line', lang: 'both', color: '#3A2312', subColor: '#8A6B4B', priceColor: '#E2731B', lineColor: '#E2A46A', lineOp: 55, nameSize: 1.4, font: 'poppins' }),
        IB({ y: 93, h: 7, text: 'OPEN DAILY 07:00 – 15:00 | FREE WI-FI | FRESH EVERY MORNING', bg: '#F28A30', bgOp: 100, color: '#FFFFFF', accent: '#FFFFFF', size: 1 })
      ]);
    }
    if (id === 'pr-burger') {
      const out = [Ti(5, 3, 55, 20, { eyebrow: 'FLAME GRILLED · MADE TO ORDER', text: 'BURGER & CO.', size: 6.2, font: 'bebas', color: '#FFFFFF', accent: '#FFC72C', line: 'line', align: 'left', ls: 0.03 })];
      [5, 27.3, 49.6].forEach((x, i) => out.push(H(i, { x, y: 24, w: 21, h: 62, plate: 'glow', plateColor: i === 1 ? '#FFC72C' : '#E11D2E', fit: 'circle', color: '#FFFFFF', nameSize: 1.8, font: 'oswald', pbadge: 'burst', pbColor: '#FFC72C', pbText: '#161616', pbSize: 1.6, tag: 'COMBO ' + (i + 1), tagColor: '#E11D2E', tagText: '#FFFFFF' })));
      out.push(Ti(74, 6, 21, 10, { text: 'Sides & Drinks', size: 2.1, font: 'barlowc', color: '#FFFFFF', accent: '#FFC72C', line: 'line', align: 'left', eyebrow: '', weight: 700 }));
      out.push(ML(74, 19, 21, 68, idr(3, 10), { style: 'dots', lang: 'both', color: '#FFFFFF', subColor: '#BDBDBD', priceColor: '#FFC72C', nameSize: 1.25, font: 'barlowc', lineOp: 40 }));
      out.push(IB({ y: 93, h: 7, text: 'OPEN DAILY 10:00 – 23:00 | DINE IN · TAKE AWAY · DELIVERY', bg: '#E11D2E', bgOp: 100, color: '#FFFFFF', accent: '#FFC72C', size: 1 }));
      return mkS({ type: 'gradient', color: '#1C1C1C', color2: '#0A0A0A', angle: 160, pattern: 'diagonal', patColor: '#E11D2E', patOp: 7, patSize: 4, vig: 30 }, out);
    }
    if (id === 'pr-matcha') {
      return mkS({ type: 'color', color: '#E3EADB', texture: 'terrazzo', texSize: 1.4, texOp: 30, vig: 0 }, [
        H(0, { x: 3.5, y: 9, w: 38, h: 82, plate: 'ring', plateColor: '#6E9A6B', fit: 'circle', color: '#2F4A32', nameSize: 2.4, font: 'cormorant', pbadge: 'circle', pbColor: '#2F4A32', pbText: '#E3EADB', pbSize: 1.8, tag: 'SEASONAL', tagColor: '#2F4A32', tagText: '#E3EADB' }),
        Ti(46, 7, 49, 20, { eyebrow: 'ARTISAN TEA HOUSE', text: 'Matcha Atelier', size: 4.8, font: 'cormorant', color: '#2F4A32', accent: '#6E9A6B', line: 'dual', sub: 'Stone-ground · Whisked to order', subColor: '#5E7A5C', align: 'left', weight: 600 }),
        ML(46, 32, 49, 56, idr(0, 8), { cols: 2, style: 'line', lang: 'both', color: '#2F4A32', subColor: '#6B7F6A', priceColor: '#3F7A45', lineColor: '#6E9A6B', lineOp: 50, nameSize: 1.5, font: 'josefin', colGap: 4 }),
        IB({ x: 46, y: 93, w: 54, h: 7, text: 'OPEN DAILY 09:00 – 20:00 | FREE WI-FI', bg: '#2F4A32', bgOp: 95, color: '#E3EADB', accent: '#9DC49A', size: 0.95 })
      ]);
    }
    if (id === 'pr-thai') {
      return mkS({ type: 'image', image: IMG.night, color: '#1E0A0A', blur: 1.5, dim: 66, vig: 40 }, [
        veil({ opacity: 55, color: '#2B0D0D', color2: '#0B0303', angle: 120 }),
        Ti(6, 6, 40, 20, { eyebrow: 'AUTHENTIC THAI CUISINE', text: 'Thai Kitchen', size: 4.6, font: 'playfair', color: '#F6E7C9', accent: '#E0B65A', line: 'dual', sub: 'ครัวไทยต้นตำรับ · Cooked fresh to order', subColor: '#E7CFA6', align: 'left' }),
        ML(6, 31, 39, 58, idr(0, 6), { style: 'dots', lang: 'both', color: '#F6E7C9', subColor: '#C9AE84', priceColor: '#E8C46E', nameSize: 1.65, font: 'montserrat' }),
        Ph(6, { x: 50, y: 8, w: 14.4, h: 46, radius: 0.8, label: 'overlay', lang: 'both', nameSize: 1.15, pshadow: false, ovPrice: '#E8C46E' }),
        Ph(7, { x: 65.3, y: 8, w: 14.4, h: 46, radius: 0.8, label: 'overlay', lang: 'both', nameSize: 1.15, pshadow: false, ovPrice: '#E8C46E' }),
        Ph(8, { x: 80.6, y: 8, w: 14.4, h: 46, radius: 0.8, label: 'overlay', lang: 'both', nameSize: 1.15, pshadow: false, ovPrice: '#E8C46E' }),
        ML(50, 59, 45, 30, idr(9, 15), { cols: 2, style: 'dots', lang: 'both', color: '#F6E7C9', subColor: '#C9AE84', priceColor: '#E8C46E', nameSize: 1.2, font: 'montserrat', colGap: 3 }),
        IB({ y: 93, h: 7, text: 'OPEN DAILY 10:00 – 22:00 | AUTHENTIC · FRESH · HALAL FRIENDLY', bg: '#000000', bgOp: 65, accent: '#E0B65A', size: 1 })
      ]);
    }
    if (id === 'pr-boba') {
      const out = [Ti(5, 4, 60, 18, { eyebrow: 'FRESH · CHEWY · SWEET', text: 'Boba Bar', size: 5.2, font: 'poppins', color: '#3B1D3A', accent: '#FF6B8B', weight: 800, line: 'line', align: 'left' })];
      [4, 27, 50, 73].forEach((x, i) => out.push(H(i, { x, y: 22, w: 23, h: 51, plate: 'ring', plateColor: i % 2 ? '#FF9AB0' : '#FFB36B', fit: 'circle', color: '#3B1D3A', nameSize: 1.6, font: 'poppins', pbadge: 'circle', pbColor: '#FF6B8B', pbText: '#FFFFFF', pbSize: 1.4, shine: 'none' })));
      out.push(ML(5, 76, 90, 16, idr(4, 10), { cols: 3, style: 'dots', lang: 'both', color: '#3B1D3A', subColor: '#8C6A86', priceColor: '#E0476B', lineColor: '#3B1D3A', lineOp: 40, nameSize: 1.2, font: 'poppins', colGap: 4 }));
      out.push(IB({ y: 94, h: 6, text: 'OPEN DAILY 10:00 – 22:00 | CHOOSE YOUR SWEETNESS & ICE', bg: '#3B1D3A', bgOp: 100, color: '#FFFFFF', accent: '#FF6B8B', size: 0.95 }));
      return mkS({ type: 'gradient', color: '#FFF1F5', color2: '#FFE2D2', angle: 150, vig: 0 }, out);
    }
    if (id === 'pr-craft') {
      return mkS({ type: 'image', image: IMG.counter, color: '#2A1A10', blur: 1, dim: 34, vig: 30 }, [
        nb('shape', { opacity: 100, x: 5, y: 6, w: 90, h: 87, color: '#121212', radius: 0.4, borderW: 0.25, borderColor: '#3B3B3B' }),
        Ti(8, 9, 26, 7, { eyebrow: 'COFFEE', text: '', size: 1, font: 'barlowc', accent: '#F2F2F2', eyeSize: 1.5, line: 'line' }),
        ML(8, 17, 26, 52, idr(0, 7), { style: 'dots', lang: 'both', color: '#EDEDED', subColor: '#9A9A9A', priceColor: '#FFFFFF', nameSize: 1.35, font: 'barlowc', caps: true, lineOp: 30 }),
        Ph(0, { x: 8, y: 71, w: 26, h: 18, label: 'none', radius: 0.3, pshadow: false }),
        Ti(38, 9, 34, 7, { eyebrow: 'BREAKFAST & LUNCH', text: '', size: 1, font: 'barlowc', accent: '#F2F2F2', eyeSize: 1.5, line: 'line' }),
        ML(38, 17, 34, 66, idr(2, 9), { style: 'dots', lang: 'both', color: '#EDEDED', subColor: '#9A9A9A', priceColor: '#FFFFFF', nameSize: 1.35, font: 'barlowc', caps: true, lineOp: 30 }),
        Ti(76, 9, 16, 7, { eyebrow: 'TREATS', text: '', size: 1, font: 'barlowc', accent: '#F2F2F2', eyeSize: 1.5, line: 'line' }),
        ML(76, 17, 16.5, 26, idr(9, 13), { style: 'dots', lang: 'en', color: '#EDEDED', priceColor: '#FFFFFF', nameSize: 1.15, font: 'barlowc', caps: true, lineOp: 30 }),
        Ph(1, { x: 75, y: 47, w: 18, h: 40, label: 'none', radius: 0.3, pshadow: false }),
        Ti(38, 86, 34, 6, { eyebrow: brand.toUpperCase(), text: '', size: 1, font: 'barlowc', accent: '#F2F2F2', eyeSize: 1.4, align: 'center' })
      ]);
    }
    if (id === 'pr-rose') {
      return mkS({ type: 'color', color: '#F8E9E6', texture: 'marble', texSize: 1.2, texOp: 28, vig: 0 }, [
        Ph(0, { x: 4, y: 6, w: 30, h: 87, radius: 2.4, label: 'overlay', lang: 'both', nameSize: 1.9, font: 'bodoni', ovPrice: '#FFD7DB' }),
        Ti(39, 7, 56, 20, { eyebrow: 'PÂTISSERIE & CAFÉ', text: 'Sweet Moments', size: 4.8, font: 'bodoni', color: '#5B2C2C', accent: '#B76E79', line: 'dual', sub: 'Baked fresh every morning', subColor: '#8A5A5A', align: 'left', weight: 500 }),
        ML(39, 31, 56, 56, idr(1, 9), { cols: 2, style: 'line', lang: 'both', color: '#5B2C2C', subColor: '#8A5A5A', priceColor: '#B0525F', lineColor: '#B76E79', lineOp: 50, nameSize: 1.45, font: 'josefin', colGap: 4 }),
        IB({ x: 38, y: 93, w: 62, h: 7, text: 'OPEN DAILY 08:00 – 19:00 | ORDER A WHOLE CAKE 24 HRS AHEAD', bg: '#5B2C2C', bgOp: 96, color: '#F8E9E6', accent: '#E0A3AB', size: 0.95 })
      ]);
    }
    if (id === 'pr-split') {
      return mkS({ type: 'color', color: '#101010', vig: 0 }, [
        Ph(0, { x: 0, y: 0, w: 38, h: 100, radius: 0, label: 'none', pshadow: false }),
        veil({ opacity: 55, w: 38, color: '#000000', color2: '#000000', fgrad: false }),
        Ti(3, 58, 33, 36, { eyebrow: 'WELCOME TO', text: brand, size: 3.8, font: 'playfair', color: '#FFFFFF', accent: '#E2B866', line: 'dual', sub: 'Coffee · Tea · Bakery', subColor: '#F1E6D2', align: 'left', shadowOn: true }),
        Ti(43, 4.5, 52, 13, { text: 'Menu', size: 3.6, font: 'playfair', color: '#FFFFFF', accent: '#E2B866', align: 'left', eyebrow: 'OUR SELECTION', line: 'none' }),
        ML(43, 20, 52, 69, idr(0, 12), { cols: 2, style: 'index', lang: 'both', color: '#F4F4F4', subColor: '#A8A8A8', priceColor: '#E2B866', nameSize: 1.4, font: 'montserrat', colGap: 4 }),
        IB({ x: 38, y: 93, w: 62, h: 7, text: 'OPEN DAILY 08:00 – 22:00 | FREE WI-FI', bg: '#000000', bgOp: 70, accent: '#E2B866', size: 0.95 })
      ]);
    }
    if (id === 'rf-boba') {
      return mkS({ type: 'color', color: '#FBF1E0', vig: 0 }, [
        nb('wave', { x: 0, y: 0, w: 100, h: 14, fill: '#F5A343', wstyle: 'drip', pos: 'top', shadow: false }),
        nb('wave', { x: 0, y: 86, w: 100, h: 14, fill: '#E58A2E', wstyle: 'wave', pos: 'bottom', shadow: false }),
        nb('badge', { x: 4, y: 15, w: 31, h: sqr(31), kind: 'burst', text: 'BUY 1\nFREE 1', fill: '#F7A826', color: '#FFFFFF', font: 'anton', size: 6, rot: -6 }),
        nb('text', { x: 4, y: 70, w: 33, h: 6, text: 'LIMITED TIME ONLY!', size: 2.2, font: 'anton', color: '#E2571E', rot: -4 }),
        H(0, { x: 41, y: 11, w: 28, h: 72, plate: 'ring', plateColor: '#F5A343', fit: 'circle', color: '#5A3A22', pbadge: 'circle', pbColor: '#E2571E', pbSize: 2.2, nameSize: 2.2, font: 'mitr' }),
        H(1, { x: 68, y: 15, w: 28, h: 69, plate: 'ring', plateColor: '#F5A343', fit: 'circle', color: '#5A3A22', pbadge: 'circle', pbColor: '#E2571E', pbSize: 2.2, nameSize: 2.2, font: 'mitr' }),
        nb('qr', { x: 4.5, y: 78, w: 8, h: sqr(8), label: '' }),
        nb('text', { x: 14.5, y: 80, w: 25, h: 10, text: 'เปิดทุกวัน 08:00 – 22:00 น.\nสแกนสั่งได้เลย', size: 1.8, font: 'kanit', color: '#FFFFFF', align: 'left' })
      ]);
    }
    if (id === 'rf-coffee') {
      return mkS({ type: 'color', color: '#F2E4CC', texture: 'linen', vig: 6 }, [
        nb('shape', { opacity: 100, x: 3, y: 5, w: 31, h: 90, color: '#FFF9EE', radius: 1.6, borderW: 0.25, borderColor: '#D8C3A0' }),
        nb('text', { x: 5, y: 6.5, w: 27, h: 12, text: 'Coffee', size: 6, font: 'charmonman', color: '#7A4B2A', align: 'left' }),
        nb('divider', { x: 5, y: 19, w: 27, h: 3, dstyle: 'ornament', orn: 'bean', color: '#B58B5A', th: 0.25 }),
        nb('menu', { x: 5, y: 23.5, w: 27, h: 70, title: '', layout: 'list', items: idr(0, 9), textColor: '#4A2F1B', priceColor: '#8A4B2A', font: 'kanit', ns: 0.95, ps: 0.95, gs: 0.9 }),
        Ph(0, { x: 36.5, y: 5, w: 29, h: 43, radius: 2, label: 'bottom', barColor: '#FFF9EE', color: '#4A2F1B', priceColor: '#8A4B2A' }),
        Ph(1, { x: 67.5, y: 5, w: 29, h: 43, radius: 2, label: 'bottom', barColor: '#FFF9EE', color: '#4A2F1B', priceColor: '#8A4B2A' }),
        Ph(2, { x: 36.5, y: 52, w: 29, h: 43, radius: 2, label: 'bottom', barColor: '#FFF9EE', color: '#4A2F1B', priceColor: '#8A4B2A' }),
        Ph(3, { x: 67.5, y: 52, w: 29, h: 43, radius: 2, label: 'bottom', barColor: '#FFF9EE', color: '#4A2F1B', priceColor: '#8A4B2A' })
      ]);
    }
    if (id === 'rf-kfc') {
      const out = [];
      ['แนะนำ', 'เครื่องดื่ม', 'ของหวาน'].forEach((h, k) => {
        const x0 = 2 + k * 33;
        out.push(nb('shape', { opacity: 100, x: x0, y: 4, w: 31.5, h: 92, color: '#FFFFFF', radius: 1, borderW: 0.4, borderColor: '#BFE3FF' }));
        out.push(nb('shape', { opacity: 100, x: x0 + 1.5, y: 6, w: 1.1, h: 7, color: '#D71920', radius: 0.2 }));
        out.push(nb('text', { x: x0 + 3.5, y: 6, w: 24, h: 7, text: h, size: 3, font: 'mitr', color: '#D71920', align: 'left' }));
        out.push(H(k, { x: x0 + 2, y: 14, w: 27.5, h: 45, plate: 'ring', plateColor: '#D71920', fit: 'circle', color: '#2A1005', pbColor: '#D71920', pbSize: 2.2, nameSize: 2.1, font: 'mitr' }));
        out.push(nb('menu', { x: x0 + 2, y: 61, w: 27.5, h: 33, title: '', layout: 'list', items: idr(k * 4, k * 4 + 4), textColor: '#2A1005', priceColor: '#D71920', font: 'kanit', ns: 0.9, ps: 0.95, gs: 0.9 }));
      });
      return mkS({ type: 'gradient', color: '#1B1F26', color2: '#0B0D10', angle: 160, vig: 25 }, out);
    }
    if (id === 'rf-burger') {
      return mkS({ type: 'color', color: '#1A1A1A', texture: 'chalk', vig: 45 }, [
        nb('frame', { x: 1.2, y: 2.2, w: 97.6, h: 95.6, fstyle: 'double', fc: '#EDEDED', fw: 0.22, fr: 0.8 }),
        nb('text', { x: 4, y: 5, w: 27, h: 7, text: '– เมนูแนะนำ –', size: 2.4, font: 'mitr', color: '#F3EFE0' }),
        nb('menu', { x: 4, y: 13, w: 27, h: 50, title: '', layout: 'list', items: idr(0, 6), textColor: '#F3EFE0', priceColor: '#FFD54A', font: 'itim', gs: 1.1, ns: 0.95, ps: 0.95 }),
        nb('text', { x: 34, y: 4.5, w: 32, h: 13, text: 'MENU', size: 8, font: 'anton', color: '#F3EFE0' }),
        H(0, { x: 35, y: 17, w: 30, h: 50, plate: 'ring', plateColor: '#EDEDED', fit: 'circle', color: '#F3EFE0', pbColor: '#FFD54A', pbText: '#1A1A1A', tag: 'NEW', font: 'mitr' }),
        nb('text', { x: 69, y: 5, w: 27, h: 7, text: '– ของหวาน –', size: 2.4, font: 'mitr', color: '#F3EFE0' }),
        nb('menu', { x: 69, y: 13, w: 27, h: 50, title: '', layout: 'list', items: idr(6, 12), textColor: '#F3EFE0', priceColor: '#FFD54A', font: 'itim', gs: 1.1, ns: 0.95, ps: 0.95 }),
        nb('shelf', { x: 3, y: 68, w: 62, h: 27, items: idr(0, 5), plate: 'ring', plateColor: '#EDEDED', plank: false, fit: 'circle', nameSize: 1.25, color: '#F3EFE0', priceColor: '#FFD54A', font: 'itim', shine: 'none' }),
        Ph(5, { x: 67, y: 70, w: 29, h: 24, label: 'overlay', radius: 0.8, pshadow: false })
      ]);
    }
    if (id === 'rf-combo') {
      return mkS({ type: 'color', color: '#111111', texture: 'chalk', vig: 35 }, [
        nb('frame', { x: 3, y: 7, w: 62, h: 58, fstyle: 'double', fc: '#F2B705', fw: 0.3, fr: 0.6 }),
        nb('shape', { opacity: 100, x: 21, y: 4.8, w: 28, h: 5, color: '#111111', radius: 0 }),
        nb('text', { x: 21, y: 3.8, w: 28, h: 7, text: 'Make it a Combo', size: 3, font: 'bebas', color: '#F2B705' }),
        nb('shelf', { x: 12, y: 9, w: 44, h: 28, items: idr(0, 4), plate: 'disc', plateColor: '#FFFFFF', plank: false, fit: 'circle', nameSize: 1.35, color: '#FFFFFF', priceColor: '#F2B705', shine: 'none' }),
        nb('shelf', { x: 12, y: 36.5, w: 44, h: 28, items: idr(4, 8), plate: 'disc', plateColor: '#FFFFFF', plank: false, fit: 'circle', nameSize: 1.35, color: '#FFFFFF', priceColor: '#F2B705', shine: 'none' }),
        nb('text', { x: 68, y: 6, w: 28, h: 7, text: 'ท็อปปิ้ง', size: 2.8, font: 'mitr', color: '#F2B705', align: 'left' }),
        nb('menu', { x: 68, y: 14, w: 29, h: 40, title: '', layout: 'list', items: idr(8, 14), textColor: '#F5F5F5', priceColor: '#F2B705', font: 'kanit', ns: 0.85, ps: 0.85, gs: 0.9 }),
        H(2, { x: 68, y: 54, w: 28, h: 42, plate: 'ring', plateColor: '#F2B705', fit: 'circle', color: '#FFFFFF', pbColor: '#F2B705', pbText: '#111111', pbSize: 2, nameSize: 1.9, font: 'mitr' }),
        Ph(8, { x: 3, y: 68, w: 20, h: 27, label: 'overlay', radius: 0.8, pshadow: false }),
        Ph(9, { x: 24.5, y: 68, w: 20, h: 27, label: 'overlay', radius: 0.8, pshadow: false }),
        Ph(10, { x: 46, y: 68, w: 19, h: 27, label: 'overlay', radius: 0.8, pshadow: false })
      ]);
    }
    if (id === 'rf-orange') {
      const out = [Ph(0, { x: 2, y: 4, w: 34, h: 60, radius: 2.2, label: 'overlay', nameSize: 2.2 })];
      [38, 52, 66, 80].forEach((x, c) => [4, 35].forEach((y, r) => out.push(Ph(1 + c * 2 + r, { x, y, w: 14, h: 29, radius: 1.4, label: 'below', nameSize: 1.2, ...WHITEBAR, color: '#7A1E00', priceColor: '#D8431A' }))));
      [2, 21, 40, 59, 78].forEach((x, c) => out.push(Ph(9 + c, { x, y: 66, w: 18, h: 30, radius: 1.4, label: 'below', nameSize: 1.2, ...WHITEBAR, color: '#7A1E00', priceColor: '#D8431A' })));
      return mkS({ type: 'gradient', color: '#FFC21A', color2: '#F5841F', angle: 150, pattern: 'dots', patColor: '#FFFFFF', patOp: 10, patSize: 2, vig: 10 }, out);
    }
    if (id === 'rf-craft') {
      return mkS({ type: 'image', image: IMG.counter, color: '#2A1A10', blur: 1, dim: 28, vig: 30 }, [
        nb('shape', { opacity: 100, x: 5, y: 6, w: 90, h: 86, color: '#141414', radius: 0.5, borderW: 0.3, borderColor: '#3A3A3A' }),
        nb('text', { x: 8, y: 9.5, w: 26, h: 5, text: 'COFFEE', size: 1.7, font: 'oswald', color: '#F2F2F2', align: 'left', ls: 0.18 }),
        nb('menu', { x: 8, y: 15.5, w: 26, h: 40, title: '', layout: 'list', items: idr(0, 8, 'drink'), textColor: '#E8E8E8', priceColor: '#FFFFFF', font: 'kanit', ns: 0.8, ps: 0.8, gs: 0.7 }),
        Ph(0, { x: 8, y: 58, w: 26, h: 30, label: 'none', radius: 0.4, pshadow: false }),
        nb('text', { x: 38, y: 9.5, w: 34, h: 5, text: 'BREAKFAST & LUNCH', size: 1.7, font: 'oswald', color: '#F2F2F2', align: 'left', ls: 0.18 }),
        nb('menu', { x: 38, y: 15.5, w: 34, h: 62, title: '', layout: 'list', items: idr(2, 9), textColor: '#E8E8E8', priceColor: '#FFFFFF', font: 'kanit', ns: 0.8, ps: 0.8, gs: 1.1 }),
        nb('text', { x: 38, y: 83, w: 34, h: 6, text: 'CRAFT & CO.', size: 2, font: 'oswald', color: '#F2F2F2', ls: 0.3 }),
        nb('text', { x: 76, y: 9.5, w: 16, h: 5, text: 'TREATS', size: 1.7, font: 'oswald', color: '#F2F2F2', align: 'left', ls: 0.18 }),
        nb('menu', { x: 76, y: 15.5, w: 17, h: 22, title: '', layout: 'list', items: idr(8, 12), textColor: '#E8E8E8', priceColor: '#FFFFFF', font: 'kanit', ns: 0.75, ps: 0.75, gs: 0.7 }),
        Ph(1, { x: 75, y: 42, w: 18, h: 36, label: 'none', radius: 0.4, pshadow: false, bg: '#FFFFFF' })
      ]);
    }
    if (id === 'rf-bake') {
      const out = [nb('shape', { opacity: 100, x: 0, y: 0, w: 24, h: 88, color: '#F6EFE4', radius: 0 }),
        nb('text', { x: 1, y: 2.5, w: 22, h: 11, text: brand, size: 2.8, font: 'charmonman', color: '#5A3A28' }),
        nb('divider', { x: 3, y: 14, w: 18, h: 3, dstyle: 'ornament', orn: 'wheat', color: '#B58B5A', th: 0.25 })];
      [0, 1, 2].forEach(r => [0, 1].forEach(c => out.push(Ph(r * 2 + c, { x: 1.3 + c * 11.3, y: 17.5 + r * 23.3, w: 10.6, h: 21.5, radius: 1, label: 'below', nameSize: 0.95, ...WHITEBAR, color: '#5A3A28', priceColor: '#B5503A' }))));
      out.push(nb('wave', { x: 0, y: 86, w: 100, h: 14, fill: '#EADFCB', wstyle: 'wave', pos: 'bottom', shadow: false }));
      out.push(nb('text', { x: 26, y: 90.5, w: 72, h: 6, text: 'Promotion Sales 20% Limited time only  •  สั่งซื้อ-สั่งจองได้ทุกวัน', size: 1.9, font: 'kanit', color: '#5A3A28', align: 'left' }));
      out.push(nb('badge', { x: 80, y: 6, w: 15, h: sqr(15), kind: 'burst', text: 'SPECIAL\n20%\nOFF', fill: '#FFFFFF', color: '#C2410C', font: 'mitr', size: 2.2 }));
      return mkS({ type: 'image', image: IMG.bakery, color: '#5A3A28', blur: 1.1, dim: 25, vig: 20 }, out);
    }
    if (id === 'cf-coffeebar') {
      return mkS({ type: 'image', image: IMG.counter, color: '#2A1A10', blur: 1.3, dim: 48, vig: 40 }, [
        nb('glass', { x: 2, y: 4, w: 31, h: 90, tint: '#0E0E0C', tintOp: 74, blur: 6, radius: 1.4, gbc: '#E7C47E', gbcOp: 45, gbw: 0.15 }),
        nb('text', { x: 4, y: 6, w: 27, h: 8, text: 'Espresso', size: 3.6, font: 'charmonman', color: '#F2D9A0', align: 'left' }),
        nb('menu', { x: 4, y: 15, w: 27, h: 77, title: '', layout: 'list', items: idr(0, 6, 'drink'), textColor: '#F6EEDC', priceColor: '#F2C98A', font: 'kanit', pad: 0.4, gs: 1.5 }),
        nb('glass', { x: 34.5, y: 4, w: 31, h: 90, tint: '#0E0E0C', tintOp: 74, blur: 6, radius: 1.4, gbc: '#E7C47E', gbcOp: 45, gbw: 0.15 }),
        nb('text', { x: 36.5, y: 6, w: 27, h: 8, text: 'Cold & Bakery', size: 3.6, font: 'charmonman', color: '#F2D9A0', align: 'left' }),
        nb('menu', { x: 36.5, y: 15, w: 27, h: 77, title: '', layout: 'list', items: idr(6, 12), textColor: '#F6EEDC', priceColor: '#F2C98A', font: 'kanit', pad: 0.4, gs: 1.5 }),
        H(0, { x: 67.5, y: 4, w: 30.5, h: 68, plate: 'board', plateColor: '#C79A62', plateColor2: '#85592F', tag: 'แนะนำ', pbpos: 'br', font: 'mitr' }),
        nb('card', { x: 67.5, y: 75, w: 30.5, h: 19, title: 'เมนูวันนี้', text: 'สั่งคู่เบเกอรี่\nลดทันที 10 บาท', bg: '#0E0E0C', bgOp: 70, color: '#F6E7CB', tcolor: '#F2C98A', acc: '#F2C98A', cbc: '#F2C98A', size: 1.6, font: 'kanit' })
      ]);
    }
    if (id === 'cf-mccafe') {
      return mkS({ type: 'image', image: IMG.bright, color: '#CDB894', blur: 1.7, dim: 12, vig: 10 }, [
        nb('shape', { opacity: 100, x: 2, y: 4, w: 62, h: 66, color: '#3B2314', radius: 1.8 }),
        nb('banner', { x: 4, y: 6, w: 28, h: 8, text: 'Café Drinks', fill: '#C8924B', color: '#2B170D', size: 2.4, font: 'mitr' }),
        nb('menu', { x: 4, y: 16, w: 58, h: 52, title: '', layout: 'cards', cols: 3, items: idr(0, 6, 'drink'), cell: 'dark', textColor: '#FFFFFF', priceColor: '#F6D9A8', img3d: 'plate', pad: 0.6, font: 'kanit' }),
        nb('shape', { opacity: 100, x: 2, y: 73, w: 62, h: 21, color: '#E5CFA8', radius: 1.8 }),
        nb('heading', { x: 4, y: 74.5, w: 24, h: 5, text: 'Value Menu', hstyle: 'bar', lc: '#B5503A', color: '#3B2314', size: 1.9, font: 'mitr' }),
        nb('menu', { x: 4, y: 80, w: 58, h: 13, title: '', layout: 'list', cols: 2, items: idr(0, 4, 'bakery'), textColor: '#3B2314', priceColor: '#B5503A', font: 'kanit', ns: 0.95, ps: 0.95, gs: 0.7 }),
        H(1, { x: 66, y: 4, w: 32, h: 63, plate: 'disc', plateColor: '#FFFFFF', tag: 'ซิกเนเจอร์', pbpos: 'tr', color: '#3B2314', pbColor: '#B5503A', font: 'mitr' }),
        nb('countdown', { x: 66, y: 69, w: 32, h: 17, size: 2.6, boxColor: '#3B2314', color: '#F6D9A8', label: 'โปรวันนี้หมดใน', target: eod, endText: 'หมดเวลาโปรแล้ว', font: 'kanit' }),
        nb('ticker', { x: 0, y: 94, w: 100, h: 6, bg: '#3B2314', color: '#F6D9A8', size: 2.2, text: 'เมนูใหม่ทุกสัปดาห์ • สั่งเครื่องดื่ม 2 แก้ว แถมเบเกอรี่ 1 ชิ้น • ขอบคุณที่มาอุดหนุน' })
      ]);
    }
    if (id === 'cf-bucket') {
      return mkS({ type: 'color', color: '#FFFFFF', color2: '#D71920', texture: 'awning', texSize: 1, vig: 18 }, [
        nb('shape', { opacity: 100, x: 29.5, y: 7, w: 41, h: 86, color: '#FFFFFF', radius: 3, borderW: 0.5, borderColor: '#D71920' }),
        nb('banner', { x: 32, y: 3, w: 36, h: 9, text: 'MEGA COMBO', fill: '#D71920', color: '#FFFFFF', size: 3, font: 'anton', ls: 0.08 }),
        H(0, { x: 30.5, y: 13, w: 39, h: 66, plate: 'glow', plateColor: '#FFC72C', tag: 'ขายดีที่สุด', pbpos: 'br', pbSize: 3.2, color: '#2A1005', pbColor: '#D71920', nameSize: 3, font: 'mitr' }),
        nb('text', { x: 31, y: 80, w: 38, h: 11, text: 'ชุดใหญ่ คุ้มที่สุด', size: 2.6, font: 'mitr', color: '#D71920' }),
        nb('shape', { opacity: 100, x: 2.5, y: 6, w: 25, h: 42, color: '#FFFFFF', radius: 2, borderW: 0.35, borderColor: '#D71920' }),
        H(1, { x: 2.5, y: 7, w: 25, h: 40, plate: 'disc', plateColor: '#FFE9B5', color: '#2A1005', nameSize: 2, pbSize: 1.8, pbColor: '#D71920', font: 'mitr' }),
        nb('shape', { opacity: 100, x: 2.5, y: 52, w: 25, h: 42, color: '#FFFFFF', radius: 2, borderW: 0.35, borderColor: '#D71920' }),
        H(2, { x: 2.5, y: 53, w: 25, h: 40, plate: 'disc', plateColor: '#FFE9B5', color: '#2A1005', nameSize: 2, pbSize: 1.8, pbColor: '#D71920', font: 'mitr' }),
        nb('shape', { opacity: 100, x: 72.5, y: 6, w: 25, h: 42, color: '#FFFFFF', radius: 2, borderW: 0.35, borderColor: '#D71920' }),
        H(3, { x: 72.5, y: 7, w: 25, h: 40, plate: 'disc', plateColor: '#FFE9B5', color: '#2A1005', nameSize: 2, pbSize: 1.8, pbColor: '#D71920', font: 'mitr' }),
        nb('shape', { opacity: 100, x: 72.5, y: 52, w: 25, h: 42, color: '#FFFFFF', radius: 2, borderW: 0.35, borderColor: '#D71920' }),
        H(4, { x: 72.5, y: 53, w: 25, h: 40, plate: 'disc', plateColor: '#FFE9B5', color: '#2A1005', nameSize: 2, pbSize: 1.8, pbColor: '#D71920', font: 'mitr' }),
        nb('ticker', { x: 0, y: 94.5, w: 100, h: 5.5, bg: '#D71920', color: '#FFFFFF', size: 2.2, text: 'ร้อนๆ กรอบๆ ทุกชิ้น • สั่งชุดใหญ่คุ้มกว่า • ขอบคุณที่ไว้วางใจ' })
      ]);
    }
    if (id === 'cf-chalk') {
      return mkS({ type: 'color', color: '#1F2B25', texture: 'chalk', texSize: 1, vig: 42 }, [
        nb('frame', { x: 1.2, y: 2.2, w: 97.6, h: 95.6, fstyle: 'double', fc: '#F3EFE0', fw: 0.25, fr: 1 }),
        nb('curve', { x: 24, y: 3, w: 52, h: 20, text: brand.toUpperCase(), bend: 42, fs: 20, color: '#F6F1DF', font: 'charmonman', ls: 1, weight: 700 }),
        nb('divider', { x: 30, y: 21.5, w: 40, h: 4, dstyle: 'ornament', orn: 'bean', color: '#F3EFE0', th: 0.3 }),
        nb('heading', { x: 5, y: 26.5, w: 42, h: 6, text: 'เครื่องดื่ม', hstyle: 'dots', color: '#F6F1DF', lc: '#F3EFE0', size: 2.4, font: 'itim' }),
        nb('menu', { x: 5, y: 34, w: 42, h: 58, title: '', layout: 'list', items: idr(0, 6, 'drink'), textColor: '#F6F1DF', priceColor: '#FFE08A', font: 'itim', gs: 1.4 }),
        nb('heading', { x: 52, y: 26.5, w: 27, h: 6, text: 'เบเกอรี่', hstyle: 'dots', color: '#F6F1DF', lc: '#F3EFE0', size: 2.4, font: 'itim' }),
        nb('menu', { x: 52, y: 34, w: 27, h: 40, title: '', layout: 'list', items: idr(0, 4, 'bakery'), textColor: '#F6F1DF', priceColor: '#FFE08A', font: 'itim', gs: 1.4 }),
        H(0, { x: 80, y: 26, w: 17, h: 46, plate: 'none', ground: true, pbpos: 'tl', pbSize: 1.6, nameSize: 1.8, font: 'itim', tag: 'วันนี้' }),
        nb('note', { x: 53, y: 77, w: 44, h: 16, text: 'เมนูพิเศษวันนี้\nสอบถามพนักงานได้เลย', paper: '#FFF3C4', color: '#3B2A1E', size: 1.9, font: 'itim' })
      ]);
    }
    if (id === 'cf-bakery') {
      return mkS({ type: 'image', image: IMG.bakery, color: '#5A3A28', blur: 1.5, dim: 42, vig: 25 }, [
        nb('text', { x: 4, y: 3, w: 56, h: 13, text: brand, size: 5.4, font: 'charmonman', color: '#FFFFFF', align: 'left', tshadow: 'soft' }),
        nb('divider', { x: 4, y: 16, w: 40, h: 4, dstyle: 'ornament', orn: 'wheat', color: '#C2547A', th: 0.3 }),
        H(0, { x: 3, y: 21, w: 29, h: 66, plate: 'disc', plateColor: '#FFE3EC', plateColor2: '#F6BFD2', color: '#FFFFFF', pbColor: '#C2547A', tag: 'อบสดใหม่', font: 'mitr' }),
        H(1, { x: 34, y: 21, w: 29, h: 66, plate: 'disc', plateColor: '#FFF1D6', plateColor2: '#F2D49B', color: '#FFFFFF', pbColor: '#C2547A', font: 'mitr' }),
        nb('shape', { opacity: 100, x: 65, y: 5, w: 33, h: 72, color: '#FFFFFF', radius: 2, borderW: 0.25, borderColor: '#E9C6D2' }),
        nb('menu', { x: 66, y: 6, w: 31, h: 70, title: 'ขนมแนะนำ', titleColor: '#8A4B5C', layout: 'grid', items: idr(0, 4, 'bakery'), cell: 'light', textColor: '#6B2D45', priceColor: '#C2547A', img3d: 'soft', font: 'kanit', pad: 0.5 }),
        nb('banner', { x: 65, y: 80, w: 33, h: 10, text: 'อบสดใหม่ทุกเช้า', fill: '#C2547A', color: '#FFFFFF', size: 2.4, font: 'mitr' })
      ]);
    }
    if (id === 'cf-combo') {
      return mkS({ type: 'image', image: IMG.night, color: '#141416', blur: 1.5, dim: 62, vig: 40 }, [
        nb('banner', { x: 3, y: 3, w: 34, h: 9.5, text: 'COMBO DEALS', fill: '#FFC72C', color: '#1F1F22', size: 3.2, font: 'anton', ls: 0.08 }),
        H(0, { x: 2, y: 14, w: 31, h: 50, plate: 'glow', plateColor: '#FFC72C', pbColor: '#FFC72C', pbText: '#1F1F22', tag: 'COMBO 1', pbSize: 2.8, font: 'mitr' }),
        H(1, { x: 34.5, y: 14, w: 31, h: 50, plate: 'glow', plateColor: '#FF6B35', pbColor: '#FFC72C', pbText: '#1F1F22', tag: 'COMBO 2', pbSize: 2.8, font: 'mitr' }),
        H(2, { x: 67, y: 14, w: 31, h: 50, plate: 'glow', plateColor: '#E11D48', pbColor: '#FFC72C', pbText: '#1F1F22', tag: 'COMBO 3', pbSize: 2.8, font: 'mitr' }),
        nb('heading', { x: 3, y: 66, w: 30, h: 5.5, text: 'Value Menu', hstyle: 'bar', lc: '#FFC72C', color: '#FFFFFF', size: 2.2, font: 'mitr' }),
        nb('menu', { x: 3, y: 73, w: 46, h: 20, title: '', layout: 'list', items: idr(0, 4), textColor: '#FFFFFF', priceColor: '#FFC72C', font: 'kanit', ns: 0.85, ps: 0.85, gs: 0.8 }),
        nb('menu', { x: 52, y: 73, w: 45, h: 20, title: '', layout: 'list', items: idr(4, 8), textColor: '#FFFFFF', priceColor: '#FFC72C', font: 'kanit', ns: 0.85, ps: 0.85, gs: 0.8 }),
        nb('ticker', { x: 0, y: 94, w: 100, h: 6, bg: '#FFC72C', color: '#1F1F22', size: 2.4, text: 'สั่งชุดคอมโบคุ้มกว่า • เติมน้ำฟรี • ขอบคุณที่มาอุดหนุน' })
      ]);
    }
    if (id === 'cf-thai') {
      return mkS({ type: 'image', image: IMG.night, color: '#2A130C', blur: 1.1, dim: 52, vig: 55, vig: 55 }, [
        nb('glow', { x: 8, y: -12, w: 84, h: 52, color: '#FF8A3D', op: 38, pulse: false, speed: 1 }),
        nb('banner', { x: 3, y: 3, w: 34, h: 10, text: 'ครัวไทยยามค่ำ', fill: '#C8102E', color: '#FFE08A', size: 2.8, font: 'chonburi' }),
        H(0, { x: 2, y: 15, w: 23.5, h: 52, plate: 'ring', plateColor: '#E2B867', pbColor: '#C8102E', pbText: '#FFE08A', pbadge: 'circle', font: 'mitr' }),
        H(1, { x: 26, y: 15, w: 23.5, h: 52, plate: 'ring', plateColor: '#E2B867', pbColor: '#C8102E', pbText: '#FFE08A', pbadge: 'circle', font: 'mitr' }),
        H(2, { x: 50, y: 15, w: 23.5, h: 52, plate: 'ring', plateColor: '#E2B867', pbColor: '#C8102E', pbText: '#FFE08A', pbadge: 'circle', font: 'mitr' }),
        nb('menu', { x: 75, y: 4, w: 23, h: 64, title: 'อันดับขายดี', titleColor: '#FFE08A', layout: 'ranked', items: idr(0, 6), accent: '#FFB347', textColor: '#FFF3E0', priceColor: '#FFE066', font: 'kanit', pad: 0.4 }),
        nb('hours', { x: 3, y: 71, w: 44, h: 24, size: 1.3, color: '#FFF3E0', accent: '#FFE066', bg: '#000000', bgOp: 40, open: '17:00', close: '02:00' }),
        nb('card', { x: 50, y: 71, w: 48, h: 24, title: 'โปรคืนนี้', text: 'สั่งครบ 300 บาท\nแถมน้ำเปล่า 1 ขวด', bg: '#000000', bgOp: 50, color: '#FFF3E0', tcolor: '#FFE066', acc: '#FF8A3D', cbc: '#FF8A3D', size: 1.7, font: 'mitr' })
      ]);
    }
    if (id === 'cf-matcha') {
      return mkS({ type: 'image', image: IMG.bright, color: '#8DA88A', blur: 1.9, dim: 34, vig: 18 }, [
        nb('text', { x: 4, y: 3, w: 56, h: 12, text: 'Matcha & Brunch', size: 5, font: 'mitr', color: '#FFFFFF', align: 'left', tshadow: 'soft' }),
        H(0, { x: 3, y: 16, w: 36, h: 74, plate: 'ring', plateColor: '#5E9B6B', fit: 'circle', color: '#FFFFFF', pbColor: '#2F5D3A', pbadge: 'circle', tag: 'เมนูแนะนำ', font: 'mitr' }),
        nb('shape', { opacity: 100, x: 41, y: 16, w: 57, h: 60, color: '#FFFFFF', radius: 2, borderW: 0.25, borderColor: '#BCD3B5' }),
        nb('menu', { x: 42, y: 17, w: 55, h: 58, title: '', layout: 'grid', items: idr(0, 6), cell: 'light', textColor: '#2B4A34', priceColor: '#2F7D4F', img3d: 'plate', font: 'kanit', pad: 0.5 }),
        nb('wifi', { x: 41, y: 79, w: 28, h: 16, size: 1.2, accent: '#2F7D4F', ssid: wifiName, pass: '12345678' }),
        nb('card', { x: 71, y: 79, w: 27, h: 16, title: 'โปรวันนี้', text: 'มัทฉะ + เค้ก\nลด 15%', bg: '#FFFFFF', bgOp: 90, color: '#2B4A34', tcolor: '#2F7D4F', acc: '#2F7D4F', cbc: '#2F7D4F', size: 1.5, font: 'kanit' })
      ]);
    }
    if (id === 'splitmenu') {
      return mkS({ type: 'gradient', color: '#3B2314', color2: '#1B0F08', angle: 160, pattern: 'dots', patColor: '#FFFFFF', patOp: 4, patSize: 3, vig: 40, fx: 'beans', fxCount: 8, fxSize: 2.4, fxSpeed: 3, fxOp: 45 }, [
        nb('frame', { x: 1.2, y: 2.1, w: 97.6, h: 95.8, fstyle: 'double', fc: '#C8924B', fw: 0.28, fr: 1.4 }),
        nb('logo', { x: 3, y: 4, w: 18, h: 14, size: 3.4, color: '#F6D9A8' }),
        nb('video', { x: 3, y: 21, w: 36, h: 62, radius: 1.6, vfit: 'cover' }),
        nb('heading', { x: 42, y: 5, w: 54, h: 7, text: 'เครื่องดื่ม', hstyle: 'pill', lc: '#F2C98A', size: 2.2, font: 'mitr' }),
        nb('menu', { x: 42, y: 13, w: 54, h: 36, title: '', layout: 'grid', items: ids(6, 'drink'), cell: 'dark', textColor: '#FFFFFF', priceColor: '#F6D9A8' }),
        nb('heading', { x: 42, y: 51, w: 54, h: 7, text: 'เบเกอรี่', hstyle: 'pill', lc: '#F2C98A', size: 2.2, font: 'mitr' }),
        nb('menu', { x: 42, y: 59, w: 54, h: 27, title: '', layout: 'grid', items: ids(4, 'bakery'), cell: 'dark', textColor: '#FFFFFF', priceColor: '#F6D9A8' }),
        nb('ticker', { x: 0, y: 91, w: 100, h: 7, bg: '#C8924B', color: '#2B170D', text: 'ยินดีต้อนรับ • สั่งเมนูแนะนำวันนี้ • ขอบคุณที่มาอุดหนุน' })
      ]);
    }
    if (id === 'sakura') {
      return mkS({ type: 'gradient', color: '#FFE4EE', color2: '#FFC2D9', angle: 160, pattern: 'dots', patColor: '#FFFFFF', patOp: 25, patSize: 3, vig: 8, fx: 'petals', fxCount: 18, fxSize: 2.2, fxSpeed: 3, fxOp: 85 }, [
        nb('frame', { x: 1.2, y: 2.1, w: 97.6, h: 95.8, fstyle: 'stitch', fc: '#E88AA8', fw: 0.3, fr: 2 }),
        nb('text', { x: 4, y: 4, w: 50, h: 14, text: 'Sakura Café', size: 6.2, font: 'charmonman', color: '#B5446E', align: 'left', tshadow: 'soft' }),
        nb('divider', { x: 4, y: 19, w: 44, h: 5, dstyle: 'ornament', orn: 'daisy', color: '#E88AA8', th: 0.3 }),
        nb('menu', { x: 4, y: 26, w: 62, h: 62, title: 'เมนูแนะนำ', titleColor: '#B5446E', layout: 'grid', items: ids(6), cell: 'light', textColor: '#6B2D45', priceColor: '#B5446E' }),
        nb('hang', { x: 70, y: 4, w: 26, h: 36, board: '#E88AA8', color: '#FFFFFF', rope: '#9A4A66', text: 'ขนมใหม่\nทุกวัน', size: 2.4, font: 'mali' }),
        nb('card', { x: 70, y: 46, w: 26, h: 26, title: 'โปรวันนี้', text: 'เครื่องดื่ม 2 แก้ว\nแถมคุกกี้ 1 ชิ้น', bg: '#FFFFFF', bgOp: 85, color: '#6B2D45', tcolor: '#B5446E', acc: '#B5446E', cbc: '#E88AA8', size: 1.7, font: 'mali' }),
        nb('wifi', { x: 70, y: 76, w: 26, h: 16, size: 1.2, accent: '#B5446E', ssid: wifiName, pass: '12345678' })
      ]);
    }
    if (id === 'boba') {
      return mkS({ type: 'gradient', color: '#FFD86B', color2: '#FF9F5A', angle: 150, pattern: 'dots', patColor: '#FFFFFF', patOp: 14, patSize: 2.4, vig: 10, fx: 'bubbles', fxCount: 16, fxSize: 3, fxSpeed: 4, fxOp: 80 }, [
        nb('text', { x: 4, y: 3, w: 55, h: 16, text: 'BOBA POP!', size: 8, font: 'anton', color: '#FFFFFF', oc: '#7A3B12', ow: 0.28, tshadow: 'hard', tsc: '#7A3B12', align: 'left', anim: 'popIn', animSpeed: 0.9 }),
        nb('banner', { x: 4, y: 21, w: 40, h: 9, text: 'ชานมไข่มุกต้นตำรับ', fill: '#7A3B12', size: 2.2, font: 'mitr' }),
        nb('menu', { x: 4, y: 33, w: 62, h: 55, title: '', layout: 'grid', items: ids(6, 'drink'), cell: 'light', textColor: '#5A2D0C', priceColor: '#C2410C' }),
        nb('badge', { x: 72, y: 6, w: 24, h: sqr(24), kind: 'burst', text: '1 แถม 1', fill: '#E11D48', color: '#FFFFFF', font: 'chonburi', size: 3.4, anim: 'pulse', animSpeed: 1.1, rot: 8 }),
        nb('arrow', { x: 62, y: 40, w: 12, h: 12, astyle: 'curve', color: '#7A3B12', th: 0.9, rot: 20 }),
        nb('sticker', { x: 74, y: 40, w: 20, h: sqr(20), emoji: 'takeaway', anim: 'float', animSpeed: 2.4 }),
        nb('ticker', { x: 0, y: 91, w: 100, h: 7, bg: '#7A3B12', text: 'ไข่มุกเคี้ยวหนึบ • หวานน้อยได้ • สั่งผ่าน LINE ได้เลย' })
      ]);
    }
    if (id === 'bistro') {
      return mkS({ type: 'gradient', color: '#14352A', color2: '#08150F', angle: 165, pattern: 'diagonal', patColor: '#FFFFFF', patOp: 4, patSize: 3, vig: 45, fx: 'sparkle', fxCount: 10, fxSize: 1.6, fxSpeed: 3, fxOp: 55 }, [
        nb('frame', { x: 1.2, y: 2.1, w: 97.6, h: 95.8, fstyle: 'ornate', fc: '#D9B26A', fw: 0.28, fr: 1.2 }),
        nb('curve', { x: 20, y: 3, w: 60, h: 28, text: brand.toUpperCase(), bend: 45, fs: 26, color: '#E7C47E', font: 'charmonman', ls: 1, weight: 700 }),
        nb('divider', { x: 30, y: 27, w: 40, h: 5, dstyle: 'ornament', orn: 'wheat', color: '#D9B26A', th: 0.3 }),
        nb('menu', { x: 5, y: 33, w: 58, h: 56, title: 'Chef\'s Selection', titleColor: '#E7C47E', layout: 'ranked', items: ids(6), accent: '#D9B26A', textColor: '#F6EEDC', priceColor: '#E7C47E' }),
        nb('card', { x: 67, y: 33, w: 28, h: 28, title: 'Signature', text: 'เมนูแนะนำของเชฟ\nเสิร์ฟพร้อมสลัดสด', bg: '#1B1109', bgOp: 85, color: '#F6E7CB', tcolor: '#F2C98A', acc: '#F2C98A', cbc: '#F2C98A', size: 1.6, font: 'trirong' }),
        nb('hours', { x: 67, y: 64, w: 28, h: 25, size: 1.3, color: '#F6EEDC', accent: '#E7C47E', bg: '#000000', bgOp: 35 })
      ]);
    }
    if (id === 'happyhour') {
      return mkS({ type: 'gradient', color: '#2A0F5C', color2: '#0B0620', angle: 160, pattern: 'rays', patColor: '#FFFFFF', patOp: 6, patSize: 6, patSpin: true, vig: 45, fx: 'stars', fxCount: 18, fxSize: 1.6, fxSpeed: 3, fxOp: 80 }, [
        nb('glow', { x: 20, y: -10, w: 60, h: 55, color: '#F472B6', op: 40, pulse: true, speed: 1 }),
        nb('text', { x: 4, y: 4, w: 60, h: 18, text: 'HAPPY HOUR', size: 8.4, font: 'anton', color: '#FDE68A', align: 'left', ls: 0.1, tshadow: 'neon', tsc: '#F472B6', anim: 'glowpulse', animSpeed: 2 }),
        nb('heading', { x: 4, y: 23, w: 56, h: 6, text: 'ทุกวัน 17:00 - 19:00 น.', hstyle: 'both', color: '#FFFFFF', lc: '#F472B6', size: 2.2, font: 'mitr' }),
        nb('menu', { x: 4, y: 32, w: 58, h: 56, title: 'เครื่องดื่มลดพิเศษ', titleColor: '#F9A8D4', layout: 'grid', items: ids(6, 'drink'), cell: 'dark', textColor: '#FFFFFF', priceColor: '#FDE68A' }),
        nb('badge', { x: 70, y: 6, w: 25, h: sqr(25), kind: 'burst', text: 'ลด\n50%', fill: '#FDE68A', color: '#BE123C', font: 'chonburi', size: 4.2, anim: 'pulse', animSpeed: 1.1, rot: 10 }),
        nb('countdown', { x: 66, y: 40, w: 30, h: 28, size: 3, boxColor: '#1E1038', label: 'โปรหมดเวลาใน' }),
        nb('ticker', { x: 0, y: 91, w: 100, h: 7, bg: '#BE123C', text: 'ค็อกเทลแก้วที่ 2 ลด 50% • สั่งก่อนหมดเวลา • ขอบคุณที่มาอุดหนุน' })
      ]);
    }
    if (id === 'grandopen') {
      return mkS({ type: 'gradient', color: '#FF6A3D', color2: '#C2185B', angle: 140, pattern: 'rays', patColor: '#FFFFFF', patOp: 10, patSize: 6, patSpin: true, vig: 30, fx: 'confetti', fxCount: 28, fxSize: 1.8, fxSpeed: 4, fxOp: 90 }, [
        nb('frame', { x: 0.8, y: 1.4, w: 98.4, h: 97.2, fstyle: 'bulbs', fc: '#FFE08A', fw: 0.3, fr: 1 }),
        nb('text', { x: 6, y: 8, w: 88, h: 24, text: 'GRAND OPENING', size: 9, font: 'anton', color: '#FFE600', oc: '#7A0F2E', ow: 0.3, tshadow: 'hard', tsc: '#4A0A1D', ls: 0.06, anim: 'popIn', animSpeed: 0.9 }),
        nb('banner', { x: 24, y: 36, w: 52, h: 12, text: 'เปิดร้านใหม่ วันนี้เป็นวันแรก!', fill: '#4A0A1D', color: '#FFE600', size: 2.6, font: 'mitr' }),
        nb('text', { x: 8, y: 52, w: 56, h: 22, text: 'รับส่วนลด 20%\nทุกเมนู 7 วันแรก', size: 4, font: 'mitr', color: '#FFFFFF', align: 'left', lh: 1.25, tshadow: 'soft' }),
        nb('qr', { x: 70, y: 50, w: 20, h: sqr(20), label: 'สแกนเพิ่มเพื่อน' }),
        nb('clock', { x: 66, y: 78, w: 30, h: 10, size: 3, mode: 'both' }),
        nb('ticker', { x: 0, y: 91, w: 100, h: 7, bg: '#4A0A1D', text: 'ยินดีต้อนรับสู่ร้านใหม่ • มาลองกันเลย • ขอบคุณที่มาร่วมงานเปิดร้าน' })
      ]);
    }
    if (id === 'vintage') {
      return mkS({ type: 'gradient', color: '#EAD7B0', color2: '#CDB27F', angle: 170, pattern: 'dots', patColor: '#7A5A2B', patOp: 8, patSize: 2, vig: 40 }, [
        nb('frame', { x: 1.5, y: 2.5, w: 97, h: 95, fstyle: 'double', fc: '#6B4A25', fw: 0.3, fr: 0.6 }),
        nb('text', { x: 4, y: 5, w: 58, h: 16, text: brand, size: 6, font: 'charmonman', color: '#4A2F14', align: 'left', tshadow: 'none' }),
        nb('divider', { x: 4, y: 22, w: 56, h: 5, dstyle: 'ornament', orn: 'bean', color: '#6B4A25', th: 0.3 }),
        nb('menu', { x: 4, y: 28, w: 58, h: 62, title: 'รายการอาหารและเครื่องดื่ม', titleColor: '#4A2F14', layout: 'ranked', items: ids(6), accent: '#6B4A25', textColor: '#3B2A1E', priceColor: '#8A3B12' }),
        nb('seal', { x: 70, y: 6, w: 22, h: sqr(22), text: 'FRESH ROASTED • HAND MADE', fill: '#6B4A25', color: '#EAD7B0' }),
        nb('note', { x: 68, y: 40, w: 26, h: 30, text: 'เมนูพิเศษวันนี้\nลาเต้เย็น 65.-\nเค้กชิ้นละ 59.-', paper: '#FFF3C4', color: '#4A3B12', size: 1.9, font: 'itim' }),
        nb('hours', { x: 68, y: 73, w: 26, h: 18, size: 1.1, color: '#3B2A1E', accent: '#8A3B12', bg: '#FFF3C4', bgOp: 80 })
      ]);
    }
    if (id === 'videofull') {
      return mkS({ type: 'color', color: '#000000' }, [
        nb('video', { x: 0, y: 0, w: 100, h: 100, radius: 0, vfit: 'cover' }),
        nb('glass', { x: 2, y: 3, w: 26, h: 13, radius: 1.6, tint: '#000000', tintOp: 35 }),
        nb('logo', { x: 3, y: 4, w: 24, h: 11, size: 3.2, color: '#FFFFFF' }),
        nb('clock', { x: 70, y: 3, w: 27, h: 10, mode: 'both', size: 3.4, tshadow: 'soft' }),
        nb('ticker', { x: 0, y: 91, w: 100, h: 8, bg: '#111111', size: 3, text: 'ยินดีต้อนรับ • เมนูแนะนำวันนี้ • ขอบคุณที่มาอุดหนุน' })
      ]);
    }
    if (id === 'nightmarket') {
      return mkS({ type: 'gradient', color: '#2A1206', color2: '#0F0602', angle: 170, vig: 55, fx: 'embers', fxCount: 16, fxSize: 1.4, fxSpeed: 3, fxOp: 75 }, [
        nb('glow', { x: 10, y: -15, w: 80, h: 60, color: '#FF8A3D', op: 40, pulse: true, speed: 1 }),
        nb('banner', { x: 4, y: 4, w: 46, h: 13, text: 'STREET FOOD NIGHT', fill: '#D90429', color: '#FFE600', size: 2.6, font: 'chonburi' }),
        nb('menu', { x: 4, y: 20, w: 60, h: 68, title: '', layout: 'ranked', items: ids(6), accent: '#FFB347', textColor: '#FFF3E0', priceColor: '#FFE066' }),
        nb('sticker', { x: 68, y: 8, w: 14, h: sqr(14), emoji: 'drumstick', anim: 'float', animSpeed: 2.4 }),
        nb('sticker', { x: 83, y: 12, w: 12, h: sqr(12), emoji: 'ramen', anim: 'bounce', animSpeed: 1.2 }),
        nb('card', { x: 68, y: 34, w: 28, h: 30, title: 'โปรคืนนี้', text: 'สั่งครบ 200.-\nแถมน้ำเปล่า 1 ขวด', bg: '#000000', bgOp: 55, color: '#FFF3E0', tcolor: '#FFE066', acc: '#FF8A3D', cbc: '#FF8A3D', size: 1.7, font: 'mitr' }),
        nb('hours', { x: 68, y: 68, w: 28, h: 22, size: 1.2, color: '#FFF3E0', accent: '#FFE066', bg: '#000000', bgOp: 45, open: '17:00', close: '02:00' })
      ]);
    }
    if (id === 'minimal') {
      return mkS({ type: 'gradient', color: '#FFFFFF', color2: '#EFEAE2', angle: 170, vig: 0 }, [
        nb('heading', { x: 6, y: 5, w: 40, h: 8, text: 'TODAY ON THE MENU', hstyle: 'bar', color: '#2B2B2B', lc: '#C8924B', size: 2.4, font: 'prompt', ls: 0.12 }),
        nb('menu', { x: 4, y: 16, w: 60, h: 72, title: '', layout: 'spotlight', items: ids(6), interval: 5, accent: '#C8924B', textColor: '#2B2B2B', priceColor: '#C8924B', ribbon: 'แนะนำวันนี้' }),
        nb('card', { x: 68, y: 16, w: 28, h: 34, title: 'วันนี้พิเศษ', text: 'สั่งเมนูแนะนำ\nแถมคุกกี้ 1 ชิ้น', bg: '#FFFFFF', bgOp: 100, color: '#2B2B2B', tcolor: '#C8924B', acc: '#C8924B', cbc: '#E5DDD0', size: 1.8, font: 'mitr' }),
        nb('hours', { x: 68, y: 54, w: 28, h: 34, size: 1.5, color: '#2B2B2B', accent: '#C8924B', bg: '#FFFFFF', bgOp: 100 }),
        nb('divider', { x: 6, y: 91, w: 88, h: 4, dstyle: 'solid', color: '#C8924B', th: 0.15 })
      ]);
    }
    if (id === 'retro') {
      return mkS({ type: 'gradient', color: '#F7E7C6', color2: '#F0D49B', angle: 160, pattern: 'stripes', patColor: '#C1272D', patOp: 6, patSize: 3, vig: 12 }, [
        nb('frame', { x: 1.2, y: 2.1, w: 97.6, h: 95.8, fstyle: 'double', fc: '#C1272D', fw: 0.4, fr: 1 }),
        nb('banner', { x: 6, y: 4, w: 44, h: 13, text: 'RETRO DINER', fill: '#C1272D', color: '#FFF4D6', font: 'anton', size: 4, ls: 0.1 }),
        nb('curve', { x: 52, y: 2, w: 44, h: 22, text: 'OPEN DAILY', bend: 40, fs: 22, color: '#C1272D', font: 'anton', ls: 2 }),
        nb('menu', { x: 6, y: 22, w: 46, h: 68, title: 'เมนูของเรา', layout: 'receipt', items: ids(8), ribbon: 'ขอบคุณที่มาอุดหนุน', paper: '#FFFDF5', ink: '#5A1A1A' }),
        nb('hang', { x: 58, y: 28, w: 34, h: 30, text: 'วันนี้พิเศษ!\nเมนูชุดคู่ 99.-', board: '#C1272D', color: '#FFF4D6', rope: '#5A1A1A', size: 2.4, font: 'mitr', grain: false }),
        nb('arrow', { x: 66, y: 60, w: 14, h: 14, astyle: 'wave', color: '#C1272D', th: 1, rot: 90 }),
        nb('note', { x: 62, y: 72, w: 28, h: 18, text: 'ถามพนักงานเรื่อง\nเมนูลับได้นะ', rot: 3, size: 1.8 })
      ]);
    }
    if (id === 'dessert') {
      return mkS({ type: 'gradient', color: '#FFF3E8', color2: '#FAD2DE', angle: 160, pattern: 'dots', patColor: '#E88AA8', patOp: 10, patSize: 3, vig: 10, fx: 'hearts', fxCount: 10, fxSize: 2.6, fxSpeed: 2.5, fxOp: 55 }, [
        nb('frame', { x: 1.2, y: 2.1, w: 97.6, h: 95.8, fstyle: 'stitch', fc: '#D9628B', fw: 0.25, fr: 2 }),
        nb('hang', { x: 4, y: 3, w: 32, h: 30, text: 'DESSERT\nขนมอบสดใหม่', board: '#E88AA8', color: '#FFFFFF', size: 3.2, font: 'pattaya', rope: '#9A4A66' }),
        nb('card', { x: 4, y: 37, w: 32, h: 26, title: 'โปรวันนี้', text: 'เค้กชิ้นที่ 2 ลด 20%\nเมื่อสั่งคู่กับเครื่องดื่ม', bg: '#FFFFFF', bgOp: 80, color: '#6B2D45', tcolor: '#B5446E', acc: '#E88AA8', cbc: '#E88AA8', size: 1.7, font: 'mitr' }),
        nb('hours', { x: 4, y: 66, w: 32, h: 24, size: 1.45, color: '#6B2D45', accent: '#B5446E', bg: '#FFFFFF', bgOp: 75 }),
        nb('menu', { x: 39, y: 5, w: 57, h: 83, title: '', layout: 'polaroid', items: ids(8, 'bakery').concat(ids(8).filter(i => !ids(8, 'bakery').includes(i))).slice(0, 8), ink: '#6B2D45', accent: '#C2410C', scale: 1.05 }),
        nb('divider', { x: 39, y: 89, w: 57, h: 4, dstyle: 'wave', color: '#E88AA8', th: 0.3 })
      ]);
    }
    if (id === 'chalk') {
      return mkS({ type: 'gradient', color: '#2D3E34', color2: '#1B2720', angle: 160, pattern: 'dots', patColor: '#FFFFFF', patOp: 5, patSize: 3, vig: 40, fx: 'sparkle', fxCount: 10, fxSize: 1.6, fxSpeed: 3, fxOp: 40 }, [
        nb('frame', { x: 1.2, y: 2.1, w: 97.6, h: 95.8, fstyle: 'double', fc: '#B9803F', fw: 0.5, fr: 0.8 }),
        nb('banner', { x: 30, y: 3, w: 40, h: 12, text: "TODAY'S MENU", fill: '#B9803F', color: '#FFF6E5', font: 'bebas', size: 3.4, ls: 0.1 }),
        nb('shape', { x: 5, y: 20, w: 44, h: 66, color: '#1F2D25', borderW: 0.8, borderColor: '#B9803F', radius: 0.8 }),
        nb('menu', { x: 6, y: 21, w: 42, h: 64, title: 'เครื่องดื่ม', items: ids(8, 'drink'), layout: 'list', cell: 'none', titleFont: 'itim', font: 'itim', titleColor: '#FFD27A', textColor: '#F5F1E4', priceColor: '#FFD27A' }),
        nb('chalk', { x: 51, y: 20, w: 44, h: 30, text: 'เมนูแนะนำวันนี้\nสั่งครบ 2 แก้ว ลด 10.-\nขนมปังปิ้งเนยสด 45.-\nถามพนักงานได้เลย', size: 2.1 }),
        nb('divider', { x: 51, y: 51, w: 44, h: 2.5, dstyle: 'dashed', color: '#F5F1E4', th: 0.25 }),
        nb('hours', { x: 51, y: 55, w: 44, h: 26, size: 1.5, bg: '#1F2D25', bgOp: 90, color: '#F5F1E4', accent: '#FFD27A', title: 'เปิดบริการ' }),
        nb('heading', { x: 5, y: 89, w: 90, h: 6, text: 'ขอบคุณที่มาอุดหนุน', hstyle: 'dots', color: '#F5F1E4', lc: '#B9803F', size: 2, font: 'itim' })
      ]);
    }
    if (id === 'matcha') {
      return mkS({ type: 'gradient', color: '#EAF4DC', color2: '#BFDDA0', angle: 160, pattern: 'dots', patColor: '#4E7D32', patOp: 8, patSize: 3, vig: 10, fx: 'leaves', fxCount: 8, fxSize: 3.4, fxSpeed: 2, fxOp: 60 }, [
        nb('frame', { x: 1.2, y: 2.1, w: 97.6, h: 95.8, fstyle: 'ornate', fc: '#4E7D32', fw: 0.28, fr: 2 }),
        nb('glow', { x: 20, y: -10, w: 60, h: 55, color: '#FFFFFF', op: 70, shape: 'ellipse' }),
        nb('curve', { x: 20, y: 2, w: 60, h: 28, text: 'MATCHA CAFE', bend: 55, fs: 25, color: '#2F5D1E', oc: '#FFFFFF', ow: 1.2, font: 'pattaya', ls: 1 }),
        nb('heading', { x: 25, y: 28, w: 50, h: 7, text: 'เมนูมัทฉะและชาเขียว', hstyle: 'both', color: '#2F5D1E', lc: '#4E7D32', size: 2.6, font: 'mitr' }),
        nb('menu', { x: 6, y: 37, w: 88, h: 30, title: '', layout: 'bubbles', items: ids(6, 'drink'), accent: '#4E7D32', textColor: '#254717', priceColor: '#2F5D1E' }),
        nb('card', { x: 6, y: 70, w: 42, h: 21, title: 'เพิ่มความอร่อย', text: 'เปลี่ยนเป็นนมโอ๊ต +10.-\nเพิ่มวิปครีม +10.-', bg: '#FFFFFF', bgOp: 75, color: '#254717', tcolor: '#2F5D1E', acc: '#4E7D32', cbc: '#4E7D32', size: 1.7, font: 'mitr' }),
        nb('wifi', { x: 52, y: 71, w: 42, h: 20, size: 1.6, accent: '#4E7D32', ssid: 'MatchaCafe', pass: '12345678' })
      ]);
    }
    if (id === 'brunch') {
      return mkS({ type: 'gradient', color: '#FFF8E7', color2: '#FBE3B8', angle: 160, pattern: 'checker', patColor: '#E07A1F', patOp: 4, patSize: 4, vig: 8 }, [
        nb('frame', { x: 1.2, y: 2.1, w: 97.6, h: 95.8, fstyle: 'stitch', fc: '#E07A1F', fw: 0.25, fr: 1.6 }),
        nb('hang', { x: 4, y: 3, w: 29, h: 36, text: 'BRUNCH\nเสิร์ฟถึง 11:00', board: '#C8671A', color: '#FFF3E0', size: 3, font: 'bebas', rope: '#7A3E0B' }),
        nb('note', { x: 5, y: 45, w: 27, h: 30, text: 'เมนูพิเศษวันนี้\nไข่เบเนดิกต์ + กาแฟ\nเพียง 129.-', rot: -4, size: 2 }),
        nb('divider', { x: 5, y: 80, w: 27, h: 5, dstyle: 'zigzag', color: '#E07A1F', th: 0.28 }),
        nb('menu', { x: 36, y: 6, w: 60, h: 70, title: '', layout: 'duo', items: ids(6), cell: 'light', interval: 5, textColor: '#5A2D0C', priceColor: '#B8560E' }),
        nb('banner', { x: 38, y: 80, w: 56, h: 12, text: 'อาหารเช้าทุกวัน 07:00 - 11:00 น.', fill: '#B8560E', size: 2, font: 'mitr' })
      ]);
    }
    if (id === 'summer') {
      return mkS({ type: 'gradient', color: '#00B4DB', color2: '#0072A8', angle: 160, pattern: 'diagonal', patColor: '#FFFFFF', patOp: 5, patSize: 3, vig: 15, fx: 'bubbles', fxCount: 14, fxSize: 2.6, fxSpeed: 4, fxOp: 70 }, [
        nb('frame', { x: 1.2, y: 2.1, w: 97.6, h: 95.8, fstyle: 'neon', fc: '#FFFFFF', fw: 0.3, fr: 2 }),
        nb('glow', { x: 15, y: -8, w: 70, h: 60, color: '#FFFFFF', op: 45 }),
        nb('curve', { x: 15, y: 1, w: 70, h: 32, text: 'COOL DRINKS', bend: 60, fs: 27, color: '#FFFFFF', oc: '#005F87', ow: 1.6, font: 'anton', ls: 2 }),
        nb('glass', { x: 3, y: 36, w: 94, h: 33, radius: 2, tint: '#FFFFFF', tintOp: 16 }),
        nb('menu', { x: 4, y: 38, w: 92, h: 29, title: '', layout: 'marquee', items: ids(8, 'drink'), cell: 'light', speed: 3, textColor: '#FFFFFF', priceColor: '#FFE066' }),
        nb('card', { x: 5, y: 72, w: 44, h: 20, title: 'ซัมเมอร์โปร', text: '1 แถม 1 ทุกวันพุธ\nเฉพาะเครื่องดื่มเย็น', bg: '#003F5C', bgOp: 70, color: '#FFFFFF', tcolor: '#FFD27A', acc: '#FF7A00', cbc: '#FFFFFF', size: 1.8, font: 'mitr' }),
        nb('arrow', { x: 51, y: 70, w: 14, h: 14, astyle: 'curve', color: '#FFE066', th: 0.9, rot: -35 }),
        nb('wifi', { x: 66, y: 73, w: 29, h: 18, size: 1.4, accent: '#0072A8', ssid: 'CoolCafe', pass: '12345678' })
      ]);
    }
    if (id === 'night') {
      return mkS({ type: 'gradient', color: '#120B24', color2: '#05030D', angle: 160, pattern: 'grid', patColor: '#8B5CF6', patOp: 6, patSize: 4, vig: 50, fx: 'sparkle', fxCount: 16, fxSize: 1.8, fxSpeed: 3, fxOp: 70 }, [
        nb('frame', { x: 1.2, y: 2.1, w: 97.6, h: 95.8, fstyle: 'neon', fc: '#F472B6', fw: 0.3, fr: 2 }),
        nb('glow', { x: -5, y: -15, w: 60, h: 60, color: '#F472B6', op: 40 }),
        nb('text', { x: 6, y: 4, w: 60, h: 16, text: 'NIGHT BAR', size: 6.4, font: 'anton', color: '#F9A8D4', align: 'left', ls: 0.15, tshadow: 'neon', tsc: '#F472B6', anim: 'glowpulse', animSpeed: 2 }),
        nb('heading', { x: 6, y: 21, w: 52, h: 6, text: 'HAPPY HOUR 17:00 - 19:00', hstyle: 'both', color: '#FDE68A', lc: '#F472B6', size: 2, font: 'prompt' }),
        nb('glass', { x: 4, y: 29, w: 58, h: 62, radius: 2, tint: '#8B5CF6', tintOp: 12, gbc: '#F472B6' }),
        nb('menu', { x: 5, y: 31, w: 56, h: 58, title: 'เมนูแนะนำ', layout: 'ranked', items: ids(6), accent: '#F472B6', titleColor: '#F9A8D4', textColor: '#FFFFFF', priceColor: '#FDE68A' }),
        nb('card', { x: 66, y: 8, w: 29, h: 32, title: 'คืนนี้พิเศษ', text: 'ค็อกเทลแก้วที่ 2\nลด 50%\nถึงเที่ยงคืน', bg: '#1E1038', bgOp: 85, color: '#FFFFFF', tcolor: '#F9A8D4', acc: '#F472B6', cbc: '#F472B6', size: 1.8, font: 'mitr' }),
        nb('arrow', { x: 63, y: 42, w: 12, h: 12, astyle: 'curve', color: '#F9A8D4', th: 0.9, rot: 100 }),
        nb('hours', { x: 66, y: 60, w: 29, h: 28, size: 1.5, color: '#FFFFFF', accent: '#F9A8D4', bg: '#1E1038', bgOp: 85, open: '17:00', close: '02:00' })
      ]);
    }
    const s = presetStateBase(id, ctx);
    const drop = (fn) => { s.blocks = s.blocks.filter(b => !fn(b)); };
    if (id === 'coffee') {
      s.blocks.splice(1, 0, nb('glow', { x: 20, y: -12, w: 60, h: 50, color: '#FFB347', op: 35 }));
    } else if (id === 'promo') {
      s.bg.fx = 'sparkle'; s.bg.fxCount = 14; s.bg.fxSize = 2.4; s.bg.fxSpeed = 3; s.bg.fxOp = 70;
      drop(b => b.type === 'sticker' && b.emoji === 'latte');
      s.blocks.unshift(nb('glow', { x: 55, y: -5, w: 50, h: 85, color: '#FFE600', op: 55, pulse: true, speed: 1 }));
      s.blocks.unshift(nb('frame', { x: 0.8, y: 1.4, w: 98.4, h: 97.2, fstyle: 'bulbs', fc: '#FFE08A', fw: 0.3, fr: 1 }));
      s.blocks.push(nb('arrow', { x: 46, y: 41, w: 14, h: 14, astyle: 'curve', color: '#FFFFFF', th: 0.9, rot: 55, dash: true }));
    } else if (id === 'welcome') {
      s.bg.fx = 'steam'; s.bg.fxCount = 8; s.bg.fxSize = 3.4; s.bg.fxSpeed = 3; s.bg.fxOp = 45;
      s.blocks.unshift(nb('glass', { x: 6, y: 24, w: 88, h: 42, radius: 2.5, tint: '#FFFFFF', tintOp: 10 }));
      s.blocks.unshift(nb('glow', { x: 25, y: 10, w: 50, h: 70, color: '#4FD1E8', op: 30 }));
      s.blocks.unshift(nb('frame', { x: 1.5, y: 2.5, w: 97, h: 95, fstyle: 'corners', fc: '#F6D9A8', fw: 0.35, flen: 6, fr: 1.2 }));
      s.blocks.push(nb('wifi', { x: 25, y: 70, w: 50, h: 19, size: 1.6, ssid: ((ctx && ctx.store && (ctx.store.brandMain || ctx.store.name)) || 'MyCafe').replace(/[^A-Za-z0-9_-]/g, '') || 'MyCafe', pass: '12345678', qr: false }));
    } else if (id === 'menuboard') {
      s.bg.fx = 'sparkle'; s.bg.fxCount = 8; s.bg.fxSize = 1.6; s.bg.fxSpeed = 3; s.bg.fxOp = 50;
      s.blocks.unshift(nb('frame', { x: 1.2, y: 2.1, w: 97.6, h: 95.8, fstyle: 'ornate', fc: '#FFD27A', fw: 0.28, fr: 1.2 }));
      s.blocks.push(nb('banner', { x: 66, y: 5, w: 28, h: 10, text: 'เมนูแนะนำ', fill: '#B45309', size: 2.6 }));
      s.blocks.push(nb('divider', { x: 52, y: 63.5, w: 22, h: 4, dstyle: 'wave', color: '#FFD27A', th: 0.3 }));
      s.blocks.push(nb('card', { x: 52, y: 70, w: 22, h: 20, title: 'ท็อปปิ้ง', text: 'ไข่มุก / เจลลี่ +10.-', bg: '#000000', bgOp: 35, color: '#FFFFFF', tcolor: '#FFD27A', acc: '#FFD27A', cbc: '#FFD27A', size: 1.4, font: 'mitr' }));
    } else if (id === 'menuvideo') {
      s.bg.fx = 'steam'; s.bg.fxCount = 6; s.bg.fxSize = 3; s.bg.fxSpeed = 3; s.bg.fxOp = 35;
      s.blocks.unshift(nb('glass', { x: 2.5, y: 20.5, w: 60, h: 68, radius: 2, tint: '#FFFFFF', tintOp: 8 }));
      s.blocks.unshift(nb('glow', { x: 55, y: -10, w: 45, h: 60, color: '#FFB347', op: 30 }));
      s.blocks.unshift(nb('frame', { x: 1.2, y: 2.1, w: 97.6, h: 95.8, fstyle: 'corners', fc: '#F6D9A8', fw: 0.3, flen: 5, fr: 1 }));
      s.blocks.push(nb('heading', { x: 24, y: 17.5, w: 30, h: 5, text: 'เมนูวันนี้', hstyle: 'pill', lc: '#F2C98A', size: 1.9, font: 'mitr' }));
    }
    return s;
  }

  const presetState = (id, ctx) => templateState(id, ctx);
  function defaultState(ctx) {
    const nb = (t, o) => ({ ...newBlock(t, ctx), ...o });
    const blocks = [
      nb('logo', { x: 3, y: 4, w: 18, h: 14 }),
      nb('text', { x: 24, y: 5, w: 50, h: 12, text: 'เมนูแนะนำประจำวัน', size: 4.2, align: 'left', weight: 700, color: '#F6D9A8', tshadow: 'soft' }),
      nb('menu', { x: 3, y: 22, w: 58, h: 64, title: 'เครื่องดื่มยอดนิยม' })
    ];
    if (((ctx && ctx.videos) || []).length) blocks.push(nb('video', { x: 65, y: 22, w: 31, h: 64 }));
    blocks.push(nb('text', { x: 3, y: 89, w: 94, h: 7, text: 'ขอบคุณที่มาอุดหนุน • Thank you', size: 2, align: 'center', weight: 400, color: '#E8D2B5' }));
    return { kind: 'free-canvas', v: 2, bg: { type: 'gradient', color: '#3B2314', color2: '#1B100A', angle: 135, dim: 35 }, blocks };
  }

  /* ---------- วิดีโอ ---------- */
  function ytId(url) {
    const m = String(url || '').match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
    return m ? m[1] : '';
  }
  function mountVideo(host, video, fitMode) {
    const raw = String((video && video.url) || '').trim();
    const id = ytId(raw);
    host.textContent = '';
    if (id) {
      const f = document.createElement('iframe');
      f.src = `https://www.youtube.com/embed/${id}?autoplay=1&mute=1&loop=1&playlist=${id}&controls=0&rel=0&modestbranding=1`;
      f.allow = 'autoplay; encrypted-media; picture-in-picture';
      f.style.cssText = 'width:100%;height:100%;border:0;display:block;';
      host.appendChild(f);
      return;
    }
    const candidates = raw ? [raw] : ['../assets/promo.mp4', 'assets/promo.mp4', './assets/promo.mp4', '/assets/promo.mp4'];
    let i = 0;
    const next = () => {
      if (i >= candidates.length) { host.textContent = 'ไม่พบไฟล์วิดีโอ'; return; }
      const v = document.createElement('video');
      v.src = candidates[i++];
      v.autoplay = true; v.muted = true; v.loop = true; v.playsInline = true;
      v.setAttribute('playsinline', ''); v.setAttribute('muted', '');
      v.style.cssText = `width:100%;height:100%;object-fit:${fitMode || 'cover'};display:block;`;
      v.addEventListener('error', () => { v.remove(); next(); }, { once: true });
      v.addEventListener('loadeddata', () => { v.play().catch(() => {}); }, { once: true });
      host.textContent = '';
      host.appendChild(v);
    };
    next();
  }

  /* ---------- สไตล์ตัวอักษร (ใช้ร่วมกันหลายบล็อก) ---------- */
  const DIRS8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [.7, .7], [-.7, .7], [.7, -.7], [-.7, -.7]];
  function applyTextStyle(t, s, b, sizeOverride) {
    t.style.fontSize = U(sizeOverride != null ? sizeOverride : (b.size || 3));
    t.style.fontWeight = b.weight || 600;
    t.style.textAlign = b.align || 'left';
    t.style.fontFamily = FONTS[b.font] || FONTS.prompt;
    t.style.lineHeight = num(b.lh, 1.25);
    if (b.ls) t.style.letterSpacing = U(b.ls);
    if (b.italic) t.style.fontStyle = 'italic';
    if (b.underline) t.style.textDecoration = 'underline';
    if (b.upper) t.style.textTransform = 'uppercase';
    const color = safeColor(b.color, '#ffffff');
    const tsType = b.tshadow || (b.shadow === true ? 'soft' : 'none');
    const tsc = safeColor(b.tsc, '#000000');
    if (b.tg) {
      s.style.backgroundImage = `linear-gradient(${num(b.tga, 90)}deg, ${color}, ${safeColor(b.color2, '#FFD27A')})`;
      s.style.webkitBackgroundClip = 'text'; s.style.backgroundClip = 'text';
      s.style.color = 'transparent'; s.style.webkitTextFillColor = 'transparent';
      if (tsType !== 'none') s.style.filter = `drop-shadow(0 ${U(.2)} ${U(.5)} ${rgba(tsc, .7)})`;
    } else {
      t.style.color = color;
      const sh = [];
      if (num(b.ow, 0) > 0) { const w = b.ow, c = safeColor(b.oc, '#000000'); DIRS8.forEach(([dx, dy]) => sh.push(`${U(dx * w)} ${U(dy * w)} 0 ${c}`)); }
      if (tsType === 'soft') sh.push(`0 ${U(.15)} ${U(.6)} ${rgba(tsc, .65)}`);
      else if (tsType === 'hard') sh.push(`${U(.3)} ${U(.3)} 0 ${tsc}`);
      else if (tsType === 'neon') { const c = safeColor(b.tsc, color); sh.push(`0 0 ${U(.4)} ${c}`, `0 0 ${U(1)} ${c}`, `0 0 ${U(2.2)} ${c}`); }
      if (sh.length) t.style.textShadow = sh.join(',');
    }
    if (b.hl && !b.tg) {
      s.style.background = safeColor(b.hlColor, '#E11D48');
      s.style.padding = `${U(.15)} ${U(.8)}`;
      s.style.borderRadius = U(num(b.hlRadius, 0.6));
      s.style.webkitBoxDecorationBreak = 'clone'; s.style.boxDecorationBreak = 'clone';
    }
  }
  function fitText(inn, t, b) {
    let lo = 0.6, hi = Math.max(2, num(b.fitMax, 40));
    for (let i = 0; i < 11; i++) {
      const mid = (lo + hi) / 2;
      t.style.fontSize = U(mid);
      if (t.offsetHeight <= inn.clientHeight + 0.5 && t.scrollWidth <= inn.clientWidth + 0.5) lo = mid; else hi = mid;
    }
    t.style.fontSize = U(lo);
  }

  /* ---------- ป้าย (Badge) ---------- */
  function burstPoints(n, ro, ri) {
    const pts = [];
    for (let i = 0; i < n * 2; i++) {
      const r = i % 2 ? ri : ro, a = -Math.PI / 2 + i * Math.PI / n;
      pts.push((50 + r * Math.cos(a)).toFixed(1) + ',' + (50 + r * Math.sin(a)).toFixed(1));
    }
    return pts.join(' ');
  }
  const SVG_SHAPES = {
    burst: `<polygon points="${burstPoints(14, 50, 40)}"/>`,
    ribbon: '<polygon points="0,12 100,12 91,50 100,88 0,88 9,50"/>',
    tag: '<path fill-rule="evenodd" d="M0 50 L16 10 H100 V90 H16 Z M9 50 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0Z"/>',
    bubble: '<path d="M6 4H94Q100 4 100 10V62Q100 68 94 68H42L24 94L28 68H6Q0 68 0 62V10Q0 4 6 4Z"/>',
    arrow: '<polygon points="0,22 62,22 62,2 100,50 62,98 62,78 0,78"/>',
    diamond: '<polygon points="50,0 100,50 50,100 0,50"/>'
  };
  function badgeShape(b) {
    const kind = b.kind || 'burst';
    const f1 = safeColor(b.fill, '#E11D48'), f2 = safeColor(b.fill2, '#F97316');
    const sw = num(b.sw, 0), sc = safeColor(b.sc, '#ffffff');
    if (SVG_SHAPES[kind]) {
      const gid = 'g' + Math.random().toString(36).slice(2, 8);
      const defs = b.fgrad ? `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${f1}"/><stop offset="1" stop-color="${f2}"/></linearGradient></defs>` : '';
      const wrap = mk('div', 'cb-badge-svg');
      wrap.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="width:100%;height:100%;display:block;overflow:visible">${defs}<g fill="${b.fgrad ? `url(#${gid})` : f1}" stroke="${sw > 0 ? sc : 'none'}" stroke-linejoin="round" style="stroke-width:${U(sw)}">${SVG_SHAPES[kind]}</g></svg>`;
      return wrap;
    }
    const d = mk('div', 'cb-badge-div');
    d.style.background = b.fgrad ? `linear-gradient(135deg, ${f1}, ${f2})` : f1;
    d.style.borderRadius = kind === 'circle' ? '50%' : (kind === 'pill' ? '999px' : U(num(b.radius, 1)));
    if (sw > 0) d.style.border = `${U(sw)} solid ${sc}`;
    return d;
  }

  /* ---------- วาดแต่ละชนิดบล็อก ---------- */
  /* แสงสะท้อนวิ่งผ่าน (เหมือนแสงไฟส่องสินค้าในโฆษณา): วิ่งแป๊บเดียวแล้วพักตามช่วงเวลาที่ตั้ง */
  function addShine(parent, b, circle) {
    const dir = b.shine; if (!dir || !/^(ltr|rtl|both)$/.test(dir)) return;
    const w = mk('div', 'cb-shine' + (circle ? ' circ' : '')), i = mk('i');
    w.style.setProperty('--si', Math.max(2, num(b.shineEvery, 7)) + 's'); w.style.setProperty('--sd', Math.max(0, num(b.shineDelay, 1)) + 's');
    w.style.setProperty('--sw', Math.min(80, Math.max(10, num(b.shineW, 38))) + '%');
    w.style.setProperty('--sc', rgba(safeColor(b.shineColor, '#FFFFFF'), Math.min(100, num(b.shineOp, 70)) / 100));
    i.style.animationName = dir === 'ltr' ? 'cv-shine-r' : dir === 'rtl' ? 'cv-shine-l' : 'cv-shine-b';
    w.appendChild(i); parent.appendChild(w);
  }
  /* แสงสะท้อนเฉพาะ "ตัวสินค้า" (ตามรูปทรงจริงของ PNG พื้นใส ไม่ออกนอกขอบ):
     ซ้อนสำเนารูปเดียวกันที่สว่างขึ้น แล้วใช้มาสก์ไล่เฉดให้เห็นเป็นลำแสงที่วิ่งผ่าน */
  function shineMode(b) { return b.shineMode || ((b.type === 'hero' || b.type === 'shelf' || b.type === 'combo') ? 'product' : 'frame'); }
  function addShineImg(wrap, url, b, cls) {
    const dir = b.shine; if (!dir || !/^(ltr|rtl|both)$/.test(dir) || !url) return false;
    const w = Math.min(80, Math.max(10, num(b.shineW, 38)));
    const im = document.createElement('img'); im.alt = ''; im.src = url; im.className = 'shine-img' + (cls ? ' ' + cls : '');
    im.style.setProperty('--si', Math.max(2, num(b.shineEvery, 7)) + 's'); im.style.setProperty('--sd', Math.max(0, num(b.shineDelay, 1)) + 's');
    im.style.setProperty('--sw', w + '%'); im.style.setProperty('--so', String(Math.min(100, num(b.shineOp, 70)) / 100));
    im.style.setProperty('--p0', (-w / (100 - w) * 100).toFixed(1) + '%'); im.style.setProperty('--p1', (100 / (100 - w) * 100).toFixed(1) + '%');
    im.style.animationName = dir === 'ltr' ? 'cv-sm-r' : dir === 'rtl' ? 'cv-sm-l' : 'cv-sm-b';
    im.addEventListener('error', () => im.remove(), { once: true }); wrap.appendChild(im); return true;
  }

  /* ชื่อเมนูภาษาอังกฤษ: ใช้ช่อง "ชื่ออังกฤษ" ของสินค้า ถ้าว่างจะแปลจากพจนานุกรมนี้ให้อัตโนมัติ */
  const EN_MAP = { 'กาแฟ': 'Coffee', 'เอสเพรสโซ่': 'Espresso', 'เอสเพรสโซ': 'Espresso', 'อเมริกาโน่': 'Americano', 'ลาเต้': 'Latte', 'คาปูชิโน่': 'Cappuccino', 'คาปูชิโน': 'Cappuccino', 'มอคค่า': 'Mocha', 'มัทฉะ': 'Matcha', 'มัทฉะลาเต้': 'Matcha Latte', 'ชาไทย': 'Thai Tea', 'ชาเขียว': 'Green Tea', 'ชานม': 'Milk Tea', 'ชาเขียวนม': 'Green Milk Tea', 'ชานมไข่มุก': 'Bubble Milk Tea', 'ชาไข่มุก': 'Bubble Tea', 'โกโก้': 'Cocoa', 'นมสด': 'Fresh Milk', 'นมชมพู': 'Pink Milk', 'นมชมพูสตรอเบอร์รี่': 'Strawberry Pink Milk', 'นมชมพูสตรอว์เบอร์รี่': 'Strawberry Pink Milk', 'เลมอนโซดา': 'Lemon Soda', 'บลูเบอร์รี่โซดา': 'Blueberry Soda', 'แดงโซดา': 'Red Soda', 'น้ำส้ม': 'Orange Juice', 'น้ำเปล่า': 'Drinking Water', 'โซดา': 'Soda', 'สมูทตี้': 'Smoothie', 'ครัวซองต์': 'Croissant', 'บราวนี่': 'Brownie', 'ชีสเค้ก': 'Cheesecake', 'เค้ก': 'Cake', 'ช็อกโกแลตเค้ก': 'Chocolate Cake', 'คุกกี้': 'Cookie', 'มัฟฟิน': 'Muffin', 'ขนมปัง': 'Bread', 'แซนด์วิช': 'Sandwich', 'ข้าวผัด': 'Fried Rice', 'ผัดไทย': 'Pad Thai', 'ต้มยำกุ้ง': 'Tom Yum Goong', 'ต้มข่าไก่': 'Tom Kha Gai', 'ส้มตำ': 'Papaya Salad', 'แกงเขียวหวาน': 'Green Curry', 'แกงมัสมั่น': 'Massaman Curry', 'ผัดกะเพรา': 'Basil Stir-fry', 'ข้าวมันไก่': 'Chicken Rice', 'ข้าวเหนียวมะม่วง': 'Mango Sticky Rice', 'ไก่ทอด': 'Fried Chicken', 'เฟรนช์ฟรายส์': 'French Fries', 'เบอร์เกอร์': 'Burger', 'พิซซ่า': 'Pizza', 'สปาเกตตี': 'Spaghetti', 'สลัด': 'Salad', 'ซุป': 'Soup', 'ไอศกรีม': 'Ice Cream' };
  function autoEn(th) {
    th = String(th || '').trim(); if (!th) return '';
    if (EN_MAP[th]) return EN_MAP[th];
    const mods = [['เย็น', 'Iced '], ['ร้อน', 'Hot ']];
    for (const [s, pre] of mods) if (th.endsWith(s) && EN_MAP[th.slice(0, -s.length)]) return pre + EN_MAP[th.slice(0, -s.length)];
    if (th.endsWith('ปั่น') && EN_MAP[th.slice(0, -4)]) return EN_MAP[th.slice(0, -4)] + ' Frappe';
    return '';
  }
  function nameOf(p, mode) {
    const th = String((p && p.name) || '').trim(), en = String((p && p.nameEn) || '').trim() || autoEn(th);
    mode = mode || 'both';
    if (mode === 'th') return { main: th, sub: '' };
    if (mode === 'en') return { main: en || th, sub: '' };
    return en ? { main: en, sub: th } : { main: th, sub: '' };
  }
  const BURST_POLY = (() => { const pts = []; for (let i = 0; i < 32; i++) { const a = i / 32 * Math.PI * 2, r = i % 2 ? 42 : 50; pts.push((50 + r * Math.cos(a)).toFixed(1) + '% ' + (50 + r * Math.sin(a)).toFixed(1) + '%'); } return 'polygon(' + pts.join(',') + ')'; })();
  const fillers = {
    text(inn, b, ctx) {
      inn.style.justifyContent = jc(b.align); inn.style.alignItems = ai(b.valign);
      const t = mk('div', 'cb-text'); const s = mk('span', 'cb-text-in');
      s.textContent = b.text || ''; t.appendChild(s);
      applyTextStyle(t, s, b);
      inn.appendChild(t);
      if (b.fit && ctx.fits) ctx.fits.push(() => fitText(inn, t, b));
    },
    badge(inn, b, ctx) {
      inn.style.overflow = 'visible';
      inn.appendChild(badgeShape(b));
      const box = mk('div', 'cb-badge-text');
      box.style.justifyContent = jc(b.align || 'center'); box.style.alignItems = ai(b.valign || 'middle');
      const t = mk('div', 'cb-text'); const s = mk('span', 'cb-text-in');
      s.textContent = b.text || ''; t.appendChild(s);
      applyTextStyle(t, s, { align: 'center', ...b });
      box.appendChild(t); inn.appendChild(box);
      if (b.fit && ctx.fits) ctx.fits.push(() => fitText(box, t, b));
    },
    logo(inn, b, ctx) {
      const store = ctx.store || {};
      if (store.logo) {
        const img = mk('img', 'cb-img'); img.src = store.logo; img.alt = store.name || ''; img.style.objectFit = 'contain';
        inn.appendChild(img);
      } else {
        const wrap = mk('div', 'cb-brand');
        const m = mk('div', 'cb-brand-main');
        m.textContent = store.brandMain || store.name || 'LOGO';
        m.style.fontSize = U(b.size || 4); m.style.color = safeColor(b.color, '#fff'); wrap.appendChild(m);
        if (store.brandSub) {
          const s = mk('div', 'cb-brand-sub'); s.textContent = store.brandSub;
          s.style.fontSize = U((b.size || 4) * 0.42); s.style.color = safeColor(b.color, '#fff'); wrap.appendChild(s);
        }
        inn.appendChild(wrap);
      }
    },
    image(inn, b, ctx) {
      inn.style.borderRadius = U(b.radius);
      if (b.src) {
        const img = mk('img', 'cb-img'); img.src = b.src; img.alt = '';
        img.style.objectFit = b.fit === 'contain' ? 'contain' : 'cover';
        const fl = [];
        if (num(b.bri, 100) !== 100) fl.push(`brightness(${num(b.bri, 100)}%)`);
        if (num(b.con, 100) !== 100) fl.push(`contrast(${num(b.con, 100)}%)`);
        if (num(b.sat, 100) !== 100) fl.push(`saturate(${num(b.sat, 100)}%)`);
        if (num(b.gray, 0) > 0) fl.push(`grayscale(${num(b.gray, 0)}%)`);
        if (num(b.hue, 0) !== 0) fl.push(`hue-rotate(${num(b.hue, 0)}deg)`);
        if (num(b.blur, 0) > 0) fl.push(`blur(${U(b.blur)})`);
        if (fl.length) img.style.filter = fl.join(' ');
        if (b.flip) img.style.transform = 'scaleX(-1)';
        inn.appendChild(img);
      } else if (!ctx.live) {
        const ph = mk('div', 'cb-placeholder'); ph.textContent = 'ยังไม่ได้เลือกรูป'; inn.appendChild(ph);
      }
    },
    video(inn, b, ctx) {
      inn.style.borderRadius = U(b.radius); inn.style.background = '#120c08';
      const video = (ctx.videos || []).find(v => v.id === b.videoId);
      if (!ctx.live) {
        const ph = mk('div', 'cb-placeholder cb-video-ph'); ph.innerHTML = '<span class="cb-play">▶</span>';
        const cap = mk('span', 'cb-cap'); cap.textContent = video ? video.title : 'ยังไม่ได้เลือกวิดีโอ';
        ph.appendChild(cap); inn.appendChild(ph); return;
      }
      if (!video) return;
      const host = mk('div', 'cb-video-host'); inn.appendChild(host); mountVideo(host, video, b.vfit === 'contain' ? 'contain' : 'cover');
    },
    menu(inn, b, ctx) {
      inn.classList.add('cb-menu-in');
      inn.style.fontFamily = FONTS[b.font] || FONTS.prompt;
      if (b.title) {
        const h = mk('div', 'cb-menu-title'); h.textContent = b.title;
        h.style.fontSize = U(b.titleSize || 2.3); h.style.color = safeColor(b.titleColor, '#fff');
        h.style.textAlign = b.titleAlign || 'left';
        if (b.titleFont) h.style.fontFamily = FONTS[b.titleFont] || '';
        inn.appendChild(h);
      }
      const list = b.layout === 'list';
      const grid = mk('div', list ? 'cb-menu-list' : 'cb-menu-grid');
      if (list && num(b.cols, 1) > 1) grid.style.columnCount = Math.round(b.cols);
      const map = {}; (ctx.products || []).forEach(p => { map[p.id] = p; });
      const items = (b.items || []).map(id => map[id]).filter(Boolean);
      if (!items.length && !ctx.live) { const ph = mk('div', 'cb-placeholder'); ph.textContent = 'ยังไม่ได้เลือกเมนู'; inn.appendChild(ph); return; }
      const tc = safeColor(b.textColor, '#fff'), pc = safeColor(b.priceColor, '#fff');
      if (MENU_X[b.layout] && items.length) { inn.style.setProperty('--mx', String(num(b.scale, 1))); MENU_X[b.layout](inn, b, ctx, items, tc, pc); return; }
      items.forEach(p => {
        if (list) {
          const row = mk('div', 'cb-row');
          const nm = mk('span', 'cb-row-nm'); nm.textContent = p.name || ''; nm.style.color = tc;
          const dots = mk('span', 'cb-row-dots'); dots.style.borderBottomColor = rgba(tc, .45);
          row.appendChild(nm); row.appendChild(dots);
          if (b.showPrice !== false) { const pr = mk('span', 'cb-row-pr'); pr.textContent = p.price || ''; pr.style.color = pc; row.appendChild(pr); }
          grid.appendChild(row); return;
        }
        const cell = mk('div', 'cb-cell cb-cell-' + (b.cell || 'dark'));
        const pic = mk('div', 'cb-cell-pic');
        const url = productImageUrl(p);
        const fallback = () => { pic.innerHTML = p.type === 'bakery' ? ICON_CAKE : ICON_CUP; pic.classList.add('cb-cell-icon'); pic.style.color = pc; };
        if (url) {
          const img = document.createElement('img'); img.alt = ''; img.src = url;
          img.addEventListener('error', () => { img.remove(); fallback(); }, { once: true });
          pic.appendChild(img);
        } else fallback();
        const nm = mk('div', 'cb-cell-name'); nm.textContent = p.name || ''; nm.style.color = tc;
        cell.appendChild(pic); cell.appendChild(nm);
        if (b.showPrice !== false) { const pr = mk('div', 'cb-cell-price'); pr.textContent = p.price || ''; pr.style.color = pc; cell.appendChild(pr); }
        grid.appendChild(cell);
      });
      inn.appendChild(grid);
    },
    shape(inn, b) {
      inn.style.background = b.fgrad ? `linear-gradient(${num(b.angle, 135)}deg, ${safeColor(b.color, '#fff')}, ${safeColor(b.color2, '#FFD27A')})` : safeColor(b.color, '#fff');
      inn.style.borderRadius = U(b.radius);
      if (num(b.borderW, 0) > 0) inn.style.border = `${U(b.borderW)} solid ${safeColor(b.borderColor, '#fff')}`;
    },
    sticker(inn, b) {
      inn.innerHTML = STK.svg(b.emoji, 'width:100%;height:100%;display:block;overflow:visible;' + (b.flip ? 'transform:scaleX(-1);' : ''));
      inn.style.overflow = 'visible';
    },
    clock(inn, b, ctx) {
      inn.style.justifyContent = jc(b.align); inn.style.alignItems = ai(b.valign);
      const t = mk('div', 'cb-text cb-clock'); const s = mk('span', 'cb-text-in');
      const timeEl = mk('div', 'cb-clock-time'); const dateEl = mk('div', 'cb-clock-date');
      s.appendChild(timeEl); s.appendChild(dateEl); t.appendChild(s);
      applyTextStyle(t, s, b);
      const mode = b.mode || 'both';
      const loc = b.lang === 'en' ? 'en-GB' : 'th-TH';
      timeEl.style.display = mode === 'date' ? 'none' : '';
      dateEl.style.display = mode === 'time' ? 'none' : '';
      dateEl.style.fontSize = mode === 'date' ? '1em' : '.42em';
      const tick = () => {
        const d = new Date();
        timeEl.textContent = d.toLocaleTimeString(loc, { hour: '2-digit', minute: '2-digit', second: b.seconds ? '2-digit' : undefined, hour12: b.h24 === false });
        dateEl.textContent = d.toLocaleDateString(loc, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
      };
      tick(); if (ctx.timers) ctx.timers.push(setInterval(tick, 1000));
      inn.appendChild(t);
    },
    ticker(inn, b) {
      inn.style.background = b.bg ? safeColor(b.bg, 'transparent') : 'transparent';
      const size = num(b.size, 3), len = String(b.text || '').length;
      const track = mk('div', 'cb-tk');
      const mkGroup = () => {
        const g = mk('div', 'cb-tk-g');
        for (let i = 0; i < 4; i++) { const sp = mk('span', 'cb-tk-i'); sp.textContent = b.text || ''; sp.style.paddingRight = U(size * 2.5); g.appendChild(sp); }
        return g;
      };
      track.appendChild(mkGroup()); track.appendChild(mkGroup());
      track.style.fontSize = U(size); track.style.color = safeColor(b.color, '#fff');
      track.style.fontWeight = b.weight || 600; track.style.fontFamily = FONTS[b.font] || FONTS.prompt;
      const groupW = 4 * (len + 5) * size * 0.5;
      const dur = Math.min(300, Math.max(4, groupW / (Math.max(1, num(b.speed, 4)) * 5)));
      track.style.animationDuration = dur + 's';
      if (b.dir === 'right') track.style.animationDirection = 'reverse';
      inn.appendChild(track);
    },
    countdown(inn, b, ctx) {
      inn.classList.add('cb-cd');
      inn.style.fontFamily = FONTS[b.font] || FONTS.prompt;
      const color = safeColor(b.color, '#fff'), size = num(b.size, 4);
      inn.style.color = color;
      const lab = mk('div', 'cb-cd-label'); lab.textContent = b.label || ''; lab.style.fontSize = U(size * 0.45);
      const row = mk('div', 'cb-cd-row'); const boxes = {};
      [['d', 'วัน'], ['h', 'ชม.'], ['m', 'นาที'], ['s', 'วินาที']].forEach(([k, u]) => {
        const bx = mk('div', 'cb-cd-box'); bx.style.background = safeColor(b.boxColor, '#B91C1C'); bx.style.borderRadius = U(size * 0.2);
        const n = mk('div', 'cb-cd-n'); n.style.fontSize = U(size);
        const l = mk('div', 'cb-cd-u'); l.textContent = u; l.style.fontSize = U(size * 0.3);
        bx.appendChild(n); bx.appendChild(l); row.appendChild(bx); boxes[k] = n;
      });
      const end = mk('div', 'cb-cd-end'); end.textContent = b.endText || ''; end.style.fontSize = U(size * 0.9); end.style.display = 'none';
      inn.appendChild(lab); inn.appendChild(row); inn.appendChild(end);
      const target = new Date(b.target).getTime();
      const tick = () => {
        let diff = Math.floor((target - Date.now()) / 1000);
        if (!isFinite(diff) || diff <= 0) { row.style.display = 'none'; lab.style.display = 'none'; end.style.display = ''; return; }
        row.style.display = ''; lab.style.display = b.label ? '' : 'none'; end.style.display = 'none';
        const p = (n) => String(n).padStart(2, '0');
        boxes.d.textContent = p(Math.floor(diff / 86400)); diff %= 86400;
        boxes.h.textContent = p(Math.floor(diff / 3600)); diff %= 3600;
        boxes.m.textContent = p(Math.floor(diff / 60)); boxes.s.textContent = p(diff % 60);
      };
      tick(); if (ctx.timers) ctx.timers.push(setInterval(tick, 1000));
    },
    pricetable(inn, b) {
      inn.classList.add('ptb-in'); inn.style.fontFamily = FONTS[b.font] || FONTS.prompt;
      const size = num(b.size, 1.9), col = safeColor(b.color, '#2B1B10'), acc = safeColor(b.acc, '#C2410C');
      inn.style.color = col; inn.style.fontSize = U(size);
      if (b.title) { const h = mk('div', 'ptb-title'); h.textContent = b.title; h.style.color = safeColor(b.titleColor, acc); h.style.fontSize = U(size * 1.25); inn.appendChild(h); }
      const cols = String(b.cols || '').split('|').map(s => s.trim()).filter(Boolean);
      if (cols.length) { const r = mk('div', 'ptb-row ptb-head'); r.style.color = acc; r.appendChild(Object.assign(mk('div', 'ptb-nm'), {})); cols.forEach(c => { const e = mk('div', 'ptb-c'); e.textContent = c; r.appendChild(e); }); inn.appendChild(r); }
      String(b.rows || '').split('\n').map(l => l.split('|').map(s => s.trim())).filter(r => r[0]).forEach((r, i) => {
        const row = mk('div', 'ptb-row'); const nm = mk('div', 'ptb-nm'); const sp = mk('span'); sp.textContent = r[0]; nm.appendChild(sp);
        if (b.dots !== false) nm.appendChild(mk('i', 'ptb-dot')); row.appendChild(nm);
        for (let k = 0; k < Math.max(cols.length, r.length - 1); k++) { const c = mk('div', 'ptb-c'); c.textContent = r[k + 1] || ''; c.style.color = safeColor(b.priceColor, acc); row.appendChild(c); }
        if (b.rowLine) row.style.borderBottom = `${U(0.08)} solid ${rgba(col, 0.18)}`;
        inn.appendChild(row);
      });
    },
    wave(inn, b) {
      inn.classList.add('wav-in'); const fill = safeColor(b.fill, '#F5A343'), st = b.wstyle || 'drip';
      let d = '';
      if (st === 'drip') { let x = 0, s = 11; d = 'M0 0H100V18'; const lens = [30, 20, 36, 16, 28, 22, 34, 18]; for (let i = 0; x < 100; i++) { const w = 7 + (i * 5) % 6, L = lens[i % lens.length]; d += ` H${x + 1} C${x + 1} ${L},${x + w - 1} ${L},${x + w - 1} 18`; x += w; } d += ' H100 V0 Z'; d = 'M0 0H100V16' + d.slice(d.indexOf(' H')); }
      else if (st === 'scallop') { d = 'M0 0H100V20'; for (let i = 10; i >= 1; i--) d += ` A5 12 0 0 1 ${(i - 1) * 10} 20`; d += ' Z'; }
      else { d = 'M0 0H100V24 C85 40,70 6,50 22 C30 38,15 8,0 24 Z'; }
      const flip = b.pos === 'bottom' ? ' style="transform:scaleY(-1)"' : '';
      inn.innerHTML = `<svg viewBox="0 0 100 40" preserveAspectRatio="none"${flip}><path d="${d}" fill="${fill}"/></svg>`;
      if (b.shadow !== false) inn.style.filter = 'drop-shadow(0 .3em .4em rgba(0,0,0,.25))';
    },
    shelf(inn, b, ctx) {
      inn.classList.add('shf-in'); inn.style.fontFamily = FONTS[b.font] || FONTS.prompt; inn.style.fontSize = U(1.4);
      const map = {}; (ctx.products || []).forEach(p => { map[p.id] = p; });
      let items = (b.items || []).map(id => map[id]).filter(Boolean); if (!items.length) items = (ctx.products || []).slice(0, 4);
      if (!items.length && !ctx.live) { const ph = mk('div', 'cb-placeholder'); ph.textContent = 'ยังไม่มีสินค้า — เพิ่มที่หน้าเมนู'; inn.appendChild(ph); return; }
      const row = mk('div', 'shf-row');
      items.slice(0, 6).forEach(p => {
        const c = mk('div', 'shf-cell'), pic = mk('div', 'shf-pic');
        if (b.plate !== 'none') { const pl = mk('div', 'hero-plate hp-' + (b.plate || 'disc')); pl.style.setProperty('--pc', safeColor(b.plateColor, '#FFFFFF')); pl.style.setProperty('--pc2', safeColor(b.plateColor2, '#D9D2C5')); pic.appendChild(pl); } else pic.appendChild(mk('div', 'hero-ground'));
        const im = mk('div', 'hero-pic'); im.style.transform = `rotate(${num(b.tilt, -4)}deg)`;
        const url = productImageUrl(p);
        const fb = () => { im.innerHTML = p.type === 'bakery' ? ICON_CAKE : ICON_CUP; im.style.color = safeColor(b.iconColor, '#C8924B'); };
        if (url) { const g = document.createElement('img'); g.alt = ''; g.src = url; if (b.fit === 'circle') g.className = 'hero-circ'; g.addEventListener('error', () => { g.remove(); fb(); }, { once: true }); im.appendChild(g); } else fb();
        pic.appendChild(im); c.appendChild(pic);
        if (shineMode(b) === 'product') { if (!(url && addShineImg(im, url, b, b.fit === 'circle' ? 'hero-circ' : ''))) addShine(pic, b, true); }
        const nm = mk('div', 'shf-nm'); nm.textContent = nameOf(p, b.lang || 'en').main; nm.style.fontSize = U(num(b.nameSize, 1.6)); nm.style.color = safeColor(b.color, '#FFFFFF'); c.appendChild(nm);
        if (b.showPrice !== false && p.price) { const pr = mk('div', 'shf-pr'); pr.textContent = p.price; pr.style.fontSize = U(num(b.nameSize, 1.6) * 1.1); pr.style.color = safeColor(b.priceColor, '#FFD27A'); c.appendChild(pr); }
        row.appendChild(c);
      });
      inn.appendChild(row);
      if (b.plank !== false) { const pk = mk('div', 'shf-plank'); pk.style.setProperty('--wc', safeColor(b.plankColor, '#8A5A33')); inn.appendChild(pk); }
    },
    combo(inn, b, ctx) {
      inn.classList.add('cmb-in'); inn.style.fontFamily = FONTS[b.font] || FONTS.prompt;
      const acc = safeColor(b.acc, '#C8924B'), size = num(b.size, 2.4);
      inn.style.setProperty('--acc', acc); inn.style.background = safeColor(b.bg, '#FFFFFF'); inn.style.color = safeColor(b.color, '#2B1B10');
      inn.style.borderRadius = U(num(b.radius, 2)); inn.style.border = `${U(0.3)} solid ${acc}`;
      const hd = mk('div', 'cmb-head'); hd.textContent = b.title || ''; hd.style.background = acc; hd.style.color = safeColor(b.headColor, '#FFFFFF'); hd.style.fontSize = U(size);
      if (b.tag) { const tg = mk('div', 'cmb-tag'); tg.textContent = b.tag; hd.appendChild(tg); }
      inn.appendChild(hd);
      const body = mk('div', 'cmb-body'); body.style.fontSize = U(size * 0.62);
      String(b.text || '').split('\n').map(s => s.trim()).filter(Boolean).forEach(s => { const l = mk('div', 'cmb-line'); l.textContent = s; body.appendChild(l); });
      const p = (ctx.products || []).find(x => String(x.id) === String(b.pid)); const url = p ? productImageUrl(p) : '';
      if (url) { const w = mk('div', 'cmb-pic'); const g = document.createElement('img'); g.alt = ''; g.src = url; g.addEventListener('error', () => w.remove(), { once: true }); w.appendChild(g); if (shineMode(b) === 'product') addShineImg(w, url, b, ''); body.appendChild(w); }
      inn.appendChild(body);
      const ft = mk('div', 'cmb-foot');
      if (b.oldPrice) { const o = mk('span', 'cmb-old'); o.textContent = b.oldPrice; o.style.fontSize = U(size * 0.7); ft.appendChild(o); }
      const pr = mk('span', 'cmb-pr'); pr.textContent = b.price || ''; pr.style.fontSize = U(size * 1.5); pr.style.color = safeColor(b.priceColor, '#C2410C'); ft.appendChild(pr);
      if (b.save) { const s = mk('span', 'cmb-save'); s.textContent = b.save; s.style.fontSize = U(size * 0.6); ft.appendChild(s); }
      inn.appendChild(ft);
    },
    pricetag(inn, b) {
      inn.classList.add('ptg-in'); inn.style.fontFamily = FONTS[b.font] || FONTS.prompt;
      inn.style.filter = 'drop-shadow(0 .35em .5em rgba(0,0,0,.4))';
      const sh = mk('div', 'ptg-sh ' + (['tag', 'ribbon', 'circle', 'sign'].includes(b.shape) ? b.shape : 'tag'));
      sh.style.background = safeColor(b.fill, '#E11D48'); sh.style.color = safeColor(b.color, '#FFFFFF');
      [['ptg-lab', b.label], ['ptg-pr', b.price], ['ptg-un', b.unit]].forEach(([c, v]) => { if (v) { const e = mk('div', c); e.textContent = v; sh.appendChild(e); } });
      addShine(sh, b, false); inn.appendChild(sh);
    },
    tabs(inn, b, ctx) {
      inn.style.fontFamily = FONTS[b.font] || FONTS.prompt;
      const names = String(b.text || '').split(/[|\n]/).map(s => s.trim()).filter(Boolean);
      const row = mk('div', 'tbs-row'); row.style.justifyContent = jc(b.align);
      const col = safeColor(b.color, '#FFFFFF'), acc = safeColor(b.acc, '#C8924B'), act = safeColor(b.actColor, '#2B1B10'), st = b.style || 'pill';
      const els = names.map(n => { const e = mk('div', 'tbs-t'); e.textContent = n; e.style.fontSize = U(num(b.size, 2)); row.appendChild(e); return e; });
      const setA = (i) => els.forEach((e, k) => {
        const on = k === i;
        e.style.borderRadius = st === 'box' ? U(0.4) : st === 'pill' ? '999px' : '0';
        e.style.background = st === 'line' ? 'transparent' : on ? acc : rgba(col, 0.12);
        e.style.color = st === 'line' ? (on ? acc : col) : on ? act : col;
        e.style.borderBottom = st === 'line' ? `${U(0.35)} solid ${on ? acc : 'transparent'}` : 'none';
        e.style.transform = on ? 'scale(1.06)' : 'none';
      });
      let i = Math.max(0, Math.min(names.length - 1, Math.round(num(b.active, 0)))); setA(i);
      if (b.auto !== false && ctx.live && names.length > 1 && ctx.timers) ctx.timers.push(setInterval(() => { i = (i + 1) % names.length; setA(i); }, Math.max(1, num(b.interval, 4)) * 1000));
      inn.appendChild(row);
    },
    legend(inn, b) {
      inn.style.fontFamily = FONTS[b.font] || FONTS.prompt;
      const row = mk('div', 'lgd-row'); row.style.justifyContent = jc(b.align);
      String(b.text || '').split(/[|\n]/).map(s => s.trim()).filter(Boolean).forEach(s => {
        const c = mk('span', 'lgd-c'); c.textContent = s; c.style.fontSize = U(num(b.size, 1.5)); c.style.color = safeColor(b.color, '#FFFFFF'); c.style.background = rgba(safeColor(b.chip, '#FFFFFF'), num(b.chipOp, 14) / 100); row.appendChild(c);
      });
      inn.appendChild(row);
    },
    photo(inn, b, ctx) {
      inn.classList.add('pht-in'); inn.style.fontFamily = FONTS[b.font] || FONTS.kanit; inn.style.fontSize = U(1.4);
      inn.style.borderRadius = U(num(b.radius, 1.8)); inn.style.background = safeColor(b.bg, '#FFFFFF');
      if (b.pshadow !== false) inn.style.boxShadow = '0 .45em 1.1em rgba(0,0,0,.35)';
      const p = (ctx.products || []).find(x => String(x.id) === String(b.pid)) || (ctx.products || [])[0] || null;
      const nmo = nameOf(p, b.lang), name = b.name || nmo.main || 'Menu', sub = (!b.name && b.lang !== 'en' && b.showSub !== false) ? nmo.sub : '', price = b.price || (p && p.price) || '';
      const mode = b.label || 'bottom', url = p ? productImageUrl(p) : '';
      if (b.round) inn.style.borderRadius = '50%';
      const pic = mk('div', 'pht-pic');
      const fb = () => { const f = mk('div', 'pht-fb'); f.innerHTML = (p && p.type === 'bakery') ? ICON_CAKE : ICON_CUP; pic.appendChild(f); };
      if (url) { const im = document.createElement('img'); im.alt = ''; im.src = url; im.addEventListener('error', () => { im.remove(); fb(); }, { once: true }); pic.appendChild(im); } else fb();
      const tc = safeColor(b.color, '#2B1B10'), pc = safeColor(b.priceColor, '#C2410C'), nz = U(num(b.nameSize, 1.6));
      if (mode === 'overlay') {
        const ov = mk('div', 'pht-ov'); const nw = mk('div'); const n = mk('div', 'pht-nm'); n.textContent = name; n.style.fontSize = nz; nw.appendChild(n); if (sub) { const sb = mk('div', 'pht-sub'); sb.textContent = sub; sb.style.fontSize = U(num(b.nameSize, 1.6) * 0.62); nw.appendChild(sb); }
        const r = mk('div', 'pht-pr'); r.textContent = price; r.style.fontSize = U(num(b.nameSize, 1.6) * 1.15); r.style.color = safeColor(b.ovPrice, '#FFD54A'); ov.appendChild(nw); ov.appendChild(r); pic.appendChild(ov);
      }
      if (b.pbadge && b.pbadge !== 'none' && price) {
        const kind = b.pbadge, pb = mk('div', 'hero-price hpb-' + kind); pb.textContent = price; pb.style.background = safeColor(b.pbColor, '#E11D48'); pb.style.color = safeColor(b.pbText, '#FFFFFF'); pb.style.fontSize = U(num(b.pbSize, 1.8));
        if (kind === 'burst') pb.style.clipPath = BURST_POLY; const pos = b.pbpos || 'tr'; pb.style[pos[0] === 't' ? 'top' : 'bottom'] = '4%'; pb.style[pos[1] === 'l' ? 'left' : 'right'] = '4%'; pic.appendChild(pb);
      }
      inn.appendChild(pic);
      if (mode === 'bottom' || mode === 'below') {
        const bar = mk('div', 'pht-bar' + (mode === 'below' ? ' col' : '')); bar.style.background = rgba(safeColor(b.barColor, '#FFFFFF'), num(b.barOp, 95) / 100); bar.style.color = tc;
        const nw = mk('div'); nw.style.minWidth = '0'; const n = mk('div', 'pht-nm'); n.textContent = name; n.style.fontSize = nz; nw.appendChild(n); if (sub) { const sb = mk('div', 'pht-sub'); sb.textContent = sub; sb.style.fontSize = U(num(b.nameSize, 1.6) * 0.62); nw.appendChild(sb); } bar.appendChild(nw);
        if (b.showPrice !== false && price) { const r = mk('div', 'pht-pr'); r.textContent = price; r.style.fontSize = U(num(b.nameSize, 1.6) * (mode === 'below' ? 1.3 : 1.1)); r.style.color = pc; bar.appendChild(r); }
        inn.appendChild(bar);
      }
      addShine(inn, b, false);
    },
    menulist(inn, b, ctx) {
      inn.classList.add('ml-in'); const fam = FONTS[b.font] || FONTS.montserrat; inn.style.fontFamily = fam;
      const map = {}; (ctx.products || []).forEach(p => { map[p.id] = p; });
      let items = (b.items || []).map(id => map[id]).filter(Boolean);
      if (!items.length) items = (ctx.products || []).slice(0, Math.max(1, num(b.count, 6)));
      if (!items.length) { const ph = mk('div', 'cb-placeholder'); ph.textContent = 'ยังไม่มีสินค้า — เพิ่มที่หน้าเมนู'; inn.appendChild(ph); return; }
      const cols = Math.max(1, Math.min(3, Math.round(num(b.cols, 1)))), ns = num(b.nameSize, 1.8), style = b.style || 'dots';
      const col = safeColor(b.color, '#FFFFFF'), subc = safeColor(b.subColor, col), pc = safeColor(b.priceColor, '#D9B26A');
      const grid = mk('div', 'ml-grid'); grid.style.gridTemplateColumns = `repeat(${cols},minmax(0,1fr))`; grid.style.columnGap = U(num(b.colGap, 3.5));
      if (b.spread === false) grid.style.alignContent = 'start'; if (b.spread === false) grid.style.rowGap = U(num(b.rowGap, 1.4));
      inn.style.setProperty('--ml-line', rgba(safeColor(b.lineColor, col), num(b.lineOp, 40) / 100));
      const S = (v) => `calc(var(--u)*${v}*var(--mls,1))`;
      items.forEach((p, i) => {
        const nm = nameOf(p, b.lang), row = mk('div', 'ml-row' + (style === 'line' ? ' line' : '')); row.style.color = col;
        if (style === 'index') { const ix = mk('span', 'ml-idx'); ix.textContent = String(i + 1).padStart(2, '0'); ix.style.color = pc; ix.style.fontSize = S(ns * 0.9); ix.style.fontFamily = FONTS[b.priceFont] || fam; row.appendChild(ix); }
        if (b.thumb) { const u = productImageUrl(p); if (u) { const th = document.createElement('img'); th.className = 'ml-th'; th.alt = ''; th.src = u; th.style.setProperty('--ml-th', S(ns * 2.5)); th.addEventListener('error', () => th.remove(), { once: true }); row.appendChild(th); } }
        const tx = mk('div', 'ml-txt'); const n = mk('div', 'ml-nm'); n.textContent = b.caps ? nm.main.toUpperCase() : nm.main; n.style.fontSize = S(ns); if (b.caps) n.style.letterSpacing = '.06em'; tx.appendChild(n);
        if (nm.sub && b.lang !== 'en') { const s = mk('div', 'ml-sb'); s.textContent = nm.sub; s.style.fontSize = S(ns * num(b.subRatio, 0.62)); s.style.color = subc; tx.appendChild(s); }
        row.appendChild(tx);
        if (style === 'dots' && b.showPrice !== false) row.appendChild(mk('div', 'ml-lead'));
        if (b.showPrice !== false) { const pr = mk('div', 'ml-pr'); pr.textContent = p.price || ''; pr.style.fontSize = S(ns * 1.02); pr.style.color = pc; pr.style.fontFamily = FONTS[b.priceFont] || fam; row.appendChild(pr); }
        grid.appendChild(row);
      });
      inn.appendChild(grid);
      /* ถ้ารายการเยอะจนล้นกรอบ ให้ย่อทั้งชุดอัตโนมัติ (ไม่ตัดรายการทิ้ง) */
      if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => { let s = 1; for (let k = 0; k < 9 && grid.scrollHeight > inn.clientHeight + 2 && s > 0.45; k++) { s *= 0.93; inn.style.setProperty('--mls', s.toFixed(3)); } });
    },
    title(inn, b) {
      inn.classList.add('ti-in'); const al = b.align || 'left'; inn.style.alignItems = al === 'center' ? 'center' : al === 'right' ? 'flex-end' : 'flex-start'; inn.style.textAlign = al;
      const ac = safeColor(b.accent, '#D9B26A');
      if (b.eyebrow) { const e = mk('div', 'ti-eb'); e.textContent = b.eyebrow; e.style.fontFamily = FONTS[b.eyeFont] || FONTS.montserrat; e.style.fontSize = U(num(b.eyeSize, 1.25)); e.style.letterSpacing = '.34em'; e.style.color = ac; e.style.marginBottom = '.5em'; inn.appendChild(e); }
      if (b.text) { const h = mk('div', 'ti-h'); h.textContent = b.text; h.style.fontFamily = FONTS[b.font] || FONTS.playfair; h.style.fontSize = U(num(b.size, 5)); h.style.color = safeColor(b.color, '#FFFFFF'); h.style.fontWeight = String(num(b.weight, 600)); h.style.letterSpacing = num(b.ls, 0) + 'em'; if (b.caps) h.style.textTransform = 'uppercase'; if (b.shadow !== false && b.shadowOn) h.style.textShadow = '0 .06em .3em rgba(0,0,0,.45)'; inn.appendChild(h); }
      if (b.line && b.line !== 'none') { const l = mk('div', 'ti-ln'); l.style.color = ac; l.style.justifyContent = al === 'center' ? 'center' : al === 'right' ? 'flex-end' : 'flex-start'; l.style.fontSize = U(1); if (b.line === 'dual') { l.appendChild(mk('i')); l.appendChild(mk('b')); l.appendChild(mk('i')); } else l.appendChild(mk('i')); inn.appendChild(l); }
      if (b.sub) { const s = mk('div', 'ti-sb'); s.textContent = b.sub; s.style.fontFamily = FONTS[b.subFont] || FONTS.lora; s.style.fontStyle = b.subItalic === false ? 'normal' : 'italic'; s.style.fontSize = U(num(b.subSize, 1.6)); s.style.color = safeColor(b.subColor, '#E8DCC8'); inn.appendChild(s); }
    },
    infobar(inn, b) {
      inn.classList.add('ib-in'); inn.style.fontFamily = FONTS[b.font] || FONTS.montserrat; inn.style.fontSize = U(num(b.size, 1.1));
      inn.style.background = rgba(safeColor(b.bg, '#000000'), num(b.bgOp, 55) / 100); inn.style.color = safeColor(b.color, '#FFFFFF'); inn.style.borderTop = `1px solid ${rgba(safeColor(b.accent, '#D9B26A'), 0.7)}`;
      const segs = String(b.text || '').split(/[|\n]/).map(s => s.trim()).filter(Boolean);
      segs.forEach((s, i) => { if (i) { const d = mk('span', 'ib-dot'); d.style.background = safeColor(b.accent, '#D9B26A'); inn.appendChild(d); } const e = mk('span', 'ib-seg'); e.textContent = s; inn.appendChild(e); });
    },
    hero(inn, b, ctx) {
      inn.classList.add('cb-hero-in', 'hero-' + (b.hlay === 'h' ? 'h' : 'v'));
      inn.style.fontFamily = FONTS[b.font] || FONTS.prompt; inn.style.fontSize = U(1.6); inn.style.color = safeColor(b.color, '#FFFFFF');
      const prods = ctx.products || [];
      const p = prods.find(x => String(x.id) === String(b.pid)) || prods[0] || null;
      const nmo = nameOf(p, b.lang), name = b.name || nmo.main || 'Menu', price = b.price || (p && p.price) || '', desc = b.desc || (p && p.desc) || (!b.name && b.lang !== 'en' ? nmo.sub : '');
      const stage = mk('div', 'hero-stage');
      if (b.plate !== 'none') { const pl = mk('div', 'hero-plate hp-' + (b.plate || 'disc')); pl.style.setProperty('--pc', safeColor(b.plateColor, '#FFFFFF')); pl.style.setProperty('--pc2', safeColor(b.plateColor2, '#D9D2C5')); stage.appendChild(pl); }
      if (b.plate === 'none' || b.ground) stage.appendChild(mk('div', 'hero-ground'));
      const pic = mk('div', 'hero-pic'); pic.style.transform = `scale(${num(b.pscale, 1)}) rotate(${num(b.tilt, 0)}deg)`;
      const url = p ? productImageUrl(p) : '';
      const fb = () => { pic.innerHTML = (p && p.type === 'bakery') ? ICON_CAKE : ICON_CUP; pic.style.color = safeColor(b.iconColor, '#C8924B'); };
      if (url) { const im = document.createElement('img'); im.alt = ''; im.src = url; if (b.fit === 'circle') im.className = 'hero-circ'; im.addEventListener('error', () => { im.remove(); fb(); }, { once: true }); pic.appendChild(im); } else fb();
      stage.appendChild(pic);
      if (shineMode(b) === 'product') { if (!(url && addShineImg(pic, url, b, b.fit === 'circle' ? 'hero-circ' : ''))) addShine(stage, b, b.plate === 'disc' || b.plate === 'ring' || b.plate === 'glow'); }
      if (b.showPrice !== false && price) {
        const kind = b.pbadge || 'burst', pb = mk('div', 'hero-price hpb-' + kind); pb.textContent = price;
        pb.style.background = safeColor(b.pbColor, '#E11D48'); pb.style.color = safeColor(b.pbText, '#FFFFFF'); pb.style.fontSize = U(num(b.pbSize, 2.2));
        if (kind === 'burst') pb.style.clipPath = BURST_POLY;
        const pos = b.pbpos || 'tr'; pb.style[pos[0] === 't' ? 'top' : 'bottom'] = '2%'; pb.style[pos[1] === 'l' ? 'left' : 'right'] = '2%';
        pb.style.transform = `rotate(${pos[1] === 'l' ? -8 : 8}deg)`; stage.appendChild(pb);
      }
      if (b.tag) { const tg = mk('div', 'hero-tag'); tg.textContent = b.tag; tg.style.background = safeColor(b.tagColor, '#FFD54A'); tg.style.color = safeColor(b.tagText, '#3A1D00'); tg.style.fontSize = U(1.4); stage.appendChild(tg); }
      inn.appendChild(stage);
      if (b.showName !== false) {
        const tx = mk('div', 'hero-text'); const nm = mk('div', 'hero-name'); nm.textContent = name; nm.style.fontSize = U(num(b.nameSize, 2.4)); tx.appendChild(nm);
        if (b.showDesc !== false && desc) { const d = mk('div', 'hero-desc'); d.textContent = desc; d.style.fontSize = U(num(b.nameSize, 2.4) * .55); tx.appendChild(d); }
        if (b.cal) { const c = mk('div', 'hero-cal'); c.textContent = b.cal; c.style.fontSize = U(num(b.nameSize, 2.4) * .5); tx.appendChild(c); }
        inn.appendChild(tx);
      }
    },
    slideshow(inn, b, ctx) {
      inn.style.borderRadius = U(b.radius);
      const imgs = (b.images || []).filter(Boolean);
      if (!imgs.length) { if (!ctx.live) { const ph = mk('div', 'cb-placeholder'); ph.textContent = 'ยังไม่ได้เลือกรูปสไลด์'; inn.appendChild(ph); } return; }
      const els = imgs.map((src, i) => {
        const im = mk('img', 'cb-slide' + (b.trans === 'zoom' ? ' cb-slide-zoom' : '') + (i === 0 ? ' on' : ''));
        im.src = src; im.alt = ''; im.style.objectFit = b.fit === 'contain' ? 'contain' : 'cover';
        inn.appendChild(im); return im;
      });
      if (!ctx.live && ctx.editor) { const tag = mk('span', 'cb-cap cb-slide-tag'); tag.textContent = `สไลด์ ${imgs.length} รูป`; inn.appendChild(tag); }
      if (ctx.live && els.length > 1) {
        let i = 0;
        const iv = Math.max(1, num(b.interval, 4)) * 1000;
        ctx.timers && ctx.timers.push(setInterval(() => { els[i].classList.remove('on'); i = (i + 1) % els.length; els[i].classList.add('on'); }, iv));
      }
    },
    qr(inn, b, ctx) {
      inn.classList.add('cb-qr');
      inn.style.background = safeColor(b.bg, '#fff'); inn.style.padding = U(num(b.pad, 0.8)); inn.style.borderRadius = U(b.radius);
      if (!b.data) { if (!ctx.live) { const ph = mk('div', 'cb-placeholder cb-qr-ph'); ph.textContent = 'ใส่ลิงก์/ข้อความ QR'; inn.appendChild(ph); } return; }
      const img = mk('img', 'cb-qr-img');
      img.src = `https://api.qrserver.com/v1/create-qr-code/?size=500x500&margin=0&format=png&color=${hex6(b.fg, '#000000')}&bgcolor=${hex6(b.bg, '#FFFFFF')}&data=${encodeURIComponent(b.data)}`;
      img.alt = 'QR';
      img.addEventListener('error', () => { img.remove(); const e = mk('div', 'cb-placeholder'); e.textContent = 'โหลด QR ไม่ได้ (ต้องมีอินเทอร์เน็ต)'; inn.appendChild(e); }, { once: true });
      inn.appendChild(img);
      if (b.label) { const l = mk('div', 'cb-qr-label'); l.textContent = b.label; l.style.color = hex6(b.fg, '#000000') ? '#' + hex6(b.fg, '#000000') : '#000'; inn.appendChild(l); }
    }
  };

  /* ---------- ลูกเล่นตกแต่งใหม่: กรอบ / เส้นคั่น / กระดานชอล์ก / Wi-Fi / เวลาเปิด-ปิด ---------- */
  const encC = (c) => String(c).replace('#', '%23');
  const THAI_DAYS = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];
  const toMin = (s, d) => { const m = /^(\d{1,2}):(\d{2})$/.exec(String(s || '')); return m ? Math.min(23, +m[1]) * 60 + Math.min(59, +m[2]) : d; };
  const hhmm = (s, d) => { const v = toMin(s, d); return String(Math.floor(v / 60)).padStart(2, '0') + ':' + String(v % 60).padStart(2, '0'); };
  const wifiEsc = (s) => String(s || '').replace(/([\\;,:"])/g, '\\$1');
  const ORN_SHAPES = {
    diamond: (c) => `<svg viewBox="0 0 100 100" style="width:100%;height:100%;display:block"><polygon points="50,12 88,50 50,88 12,50" fill="${c}"/><polygon points="50,30 70,50 50,70 30,50" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="4"/></svg>`,
    dot: (c) => `<svg viewBox="0 0 100 100" style="width:100%;height:100%;display:block"><circle cx="50" cy="50" r="26" fill="${c}"/></svg>`
  };
  Object.assign(fillers, {
    frame(inn, b) {
      inn.style.overflow = 'visible'; inn.style.alignItems = 'stretch';
      const c = safeColor(b.fc, '#F2C98A'), w = Math.max(.05, num(b.fw, .35)), r = Math.max(0, num(b.fr, 1.5)), st = b.fstyle || 'double';
      const box = mk('div', 'fr-box'); inn.appendChild(box);
      const add = (css) => { const e = mk('div', 'fr-l'); e.style.cssText = css; box.appendChild(e); return e; };
      const fillA = num(b.fillOp, 0);
      if (fillA > 0) { box.style.background = rgba(b.fill || '#000000', fillA / 100); box.style.borderRadius = U(r); }
      switch (st) {
        case 'corners': { const L = U(Math.max(1.5, num(b.flen, 5)));
          [['top', 'left'], ['top', 'right'], ['bottom', 'left'], ['bottom', 'right']].forEach(([v, h]) => add(`${v}:0;${h}:0;width:${L};height:${L};border-${v}:${U(w)} solid ${c};border-${h}:${U(w)} solid ${c};border-${v}-${h}-radius:${U(r)}`));
          break; }
        case 'stitch':
          add(`inset:0;border:${U(w)} solid ${c};border-radius:${U(r)}`);
          add(`inset:${U(w * 3)};border:${U(w * .6)} dashed ${c};border-radius:${U(Math.max(0, r - w * 2))}`);
          break;
        case 'neon':
          add(`inset:0;border:${U(w)} solid ${c};border-radius:${U(r)};box-shadow:0 0 ${U(.5)} ${c},0 0 ${U(1.6)} ${c},inset 0 0 ${U(.8)} ${c}`);
          break;
        case 'ornate': { const d = U(Math.max(1.4, w * 4.5));
          add(`inset:0;border:${U(w)} solid ${c};border-radius:${U(r)}`);
          add(`inset:${U(w * 2.6)};border:${U(w * .4)} solid ${c};border-radius:${U(Math.max(0, r - w))}`);
          [[0, 0], [0, 1], [1, 0], [1, 1]].forEach(([x, y]) => add(`${x ? 'right' : 'left'}:0;${y ? 'bottom' : 'top'}:0;width:${d};height:${d};background:${c};transform:translate(${x ? '50%' : '-50%'},${y ? '50%' : '-50%'}) rotate(45deg)`));
          break; }
        case 'bulbs': { const s = Math.max(1.6, w * 5), dot = `radial-gradient(circle, ${c} 28%, ${rgba(c, .35)} 44%, transparent 64%)`;
          const side = (css, hor, off, delay) => add(`${css};background:${dot} ${hor ? off + ' 50%' : '50% ' + off} / ${hor ? U(s) + ' 100%' : '100% ' + U(s)} ${hor ? 'repeat-x' : 'repeat-y'};animation:cv-bulb 1.2s ease-in-out ${delay}s infinite alternate`);
          [[`left:0;right:0;top:0;height:${U(s)}`, 1], [`left:0;right:0;bottom:0;height:${U(s)}`, 1], [`top:0;bottom:0;left:0;width:${U(s)}`, 0], [`top:0;bottom:0;right:0;width:${U(s)}`, 0]].forEach(([css, hor]) => { side(css, hor, '0', 0); side(css, hor, U(s / 2), -1.2); });
          add(`inset:${U(s / 2)};border:${U(w * .35)} solid ${rgba(c, .5)};border-radius:${U(r)}`);
          break; }
        case 'coupon': { const R = U(Math.max(.8, num(b.flen, 5) * .3));
          const e = add(`inset:0;border:${U(w)} dashed ${c};border-radius:${U(r)}`);
          const m = `radial-gradient(circle at 0 50%, #0000 ${R}, #000 calc(${R} + .6px)) left/51% 100% no-repeat, radial-gradient(circle at 100% 50%, #0000 ${R}, #000 calc(${R} + .6px)) right/51% 100% no-repeat`;
          e.style.webkitMask = m; e.style.mask = m;
          if (fillA > 0) { box.style.webkitMask = m; box.style.mask = m; }
          break; }
        default:
          add(`inset:0;border:${U(w)} solid ${c};border-radius:${U(r)}`);
          add(`inset:${U(w * 3.2)};border:${U(w * .45)} solid ${c};border-radius:${U(Math.max(0, r - w * 2))}`);
      }
    },
    divider(inn, b) {
      inn.style.alignItems = 'center';
      const c = safeColor(b.color, '#F2C98A'), th = Math.max(.05, num(b.th, .3)), st = b.dstyle || 'ornament';
      const row = mk('div', 'dv-row'); inn.appendChild(row);
      const seg = (css) => { const e = mk('div', 'dv-seg'); e.style.cssText = css; row.appendChild(e); return e; };
      const tile = (path, vb, hMul, wMul) => seg(`height:${U(th * hMul)};background:url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='${vb}'><path d='${path}' fill='none' stroke='${c}' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'/></svg>`)}") center/${U(th * wMul)} 100% repeat-x`);
      switch (st) {
        case 'solid': seg(`height:${U(th)};background:${c};border-radius:${U(th)}`); break;
        case 'double': seg(`height:${U(th * 3.6)};border-top:${U(th)} solid ${c};border-bottom:${U(th)} solid ${c}`); break;
        case 'dashed': seg(`height:${U(th)};background:repeating-linear-gradient(90deg,${c} 0 ${U(th * 6)},transparent ${U(th * 6)} ${U(th * 10)})`); break;
        case 'dots': seg(`height:${U(th * 2.4)};background:radial-gradient(circle,${c} 36%,transparent 40%) 0 50%/${U(th * 4.8)} 100% repeat-x`); break;
        case 'wave': tile('M0 5 Q5 -1 10 5 T20 5', '0 0 20 10', 7, 14); break;
        case 'zigzag': tile('M0 8 L5 2 L10 8 L15 2 L20 8', '0 0 20 10', 7, 14); break;
        default: {
          const l = seg(`flex:1;height:${U(th)};background:linear-gradient(90deg,transparent,${c});border-radius:${U(th)}`);
          const o = mk('div', 'dv-orn'); const k = b.orn || 'bean';
          o.innerHTML = ORN_SHAPES[k] ? ORN_SHAPES[k](c) : STK.svg(k);
          row.appendChild(o);
          seg(`flex:1;height:${U(th)};background:linear-gradient(270deg,transparent,${c});border-radius:${U(th)}`);
        }
      }
    },
    chalk(inn, b) {
      inn.style.overflow = 'visible'; inn.style.alignItems = 'stretch';
      const board = safeColor(b.board, '#27382E'), chalkC = safeColor(b.color, '#F5F1E4'), wood = safeColor(b.wood, '#A9743A'), fw = Math.max(0, num(b.fw, .9));
      const fr = mk('div', 'ck-frame');
      fr.style.background = board; fr.style.border = fw > 0 ? `${U(fw)} solid ${wood}` : 'none';
      const tex = mk('div', 'ck-tex'); tex.style.backgroundImage = `radial-gradient(ellipse at 18% 28%, rgba(255,255,255,.09), transparent 55%), radial-gradient(ellipse at 82% 72%, rgba(255,255,255,.07), transparent 50%), repeating-linear-gradient(115deg, rgba(255,255,255,.035) 0 ${U(.3)}, transparent ${U(.3)} ${U(1.2)})`;
      fr.appendChild(tex);
      const t = mk('div', 'ck-txt');
      t.style.justifyContent = jc(b.align || 'center'); t.style.textAlign = b.align || 'center';
      t.style.fontFamily = FONTS[b.font] || FONTS.itim; t.style.fontSize = U(num(b.size, 2.2)); t.style.color = chalkC;
      t.style.textShadow = `0 0 ${U(.25)} ${rgba(chalkC, .55)}`; t.style.padding = U(num(b.size, 2.2) * .8);
      const lines = String(b.text || '').split('\n');
      const body = mk('div', 'ck-body');
      lines.forEach((ln, i) => {
        const d = mk('div', 'ck-line'); d.textContent = ln || '\u00A0';
        if (i === 0 && b.head !== false && lines.length > 1) {
          d.style.fontSize = '1.4em'; d.style.marginBottom = U(num(b.size, 2.2) * .25);
          const u = mk('i', 'ck-ul'); u.style.background = chalkC; u.style.height = U(.22); u.style.margin = `${U(num(b.size, 2.2) * .2)} ${b.align === 'left' ? '0' : 'auto'} ${U(num(b.size, 2.2) * .35)} ${b.align === 'right' ? 'auto' : (b.align === 'left' ? '0' : 'auto')}`;
          body.appendChild(d); body.appendChild(u);
        } else body.appendChild(d);
      });
      t.appendChild(body); fr.appendChild(t); inn.appendChild(fr);
    },
    wifi(inn, b, ctx) {
      inn.style.alignItems = 'stretch';
      const acc = safeColor(b.accent, '#2F6BFF'), col = safeColor(b.color, '#3B2A1E'), size = num(b.size, 2.2);
      const card = mk('div', 'wf-card');
      card.style.background = rgba(b.bg || '#FFFFFF', num(b.bgOp, 92) / 100); card.style.borderRadius = U(num(b.radius, 1.2));
      card.style.fontFamily = FONTS[b.font] || FONTS.prompt; card.style.color = col; card.style.padding = `${U(size * .55)} ${U(size * .8)}`; card.style.gap = U(size * .8);
      const ic = mk('div', 'wf-ic'); ic.style.color = acc;
      ic.innerHTML = `<svg viewBox="0 0 100 100" style="width:100%;height:100%;display:block" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round"><path d="M10 38 A56 56 0 0 1 90 38"/><path d="M25 54 A35 35 0 0 1 75 54"/><path d="M39 69 A16 16 0 0 1 61 69"/><circle cx="50" cy="83" r="4.5" fill="currentColor" stroke="none"/></svg>`;
      const tx = mk('div', 'wf-tx');
      const lab = mk('div', 'wf-lab'); lab.textContent = b.label || ''; lab.style.color = acc; lab.style.fontSize = U(size * 1.05);
      tx.appendChild(lab);
      const row = (k, v) => { if (!v) return; const r = mk('div', 'wf-row'); const kk = mk('span', 'wf-k'); kk.textContent = k; kk.style.fontSize = U(size * .72); const vv = mk('b', 'wf-v'); vv.textContent = v; vv.style.fontSize = U(size); r.appendChild(kk); r.appendChild(vv); tx.appendChild(r); };
      row('ชื่อไวไฟ', b.ssid); row('รหัสผ่าน', b.pass);
      card.appendChild(ic); card.appendChild(tx);
      if (b.qr && b.ssid) {
        const q = mk('img', 'wf-qr'); q.alt = 'QR';
        q.src = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&margin=0&format=png&color=${hex6(col, '#3B2A1E')}&bgcolor=${hex6(b.bg, '#FFFFFF')}&data=${encodeURIComponent(`WIFI:T:${b.pass ? 'WPA' : 'nopass'};S:${wifiEsc(b.ssid)};P:${wifiEsc(b.pass)};;`)}`;
        q.addEventListener('error', () => q.remove(), { once: true });
        card.appendChild(q);
      }
      inn.appendChild(card);
      const fitW = () => { const cs = getComputedStyle(card), pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom), avail = card.clientHeight - pad, need = tx.scrollHeight; if (avail > 0 && need > avail) { tx.style.transform = `scale(${(avail / need).toFixed(3)})`; tx.style.transformOrigin = 'left center'; } };
      if (ctx && ctx.fits) ctx.fits.push(fitW);
    },
    hours(inn, b, ctx) {
      inn.style.alignItems = 'stretch';
      const col = safeColor(b.color, '#FFFFFF'), acc = safeColor(b.accent, '#F2C98A'), size = num(b.size, 2.2);
      const card = mk('div', 'hr-card');
      card.style.background = rgba(b.bg || '#000000', num(b.bgOp, 30) / 100); card.style.borderRadius = U(num(b.radius, 1.2));
      card.style.fontFamily = FONTS[b.font] || FONTS.prompt; card.style.color = col; card.style.padding = U(size * .8); card.style.gap = U(size * .25);
      const closed = [0, 1, 2, 3, 4, 5, 6].map(i => !!b['cd' + i]);
      const nClosed = closed.filter(Boolean).length;
      const mk1 = (cls, txt, fs, extra) => { const e = mk('div', cls); e.textContent = txt; e.style.fontSize = U(fs); if (extra) e.style.cssText += extra; card.appendChild(e); return e; };
      if (b.title) mk1('hr-title', b.title, size * 1.15, `color:${acc};font-weight:700;`);
      mk1('hr-days', nClosed === 7 ? 'ปิดทุกวัน' : 'เปิดบริการ', size * .85, 'opacity:.9;');
      mk1('hr-time', `${hhmm(b.open, 480)} – ${hhmm(b.close, 1200)} น.`, size * 1.7, 'font-weight:700;line-height:1.15;font-variant-numeric:tabular-nums;');
      if (nClosed > 0 && nClosed < 7) mk1('hr-off', 'หยุดวัน' + closed.map((c, i) => c ? THAI_DAYS[i] : '').filter(Boolean).join(' '), size * .8, 'opacity:.85;');
      else if (nClosed === 0) mk1('hr-off', 'ทุกวัน', size * .8, 'opacity:.85;');
      if (b.note) mk1('hr-note', b.note, size * .78, `color:${acc};`);
      if (b.live !== false) {
        const pill = mk('div', 'hr-pill'); pill.style.fontSize = U(size * .85); card.appendChild(pill);
        const tick = () => {
          const d = new Date(), mins = d.getHours() * 60 + d.getMinutes(), day = d.getDay();
          const o = toMin(b.open, 480), c = toMin(b.close, 1200);
          const open = c > o ? (!closed[day] && mins >= o && mins < c) : ((mins >= o && !closed[day]) || (mins < c && !closed[(day + 6) % 7]));
          pill.textContent = open ? 'เปิดอยู่ตอนนี้' : 'ปิดอยู่ตอนนี้';
          pill.style.background = open ? '#16A34A' : '#DC2626';
        };
        tick(); if (ctx && ctx.timers) ctx.timers.push(setInterval(tick, 30000));
      }
      const inner = mk('div', 'hr-in'); inner.style.gap = U(size * .25);
      while (card.firstChild) inner.appendChild(card.firstChild);
      card.style.gap = '0'; card.appendChild(inner); inn.appendChild(card);
      const fit = () => { const cs = getComputedStyle(card), pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom), avail = card.clientHeight - pad, need = inner.offsetHeight; if (avail > 0 && need > avail) { inner.style.transform = `scale(${(avail / need).toFixed(3)})`; inner.style.transformOrigin = 'center center'; } };
      if (ctx && ctx.fits) ctx.fits.push(fit);
    }
  });

  /* ---------- พื้นหลังเคลื่อนไหว (อนุภาคลอย) ---------- */
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const FX_DEFS = {
    snow: { mode: 'fall', base: 70, soft: true, svg: () => `<svg viewBox="0 0 100 100" style="width:100%;height:100%;display:block"><circle cx="50" cy="50" r="40" fill="#FFFFFF"/></svg>` },
    confetti: { mode: 'fall', base: 60, svg: (i) => `<svg viewBox="0 0 100 100" style="width:100%;height:100%;display:block"><rect x="28" y="10" width="44" height="80" rx="6" fill="${['#FF5C8A', '#FFD93D', '#4FD1E8', '#7BDC6C', '#B58CFF'][i % 5]}"/></svg>` },
    petals: { mode: 'fall', base: 90, svg: (i) => `<svg viewBox="0 0 100 100" style="width:100%;height:100%;display:block"><path d="M50 6 C88 28 84 76 50 94 C16 76 12 28 50 6Z" fill="${['#FFC9DC', '#FFB0CB', '#FFE0EC'][i % 3]}"/></svg>` },
    embers: { mode: 'rise', base: 55, soft: true, svg: (i) => `<svg viewBox="0 0 100 100" style="width:100%;height:100%;display:block"><circle cx="50" cy="50" r="36" fill="${['#FFB347', '#FF7A00', '#FFD27A'][i % 3]}"/></svg>` },
    stars: { mode: 'twinkle', base: 10, svg: (i) => `<svg viewBox="0 0 24 24" style="width:100%;height:100%;display:block"><polygon points="12,1.8 14.9,8.6 22.2,9.2 16.6,14 18.4,21.2 12,17.3 5.6,21.2 7.4,14 1.8,9.2 9.1,8.6" fill="${['#FFE66D', '#FFFFFF', '#FFD27A'][i % 3]}"/></svg>` },
    coins: { mode: 'fall', base: 75, svg: () => `<svg viewBox="0 0 100 100" style="width:100%;height:100%;display:block"><circle cx="50" cy="50" r="42" fill="#FFC93C" stroke="#B8860B" stroke-width="6"/><text x="50" y="66" font-size="48" font-weight="800" text-anchor="middle" fill="#B8860B">฿</text></svg>` },
    beans: { mode: 'fall', base: 90, svg: () => STK.svg('bean') },
    leaves: { mode: 'fall', base: 80, svg: (i) => `<svg viewBox="0 0 100 100" style="width:100%;height:100%;display:block" stroke-linejoin="round" stroke-linecap="round"><path d="M15 86 Q8 32 70 14 Q92 10 86 36 Q80 88 15 86Z" fill="${['#6DBE5B', '#4FA34A', '#9BCB5A'][i % 3]}" stroke="#3B2A1E" stroke-width="4"/><path d="M15 86 Q46 56 78 24" stroke="#3B2A1E" stroke-width="3.5" fill="none"/></svg>` },
    hearts: { mode: 'rise', base: 70, svg: (i) => `<svg viewBox="0 0 100 100" style="width:100%;height:100%;display:block"><path d="M50 88 C8 58 14 18 38 18 Q48 18 50 30 Q52 18 62 18 C86 18 92 58 50 88Z" fill="${['#F78FB3', '#FF6B8B', '#FFB3C7'][i % 3]}"/></svg>` },
    bubbles: { mode: 'rise', base: 60, svg: () => `<svg viewBox="0 0 100 100" style="width:100%;height:100%;display:block" fill="none" stroke-linecap="round"><circle cx="50" cy="50" r="44" fill="rgba(255,255,255,.14)" stroke="rgba(255,255,255,.85)" stroke-width="4"/><path d="M28 42 Q33 30 46 25" stroke="#fff" stroke-width="6"/></svg>` },
    steam: { mode: 'rise', base: 50, soft: true, svg: () => `<svg viewBox="0 0 100 100" style="width:100%;height:100%;display:block" fill="none" stroke-linecap="round"><path d="M50 96 C22 78 78 62 50 42 C34 30 64 20 50 4" stroke="rgba(255,255,255,.75)" stroke-width="10"/></svg>` },
    sparkle: { mode: 'twinkle', base: 14, svg: (i) => `<svg viewBox="0 0 100 100" style="width:100%;height:100%;display:block"><path d="M50 2 Q54 46 98 50 Q54 54 50 98 Q46 54 2 50 Q46 46 50 2Z" fill="${['#FFE9A8', '#FFFFFF', '#FFD27A'][i % 3]}"/></svg>` }
  };
  function paintFx(root, bg) {
    const def = FX_DEFS[bg.fx]; if (!def) return;
    const n = Math.max(1, Math.min(60, Math.round(num(bg.fxCount, 14)))), size = Math.max(.5, num(bg.fxSize, 4)), spd = Math.max(.5, num(bg.fxSpeed, 4));
    const layer = mk('div', 'cv-fx'); layer.style.opacity = Math.max(.05, Math.min(1, num(bg.fxOp, 70) / 100));
    const rnd = mulberry(String(bg.fx).length * 977 + n * 31 + 7);
    for (let i = 0; i < n; i++) {
      const r1 = rnd(), r2 = rnd(), r3 = rnd(), r4 = rnd(), r5 = rnd();
      const sz = size * (.55 + r1 * .9);
      const p = mk('i', 'cv-pt'); p.style.left = (r2 * 96).toFixed(1) + '%'; p.style.width = U(sz); p.style.height = U(sz);
      if (def.soft) p.style.filter = `blur(${U(.12)})`;
      const dur = (def.base / spd) * (.7 + r3 * .8), dl = -(r4 * dur);
      const inner = mk('span', 'cv-pt-in'); inner.innerHTML = def.svg(i); p.appendChild(inner);
      if (def.mode === 'twinkle') {
        p.style.top = (r4 * 96).toFixed(1) + '%';
        p.style.animation = `cv-twinkle ${dur.toFixed(2)}s ease-in-out ${dl.toFixed(2)}s infinite`;
      } else {
        p.style.top = (r4 * 100 - 6).toFixed(1) + '%';
        p.style.animation = `${def.mode === 'fall' ? 'cv-fall' : 'cv-rise'} ${dur.toFixed(2)}s linear ${dl.toFixed(2)}s infinite`;
        inner.style.setProperty('--sx', (1 + r5 * 2.5).toFixed(2)); inner.style.setProperty('--rot', def.mode === 'fall' ? (15 + r5 * 40).toFixed(0) : '8');
        inner.style.animation = `cv-sway ${(3 + r5 * 3).toFixed(2)}s ease-in-out ${(-r5 * 3).toFixed(2)}s infinite`;
      }
      layer.appendChild(p);
    }
    root.appendChild(layer);
  }

  /* ---------- เมนูรูปแบบใหม่ (เมนูเด่น / การ์ดแนวนอน / สไลด์ขยายใหญ่ / ป้ายราคา / อันดับขายดี) ---------- */
  const isDarkHex = (c) => { const m = /^#([0-9a-f]{6})$/i.exec(String(c)); if (!m) return false; const n = parseInt(m[1], 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) < 150; };
  const onColor = (c) => isDarkHex(c) ? '#FFFFFF' : '#1B1209';
  function mxPic(p, pc, cls) {
    const pic = mk('div', 'mx-pic' + (cls && cls !== 'mx-pic' ? ' ' + cls : '')); const url = productImageUrl(p);
    const fb = () => { pic.innerHTML = p.type === 'bakery' ? ICON_CAKE : ICON_CUP; pic.classList.add('mx-pic-icon'); pic.style.color = pc; };
    if (url) { const img = document.createElement('img'); img.alt = ''; img.src = url; img.addEventListener('error', () => { img.remove(); fb(); }, { once: true }); pic.appendChild(img); } else fb();
    return pic;
  }
  const mxTxt = (cls, txt, color) => { const e = mk('div', cls); e.textContent = txt || ''; if (color) e.style.color = color; return e; };
  const MENU_X = {
    featured(inn, b, ctx, items, tc, pc) {
      const acc = safeColor(b.accent, '#E0A33A'), cell = 'cb-cell-' + (b.cell || 'dark'), showP = b.showPrice !== false;
      const wrap = mk('div', 'mx-feat'), hero = mk('div', 'mx-hero ' + cell);
      if (b.ribbon) { const r = mxTxt('mx-ribbon', b.ribbon); r.style.background = acc; r.style.color = onColor(acc); hero.appendChild(r); }
      hero.appendChild(mxPic(items[0], pc, 'mx-hero-pic'));
      hero.appendChild(mxTxt('mx-hero-nm', items[0].name, tc));
      if (showP) hero.appendChild(mxTxt('mx-hero-pr', items[0].price, pc));
      wrap.appendChild(hero);
      const side = mk('div', 'mx-side');
      items.slice(1).forEach(p => {
        const r = mk('div', 'mx-srow ' + cell);
        r.appendChild(mxPic(p, pc, 'mx-pic')); r.appendChild(mxTxt('mx-srow-nm', p.name, tc));
        if (showP) r.appendChild(mxTxt('mx-srow-pr', p.price, pc));
        side.appendChild(r);
      });
      wrap.appendChild(side); inn.appendChild(wrap);
    },
    cards(inn, b, ctx, items, tc, pc) {
      const cols = Math.max(1, Math.min(3, Math.round(num(b.cols, 2)))), cell = 'cb-cell-' + (b.cell || 'dark');
      const g = mk('div', 'mx-cards'); g.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;
      items.forEach(p => {
        const c = mk('div', 'mx-card ' + cell); c.appendChild(mxPic(p, pc, 'mx-card-pic'));
        const t = mk('div', 'mx-card-tx'); t.appendChild(mxTxt('mx-card-nm', p.name, tc));
        if (b.showPrice !== false) t.appendChild(mxTxt('mx-card-pr', p.price, pc));
        c.appendChild(t); g.appendChild(c);
      });
      inn.appendChild(g);
    },
    spotlight(inn, b, ctx, items, tc, pc) {
      const acc = safeColor(b.accent, '#E0A33A'), wrap = mk('div', 'mx-spot'), dots = mk('div', 'mx-dots');
      const slides = items.map((p, i) => {
        const s = mk('div', 'mx-slide' + (i === 0 ? ' on' : ''));
        s.appendChild(mxPic(p, pc, 'mx-slide-pic'));
        const t = mk('div', 'mx-slide-tx');
        if (b.ribbon) { const r = mxTxt('mx-ribbon mx-ribbon-s', b.ribbon); r.style.background = acc; r.style.color = onColor(acc); t.appendChild(r); }
        t.appendChild(mxTxt('mx-slide-nm', p.name, tc));
        if (b.showPrice !== false) t.appendChild(mxTxt('mx-slide-pr', p.price, pc));
        s.appendChild(t); wrap.appendChild(s);
        const d = mk('i', 'mx-dot' + (i === 0 ? ' on' : '')); d.style.background = pc; dots.appendChild(d);
        return s;
      });
      if (items.length > 1) wrap.appendChild(dots);
      inn.appendChild(wrap);
      if (items.length > 1 && ctx.timers) {
        let k = 0;
        ctx.timers.push(setInterval(() => {
          k = (k + 1) % items.length;
          slides.forEach((s, i) => s.classList.toggle('on', i === k));
          [...dots.children].forEach((d, i) => d.classList.toggle('on', i === k));
        }, Math.max(2, num(b.interval, 5)) * 1000));
      }
    },
    tag(inn, b, ctx, items, tc, pc) {
      const acc = safeColor(b.accent, '#E0A33A'), cell = 'cb-cell-' + (b.cell || 'dark');
      const g = mk('div', 'cb-menu-grid mx-tagg');
      items.forEach(p => {
        const c = mk('div', 'cb-cell mx-tagcell ' + cell); const pic = mxPic(p, pc, 'cb-cell-pic'); c.appendChild(pic);
        c.appendChild(mxTxt('cb-cell-name', p.name, tc));
        if (b.showPrice !== false && p.price) { const t = mxTxt('mx-pricetag', p.price); t.style.background = acc; t.style.color = onColor(acc); c.appendChild(t); }
        g.appendChild(c);
      });
      inn.appendChild(g);
    },
    ranked(inn, b, ctx, items, tc, pc) {
      const acc = safeColor(b.accent, '#E0A33A'), cols = Math.max(1, Math.min(2, Math.round(num(b.cols, 1)))), rowsN = Math.ceil(items.length / cols);
      const g = mk('div', 'mx-rank'); g.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`; g.style.gridTemplateRows = `repeat(${rowsN}, minmax(0, 1fr))`;
      items.forEach((p, i) => {
        const r = mk('div', 'mx-rk'); const no = mxTxt('mx-rk-no', String(i + 1));
        if (i < 3) { no.style.background = acc; no.style.color = onColor(acc); } else { no.style.border = `${U(.18)} solid ${acc}`; no.style.color = acc; }
        r.appendChild(no); r.appendChild(mxPic(p, pc, 'mx-pic')); r.appendChild(mxTxt('mx-rk-nm', p.name, tc));
        if (b.showPrice !== false) r.appendChild(mxTxt('mx-rk-pr', p.price, pc));
        g.appendChild(r);
      });
      inn.appendChild(g);
    }
  };

  /* ---------- เมนูรูปแบบเพิ่มเติม: ภาพวงกลม / แถบเลื่อน / คู่เด่น / ใบเสร็จ / โพลารอยด์ ---------- */
  Object.assign(MENU_X, {
    bubbles(inn, b, ctx, items, tc, pc) {
      const acc = safeColor(b.accent, '#E0A33A'), g = mk('div', 'mx-bubg');
      items.forEach(p => {
        const c = mk('div', 'mx-bub'), pic = mxPic(p, pc, 'mx-bub-pic'); pic.style.borderColor = acc;
        c.appendChild(pic); c.appendChild(mxTxt('mx-bub-nm', p.name, tc));
        if (b.showPrice !== false) c.appendChild(mxTxt('mx-bub-pr', p.price, pc));
        g.appendChild(c);
      });
      inn.appendChild(g);
    },
    marquee(inn, b, ctx, items, tc, pc) {
      const cell = 'cb-cell-' + (b.cell || 'dark'), wrap = mk('div', 'mx-mq'), track = mk('div', 'mx-mq-track');
      const group = () => { const gp = mk('div', 'mx-mq-group'); items.forEach(p => {
        const c = mk('div', 'mx-mqi ' + cell); c.appendChild(mxPic(p, pc, 'mx-mqi-pic')); c.appendChild(mxTxt('mx-mqi-nm', p.name, tc));
        if (b.showPrice !== false) c.appendChild(mxTxt('mx-mqi-pr', p.price, pc));
        gp.appendChild(c); }); return gp; };
      track.appendChild(group()); track.appendChild(group());
      track.style.animationDuration = Math.max(6, items.length * 5 / Math.max(.5, num(b.speed, 4) / 4)).toFixed(1) + 's';
      wrap.appendChild(track); inn.appendChild(wrap);
    },
    duo(inn, b, ctx, items, tc, pc) {
      const acc = safeColor(b.accent, '#E0A33A'), cell = 'cb-cell-' + (b.cell || 'dark'), wrap = mk('div', 'mx-duo'), dots = mk('div', 'mx-dots');
      const pages = []; for (let i = 0; i < items.length; i += 2) pages.push(items.slice(i, i + 2));
      const slides = pages.map((pg, i) => {
        const s = mk('div', 'mx-duo-slide' + (i === 0 ? ' on' : ''));
        pg.forEach(p => {
          const h = mk('div', 'mx-hero ' + cell); h.appendChild(mxPic(p, pc, 'mx-hero-pic')); h.appendChild(mxTxt('mx-hero-nm', p.name, tc));
          if (b.showPrice !== false) h.appendChild(mxTxt('mx-hero-pr', p.price, pc));
          s.appendChild(h);
        });
        wrap.appendChild(s);
        const d = mk('i', 'mx-dot' + (i === 0 ? ' on' : '')); d.style.background = acc; dots.appendChild(d);
        return s;
      });
      if (pages.length > 1) wrap.appendChild(dots);
      inn.appendChild(wrap);
      if (pages.length > 1 && ctx.timers) {
        let k = 0;
        ctx.timers.push(setInterval(() => { k = (k + 1) % pages.length; slides.forEach((s, i) => s.classList.toggle('on', i === k)); [...dots.children].forEach((d, i) => d.classList.toggle('on', i === k)); }, Math.max(2, num(b.interval, 6)) * 1000));
      }
    },
    receipt(inn, b, ctx, items) {
      const ink = safeColor(b.ink, '#3B2A1E'), paper = safeColor(b.paper, '#FBF7EE');
      const wrap = mk('div', 'mx-rcp-wrap'), p = mk('div', 'mx-rcp'); p.style.background = paper; p.style.color = ink;
      const t = inn.querySelector('.cb-menu-title');
      if (t) { t.style.color = ink; t.style.textAlign = 'center'; t.style.borderBottom = `${U(.2)} dashed ${rgba(ink, .5)}`; t.style.paddingBottom = U(.6); p.appendChild(t); }
      const body = mk('div', 'mx-rcp-body');
      items.forEach(it => {
        const r = mk('div', 'mx-rcp-row'); r.appendChild(mxTxt('mx-rcp-nm', it.name));
        const d = mk('span', 'mx-rcp-dash'); d.style.borderBottomColor = rgba(ink, .4); r.appendChild(d);
        if (b.showPrice !== false) r.appendChild(mxTxt('mx-rcp-pr', it.price));
        body.appendChild(r);
      });
      p.appendChild(body);
      if (b.ribbon) p.appendChild(mxTxt('mx-rcp-foot', b.ribbon));
      wrap.appendChild(p); inn.appendChild(wrap);
    },
    polaroid(inn, b, ctx, items) {
      const ink = safeColor(b.ink, '#3B2A1E'), acc = safeColor(b.accent, '#C2410C'), g = mk('div', 'mx-polg');
      items.forEach((p, i) => {
        const c = mk('div', 'mx-pol'); c.style.transform = `rotate(${i % 2 ? 1.8 : -2}deg)`;
        c.appendChild(mxPic(p, ink, 'mx-pol-pic')); c.appendChild(mxTxt('mx-pol-nm', p.name, ink));
        if (b.showPrice !== false) c.appendChild(mxTxt('mx-pol-pr', p.price, acc));
        g.appendChild(c);
      });
      inn.appendChild(g);
    }
  });

  /* ---------- เครื่องมือตกแต่งเพิ่มเติม: ริบบิ้น / ถ้วยกาแฟมีไอ / ตราประทับ / โน้ตแปะ / แถบลายซ้ำ / ดาวรีวิว ---------- */
  const STAR_PTS = '12,1.8 14.9,8.6 22.2,9.2 16.6,14 18.4,21.2 12,17.3 5.6,21.2 7.4,14 1.8,9.2 9.1,8.6';
  Object.assign(fillers, {
    banner(inn, b) {
      inn.style.overflow = 'visible'; inn.style.alignItems = 'stretch';
      const fill = safeColor(b.fill, '#B5446E'), col = safeColor(b.color, '#FFFFFF');
      const w = mk('div', 'bn-wrap');
      ['bn-l', 'bn-r', 'bn-fl', 'bn-fr'].forEach(c => { const e = mk('div', 'bn-p ' + c); e.style.background = fill; w.appendChild(e); });
      const m = mk('div', 'bn-main'); m.style.background = fill; m.style.color = col; m.textContent = b.text || '';
      m.style.fontFamily = FONTS[b.font] || FONTS.mitr; m.style.fontSize = U(num(b.size, 3)); m.style.letterSpacing = num(b.ls, 0) + 'em';
      w.appendChild(m); inn.appendChild(w);
    },
    steamcup(inn, b) {
      inn.style.overflow = 'visible';
      const cup = safeColor(b.cup, '#FFFFFF'), cof = safeColor(b.coffee, '#6B3F1D'), st = safeColor(b.steam, '#FFFFFF'), sp = Math.max(.4, num(b.speed, 1));
      const steam = [[36, 0], [50, .9], [64, 1.8]].map(([x, d]) => `<path d="M${x} 42 C${x - 7} 33 ${x + 7} 27 ${x} 16" stroke="${st}" stroke-width="5" opacity="0" style="animation:cv-steam ${(3.2 / sp).toFixed(2)}s ease-in-out ${(d / sp).toFixed(2)}s infinite"/>`).join('');
      inn.innerHTML = `<svg viewBox="0 0 100 100" style="width:100%;height:100%;display:block;overflow:visible" fill="none" stroke="${STK.OL}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"><g class="sc-steam">${steam}</g><ellipse cx="48" cy="90" rx="38" ry="7" fill="#E8E0D4"/><path d="M80 58 H86 Q95 58 95 67 Q95 77 84 77 H76" stroke-width="9"/><path d="M80 58 H86 Q95 58 95 67 Q95 77 84 77 H76" stroke="${cup}" stroke-width="3.5"/><path d="M18 50 H78 V68 Q78 88 48 88 Q18 88 18 68Z" fill="${cup}"/><ellipse cx="48" cy="50" rx="30" ry="6" fill="${cof}"/><path d="M26 60 Q28 72 34 78" stroke="rgba(0,0,0,.14)" stroke-width="3.5"/></svg>`;
    },
    seal(inn, b) {
      inn.style.overflow = 'visible';
      const fill = safeColor(b.fill, '#2B170D'), col = safeColor(b.color, '#F2C98A'), id = 'sp' + String(b.id || '').replace(/[^a-z0-9]/gi, '');
      let txt = String(b.text || 'FRESH ROASTED • HAND MADE'); const base = txt; while (txt.length < 26) txt += ' • ' + base;
      const wrap = mk('div', 'sl-wrap');
      wrap.innerHTML = `<svg viewBox="0 0 200 200" style="width:100%;height:100%;display:block;overflow:visible"><circle cx="100" cy="100" r="97" fill="${fill}" stroke="${col}" stroke-width="3"/><circle cx="100" cy="100" r="60" fill="none" stroke="${col}" stroke-width="1.6" opacity=".6"/><g style="transform-origin:100px 100px;${b.spin !== false ? 'animation:cv-spin 26s linear infinite' : ''}"><defs><path id="${id}" d="M100 100 m-78 0 a78 78 0 1 1 156 0 a78 78 0 1 1 -156 0"/></defs><text font-size="19" font-weight="700" fill="${col}" font-family="${esc2(FONTS[b.font] || FONTS.prompt)}"><textPath href="#${id}" startOffset="0" textLength="484" lengthAdjust="spacing">${esc2(txt)}</textPath></text></g></svg>`;
      if (b.orn && b.orn !== 'none') { const c = mk('div', 'sl-c'); c.innerHTML = STK.svg(b.orn); wrap.appendChild(c); }
      inn.appendChild(wrap);
    },
    note(inn, b) {
      inn.style.overflow = 'visible'; inn.style.alignItems = 'stretch';
      const paper = safeColor(b.paper, '#FFE680'), col = safeColor(b.color, '#4A3B12'), size = num(b.size, 2.2);
      const p = mk('div', 'nt-paper'); p.style.background = paper; p.style.color = col;
      const t = mk('div', 'nt-txt'); t.style.fontFamily = FONTS[b.font] || FONTS.itim; t.style.fontSize = U(size); t.style.textAlign = b.align || 'center'; t.style.justifyContent = jc(b.align || 'center'); t.style.padding = U(size * .9);
      const body = mk('div', 'nt-body'); body.textContent = b.text || ''; t.appendChild(body); p.appendChild(t);
      p.appendChild(mk('div', 'nt-curl'));
      inn.appendChild(p);
      if (b.tape !== false) { const tp = mk('div', 'nt-tape'); inn.appendChild(tp); }
    },
    band(inn, b, ctx) {
      const gapU = Math.max(0, num(b.gap, .6)) * 100, ks = [b.orn || 'bean']; if (b.orn2 && b.orn2 !== 'none') ks.push(b.orn2);
      const cell = 100 + gapU, vbW = cell * ks.length;
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vbW} 100">${ks.map((k, i) => `<g transform="translate(${i * cell + gapU / 2} 0)">${STK.raw(k)}</g>`).join('')}</svg>`;
      const strip = mk('div', 'bd-strip'); strip.style.backgroundImage = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
      strip.style.backgroundSize = 'auto 100%'; strip.style.backgroundRepeat = 'repeat-x';
      inn.appendChild(strip);
      if (b.scroll !== false) {
        const apply = () => { const h = strip.clientHeight; if (!h) return; strip.style.setProperty('--tw', (h * vbW / 100).toFixed(1) + 'px'); strip.style.animation = `bd-scroll ${(26 / Math.max(.5, num(b.speed, 3))).toFixed(1)}s linear infinite`; };
        if (ctx && ctx.fits) ctx.fits.push(apply); else apply();
      }
    },
    stars(inn, b) {
      const size = num(b.size, 3), rating = Math.max(0, Math.min(5, num(b.rating, 4.9))), col = safeColor(b.color, '#FFC107');
      inn.style.justifyContent = jc(b.align || 'left'); inn.style.fontFamily = FONTS[b.font] || FONTS.prompt;
      const row = mk('div', 'st-wrap'); row.style.fontSize = U(size); row.style.gap = U(size * .5);
      const star = (c) => `<svg viewBox="0 0 24 24" class="st-s"><polygon points="${STAR_PTS}" fill="${c}"/></svg>`;
      const rs = mk('div', 'st-row');
      const base = mk('div', 'st-lay'); base.innerHTML = star('rgba(255,255,255,.28)').repeat(5);
      const top = mk('div', 'st-lay st-top'); top.style.width = (rating / 5 * 100).toFixed(1) + '%'; top.innerHTML = star(col).repeat(5);
      rs.appendChild(base); rs.appendChild(top); row.appendChild(rs);
      if (b.label) { const l = mk('div', 'st-lab'); l.textContent = b.label; l.style.color = safeColor(b.tcolor, '#FFFFFF'); l.style.fontSize = '.62em'; row.appendChild(l); }
      inn.appendChild(row);
    }
  });
  function esc2(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  /* ---------- เครื่องมือตกแต่งสำเร็จรูป (แตะเพื่อเพิ่มจากแท็บ "ตกแต่ง") ---------- */
  const DECOR_TOOLS = [
    { name: 'กรอบหลอดไฟกะพริบ', type: 'frame', o: { fstyle: 'bulbs', fc: '#FFE08A', fw: 0.3 } },
    { name: 'กรอบทองสองชั้น', type: 'frame', o: { fstyle: 'double', fc: '#C8924B' } },
    { name: 'กรอบนีออน', type: 'frame', o: { fstyle: 'neon', fc: '#6EE7F9' } },
    { name: 'กรอบคูปอง', type: 'frame', o: { fstyle: 'coupon', fc: '#F2C98A', x: 20, y: 30, w: 60, h: 40, fill: '#000000', fillOp: 25 } },
    { name: 'เส้นคั่นเมล็ดกาแฟ', type: 'divider', o: { dstyle: 'ornament', orn: 'bean' } },
    { name: 'เส้นคั่นคลื่น', type: 'divider', o: { dstyle: 'wave' } },
    { name: 'หัวข้อ เส้นสองข้าง', type: 'heading', o: { hstyle: 'both' } },
    { name: 'หัวข้อ ขีดเส้นใต้', type: 'heading', o: { hstyle: 'under', text: 'เมนูแนะนำ' } },
    { name: 'หัวข้อ ป้ายสี', type: 'heading', o: { hstyle: 'pill', text: 'ใหม่!', lc: '#FFD27A' } },
    { name: 'ริบบิ้น เมนูแนะนำ', type: 'banner', o: { text: 'เมนูแนะนำ', fill: '#B5446E' } },
    { name: 'ริบบิ้น ลดพิเศษ', type: 'banner', o: { text: 'ลดพิเศษ!', fill: '#D90429', color: '#FFE600', font: 'chonburi' } },
    { name: 'ริบบิ้น ทอง', type: 'banner', o: { text: 'BEST SELLER', fill: '#B9803F', color: '#2B170D', font: 'anton', ls: 0.08 } },
    { name: 'ป้ายห้อย ไม้', type: 'hang', o: {} },
    { name: 'ป้ายห้อย ชมพู', type: 'hang', o: { board: '#E88AA8', color: '#FFFFFF', rope: '#9A4A66', text: 'ขนมใหม่\nทุกวัน' } },
    { name: 'ตัวอักษรโค้ง', type: 'curve', o: {} },
    { name: 'การ์ด โปรวันนี้', type: 'card', o: {} },
    { name: 'การ์ด สว่าง', type: 'card', o: { bg: '#FFFFFF', bgOp: 85, color: '#3B2A1E', tcolor: '#B5446E', acc: '#B5446E', cbc: '#B5446E', title: 'แนะนำ' } },
    { name: 'แผ่นกระจกฝ้า', type: 'glass', o: {} },
    { name: 'โน้ตกระดาษเหลือง', type: 'note', o: { paper: '#FFE680' } },
    { name: 'โน้ตกระดาษชมพู', type: 'note', o: { paper: '#FFC2D4', color: '#6B2D45', text: 'วันนี้ขนมอบใหม่\nหมดแล้วหมดเลย!' } },
    { name: 'กระดานชอล์ก', type: 'chalk', o: {} },
    { name: 'แสงเรืองรอง อบอุ่น', type: 'glow', o: {} },
    { name: 'แสงเรืองรอง ชมพู', type: 'glow', o: { color: '#F472B6', pulse: true } },
    { name: 'ลูกศรโค้ง', type: 'arrow', o: {} },
    { name: 'ลูกศรประ', type: 'arrow', o: { astyle: 'wave', dash: true, color: '#FFFFFF' } },
    { name: 'โชว์สินค้า จานขาว', type: 'hero', o: { plate: 'disc' } },
    { name: 'โชว์สินค้า วงแหวนทอง', type: 'hero', o: { plate: 'ring', plateColor: '#E2B867', pbColor: '#2B170D', pbText: '#F2C98A', pbadge: 'circle' } },
    { name: 'โชว์สินค้า เรืองแสง', type: 'hero', o: { plate: 'glow', plateColor: '#FFB347', pbadge: 'pill' } },
    { name: 'โชว์สินค้า ถาดไม้', type: 'hero', o: { plate: 'board', plateColor: '#B5834F', plateColor2: '#7A5230', fit: 'circle' } },
    { name: 'โชว์สินค้า แนวนอน', type: 'hero', o: { hlay: 'h', w: 44, h: 36, x: 28, y: 30 } },
    { name: 'กรอบลายหรู ทอง', type: 'frame', o: { fstyle: 'ornate', fc: '#FFD27A', fw: 0.28 } },
    { name: 'กรอบมุมวงเล็บ ขาว', type: 'frame', o: { fstyle: 'corners', fc: '#FFFFFF', fw: 0.3, flen: 6 } },
    { name: 'กรอบเย็บ ชมพู', type: 'frame', o: { fstyle: 'stitch', fc: '#F78FB3', fw: 0.3 } },
    { name: 'กรอบนีออน ชมพู', type: 'frame', o: { fstyle: 'neon', fc: '#F472B6' } },
    { name: 'กรอบนีออน เขียว', type: 'frame', o: { fstyle: 'neon', fc: '#6EE7B7' } },
    { name: 'กรอบหลอดไฟ แดง', type: 'frame', o: { fstyle: 'bulbs', fc: '#FF6B6B', fw: 0.3 } },
    { name: 'เส้นคั่นจุดไข่ปลา', type: 'divider', o: { dstyle: 'dots' } },
    { name: 'เส้นคั่นซิกแซก', type: 'divider', o: { dstyle: 'zigzag' } },
    { name: 'เส้นคั่นเส้นคู่', type: 'divider', o: { dstyle: 'double' } },
    { name: 'เส้นคั่นดอกเดซี่', type: 'divider', o: { dstyle: 'ornament', orn: 'daisy' } },
    { name: 'เส้นคั่นคัพเค้ก', type: 'divider', o: { dstyle: 'ornament', orn: 'cupcake', color: '#F78FB3' } },
    { name: 'เส้นคั่นรวงข้าว', type: 'divider', o: { dstyle: 'ornament', orn: 'wheat', color: '#D9B26A' } },
    { name: 'หัวข้อ จุดไข่ปลา', type: 'heading', o: { hstyle: 'dots' } },
    { name: 'หัวข้อ แถบสีด้านหน้า', type: 'heading', o: { hstyle: 'bar', text: 'เครื่องดื่ม' } },
    { name: 'ริบบิ้น สีเขียว', type: 'banner', o: { text: 'เมนูสุขภาพ', fill: '#2F7D4F' } },
    { name: 'ริบบิ้น ฟ้า', type: 'banner', o: { text: 'COOL DRINKS', fill: '#0072A8', font: 'anton', ls: 0.08 } },
    { name: 'ริบบิ้น ม่วง นีออน', type: 'banner', o: { text: 'HAPPY HOUR', fill: '#7C3AED', color: '#FDE68A', font: 'chakra' } },
    { name: 'ป้ายห้อย เขียว', type: 'hang', o: { board: '#4F8F5B', color: '#FFFFFF', rope: '#2F5D3A', text: 'เมนูใหม่\nสุขภาพดี' } },
    { name: 'ป้ายห้อย ฟ้า', type: 'hang', o: { board: '#4FA8D8', color: '#FFFFFF', rope: '#285F82', text: 'น้ำเย็น\nชื่นใจ' } },
    { name: 'ตัวอักษรโค้ง ทองหรู', type: 'curve', o: { font: 'charmonman', color: '#F2C98A' } },
    { name: 'ตัวอักษรโค้ง ขาวเส้นขอบ', type: 'curve', o: { font: 'chonburi', color: '#FFFFFF', oc: '#B91C1C', ow: 1.4 } },
    { name: 'การ์ด มืด ทอง', type: 'card', o: { bg: '#1B1109', bgOp: 85, color: '#F6E7CB', tcolor: '#F2C98A', acc: '#F2C98A', cbc: '#F2C98A', title: 'Signature' } },
    { name: 'การ์ด เขียว', type: 'card', o: { bg: '#FFFFFF', bgOp: 90, color: '#2B4A34', tcolor: '#2F7D4F', acc: '#2F7D4F', cbc: '#2F7D4F', title: 'มัทฉะใหม่' } },
    { name: 'แผ่นกระจกฝ้า ชมพู', type: 'glass', o: { tint: '#F9A8D4', tintOp: 22 } },
    { name: 'แผ่นกระจกฝ้า ฟ้า', type: 'glass', o: { tint: '#7DD3FC', tintOp: 20 } },
    { name: 'โน้ตกระดาษเขียว', type: 'note', o: { paper: '#C8F0C0', color: '#2B4A34', text: 'เมนูใหม่!\nมัทฉะเย็นหอมนุ่ม' } },
    { name: 'โน้ตกระดาษฟ้า', type: 'note', o: { paper: '#BDE7FF', color: '#0B4A6B', text: 'น้ำแข็งเต็มแก้ว\nเย็นชื่นใจ' } },
    { name: 'แสงเรืองรอง ฟ้า', type: 'glow', o: { color: '#4FD1E8', pulse: true } },
    { name: 'แสงเรืองรอง ม่วง', type: 'glow', o: { color: '#A78BFA', pulse: true } },
    { name: 'แสงเรืองรอง ทอง', type: 'glow', o: { color: '#FFD27A' } },
    { name: 'ลูกศร ตรง ขาว', type: 'arrow', o: { astyle: 'straight', color: '#FFFFFF' } },
    { name: 'ลูกศร โค้ง ชมพู', type: 'arrow', o: { astyle: 'curve', color: '#F78FB3' } },
    { name: 'ถ้วยกาแฟมีไอ', type: 'steamcup', o: {} },
    { name: 'ตราประทับกาแฟ', type: 'seal', o: {} },
    { name: 'แถบลายเมล็ดกาแฟเลื่อน', type: 'band', o: { y: 92, h: 7 } },
    { name: 'ดาวรีวิว 5 ดาว', type: 'stars', o: { rating: 5 } },
    { name: 'ข้อความวิ่งโปร (แดง)', type: 'ticker', o: { bg: '#B91C1C' } },
    { name: 'ข้อความวิ่ง (เขียว)', type: 'ticker', o: { bg: '#2F7D4F', text: 'เมนูใหม่ • ชาเขียวมัทฉะ • ส่งฟรีในระยะ 3 กม.' } },
    { name: 'ข้อความวิ่ง (ดำทอง)', type: 'ticker', o: { bg: '#1B1109', color: '#F2C98A', text: 'OPEN DAILY 08:00 - 20:00 • FRESH ROASTED • HAND MADE' } },
    { name: 'การ์ด Wi-Fi', type: 'wifi', o: {} },
    { name: 'เวลาเปิด-ปิด', type: 'hours', o: {} }
  ];

  /* ---------- เครื่องมือตกแต่งที่ปรับแก้ได้จริง: หัวข้อ / การ์ด / แผ่นกระจก / แสงเรืองรอง / ลูกศร / ป้ายห้อย / ตัวอักษรโค้ง ---------- */
  Object.assign(fillers, {
    heading(inn, b) {
      const col = safeColor(b.color, '#FFFFFF'), lc = safeColor(b.lc, '#F2C98A'), th = Math.max(.08, num(b.th, .25)), st = b.hstyle || 'both', size = num(b.size, 2.6);
      const w = mk('div', 'hd-wrap'); w.style.fontFamily = FONTS[b.font] || FONTS.mitr; w.style.fontSize = U(size); w.style.color = col; w.style.letterSpacing = num(b.ls, 0) + 'em';
      w.style.justifyContent = (st === 'both' || st === 'dots') ? 'center' : jc(b.align || 'left');
      const t = mk('div', 'hd-t'); t.textContent = b.text || '';
      const seg = (right) => { const e = mk('i', 'hd-l'); if (st === 'dots') { e.style.height = U(th * 2.4); e.style.background = `radial-gradient(circle, ${lc} 36%, transparent 40%) 0 50% / ${U(th * 4.8)} 100% repeat-x`; } else { e.style.height = U(th); e.style.background = `linear-gradient(${right ? 270 : 90}deg, transparent, ${lc})`; e.style.borderRadius = U(th); } return e; };
      if (st === 'under') { w.style.flexDirection = 'column'; w.style.alignItems = b.align === 'center' ? 'center' : b.align === 'right' ? 'flex-end' : 'flex-start'; w.appendChild(t); const u = mk('i', 'hd-u'); u.style.height = U(th * 1.4); u.style.background = lc; u.style.borderRadius = U(th); u.style.marginTop = U(size * .2); w.appendChild(u); }
      else if (st === 'bar') { t.style.borderLeft = `${U(th * 3.2)} solid ${lc}`; t.style.paddingLeft = U(size * .5); w.appendChild(t); }
      else if (st === 'pill') { t.style.background = lc; t.style.color = safeColor(b.pillText, '#1B1209'); t.style.padding = `${U(size * .18)} ${U(size * .9)}`; t.style.borderRadius = '99px'; t.style.fontWeight = '700'; w.appendChild(t); }
      else { w.appendChild(seg(false)); t.style.margin = `0 ${U(size * .7)}`; w.appendChild(t); w.appendChild(seg(true)); }
      inn.appendChild(w);
    },
    card(inn, b) {
      inn.style.overflow = 'visible'; inn.style.alignItems = 'stretch';
      const size = num(b.size, 2), col = safeColor(b.color, '#FFFFFF'), tcol = safeColor(b.tcolor, '#F2C98A'), acc = safeColor(b.acc, '#F2C98A'), bw = Math.max(0, num(b.cbw, .15));
      const c = mk('div', 'cd-card'); c.style.background = b.grad ? `linear-gradient(${num(b.ga, 135)}deg, ${rgba(b.bg || '#000000', num(b.bgOp, 45) / 100)}, ${rgba(b.bg2 || '#000000', num(b.bgOp, 45) / 100)})` : rgba(b.bg || '#000000', num(b.bgOp, 45) / 100);
      c.style.borderRadius = U(num(b.radius, 1.4)); c.style.color = col; c.style.fontFamily = FONTS[b.font] || FONTS.prompt; c.style.fontSize = U(size);
      if (bw > 0) c.style.border = `${U(bw)} solid ${safeColor(b.cbc, '#F2C98A')}`;
      if (b.shadow !== false) c.style.boxShadow = `0 ${U(.4)} ${U(1.2)} rgba(0,0,0,.35)`;
      const side = b.accSide || 'left';
      if (side !== 'none') { const a = mk('i', 'cd-acc cd-acc-' + side); a.style.background = acc; a.style[side === 'top' ? 'height' : 'width'] = U(.7); c.appendChild(a); }
      const t = mk('div', 'cd-in'); t.style.textAlign = b.align || 'left'; t.style.padding = `${U(size * .8)} ${U(size * 1.1)}`; if (side === 'left') t.style.paddingLeft = U(size * 1.1 + .7); if (side === 'top') t.style.paddingTop = U(size * .8 + .7);
      if (b.title) { const h = mk('div', 'cd-t'); h.textContent = b.title; h.style.color = tcol; h.style.fontSize = '1.2em'; t.appendChild(h); }
      if (b.text) { const p = mk('div', 'cd-b'); p.textContent = b.text; t.appendChild(p); }
      c.appendChild(t); inn.appendChild(c);
    },
    glass(inn, b) {
      inn.style.overflow = 'visible'; inn.style.alignItems = 'stretch';
      const g = mk('div', 'gl-panel'), r = U(num(b.radius, 2)), blur = Math.max(0, num(b.blur, 8));
      g.style.background = rgba(b.tint || '#FFFFFF', num(b.tintOp, 14) / 100); g.style.borderRadius = r;
      const bf = `blur(${U(blur * .2)}) saturate(1.2)`; g.style.backdropFilter = bf; g.style.webkitBackdropFilter = bf;
      const bw = num(b.gbw, .12); if (bw > 0) g.style.border = `${U(bw)} solid ${rgba(b.gbc || '#FFFFFF', num(b.gbcOp, 40) / 100)}`;
      if (b.shadow !== false) g.style.boxShadow = `0 ${U(.6)} ${U(2)} rgba(0,0,0,.3), inset 0 ${U(.15)} 0 rgba(255,255,255,.25)`;
      inn.appendChild(g);
    },
    glow(inn, b) {
      inn.style.overflow = 'visible';
      const c = safeColor(b.color, '#FFB347'), op = num(b.op, 55) / 100, hard = Math.max(0, Math.min(80, num(b.hard, 0)));
      const g = mk('div', 'gw-spot'); g.style.background = `radial-gradient(${b.shape === 'circle' ? 'circle closest-side' : 'ellipse closest-side'} at 50% 50%, ${rgba(c, op)} ${hard}%, ${rgba(c, 0)} 100%)`;
      if (b.blend !== false) g.style.mixBlendMode = 'screen';
      if (b.pulse) g.style.animation = `cv-glowspot ${(4 / Math.max(.4, num(b.speed, 1))).toFixed(1)}s ease-in-out infinite`;
      inn.appendChild(g);
    },
    arrow(inn, b) {
      inn.style.overflow = 'visible';
      const c = safeColor(b.color, '#FFE600'), th = Math.max(.5, num(b.th, 1.2)) * 1.6, st = b.astyle || 'curve', head = b.head || 'arrow';
      const D = { straight: ['M4 30 L86 30', 90, 30, 0], curve: ['M4 52 C 28 -6, 66 -6, 86 36', 87, 38, 68], wave: ['M4 34 C 18 6, 32 54, 46 30 S 74 6, 86 28', 87, 29, 30], hook: ['M6 8 C 50 4, 86 20, 70 48 S 20 40, 40 54', 40, 54, 120] }[st] || ['M4 30 L86 30', 90, 30, 0];
      const hd = head === 'none' ? '' : head === 'dot' ? `<circle cx="${D[1]}" cy="${D[2]}" r="${th * 1.2}" fill="${c}" stroke="none"/>` : `<g transform="translate(${D[1]} ${D[2]}) rotate(${D[3]})"><polygon points="${th * 3.4},0 ${-th * 1.2},${-th * 2.2} ${-th * 1.2},${th * 2.2}" fill="${c}" stroke="none" /></g>`;
      inn.innerHTML = `<svg viewBox="0 0 100 60" preserveAspectRatio="xMidYMid meet" style="width:100%;height:100%;display:block;overflow:visible" fill="none" stroke="${c}" stroke-width="${th}" stroke-linecap="round" stroke-linejoin="round"><path d="${D[0]}"${b.dash ? ` stroke-dasharray="${th * 2.2} ${th * 2.2}"` : ''}/>${hd}</svg>`;
    },
    hang(inn, b) {
      inn.style.overflow = 'visible'; inn.style.alignItems = 'stretch';
      const board = safeColor(b.board, '#B9803F'), col = safeColor(b.color, '#FFF6E5'), sc = safeColor(b.rope, '#6B4A25'), size = num(b.size, 2.6);
      const w = mk('div', 'hg-wrap');
      w.innerHTML = `<svg class="hg-rope" viewBox="0 0 100 30" preserveAspectRatio="none"><path d="M24 30 L50 3 L76 30" stroke="${sc}" stroke-width="1.6" fill="none" vector-effect="non-scaling-stroke" stroke-linecap="round"/></svg><i class="hg-nail" style="background:${sc}"></i>`;
      const bd = mk('div', 'hg-board'); bd.style.background = board; bd.style.color = col; bd.style.fontFamily = FONTS[b.font] || FONTS.itim; bd.style.fontSize = U(size); bd.style.textAlign = b.align || 'center'; bd.style.borderRadius = U(num(b.radius, 1));
      bd.style.justifyContent = jc(b.align || 'center');
      if (b.grain !== false) bd.style.backgroundImage = `repeating-linear-gradient(90deg, rgba(0,0,0,.07) 0 ${U(.15)}, transparent ${U(.15)} ${U(1.1)}), linear-gradient(180deg, rgba(255,255,255,.16), rgba(0,0,0,.14))`;
      bd.style.boxShadow = `0 ${U(.5)} ${U(1.1)} rgba(0,0,0,.4), inset 0 0 0 ${U(.18)} rgba(0,0,0,.25)`;
      const tx = mk('div', 'hg-tx'); tx.textContent = b.text || ''; bd.appendChild(tx); w.appendChild(bd); inn.appendChild(w);
    },
    curve(inn, b) {
      const fs = num(b.fs, 30), bend = Math.max(-100, Math.min(100, num(b.bend, 50))), id = 'cv' + String(b.id || '').replace(/[^a-z0-9]/gi, '');
      const col = safeColor(b.color, '#F2C98A'), oc = b.oc ? safeColor(b.oc, '#000000') : '', y0 = 60 + bend * .35, cy = 60 - bend * 1.1;
      inn.innerHTML = `<svg viewBox="0 0 200 100" preserveAspectRatio="xMidYMid meet" style="width:100%;height:100%;display:block;overflow:visible"><defs><path id="${id}" d="M8 ${y0.toFixed(1)} Q100 ${cy.toFixed(1)} 192 ${y0.toFixed(1)}"/></defs><text font-size="${fs}" font-weight="${num(b.weight, 700)}" fill="${col}" ${oc ? `stroke="${oc}" stroke-width="${num(b.ow, 1)}" paint-order="stroke"` : ''} letter-spacing="${num(b.ls, 1)}" font-family="${esc2(FONTS[b.font] || FONTS.mitr)}" text-anchor="middle"><textPath href="#${id}" startOffset="50%">${esc2(b.text || '')}</textPath></text></svg>`;
    }
  });

  /* ---------- ประกอบบล็อก ---------- */
  function applyGeometry(el, b) {
    el.style.left = b.x + '%'; el.style.top = b.y + '%';
    el.style.width = b.w + '%'; el.style.height = b.h + '%';
    el.style.opacity = (b.opacity == null ? 100 : b.opacity) / 100;
    el.style.transform = num(b.rot, 0) ? `rotate(${num(b.rot, 0)}deg)` : '';
  }
  function shadowFilter(b) {
    const c = safeColor(b.shadowColor, '#000000');
    switch (b.fx) {
      case 'soft': return `drop-shadow(0 ${U(.4)} ${U(1)} ${rgba(c, .5)})`;
      case 'hard': return `drop-shadow(${U(.6)} ${U(.6)} 0 ${rgba(c, .85)})`;
      case 'glow': return `drop-shadow(0 0 ${U(.8)} ${c}) drop-shadow(0 0 ${U(2)} ${c})`;
      default: return '';
    }
  }
  /* เมนูธรรมดา: ชื่ออังกฤษเด่น + ไทยตัวเล็ก (เหมือนรายการเมนูพรีเมียม) ใช้เมื่อเลือกภาษา both */
  function menuBothNames(inn, b, ctx) {
    const names = {};
    (ctx.products || []).forEach(p => {
      if ((b.items || []).indexOf(p.id) < 0) return;
      const nm = nameOf(p, 'both');
      if (nm.sub) names[nm.sub] = nm.main;
    });
    inn.querySelectorAll('.cb-row-nm, .cb-cell-name, .mx-hero-nm, .mx-srow-nm, .mx-card-nm, .mx-slide-nm, .mx-rk-nm, .mx-bub-nm, .mx-mqi-nm, .mx-rcp-nm, .mx-pol-nm').forEach(el => {
      const th = el.textContent.trim();
      if (!Object.prototype.hasOwnProperty.call(names, th)) return;
      const en = mk('span'), sub = mk('span');
      en.textContent = names[th]; sub.textContent = th;
      en.style.cssText = sub.style.cssText = 'display:block;max-width:100%;overflow:hidden;text-overflow:ellipsis;';
      sub.style.fontSize = '.62em'; sub.style.fontWeight = '400'; sub.style.lineHeight = '1.2'; sub.style.marginTop = '.12em'; sub.style.opacity = '.78';
      el.textContent = ''; el.appendChild(en); el.appendChild(sub);
    });
  }
  /* ปรับแต่งภายในกรอบเมนู: ขนาด/ตำแหน่ง/ระยะห่าง/แผงพื้นหลัง/รูปมีมิติ (ใช้ได้ทุกเลย์เอาต์) */
  (function () {
    const base = fillers.menu;
    fillers.menu = function (inn, b, ctx) {
      if (b.lang === 'en') ctx = { ...ctx, products: (ctx.products || []).map(p => ({ ...p, name: nameOf(p, 'en').main })) };
      base.call(this, inn, b, ctx);
      if (b.lang === 'both') menuBothNames(inn, b, ctx);
      const n = (k, d) => num(b[k], d);
      inn.style.boxSizing = 'border-box';
      if (n('pad', 0) > 0) inn.style.padding = U(n('pad', 0));
      [['ns', 'ns'], ['ps', 'ps'], ['is', 'is'], ['gs', 'gs']].forEach(([k, v]) => { if (n(k, 1) !== 1) inn.style.setProperty('--' + v, String(n(k, 1))); });
      if (n('imgR', 0) > 0) inn.style.setProperty('--imr', n('imgR', 0) + '%');
      if (b.img3d && b.img3d !== 'none' && /^[a-z]+$/.test(b.img3d)) inn.classList.add('m3d-' + b.img3d);
      if (b.pbg) { inn.style.background = rgba(safeColor(b.pbg, '#000000'), n('pbgOp', 70) / 100); inn.style.borderRadius = U(n('pradius', 1.2)); if (b.pblur) inn.style.backdropFilter = 'blur(.6em)'; }
      const cs = n('cscale', 1), ox = n('offX', 0), oy = n('offY', 0), va = b.valign || 'top';
      if (cs !== 1 || ox || oy || va !== 'top') {
        const w = mk('div', 'cb-mt'); while (inn.firstChild) w.appendChild(inn.firstChild); inn.appendChild(w);
        w.style.cssText = `display:flex;flex-direction:column;width:${100 / cs}%;height:${100 / cs}%;justify-content:${va === 'center' ? 'center' : va === 'bottom' ? 'flex-end' : 'flex-start'};transform:translate(${ox}%,${oy}%) scale(${cs});transform-origin:top left;`;
      }
    };
  })();

  function renderBlock(b, ctx) {
    const d = mk('div', 'cb cb-' + b.type);
    d.dataset.id = b.id;
    applyGeometry(d, b);
    const f = shadowFilter(b); if (f) d.style.filter = f;
    if (b.hidden && ctx.editor) d.classList.add('cb-hidden');
    const inn = mk('div', 'cb-in');
    d.appendChild(inn);
    if (fillers[b.type]) fillers[b.type](inn, b, ctx);
    if (num(b.bw, 0) > 0) inn.style.border = `${U(b.bw)} ${['dashed', 'dotted', 'double'].includes(b.bstyle) ? b.bstyle : 'solid'} ${safeColor(b.bc, '#ffffff')}`;
    if (b.mask && MASKS[b.mask]) { inn.style.clipPath = MASKS[b.mask]; inn.style.webkitClipPath = MASKS[b.mask]; }
    if (b.anim && /^[a-zA-Z]+$/.test(b.anim)) {
      inn.classList.add('an-' + b.anim);
      inn.style.setProperty('--ad', num(b.animSpeed, 1.5) + 's');
      inn.style.setProperty('--adl', num(b.animDelay, 0) + 's');
    }
    d.appendChild(inn);
    if (b.type !== 'pricetag' && b.type !== 'photo' && !((b.type === 'hero' || b.type === 'shelf' || b.type === 'combo') && shineMode(b) === 'product')) addShine(d, b, false);
    return d;
  }

  /* ---------- พื้นหลัง ---------- */

  /* ---------- พื้นผิวร้านคาเฟ่ (วาดด้วยโค้ด ไม่ใช้รูปภายนอก) ---------- */
  const TEXTURES = [['none', 'ไม่ใช้'], ['wood', 'ไม้กระดาน'], ['chalk', 'กระดานดำชอล์ก'], ['marble', 'หินอ่อน'], ['kraft', 'กระดาษคราฟต์'], ['brick', 'อิฐ'], ['tiles', 'กระเบื้องซับเวย์'], ['linen', 'ผ้าลินิน'], ['terrazzo', 'เทอราซโซ'], ['checker', 'พื้นหมากรุกคาเฟ่'], ['awning', 'กันสาดลายริ้ว'], ['bokeh', 'แสงบรรยากาศ (Bokeh)']];
  const svgUri = (s) => 'url("data:image/svg+xml,' + encodeURIComponent(s) + '")';
  const NOISE = (f, o, a, rgb) => svgUri(`<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='${f}' numOctaves='${o}' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 ${rgb[0]}  0 0 0 0 ${rgb[1]}  0 0 0 0 ${rgb[2]}  ${a} 0 0 0 0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>`);
  const TERRAZZO = (() => { let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; const cols = ['#FFFFFF', '#D8C3A5', '#C9774B', '#8E8E8E', '#F2E3C6']; let p = ''; for (let i = 0; i < 46; i++) { const x = r() * 240, y = r() * 240, z = 3 + r() * 7; p += `<polygon points='${x},${y} ${x + z},${y + z * .3} ${x + z * .7},${y + z} ${x - z * .2},${y + z * .6}' fill='${cols[i % 5]}' opacity='.75'/>`; } return svgUri(`<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'>${p}</svg>`); })();
  const BRICK = svgUri(`<svg xmlns='http://www.w3.org/2000/svg' width='80' height='40'><g stroke='rgba(235,225,210,.55)' stroke-width='2.4' fill='none'><path d='M0 1H80M0 21H80M0 0V20M40 20V40'/></g><g stroke='rgba(0,0,0,.3)' stroke-width='1' fill='none'><path d='M0 3.2H80M0 23.2H80'/></g></svg>`);
  const SUBWAY = svgUri(`<svg xmlns='http://www.w3.org/2000/svg' width='60' height='30'><g stroke='rgba(0,0,0,.22)' stroke-width='1.6' fill='none'><path d='M0 .8H60M0 15.8H60M.8 0V15M30.8 15V30'/></g><g stroke='rgba(255,255,255,.35)' stroke-width='1' fill='none'><path d='M0 2.2H60M0 17.2H60'/></g></svg>`);
  const MARBLE = svgUri(`<svg xmlns='http://www.w3.org/2000/svg' width='700' height='500'><filter id='m'><feTurbulence type='turbulence' baseFrequency='0.0055 0.011' numOctaves='5' seed='4'/><feColorMatrix values='0 0 0 0 .32  0 0 0 0 .32  0 0 0 0 .34  1 0 0 0 0'/><feComponentTransfer><feFuncA type='table' tableValues='0 0 0 0 .55 0 0 0 0 0'/></feComponentTransfer></filter><rect width='100%' height='100%' filter='url(#m)'/></svg>`);
  function paintTexture(root, bg) {
    const key = bg.texture; if (!key || key === 'none') return;
    const ts = Math.max(.4, num(bg.texSize, 1)), c2 = safeColor(bg.color2, '#000000');
    const L = [], S = [];
    const add = (img, size) => { L.push(img); S.push(size || 'auto'); };
    switch (key) {
      case 'wood':
        add('linear-gradient(180deg,rgba(255,255,255,.07),transparent 40%,rgba(0,0,0,.12))', '100% 100%');
        add(`repeating-linear-gradient(0deg,rgba(0,0,0,.42) 0,rgba(0,0,0,.42) 2px,rgba(255,255,255,.07) 2px,rgba(255,255,255,.07) 3px,transparent 3px,transparent ${U(7 * ts)})`, '100% 100%');
        add(NOISE('0.003 0.28', 5, 1.1, [0, 0, 0]).replace('rgb', 'rgb'), `${U(60 * ts)} ${U(60 * ts)}`);
        add(NOISE('0.004 0.12', 3, .7, [.1, .05, 0]), `${U(100 * ts)} ${U(40 * ts)}`); break;
      case 'chalk':
        add('radial-gradient(ellipse at 18% 28%,rgba(255,255,255,.11),transparent 46%),radial-gradient(ellipse at 78% 72%,rgba(255,255,255,.08),transparent 52%),radial-gradient(ellipse at 60% 15%,rgba(255,255,255,.05),transparent 40%)', '100% 100%');
        add(NOISE('0.9', 2, .5, [1, 1, 1]), `${U(30 * ts)} ${U(30 * ts)}`);
        add(NOISE('0.012 0.02', 3, .5, [1, 1, 1]), `${U(80 * ts)} ${U(50 * ts)}`); break;
      case 'marble':
        add(MARBLE, `${U(90 * ts)} ${U(64 * ts)}`);
        add('radial-gradient(ellipse at 25% 20%,rgba(255,255,255,.55),transparent 55%)', '100% 100%');
        add(NOISE('0.7', 2, .12, [.4, .4, .4]), `${U(30 * ts)} ${U(30 * ts)}`); break;
      case 'kraft':
        add(NOISE('0.85', 3, .55, [.25, .15, .05]), `${U(24 * ts)} ${U(24 * ts)}`);
        add(NOISE('0.02 0.4', 3, .6, [.2, .1, .02]), `${U(70 * ts)} ${U(70 * ts)}`);
        add('radial-gradient(ellipse at 50% 40%,rgba(255,255,255,.16),transparent 70%)', '100% 100%'); break;
      case 'brick':
        add(BRICK, `${U(11 * ts)} ${U(5.5 * ts)}`);
        add(NOISE('0.05', 4, .9, [0, 0, 0]), `${U(60 * ts)} ${U(60 * ts)}`);
        add('linear-gradient(180deg,rgba(0,0,0,.25),transparent 35%,rgba(0,0,0,.3))', '100% 100%'); break;
      case 'tiles':
        add(SUBWAY, `${U(8 * ts)} ${U(4 * ts)}`);
        add('linear-gradient(115deg,rgba(255,255,255,.28) 0,transparent 30%,transparent 70%,rgba(0,0,0,.12) 100%)', '100% 100%'); break;
      case 'linen':
        add('repeating-linear-gradient(0deg,rgba(0,0,0,.05) 0,rgba(0,0,0,.05) 1px,transparent 1px,transparent 3px)', 'auto');
        add('repeating-linear-gradient(90deg,rgba(255,255,255,.08) 0,rgba(255,255,255,.08) 1px,transparent 1px,transparent 3px)', 'auto');
        add(NOISE('0.6', 2, .25, [0, 0, 0]), `${U(24 * ts)} ${U(24 * ts)}`); break;
      case 'terrazzo':
        add(TERRAZZO, `${U(30 * ts)} ${U(30 * ts)}`);
        add(NOISE('0.8', 2, .12, [0, 0, 0]), `${U(20 * ts)} ${U(20 * ts)}`); break;
      case 'checker':
        add(`conic-gradient(${c2} 25%,transparent 0 50%,${c2} 0 75%,transparent 0)`, `${U(9 * ts)} ${U(9 * ts)}`);
        add('linear-gradient(180deg,rgba(0,0,0,.35),transparent 45%)', '100% 100%'); break;
      case 'awning':
        add('linear-gradient(180deg,rgba(0,0,0,.2),transparent 22%,transparent 80%,rgba(0,0,0,.18))', '100% 100%');
        add(`repeating-linear-gradient(90deg,${c2} 0,${c2} ${U(4.5 * ts)},transparent ${U(4.5 * ts)},transparent ${U(9 * ts)})`, '100% 100%'); break;
      case 'bokeh':
        add('radial-gradient(circle at 12% 22%,rgba(255,200,120,.38) 0,transparent 9%),radial-gradient(circle at 30% 72%,rgba(255,170,90,.3) 0,transparent 12%),radial-gradient(circle at 56% 18%,rgba(255,225,160,.3) 0,transparent 8%),radial-gradient(circle at 76% 64%,rgba(255,190,110,.34) 0,transparent 13%),radial-gradient(circle at 90% 26%,rgba(255,210,140,.28) 0,transparent 10%),radial-gradient(circle at 44% 90%,rgba(255,180,100,.26) 0,transparent 11%)', '100% 100%'); break;
    }
    const d = mk('div', 'cv-tex'); d.style.cssText = 'position:absolute;inset:0;pointer-events:none;';
    d.style.backgroundImage = L.join(','); d.style.backgroundSize = S.join(',');
    d.style.opacity = String(num(bg.texOp, 100) / 100); root.appendChild(d);
  }

  function paintBackground(root, bg, ctx) {
    const layer = mk('div', 'cv-bg'); root.appendChild(layer);
    layer.style.backgroundColor = safeColor(bg.color, '#222222');
    if (bg.type === 'gradient') {
      layer.style.backgroundImage = `linear-gradient(${num(bg.angle, 0)}deg, ${safeColor(bg.color, '#333')}, ${safeColor(bg.color2, '#111')})`;
      if (bg.animate) { layer.style.backgroundSize = '300% 300%'; layer.classList.add('cv-grad-anim'); }
    } else if (bg.type === 'image' && bg.image) {
      layer.style.backgroundImage = `url("${cssUrl(bg.image)}")`; layer.style.backgroundSize = 'cover'; layer.style.backgroundPosition = 'center';
      if (num(bg.blur, 0) > 0) { layer.style.filter = `blur(${U(bg.blur)})`; layer.style.transform = 'scale(1.15)'; }
    } else if (bg.type === 'video') {
      const v = (ctx.videos || []).find(x => x.id === bg.videoId);
      if (ctx.live && v) { const host = mk('div', 'cb-video-host'); layer.appendChild(host); mountVideo(host, v, 'cover'); }
    }
    paintTexture(root, bg);
    if (bg.pattern && bg.pattern !== 'none') {
      const p = mk('div', 'cv-pattern');
      const pc = rgba(bg.patColor || '#ffffff', num(bg.patOp, 15) / 100), s = Math.max(.5, num(bg.patSize, 4));
      let img = '', size = '';
      switch (bg.pattern) {
        case 'dots': img = `radial-gradient(circle, ${pc} 18%, transparent 20%)`; size = `${U(s)} ${U(s)}`; break;
        case 'stripes': img = `repeating-linear-gradient(90deg, ${pc} 0, ${pc} ${U(s / 2)}, transparent ${U(s / 2)}, transparent ${U(s)})`; break;
        case 'diagonal': img = `repeating-linear-gradient(45deg, ${pc} 0, ${pc} ${U(s / 2)}, transparent ${U(s / 2)}, transparent ${U(s)})`; break;
        case 'grid': img = `linear-gradient(${pc} 1px, transparent 1px), linear-gradient(90deg, ${pc} 1px, transparent 1px)`; size = `${U(s)} ${U(s)}`; break;
        case 'checker': img = `conic-gradient(${pc} 25%, transparent 0 50%, ${pc} 0 75%, transparent 0)`; size = `${U(s * 2)} ${U(s * 2)}`; break;
        case 'rays': { const a = Math.max(1, s * 1.5); img = `repeating-conic-gradient(from 0deg at 50% 50%, ${pc} 0deg ${a}deg, transparent ${a}deg ${a * 2}deg)`; p.classList.add('cv-rays'); if (bg.patSpin) p.classList.add('cv-rays-spin'); break; }
      }
      p.style.backgroundImage = img; if (size) p.style.backgroundSize = size;
      root.appendChild(p);
    }
    if (bg.fx && bg.fx !== 'none') paintFx(root, bg);
    if (bg.type !== 'color' && num(bg.dim, 0) > 0 && (bg.type === 'image' || bg.type === 'video')) {
      const dim = mk('div', 'cv-dim'); dim.style.background = `rgba(0,0,0,${Math.min(90, bg.dim) / 100})`; root.appendChild(dim);
    }
    if (num(bg.vig, 0) > 0) {
      const v = mk('div', 'cv-vig'); v.style.background = `radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,${Math.min(90, bg.vig) / 100}) 100%)`; root.appendChild(v);
    }
  }

  function render(root, state, ctx) {
    ctx = ctx || {};
    if (state && Array.isArray(state.pages)) state = state.pages[Math.min(Math.max(0, ctx.pageIndex || 0), state.pages.length - 1)] || {};
    (root._timers || []).forEach(t => { clearInterval(t); clearTimeout(t); });
    root._timers = []; ctx.timers = root._timers;
    root.classList.add('cv-canvas');
    root.textContent = '';
    paintBackground(root, state.bg || {}, ctx);
    const fits = []; ctx.fits = fits;
    (state.blocks || []).forEach(b => {
      if (b.hidden && !ctx.editor) return;
      root.appendChild(renderBlock(b, ctx));
    });
    fits.forEach(fn => fn());
    ctx.fits = null;
    if (ctx.warn) {
      root.querySelectorAll('.cb-menu').forEach(el => {
        const g = el.querySelector('.cb-menu-grid, .cb-menu-list');
        el.classList.toggle('cb-overflow', !!g && g.scrollHeight > g.clientHeight + 2);
      });
    }
  }

  function watchSize(root) {
    const set = () => root.style.setProperty('--u', (root.clientWidth / 100) + 'px');
    set();
    if (window.ResizeObserver) new ResizeObserver(set).observe(root);
    window.addEventListener('resize', set);
    return set;
  }

  /* =====================================================================
     หลายหน้า (สไลด์โชว์) + เอฟเฟกต์ตอนเปลี่ยนหน้า
     รูปแบบข้อมูล:  { kind:'free-canvas', v:3, pages:[ { id, name, duration, transition:{type,dur}, bg, blocks } ] }
     ข้อมูลเก่า (หน้าเดียว: { bg, blocks }) แปลงเป็น 1 หน้าให้อัตโนมัติ
     ===================================================================== */
  const DEFAULT_TRANSITION = { type: 'fade', dur: 0.8 };
  function fixPage(p, i) {
    p = p || {};
    if (!p.id) p.id = uid();
    if (!p.name) p.name = 'หน้า ' + ((i || 0) + 1);
    p.duration = Math.min(300, Math.max(2, num(p.duration, 10)));
    p.transition = { ...DEFAULT_TRANSITION, ...(p.transition || {}) };
    p.bg = p.bg || { type: 'color', color: '#222222' };
    p.blocks = p.blocks || [];
    return p;
  }
  function pagesOf(state) {
    if (state && Array.isArray(state.pages) && state.pages.length) return state.pages.map((p, i) => fixPage({ ...p }, i));
    return [fixPage({ bg: (state && state.bg) || null, blocks: (state && state.blocks) || [] }, 0)];
  }
  /* ปรับจอที่บันทึกไว้ก่อนหน้านี้ครั้งเดียว: เอาอนิเมชั่นวนซ้ำ (ลอย/เด้ง/เต้น ฯลฯ) ออกจากสินค้า เมนู ป้ายราคา และการ์ด
     หลังจากนั้นถ้าผู้ใช้ตั้งอนิเมชั่นเองจะไม่ถูกลบอีก (ติดธง calm ไว้ในเอกสาร) */
  const LOOP_ANIMS = ['pulse', 'bounce', 'float', 'shake', 'swing', 'spin', 'blink', 'heartbeat', 'wiggle', 'glowpulse'];
  const CALM_TYPES = ['hero', 'shelf', 'combo', 'pricetag', 'menu', 'card', 'badge'];
  function calmDoc(st) {
    if (!st || st.calm) return st;
    (Array.isArray(st.pages) && st.pages.length ? st.pages : [st]).forEach(p => (p.blocks || []).forEach(b => { if (CALM_TYPES.includes(b.type) && LOOP_ANIMS.includes(b.anim)) b.anim = ''; }));
    st.calm = 1; return st;
  }
  function normalizeDoc(st) {
    calmDoc(st);
    if (st && Array.isArray(st.pages) && st.pages.length) { st.kind = 'free-canvas'; st.v = 3; st.pages.forEach(fixPage); return st; }
    const base = st || {};
    return { kind: 'free-canvas', v: 3, pages: [fixPage({ bg: base.bg || null, blocks: base.blocks || [] }, 0)] };
  }
  function newPage(src, i) {
    const p = src ? JSON.parse(JSON.stringify(src)) : {};
    p.id = uid(); delete p.name; delete p.kind; delete p.v;
    return fixPage(p, i);
  }

  const EASE = 'cubic-bezier(.65,0,.35,1)';
  const EASE_OUT = 'cubic-bezier(.22,.8,.26,1)';
  const slideIn = (from) => ({ in: [{ transform: `translate(${from})` }, { transform: 'translate(0,0)' }], easing: EASE_OUT });
  const pushBoth = (from, to) => ({ in: [{ transform: `translate(${from})` }, { transform: 'translate(0,0)' }], out: [{ transform: 'translate(0,0)' }, { transform: `translate(${to})` }], easing: EASE });
  const clipIn = (a, b) => ({ in: [{ clipPath: a }, { clipPath: b }], easing: EASE });
  // รายการเอฟเฟกต์: id → { name, icon, make() }
  const TRANSITIONS = [
    ['none', 'ตัดฉับ', '▮', () => ({})],
    ['fade', 'จางเข้า', '◐', () => ({ in: [{ opacity: 0 }, { opacity: 1 }], easing: 'ease-in-out' })],
    ['slide-left', 'เลื่อนจากขวา', '⇠', () => slideIn('100%,0')],
    ['slide-right', 'เลื่อนจากซ้าย', '⇢', () => slideIn('-100%,0')],
    ['slide-up', 'เลื่อนขึ้น', '⇡', () => slideIn('0,100%')],
    ['slide-down', 'เลื่อนลง', '⇣', () => slideIn('0,-100%')],
    ['push-left', 'ดันไปซ้าย', '⇇', () => pushBoth('100%,0', '-100%,0')],
    ['push-up', 'ดันขึ้น', '⇈', () => pushBoth('0,100%', '0,-100%')],
    ['zoom-in', 'ซูมเข้า', '⊕', () => ({ in: [{ opacity: 0, transform: 'scale(.7)' }, { opacity: 1, transform: 'scale(1)' }], out: [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1.25)' }], easing: EASE })],
    ['zoom-out', 'ซูมออก', '⊖', () => ({ in: [{ opacity: 0, transform: 'scale(1.3)' }, { opacity: 1, transform: 'scale(1)' }], out: [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(.75)' }], easing: EASE })],
    ['blur', 'เบลอจาง', '◌', () => ({ in: [{ opacity: 0, filter: 'blur(22px)' }, { opacity: 1, filter: 'blur(0px)' }], out: [{ opacity: 1, filter: 'blur(0px)' }, { opacity: 0, filter: 'blur(22px)' }], easing: 'ease-in-out' })],
    ['wipe-right', 'ม่านปัดไปขวา', '▶', () => clipIn('inset(0 100% 0 0)', 'inset(0 0 0 0)')],
    ['wipe-left', 'ม่านปัดไปซ้าย', '◀', () => clipIn('inset(0 0 0 100%)', 'inset(0 0 0 0)')],
    ['wipe-down', 'ม่านปัดลง', '▼', () => clipIn('inset(0 0 100% 0)', 'inset(0 0 0 0)')],
    ['wipe-up', 'ม่านปัดขึ้น', '▲', () => clipIn('inset(100% 0 0 0)', 'inset(0 0 0 0)')],
    ['circle', 'วงกลมขยาย', '●', () => clipIn('circle(0% at 50% 50%)', 'circle(75% at 50% 50%)')],
    ['diamond', 'เพชรขยาย', '◆', () => clipIn('polygon(50% 50%,50% 50%,50% 50%,50% 50%)', 'polygon(50% -60%,160% 50%,50% 160%,-60% 50%)')],
    ['split-h', 'เปิดจากกลาง (แนวนอน)', '⇔', () => clipIn('inset(0 50% 0 50%)', 'inset(0 0 0 0)')],
    ['split-v', 'เปิดจากกลาง (แนวตั้ง)', '⇕', () => clipIn('inset(50% 0 50% 0)', 'inset(0 0 0 0)')],
    ['flip', 'พลิกการ์ด', '⟲', () => ({
      in: [{ transform: 'rotateY(90deg)', offset: 0 }, { transform: 'rotateY(90deg)', offset: .5 }, { transform: 'rotateY(0deg)', offset: 1 }],
      out: [{ transform: 'rotateY(0deg)', offset: 0 }, { transform: 'rotateY(-90deg)', offset: .5 }, { transform: 'rotateY(-90deg)', offset: 1 }], easing: 'ease-in-out', persp: true })],
    ['cube', 'ลูกบาศก์หมุน', '⬡', () => ({
      in: [{ transform: 'translateX(100%) rotateY(90deg)', transformOrigin: 'left center' }, { transform: 'translateX(0) rotateY(0deg)', transformOrigin: 'left center' }],
      out: [{ transform: 'translateX(0) rotateY(0deg)', transformOrigin: 'right center' }, { transform: 'translateX(-100%) rotateY(-90deg)', transformOrigin: 'right center' }], easing: EASE, persp: true })],
    ['spin', 'หมุนซูม', '✺', () => ({ in: [{ opacity: 0, transform: 'rotate(-18deg) scale(.45)' }, { opacity: 1, transform: 'rotate(0deg) scale(1)' }], out: [{ opacity: 1 }, { opacity: 0 }], easing: EASE_OUT })],
    ['drop', 'ตกกระดอน', '⤓', () => ({ in: [{ transform: 'translateY(-100%)' }, { transform: 'translateY(0)' }], easing: 'cubic-bezier(.34,1.45,.5,1)' })]
  ];
  const TRANS_MAP = {}; TRANSITIONS.forEach(t => { TRANS_MAP[t[0]] = t; });

  // เล่นเอฟเฟกต์: oldEl (หน้าเดิม) -> newEl (หน้าใหม่) แล้วเรียก done
  function runTransition(oldEl, newEl, type, durMs, done) {
    const def = (TRANS_MAP[type] || TRANS_MAP.fade)[3]();
    const host = newEl.parentNode;
    const finish = () => { try { anims.forEach(a => a.cancel()); } catch (_) {} if (host && def.persp) host.style.perspective = ''; if (done) done(); };
    const anims = [];
    if (!def.in && !def.out) { finish(); return { cancel() {} }; }
    if (host && def.persp) host.style.perspective = '1600px';
    if (oldEl) oldEl.style.zIndex = 1;
    newEl.style.zIndex = 2; newEl.style.visibility = 'visible';
    const opt = { duration: Math.max(150, durMs), easing: def.easing || EASE, fill: 'both' };
    if (def.in && newEl.animate) anims.push(newEl.animate(def.in, opt));
    if (def.out && oldEl && oldEl.animate) anims.push(oldEl.animate(def.out, opt));
    if (!anims.length) { finish(); return { cancel() {} }; }
    let left = anims.length, ended = false;
    anims.forEach(a => { a.onfinish = () => { if (--left <= 0 && !ended) { ended = true; finish(); } }; });
    return { cancel() { ended = true; try { anims.forEach(a => a.cancel()); } catch (_) {} } };
  }

  function clearLayer(l) { (l._timers || []).forEach(t => { clearInterval(t); clearTimeout(t); }); l._timers = []; }

  // เล่นทุกหน้าวนไปเรื่อยๆ (ใช้บนหน้าทีวีและตัวอย่าง) — ถ้ามีหน้าเดียวจะวาดนิ่งตามปกติ
  function play(root, state, ctx) {
    ctx = ctx || {};
    if (root._player) { root._player.stop(); root._player = null; }
    const pages = pagesOf(state);
    if (pages.length < 2) { render(root, pages[0], ctx); return null; }
    (root._timers || []).forEach(t => { clearInterval(t); clearTimeout(t); }); root._timers = [];
    root.textContent = '';
    root.classList.add('cv-canvas', 'cv-show');
    let idx = Math.min(Math.max(0, ctx.startPage || 0), pages.length - 1);
    let cur = null, pre = null, alive = true, tNext = null, tPre = null, tr = null;
    const mkLayer = (i, hidden) => {
      const l = mk('div', 'cv-layer');
      if (hidden) l.style.visibility = 'hidden';
      root.appendChild(l);
      try { render(l, pages[i], { ...ctx, pageIndex: i }); } catch (e) { console.error(e); }
      return l;
    };
    function schedule() {
      if (!alive) return;
      const p = pages[idx], dur = Math.max(2, num(p.duration, 10)) * 1000;
      const lead = Math.min(1800, dur / 2);
      const ni = (idx + 1) % pages.length;
      tPre = setTimeout(() => { if (alive && !pre) pre = { i: ni, l: mkLayer(ni, true) }; }, dur - lead);
      tNext = setTimeout(next, dur);
    }
    function next() {
      if (!alive) return;
      const ni = (idx + 1) % pages.length, t = pages[idx].transition || DEFAULT_TRANSITION;
      let nl;
      if (pre && pre.i === ni) { nl = pre.l; } else { if (pre) { clearLayer(pre.l); pre.l.remove(); } nl = mkLayer(ni, true); }
      pre = null;
      const old = cur;
      tr = runTransition(old, nl, t.type, num(t.dur, .8) * 1000, () => {
        if (old) { clearLayer(old); old.remove(); }
        nl.style.zIndex = 1; nl.style.visibility = 'visible';
        cur = nl; idx = ni; tr = null; schedule();
      });
    }
    cur = mkLayer(idx, false); cur.style.zIndex = 1;
    schedule();
    const player = {
      stop() {
        alive = false; clearTimeout(tNext); clearTimeout(tPre);
        if (tr) tr.cancel();
        Array.from(root.querySelectorAll(':scope > .cv-layer')).forEach(l => clearLayer(l));
        root.classList.remove('cv-show');
      },
      get index() { return idx; }
    };
    root._player = player;
    return player;
  }

  window.CanvasRender = {
    FONTS, FONT_LABELS, FONT_LIST, ensureFonts, TEXTURES, BLOCK_LABELS, BLOCK_INFO, MASKS, MASK_LABELS, ANIM_GROUPS, STICKER_CATS, STICKER_SVG: STK.svg, STICKER_KEY: STK.resolve, STICKER_NAMES: STK.NAMES, BADGE_PRESETS, PRESETS, TEMPLATES, DECOR_TOOLS, isCanvasTpl, templatePreset,
    uid, newBlock, makeBadge, presetState, defaultState, render, applyGeometry, watchSize, productImageUrl,
    pagesOf, normalizeDoc, newPage, TRANSITIONS, runTransition, play
  };
})();
