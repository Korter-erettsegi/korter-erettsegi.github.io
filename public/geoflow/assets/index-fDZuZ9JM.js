var v=Object.defineProperty,e=(e,t)=>{let n=Object.setPrototypeOf({},null);for(var r in e)v(n,r,{get:e[r],enumerable:!0});return t&1||v(n,Symbol.toStringTag,{value:`Module`}),t&2?n:Object.preventExtensions(n)};(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n).catch(()=>{})}})();var xr=6371.0088,Sr=1.340264,i=-.081106,a=893e-6,o=.003796,s=Math.sqrt(3)/2,c=Math.PI/180,l=e=>((e-11+180)%360+360)%360-180,u=e=>((e+180)%360+360)%360-180;function d(e,t){let n=Math.asin(s*Math.sin(t*c)),r=n*n,l=r*r*r;return[e*c*Math.cos(n)/(s*(Sr+3*i*r+l*(7*a+9*o*r))),n*(Sr+i*r+l*(a+o*r))]}var f=(e,t)=>d(l(e),t),p=d(0,90)[1],m=d(180,0)[0];function h(e,t,n=!1){if(Math.abs(t)>p){if(!n)return null;t=Math.sign(t)*p}let r=t/Sr;for(let e=0;e<12;e++){let e=r*r,n=e*e*e,s=(r*(Sr+i*e+n*(a+o*e))-t)/(Sr+3*i*e+n*(7*a+9*o*e));if(r-=s,Math.abs(s)<1e-10)break}let l=r*r,u=l*l*l,d=s*e*(Sr+3*i*l+u*(7*a+9*o*l))/Math.cos(r)/c;if(Math.abs(d)>180){if(!n)return null;d=Math.sign(d)*180}return[d,Math.asin(Math.max(-1,Math.min(1,Math.sin(r)/s)))/c]}function g(e,t){let n=e[1]*c,r=t[1]*c,i=Math.sin((r-n)/2)**2+Math.cos(n)*Math.cos(r)*Math.sin((t[0]-e[0])*c/2)**2;return 2*xr*Math.asin(Math.min(1,Math.sqrt(i)))}function _(e,t,n,r,i){let a=i/(xr*1e3)/c;return[u(e+n*a/Math.max(.05,Math.cos(t*c))),t+r*a]}var t=`
const float D2R=0.017453292519943295;
float relLon(float lon){return mod(lon-${11 .toFixed(1)}+180.0,360.0)-180.0;}
vec2 eeRel(vec2 r){const float M=0.8660254037844386;float th=asin(M*sin(clamp(r.y,-90.0,90.0)*D2R));float t2=th*th;float t6=t2*t2*t2;
 return vec2(r.x*D2R*cos(th)/(M*(1.340264-0.243318*t2+t6*(0.006251+0.034164*t2))),th*(1.340264-0.081106*t2+t6*(0.000893+0.003796*t2)));}
`;function y(e){let t=e.features??(e.geometries??[]).map(e=>({geometry:e,properties:{}})),n=[];for(let e of t){let t=e.geometry;if(!t)continue;let r=t.coordinates,i=t.type.includes(`Polygon`),a=t.type===`Polygon`||t.type===`MultiLineString`?r:t.type===`MultiPolygon`?r.flat():[r],o=[1e9,1e9,-1e9,-1e9],s=a.map(e=>{let t=new Float32Array(e.length*2);return e.forEach(([e,n],r)=>{t[2*r]=e-11,t[2*r+1]=n,o[0]=Math.min(o[0],e-11),o[2]=Math.max(o[2],e-11),o[1]=Math.min(o[1],n),o[3]=Math.max(o[3],n)}),t});n.push({p:e.properties??{},rings:s,bbox:o,closed:i})}return n}function b(e,t,n){if(n<e.bbox[1]||n>e.bbox[3])return!1;for(let r of[t,t-360,t+360]){if(r<e.bbox[0]||r>e.bbox[2])continue;let t=!1;for(let i of e.rings)for(let e=0,a=i.length-2;e<i.length;a=e,e+=2)i[e+1]>n!=i[a+1]>n&&r<(i[a]-i[e])*(n-i[e+1])/(i[a+1]-i[e+1])+i[e]&&(t=!t);if(t)return!0}return!1}async function x(e){let t=await fetch(e);if(!t.ok)throw Error(`${e}: HTTP ${t.status}`);let n=await createImageBitmap(await t.blob(),{colorSpaceConversion:`none`,premultiplyAlpha:`none`}),r=document.createElement(`canvas`);r.width=n.width,r.height=n.height;let i=r.getContext(`2d`,{willReadFrequently:!0});return i.drawImage(n,0,0),n.close(),i.getImageData(0,0,r.width,r.height).data}var S=new Map;function C(e,t,n){let r=S.get(t.file);return r||((r=x(e+t.file).then(e=>({grid:n,data:function(e,t,n,r){let i=new Float32Array(t),a=(r-n)/65535;for(let r=0,o=0;r<t;r++,o+=4)i[r]=e[o+2]>127?n+(e[o]*256+e[o+1])*a:NaN;return i}(e,n.nx*n.ny,t.min,t.max)}))).catch(()=>S.delete(t.file)),S.set(t.file,r)),r}async function w(e,t){let n=await x(e),r=t.nx*t.ny,i=new Int16Array(r);for(let e=0,t=0;e<r;e++,t+=4)i[e]=n[t]*256+n[t+1]-11e3;return{grid:t,data:i}}function T(e,t,n){let{nx:r,ny:i,lon0:a,lat0:o,dlon:s,dlat:c}=e.grid,l=e.data,u=((t-a)/s%r+r)%r,d=Math.max(0,Math.min(i-1,(n-o)/c));u>=r&&(u=0);let f=Math.floor(u),p=(f+1)%r,m=Math.floor(d),h=Math.min(i-1,m+1),g=u-f,_=d-m,v=l[m*r+f],y=l[m*r+p],b=l[h*r+f],x=l[h*r+p];return(v+(y-v)*g)*(1-_)+(b+(x-b)*g)*_}var E={OBSERVATION:`Megfigyelés`,MODEL_ANALYSIS:`Modellanalízis`,FORECAST:`Modell-előrejelzés`,ARCHIVE:`Archív adat`,EDUCATIONAL_SIM:`Oktatási szimuláció`},D={READY:`Kész`,ARCHIVE:`Archív`,MODEL:`Modell`,DEMO:`Szimuláció`,BLOCKED:`Blokkolt`,TODO:`Tervezett`},O=async e=>{let t=await fetch(e);if(!t.ok)throw Error(`${e}: HTTP ${t.status}`);return t.json()};function k(e,t=Date.now()){return!e.fetched_time||!e.stale_after_hours?`ARCHIVE`:t-Date.parse(e.fetched_time)>e.stale_after_hours*36e5?`STALE`:`FRESH`}function ee(e,t,n){let r=e=>k(e)===`FRESH`?`READY`:`ARCHIVE`;if(n.gfs?.steps?.length){let i={id:`gfs_live`,...n.gfs};t.gfs_live=i;for(let t of e)if(t.impl.axis===`gfs`||t.impl.live){if(t.impl.live){if(!i.steps.every(e=>e[t.impl.live.var]?.file))continue;t.impl={...t.impl,axis:`gfs`,var:t.impl.live.var,note:void 0,live:void 0}}t.impl=(t.impl.var&&t.impl.var!==`speed`?[t.impl.var]:[`u`,`v`]).every(e=>i.steps.every(t=>t[e]?.file))?{...t.impl,dataset:`gfs_live`,status:r(i),reason:void 0}:{...t.impl,status:`BLOCKED`,reason:`Ebben a letöltésben nincs ilyen mező.`}}}if(n.quakes?.file){let i={id:`quakes_live`,...n.quakes};t.quakes_live=i;let a=e.find(e=>e.id===`earthquakes`);a.impl={...a.impl,dataset:`quakes_live`,status:r(i)}}}var A=new Intl.DateTimeFormat(`hu-HU`,{timeZone:`Europe/Budapest`,year:`numeric`,month:`long`,day:`numeric`,hour:`2-digit`,minute:`2-digit`}),te=e=>A.format(new Date(e)),j=e=>e.replace(`T`,` `).replace(`Z`,` UTC`);function M(e,t=3){if(!Number.isFinite(e))return`nincs adat`;let n=Math.abs(e),r=(e,n)=>new Intl.NumberFormat(`hu-HU`,{maximumSignificantDigits:t}).format(e)+n;return n>=1e12?r(e/1e12,` billió`):n>=1e9?r(e/1e9,` milliárd`):n>=1e6?r(e/1e6,` millió`):new Intl.NumberFormat(`hu-HU`,{maximumFractionDigits:+(n<100)}).format(e)}var N={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},P={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},ne=1e3,re=1001,ie=1002,ae=1003,oe=1004,se=1005,ce=1006,le=1007,F=1008,ue=1009,de=1010,fe=1011,pe=1012,me=1013,I=1014,he=1015,ge=1016,_e=1017,ve=1018,L=1020,ye=35902,be=1021,xe=1022,Se=1023,Ce=1024,we=1025,Te=1026,Ee=1027,et=1028,tt=1029,nt=1030,rt=1031,it=1033,at=33776,ot=33777,st=33778,ct=33779,lt=35840,ut=35841,dt=35842,ft=35843,pt=36196,mt=37492,ht=37496,gt=37808,_t=37809,vt=37810,yt=37811,bt=37812,xt=37813,St=37814,Ct=37815,wt=37816,Tt=37817,Et=37818,en=37819,tn=37820,nn=37821,rn=36492,an=36494,on=36495,sn=36283,cn=36284,ln=36285,un=36286,dn=2300,fn=2301,pn=2302,mn=2400,hn=2401,gn=2402,_n=3200,vn=3201,yn=`srgb`,bn=`srgb-linear`,xn=`linear`,Sn=`srgb`,Cn=7680,wn=35044,Tn=35048,En=2e3,er=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){if(this._listeners===void 0)return!1;let n=this._listeners;return n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){if(this._listeners===void 0)return;let n=this._listeners[e];if(n!==void 0){let e=n.indexOf(t);e!==-1&&n.splice(e,1)}}dispatchEvent(e){if(this._listeners===void 0)return;let t=this._listeners[e.type];if(t!==void 0){e.target=this;let n=t.slice(0);for(let t=0,r=n.length;t<r;t++)n[t].call(this,e);e.target=null}}},tr=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),nr=1234567,rr=Math.PI/180,ir=180/Math.PI;function ar(){let e=Math.random()*0xffffffff|0,t=Math.random()*0xffffffff|0,n=Math.random()*0xffffffff|0,r=Math.random()*0xffffffff|0;return(tr[e&255]+tr[e>>8&255]+tr[e>>16&255]+tr[e>>24&255]+`-`+tr[t&255]+tr[t>>8&255]+`-`+tr[t>>16&15|64]+tr[t>>24&255]+`-`+tr[n&63|128]+tr[n>>8&255]+`-`+tr[n>>16&255]+tr[n>>24&255]+tr[r&255]+tr[r>>8&255]+tr[r>>16&255]+tr[r>>24&255]).toLowerCase()}function or(e,t,n){return Math.max(t,Math.min(n,e))}function sr(e,t){return(e%t+t)%t}function cr(e,t,n){return(1-n)*e+n*t}function lr(e,t){switch(t.constructor){case Float32Array:return e;case Uint32Array:return e/0xffffffff;case Uint16Array:return e/65535;case Uint8Array:return e/255;case Int32Array:return Math.max(e/0x7fffffff,-1);case Int16Array:return Math.max(e/32767,-1);case Int8Array:return Math.max(e/127,-1);default:throw Error(`Invalid component type.`)}}function ur(e,t){switch(t.constructor){case Float32Array:return e;case Uint32Array:return Math.round(e*0xffffffff);case Uint16Array:return Math.round(e*65535);case Uint8Array:return Math.round(e*255);case Int32Array:return Math.round(e*0x7fffffff);case Int16Array:return Math.round(e*32767);case Int8Array:return Math.round(e*127);default:throw Error(`Invalid component type.`)}}var dr={DEG2RAD:rr,RAD2DEG:ir,generateUUID:ar,clamp:or,euclideanModulo:sr,mapLinear:function(e,t,n,r,i){return r+(e-t)*(i-r)/(n-t)},inverseLerp:function(e,t,n){return e===t?0:(n-e)/(t-e)},lerp:cr,damp:function(e,t,n,r){return cr(e,t,1-Math.exp(-n*r))},pingpong:function(e,t=1){return t-Math.abs(sr(e,t*2)-t)},smoothstep:function(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t))*e*(3-2*e)},smootherstep:function(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t))*e*e*(e*(e*6-15)+10)},randInt:function(e,t){return e+Math.floor(Math.random()*(t-e+1))},randFloat:function(e,t){return e+Math.random()*(t-e)},randFloatSpread:function(e){return e*(.5-Math.random())},seededRandom:function(e){e!==void 0&&(nr=e);let t=nr+=0x6d2b79f5;return t=Math.imul(t^t>>>15,t|1),(((t^=t+Math.imul(t^t>>>7,t|61))^t>>>14)>>>0)/4294967296},degToRad:function(e){return e*rr},radToDeg:function(e){return e*ir},isPowerOfTwo:function(e){return!(e&e-1)&&e!==0},ceilPowerOfTwo:function(e){return 2**Math.ceil(Math.log(e)/Math.LN2)},floorPowerOfTwo:function(e){return 2**Math.floor(Math.log(e)/Math.LN2)},setQuaternionFromProperEuler:function(e,t,n,r,i){let a=Math.cos,o=Math.sin,s=a(n/2),c=o(n/2),l=a((t+r)/2),u=o((t+r)/2),d=a((t-r)/2),f=o((t-r)/2),p=a((r-t)/2),m=o((r-t)/2);switch(i){case`XYX`:e.set(s*u,c*d,c*f,s*l);break;case`YZY`:e.set(c*f,s*u,c*d,s*l);break;case`ZXZ`:e.set(c*d,c*f,s*u,s*l);break;case`XZX`:e.set(s*u,c*m,c*p,s*l);break;case`YXY`:e.set(c*p,s*u,c*m,s*l);break;case`ZYZ`:e.set(c*m,c*p,s*u,s*l);break;default:console.warn(`THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: `+i)}},normalize:ur,denormalize:lr},R=class e{constructor(t=0,n=0){e.prototype.isVector2=!0,this.x=t,this.y=n}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(or(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},fr=class e{constructor(t,n,r,i,a,o,s,c,l){e.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,n,r,i,a,o,s,c,l)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(pr.makeScale(e,t)),this}rotate(e){return this.premultiply(pr.makeRotation(-e)),this}translate(e,t){return this.premultiply(pr.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},pr=new fr;function mr(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function hr(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}var gr={};function _r(e){e in gr||(gr[e]=!0,console.warn(e))}var vr={enabled:!0,workingColorSpace:bn,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=yr(e.r),e.g=yr(e.g),e.b=yr(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=br(e.r),e.g=br(e.g),e.b=br(e.b))),e},fromWorkingColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},toWorkingColorSpace:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?xn:this.spaces[e].transfer},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[t].toXYZ).multiply(this.spaces[n].fromXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}};function yr(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function br(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var n=[.64,.33,.3,.6,.15,.06],r=[.2126,.7152,.0722],Cr=[.3127,.329],wr=new fr().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Tr=new fr().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);vr.define({[bn]:{primaries:n,whitePoint:Cr,transfer:xn,toXYZ:wr,fromXYZ:Tr,luminanceCoefficients:r,workingColorSpaceConfig:{unpackColorSpace:yn},outputColorSpaceConfig:{drawingBufferColorSpace:yn}},[yn]:{primaries:n,whitePoint:Cr,transfer:Sn,toXYZ:wr,fromXYZ:Tr,luminanceCoefficients:r,outputColorSpaceConfig:{drawingBufferColorSpace:yn}}});var Er,ei=class{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let t;if(e instanceof HTMLCanvasElement)t=e;else{Er===void 0&&(Er=hr(`canvas`)),Er.width=e.width,Er.height=e.height;let n=Er.getContext(`2d`);e instanceof ImageData?n.putImageData(e,0,0):n.drawImage(e,0,0,e.width,e.height),t=Er}return t.width>2048||t.height>2048?(console.warn(`THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons`,e),t.toDataURL(`image/jpeg`,.6)):t.toDataURL(`image/png`)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=hr(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=yr(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(yr(t[e]/255)*255):t[e]=yr(t[e]);return{data:t,width:e.width,height:e.height}}return console.warn(`THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},ti=0,ni=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:ti++}),this.uuid=ar(),this.data=e,this.dataReady=!0,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(ri(r[t].image)):e.push(ri(r[t]))}else e=ri(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function ri(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?ei.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(console.warn(`THREE.Texture: Unable to serialize Texture.`),{})}var ii=0,ai=class e extends er{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,r=re,i=re,a=ce,o=F,s=Se,c=ue,l=e.DEFAULT_ANISOTROPY,u=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:ii++}),this.uuid=ar(),this.name=``,this.source=new ni(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=r,this.wrapT=i,this.magFilter=a,this.minFilter=o,this.anisotropy=l,this.format=s,this.internalFormat=null,this.type=c,this.offset=new R(0,0),this.repeat=new R(1,1),this.center=new R(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new fr,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.6,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case ne:e.x-=Math.floor(e.x);break;case re:e.x=e.x<0?0:1;break;case ie:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case ne:e.y-=Math.floor(e.y);break;case re:e.y=e.y<0?0:1;break;case ie:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};ai.DEFAULT_IMAGE=null,ai.DEFAULT_MAPPING=300,ai.DEFAULT_ANISOTROPY=1;var oi=class e{constructor(t=0,n=0,r=0,i=1){e.prototype.isVector4=!0,this.x=t,this.y=n,this.z=r,this.w=i}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=e.elements,o=a[0],s=a[4],c=a[8],l=a[1],u=a[5],d=a[9],f=a[2],p=a[6],m=a[10];if(Math.abs(s-l)<.01&&Math.abs(c-f)<.01&&Math.abs(d-p)<.01){if(Math.abs(s+l)<.1&&Math.abs(c+f)<.1&&Math.abs(d+p)<.1&&Math.abs(o+u+m-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let e=(o+1)/2,a=(u+1)/2,h=(m+1)/2,g=(s+l)/4,_=(c+f)/4,v=(d+p)/4;return e>a&&e>h?e<.01?(n=0,i=r=.707106781):(n=Math.sqrt(e),r=g/n,i=_/n):a>h?a<.01?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(a),n=g/r,i=v/r):h<.01?(r=n=.707106781,i=0):(i=Math.sqrt(h),n=_/i,r=v/i),this.set(n,r,i,t),this}let h=Math.sqrt((p-d)*(p-d)+(c-f)*(c-f)+(l-s)*(l-s));return Math.abs(h)<.001&&(h=1),this.x=(p-d)/h,this.y=(c-f)/h,this.z=(l-s)/h,this.w=Math.acos((o+u+m-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this.w=Math.max(e.w,Math.min(t.w,this.w)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this.w=Math.max(e,Math.min(t,this.w)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},si=class extends er{constructor(e=1,t=1,n={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new oi(0,0,e,t),this.scissorTest=!1,this.viewport=new oi(0,0,e,t);let r={width:e,height:t,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:ce,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);let i=new ai(r,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);i.flipY=!1,i.generateMipmaps=n.generateMipmaps,i.internalFormat=n.internalFormat,this.textures=[];let a=n.count;for(let e=0;e<a;e++)this.textures[e]=i.clone(),this.textures[e].isRenderTargetTexture=!0;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=n;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++)this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0;let t=Object.assign({},e.texture.image);return this.texture.source=new ni(t),this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:`dispose`})}},ci=class extends si{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},li=class extends ai{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=ae,this.minFilter=ae,this.wrapR=re,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},ui=class extends ai{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=ae,this.minFilter=ae,this.wrapR=re,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},di=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(o===0)e[t+0]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u;else if(o===1)e[t+0]=d,e[t+1]=f,e[t+2]=p,e[t+3]=m;else{if(u!==m||s!==d||c!==f||l!==p){let e=1-o,t=s*d+c*f+l*p+u*m,n=t>=0?1:-1,r=1-t*t;if(r>2**-52){let i=Math.sqrt(r),a=Math.atan2(i,t*n);e=Math.sin(e*a)/i,o=Math.sin(o*a)/i}let i=o*n;if(s=s*e+d*i,c=c*e+f*i,l=l*e+p*i,u=u*e+m*i,e===1-o){let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:console.warn(`THREE.Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<2**-52?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0):(this._x=0,this._y=-e.z,this._z=e.y)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x),this._w=n,this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(or(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let n=this._x,r=this._y,i=this._z,a=this._w,o=a*e._w+n*e._x+r*e._y+i*e._z;if(o<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,o=-o):this.copy(e),o>=1)return this._w=a,this._x=n,this._y=r,this._z=i,this;let s=1-o*o;if(s<=2**-52){let e=1-t;return this._w=e*a+t*this._w,this._x=e*n+t*this._x,this._y=e*r+t*this._y,this._z=e*i+t*this._z,this.normalize(),this}let c=Math.sqrt(s),l=Math.atan2(c,o),u=Math.sin((1-t)*l)/c,d=Math.sin(t*l)/c;return this._w=a*u+this._w*d,this._x=n*u+this._x*d,this._y=r*u+this._y*d,this._z=i*u+this._z*d,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},z=class e{constructor(t=0,n=0,r=0){e.prototype.isVector3=!0,this.x=t,this.y=n,this.z=r}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(pi.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(pi.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return fi.copy(this).projectOnVector(e),this.sub(fi)}reflect(e){return this.sub(fi.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(or(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},fi=new z,pi=new di,mi=class{constructor(e=new z(1/0,1/0,1/0),t=new z(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(gi.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(gi.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=gi.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,gi):gi.fromBufferAttribute(r,t),gi.applyMatrix4(e.matrixWorld),this.expandByPoint(gi);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),_i.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),_i.copy(e.boundingBox)),_i.applyMatrix4(e.matrixWorld),this.union(_i)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,gi),gi.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(wi),Ti.subVectors(this.max,wi),vi.subVectors(e.a,wi),yi.subVectors(e.b,wi),bi.subVectors(e.c,wi),xi.subVectors(yi,vi),Si.subVectors(bi,yi),Ci.subVectors(vi,bi);let t=[0,-xi.z,xi.y,0,-Si.z,Si.y,0,-Ci.z,Ci.y,xi.z,0,-xi.x,Si.z,0,-Si.x,Ci.z,0,-Ci.x,-xi.y,xi.x,0,-Si.y,Si.x,0,-Ci.y,Ci.x,0];return!ta(t,vi,yi,bi,Ti)||(t=[1,0,0,0,1,0,0,0,1],!ta(t,vi,yi,bi,Ti))?!1:(Ei.crossVectors(xi,Si),t=[Ei.x,Ei.y,Ei.z],ta(t,vi,yi,bi,Ti))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,gi).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(gi).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(hi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),hi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),hi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),hi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),hi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),hi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),hi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),hi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(hi)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}},hi=[new z,new z,new z,new z,new z,new z,new z,new z],gi=new z,_i=new mi,vi=new z,yi=new z,bi=new z,xi=new z,Si=new z,Ci=new z,wi=new z,Ti=new z,Ei=new z,ea=new z;function ta(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){ea.fromArray(e,a);let o=i.x*Math.abs(ea.x)+i.y*Math.abs(ea.y)+i.z*Math.abs(ea.z),s=t.dot(ea),c=n.dot(ea),l=r.dot(ea);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var na=new mi,ra=new z,ia=new z,aa=class{constructor(e=new z,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?na.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?e.makeEmpty():(e.set(this.center,this.center),e.expandByScalar(this.radius)),e}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;ra.subVectors(e,this.center);let t=ra.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(ra,n/e),this.radius+=n}return this}union(e){return e.isEmpty()||(this.isEmpty()?this.copy(e):this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(ia.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(ra.copy(e.center).add(ia)),this.expandByPoint(ra.copy(e.center).sub(ia)))),this}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}},oa=new z,sa=new z,ca=new z,la=new z,ua=new z,da=new z,fa=new z,pa=class{constructor(e=new z,t=new z(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,oa)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=oa.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(oa.copy(this.origin).addScaledVector(this.direction,t),oa.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){sa.copy(e).add(t).multiplyScalar(.5),ca.copy(t).sub(e).normalize(),la.copy(this.origin).sub(sa);let i=e.distanceTo(t)*.5,a=-this.direction.dot(ca),o=la.dot(this.direction),s=-la.dot(ca),c=la.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(sa).addScaledVector(ca,d),f}intersectSphere(e,t){oa.subVectors(e.center,this.origin);let n=oa.dot(this.direction),r=oa.dot(oa)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,oa)!==null}intersectTriangle(e,t,n,r,i){ua.subVectors(t,e),da.subVectors(n,e),fa.crossVectors(ua,da);let a=this.direction.dot(fa),o;if(a>0){if(r)return null;o=1}else if(a<0)o=-1,a=-a;else return null;la.subVectors(this.origin,e);let s=o*this.direction.dot(da.crossVectors(la,da));if(s<0)return null;let c=o*this.direction.dot(ua.cross(la));if(c<0||s+c>a)return null;let l=-o*la.dot(fa);return l<0?null:this.at(l/a,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},ma=class e{constructor(t,n,r,i,a,o,s,c,l,u,d,f,p,m,h,g){e.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,n,r,i,a,o,s,c,l,u,d,f,p,m,h,g)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,n=e.elements,r=1/ha.setFromMatrixColumn(e,0).length(),i=1/ha.setFromMatrixColumn(e,1).length(),a=1/ha.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(_a,e,va)}lookAt(e,t,n){let r=this.elements;return xa.subVectors(e,t),xa.lengthSq()===0&&(xa.z=1),xa.normalize(),ya.crossVectors(n,xa),ya.lengthSq()===0&&(Math.abs(n.z)===1?xa.x+=1e-4:xa.z+=1e-4,xa.normalize(),ya.crossVectors(n,xa)),ya.normalize(),ba.crossVectors(xa,ya),r[0]=ya.x,r[4]=ba.x,r[8]=xa.x,r[1]=ya.y,r[5]=ba.y,r[9]=xa.y,r[2]=ya.z,r[6]=ba.z,r[10]=xa.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],ee=r[6],A=r[10],te=r[14],j=r[3],M=r[7],N=r[11],P=r[15];return i[0]=a*x+o*T+s*k+c*j,i[4]=a*S+o*E+s*ee+c*M,i[8]=a*C+o*D+s*A+c*N,i[12]=a*w+o*O+s*te+c*P,i[1]=l*x+u*T+d*k+f*j,i[5]=l*S+u*E+d*ee+f*M,i[9]=l*C+u*D+d*A+f*N,i[13]=l*w+u*O+d*te+f*P,i[2]=p*x+m*T+h*k+g*j,i[6]=p*S+m*E+h*ee+g*M,i[10]=p*C+m*D+h*A+g*N,i[14]=p*w+m*O+h*te+g*P,i[3]=_*x+v*T+y*k+b*j,i[7]=_*S+v*E+y*ee+b*M,i[11]=_*C+v*D+y*A+b*N,i[15]=_*w+v*O+y*te+b*P,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15];return p*(+i*s*u-r*c*u-i*o*d+n*c*d+r*o*f-n*s*f)+m*(+t*s*f-t*c*d+i*a*d-r*a*f+r*c*l-i*s*l)+h*(+t*c*u-t*o*f-i*a*u+n*a*f+i*o*l-n*c*l)+g*(-r*o*l-t*s*u+t*o*d+r*a*u-n*a*d+n*s*l)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=u*h*c-m*d*c+m*s*f-o*h*f-u*s*g+o*d*g,v=p*d*c-l*h*c-p*s*f+a*h*f+l*s*g-a*d*g,y=l*m*c-p*u*c+p*o*f-a*m*f-l*o*g+a*u*g,b=p*u*s-l*m*s-p*o*d+a*m*d+l*o*h-a*u*h,x=t*_+n*v+r*y+i*b;if(x===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let S=1/x;return e[0]=_*S,e[1]=(m*d*i-u*h*i-m*r*f+n*h*f+u*r*g-n*d*g)*S,e[2]=(o*h*i-m*s*i+m*r*c-n*h*c-o*r*g+n*s*g)*S,e[3]=(u*s*i-o*d*i-u*r*c+n*d*c+o*r*f-n*s*f)*S,e[4]=v*S,e[5]=(l*h*i-p*d*i+p*r*f-t*h*f-l*r*g+t*d*g)*S,e[6]=(p*s*i-a*h*i-p*r*c+t*h*c+a*r*g-t*s*g)*S,e[7]=(a*d*i-l*s*i+l*r*c-t*d*c-a*r*f+t*s*f)*S,e[8]=y*S,e[9]=(p*u*i-l*m*i-p*n*f+t*m*f+l*n*g-t*u*g)*S,e[10]=(a*m*i-p*o*i+p*n*c-t*m*c-a*n*g+t*o*g)*S,e[11]=(l*o*i-a*u*i-l*n*c+t*u*c+a*n*f-t*o*f)*S,e[12]=b*S,e[13]=(l*m*r-p*u*r+p*n*d-t*m*d-l*n*h+t*u*h)*S,e[14]=(p*o*r-a*m*r-p*n*s+t*m*s+a*n*h-t*o*h)*S,e[15]=(a*u*r-l*o*r+l*n*s-t*u*s-a*n*d+t*o*d)*S,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements,i=ha.set(r[0],r[1],r[2]).length(),a=ha.set(r[4],r[5],r[6]).length(),o=ha.set(r[8],r[9],r[10]).length();this.determinant()<0&&(i=-i),e.x=r[12],e.y=r[13],e.z=r[14],ga.copy(this);let s=1/i,c=1/a,l=1/o;return ga.elements[0]*=s,ga.elements[1]*=s,ga.elements[2]*=s,ga.elements[4]*=c,ga.elements[5]*=c,ga.elements[6]*=c,ga.elements[8]*=l,ga.elements[9]*=l,ga.elements[10]*=l,t.setFromRotationMatrix(ga),n.x=i,n.y=a,n.z=o,this}makePerspective(e,t,n,r,i,a,o=En){let s=this.elements,c=2*i/(t-e),l=2*i/(n-r),u=(t+e)/(t-e),d=(n+r)/(n-r),f,p;if(o===2e3)f=-(a+i)/(a-i),p=-2*a*i/(a-i);else if(o===2001)f=-a/(a-i),p=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return s[0]=c,s[4]=0,s[8]=u,s[12]=0,s[1]=0,s[5]=l,s[9]=d,s[13]=0,s[2]=0,s[6]=0,s[10]=f,s[14]=p,s[3]=0,s[7]=0,s[11]=-1,s[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=En){let s=this.elements,c=1/(t-e),l=1/(n-r),u=1/(a-i),d=(t+e)*c,f=(n+r)*l,p,m;if(o===2e3)p=(a+i)*u,m=-2*u;else if(o===2001)p=i*u,m=-1*u;else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return s[0]=2*c,s[4]=0,s[8]=0,s[12]=-d,s[1]=0,s[5]=2*l,s[9]=0,s[13]=-f,s[2]=0,s[6]=0,s[10]=m,s[14]=-p,s[3]=0,s[7]=0,s[11]=0,s[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},ha=new z,ga=new ma,_a=new z(0,0,0),va=new z(1,1,1),ya=new z,ba=new z,xa=new z,Sa=new ma,Ca=new di,wa=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(or(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-or(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(or(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-or(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(or(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-or(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:console.warn(`THREE.Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Sa.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Sa,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Ca.setFromEuler(this),this.setFromQuaternion(Ca,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};wa.DEFAULT_ORDER=`XYZ`;var Ta=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},Ea=0,eo=new z,to=new di,no=new ma,ro=new z,io=new z,ao=new z,oo=new di,so=new z(1,0,0),co=new z(0,1,0),lo=new z(0,0,1),uo={type:`added`},fo={type:`removed`},po={type:`childadded`,child:null},mo={type:`childremoved`,child:null},ho=class e extends er{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Ea++}),this.uuid=ar(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new z,n=new wa,r=new di,i=new z(1,1,1);n._onChange(function(){r.setFromEuler(n,!1)}),r._onChange(function(){n.setFromQuaternion(r,void 0,!1)}),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new ma},normalMatrix:{value:new fr}}),this.matrix=new ma,this.matrixWorld=new ma,this.matrixAutoUpdate=e.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=e.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Ta,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return to.setFromAxisAngle(e,t),this.quaternion.multiply(to),this}rotateOnWorldAxis(e,t){return to.setFromAxisAngle(e,t),this.quaternion.premultiply(to),this}rotateX(e){return this.rotateOnAxis(so,e)}rotateY(e){return this.rotateOnAxis(co,e)}rotateZ(e){return this.rotateOnAxis(lo,e)}translateOnAxis(e,t){return eo.copy(e).applyQuaternion(this.quaternion),this.position.add(eo.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(so,e)}translateY(e){return this.translateOnAxis(co,e)}translateZ(e){return this.translateOnAxis(lo,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(no.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?ro.copy(e):ro.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),io.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?no.lookAt(io,ro,this.up):no.lookAt(ro,io,this.up),this.quaternion.setFromRotationMatrix(no),r&&(no.extractRotation(r.matrixWorld),to.setFromRotationMatrix(no),this.quaternion.premultiply(to.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?console.error(`THREE.Object3D.add: object can't be added as a child of itself.`,e):e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(uo),po.child=e,this.dispatchEvent(po),po.child=null):console.error(`THREE.Object3D.add: object not an instance of THREE.Object3D.`,e),this}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(fo),mo.child=e,this.dispatchEvent(mo),mo.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),no.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),no.multiply(e.parent.matrixWorld)),e.applyMatrix4(no),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(uo),po.child=e,this.dispatchEvent(po),po.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(io,e,ao),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(io,oo,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let e=this.children;for(let t=0,n=e.length;t<n;t++)e[t].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,this.name!==``&&(r.name=this.name),this.castShadow===!0&&(r.castShadow=!0),this.receiveShadow===!0&&(r.receiveShadow=!0),this.visible===!1&&(r.visible=!1),this.frustumCulled===!1&&(r.frustumCulled=!1),this.renderOrder!==0&&(r.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(r.matrixAutoUpdate=!1),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.visibility=this._visibility,r.active=this._active,r.bounds=this._bounds.map(e=>({boxInitialized:e.boxInitialized,boxMin:e.box.min.toArray(),boxMax:e.box.max.toArray(),sphereInitialized:e.sphereInitialized,sphereRadius:e.sphere.radius,sphereCenter:e.sphere.center.toArray()})),r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.geometryCount=this._geometryCount,r.matricesTexture=this._matricesTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere={center:r.boundingSphere.center.toArray(),radius:r.boundingSphere.radius}),this.boundingBox!==null&&(r.boundingBox={min:r.boundingBox.min.toArray(),max:r.boundingBox.max.toArray()}));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}};ho.DEFAULT_UP=new z(0,1,0),ho.DEFAULT_MATRIX_AUTO_UPDATE=!0,ho.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var go=new z,_o=new z,vo=new z,yo=new z,bo=new z,xo=new z,So=new z,Co=new z,wo=new z,To=new z,Eo=new oi,es=new oi,ts=new oi,ns=class e{constructor(e=new z,t=new z,n=new z){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),go.subVectors(e,t),r.cross(go);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){go.subVectors(r,t),_o.subVectors(n,t),vo.subVectors(e,t);let a=go.dot(go),o=go.dot(_o),s=go.dot(vo),c=_o.dot(_o),l=_o.dot(vo),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,yo)!==null&&yo.x>=0&&yo.y>=0&&yo.x+yo.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,yo)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,yo.x),s.addScaledVector(a,yo.y),s.addScaledVector(o,yo.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return Eo.setScalar(0),es.setScalar(0),ts.setScalar(0),Eo.fromBufferAttribute(e,t),es.fromBufferAttribute(e,n),ts.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(Eo,i.x),a.addScaledVector(es,i.y),a.addScaledVector(ts,i.z),a}static isFrontFacing(e,t,n,r){return go.subVectors(n,t),_o.subVectors(e,t),go.cross(_o).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return go.subVectors(this.c,this.b),_o.subVectors(this.a,this.b),go.cross(_o).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;bo.subVectors(r,n),xo.subVectors(i,n),Co.subVectors(e,n);let s=bo.dot(Co),c=xo.dot(Co);if(s<=0&&c<=0)return t.copy(n);wo.subVectors(e,r);let l=bo.dot(wo),u=xo.dot(wo);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0)return a=s/(s-l),t.copy(n).addScaledVector(bo,a);To.subVectors(e,i);let f=bo.dot(To),p=xo.dot(To);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(xo,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return So.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(So,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(bo,a).addScaledVector(xo,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},rs={aliceblue:0xf0f8ff,antiquewhite:0xfaebd7,aqua:65535,aquamarine:8388564,azure:0xf0ffff,beige:0xf5f5dc,bisque:0xffe4c4,black:0,blanchedalmond:0xffebcd,blue:255,blueviolet:9055202,brown:0xa52a2a,burlywood:0xdeb887,cadetblue:6266528,chartreuse:8388352,chocolate:0xd2691e,coral:0xff7f50,cornflowerblue:6591981,cornsilk:0xfff8dc,crimson:0xdc143c,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:0xb8860b,darkgray:0xa9a9a9,darkgreen:25600,darkgrey:0xa9a9a9,darkkhaki:0xbdb76b,darkmagenta:9109643,darkolivegreen:5597999,darkorange:0xff8c00,darkorchid:0x9932cc,darkred:9109504,darksalmon:0xe9967a,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:0xff1493,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:0xb22222,floralwhite:0xfffaf0,forestgreen:2263842,fuchsia:0xff00ff,gainsboro:0xdcdcdc,ghostwhite:0xf8f8ff,gold:0xffd700,goldenrod:0xdaa520,gray:8421504,green:32768,greenyellow:0xadff2f,grey:8421504,honeydew:0xf0fff0,hotpink:0xff69b4,indianred:0xcd5c5c,indigo:4915330,ivory:0xfffff0,khaki:0xf0e68c,lavender:0xe6e6fa,lavenderblush:0xfff0f5,lawngreen:8190976,lemonchiffon:0xfffacd,lightblue:0xadd8e6,lightcoral:0xf08080,lightcyan:0xe0ffff,lightgoldenrodyellow:0xfafad2,lightgray:0xd3d3d3,lightgreen:9498256,lightgrey:0xd3d3d3,lightpink:0xffb6c1,lightsalmon:0xffa07a,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:0xb0c4de,lightyellow:0xffffe0,lime:65280,limegreen:3329330,linen:0xfaf0e6,magenta:0xff00ff,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:0xba55d3,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:0xc71585,midnightblue:1644912,mintcream:0xf5fffa,mistyrose:0xffe4e1,moccasin:0xffe4b5,navajowhite:0xffdead,navy:128,oldlace:0xfdf5e6,olive:8421376,olivedrab:7048739,orange:0xffa500,orangered:0xff4500,orchid:0xda70d6,palegoldenrod:0xeee8aa,palegreen:0x98fb98,paleturquoise:0xafeeee,palevioletred:0xdb7093,papayawhip:0xffefd5,peachpuff:0xffdab9,peru:0xcd853f,pink:0xffc0cb,plum:0xdda0dd,powderblue:0xb0e0e6,purple:8388736,rebeccapurple:6697881,red:0xff0000,rosybrown:0xbc8f8f,royalblue:4286945,saddlebrown:9127187,salmon:0xfa8072,sandybrown:0xf4a460,seagreen:3050327,seashell:0xfff5ee,sienna:0xa0522d,silver:0xc0c0c0,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:0xfffafa,springgreen:65407,steelblue:4620980,tan:0xd2b48c,teal:32896,thistle:0xd8bfd8,tomato:0xff6347,turquoise:4251856,violet:0xee82ee,wheat:0xf5deb3,white:0xffffff,whitesmoke:0xf5f5f5,yellow:0xffff00,yellowgreen:0x9acd32},is={h:0,s:0,l:0},as={h:0,s:0,l:0};function os(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<.5?t:n<2/3?e+(t-e)*6*(2/3-n):e}var B=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){return t===void 0&&n===void 0?e&&e.isColor?this.copy(e):typeof e==`number`?this.setHex(e):typeof e==`string`&&this.setStyle(e):this.setRGB(e,t,n),this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=yn){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,vr.toWorkingColorSpace(this,t),this}setRGB(e,t,n,r=vr.workingColorSpace){return this.r=e,this.g=t,this.b=n,vr.toWorkingColorSpace(this,r),this}setHSL(e,t,n,r=vr.workingColorSpace){if(e=sr(e,1),t=or(t,0,1),n=or(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=os(i,r,e+1/3),this.g=os(i,r,e),this.b=os(i,r,e-1/3)}return vr.toWorkingColorSpace(this,r),this}setStyle(e,t=yn){function n(t){t!==void 0&&parseFloat(t)<1&&console.warn(`THREE.Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseInt(i[1],10))/100,Math.min(100,parseInt(i[2],10))/100,Math.min(100,parseInt(i[3],10))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:console.warn(`THREE.Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);console.warn(`THREE.Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=yn){let n=rs[e.toLowerCase()];return n===void 0?console.warn(`THREE.Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=yr(e.r),this.g=yr(e.g),this.b=yr(e.b),this}copyLinearToSRGB(e){return this.r=br(e.r),this.g=br(e.g),this.b=br(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=yn){return vr.fromWorkingColorSpace(ss.copy(this),e),Math.round(or(ss.r*255,0,255))*65536+Math.round(or(ss.g*255,0,255))*256+Math.round(or(ss.b*255,0,255))}getHexString(e=yn){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=vr.workingColorSpace){vr.fromWorkingColorSpace(ss.copy(this),t);let n=ss.r,r=ss.g,i=ss.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)c=s=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=vr.workingColorSpace){return vr.fromWorkingColorSpace(ss.copy(this),t),e.r=ss.r,e.g=ss.g,e.b=ss.b,e}getStyle(e=yn){vr.fromWorkingColorSpace(ss.copy(this),e);let t=ss.r,n=ss.g,r=ss.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(is),this.setHSL(is.h+e,is.s+t,is.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(is),e.getHSL(as);let n=cr(is.h,as.h,t),r=cr(is.s,as.s,t),i=cr(is.l,as.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},ss=new B;B.NAMES=rs;var cs=0,ls=class extends er{static get type(){return`Material`}get type(){return this.constructor.type}set type(e){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:cs++}),this.uuid=ar(),this.name=``,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new B(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Cn,this.stencilZFail=Cn,this.stencilZPass=Cn,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.6,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,this.name!==``&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==1&&(n.blending=this.blending),this.side!==0&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==204&&(n.blendSrc=this.blendSrc),this.blendDst!==205&&(n.blendDst=this.blendDst),this.blendEquation!==100&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==3&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==519&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==7680&&(n.stencilFail=this.stencilFail),this.stencilZFail!==7680&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==7680&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==`round`&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==`round`&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}onBuild(){console.warn(`Material: onBuild() has been removed.`)}},us=class extends ls{static get type(){return`MeshBasicMaterial`}constructor(e){super(),this.isMeshBasicMaterial=!0,this.color=new B(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new wa,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},ds=function(){let e=new ArrayBuffer(4),t=new Float32Array(e),n=new Uint32Array(e),r=new Uint32Array(512),i=new Uint32Array(512);for(let e=0;e<256;++e){let t=e-127;t<-27?(r[e]=0,r[e|256]=32768,i[e]=24,i[e|256]=24):t<-14?(r[e]=1024>>-t-14,r[e|256]=1024>>-t-14|32768,i[e]=-t-1,i[e|256]=-t-1):t<=15?(r[e]=t+15<<10,r[e|256]=t+15<<10|32768,i[e]=13,i[e|256]=13):t<128?(r[e]=31744,r[e|256]=64512,i[e]=24,i[e|256]=24):(r[e]=31744,r[e|256]=64512,i[e]=13,i[e|256]=13)}let a=new Uint32Array(2048),o=new Uint32Array(64),s=new Uint32Array(64);for(let e=1;e<1024;++e){let t=e<<13,n=0;for(;!(t&8388608);)t<<=1,n-=8388608;t&=-8388609,n+=947912704,a[e]=t|n}for(let e=1024;e<2048;++e)a[e]=939524096+(e-1024<<13);for(let e=1;e<31;++e)o[e]=e<<23;o[31]=0x47800000,o[32]=0x80000000;for(let e=33;e<63;++e)o[e]=0x80000000+(e-32<<23);o[63]=0xc7800000;for(let e=1;e<64;++e)e!==32&&(s[e]=1024);return{floatView:t,uint32View:n,baseTable:r,shiftTable:i,mantissaTable:a,exponentTable:o,offsetTable:s}}(),fs={toHalfFloat:function(e){Math.abs(e)>65504&&console.warn(`THREE.DataUtils.toHalfFloat(): Value out of range.`),e=or(e,-65504,65504),ds.floatView[0]=e;let t=ds.uint32View[0],n=t>>23&511;return ds.baseTable[n]+((t&8388607)>>ds.shiftTable[n])},fromHalfFloat:function(e){let t=e>>10;return ds.uint32View[0]=ds.mantissaTable[ds.offsetTable[t]+(e&1023)]+ds.exponentTable[t],ds.floatView[0]}},ps=new z,ms=new R,hs=class{constructor(e,t,n=!1){if(Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=wn,this.updateRanges=[],this.gpuType=he,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)ms.fromBufferAttribute(this,t),ms.applyMatrix3(e),this.setXY(t,ms.x,ms.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)ps.fromBufferAttribute(this,t),ps.applyMatrix3(e),this.setXYZ(t,ps.x,ps.y,ps.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)ps.fromBufferAttribute(this,t),ps.applyMatrix4(e),this.setXYZ(t,ps.x,ps.y,ps.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)ps.fromBufferAttribute(this,t),ps.applyNormalMatrix(e),this.setXYZ(t,ps.x,ps.y,ps.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)ps.fromBufferAttribute(this,t),ps.transformDirection(e),this.setXYZ(t,ps.x,ps.y,ps.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=lr(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=ur(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=lr(t,this.array)),t}setX(e,t){return this.normalized&&(t=ur(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=lr(t,this.array)),t}setY(e,t){return this.normalized&&(t=ur(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=lr(t,this.array)),t}setZ(e,t){return this.normalized&&(t=ur(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=lr(t,this.array)),t}setW(e,t){return this.normalized&&(t=ur(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=ur(t,this.array),n=ur(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=ur(t,this.array),n=ur(n,this.array),r=ur(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=ur(t,this.array),n=ur(n,this.array),r=ur(r,this.array),i=ur(i,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==``&&(e.name=this.name),this.usage!==35044&&(e.usage=this.usage),e}},gs=class extends hs{constructor(e,t,n){super(new Uint16Array(e),t,n)}},_s=class extends hs{constructor(e,t,n){super(new Uint32Array(e),t,n)}},vs=class extends hs{constructor(e,t,n){super(new Float32Array(e),t,n)}},ys=0,bs=new ma,xs=new ho,Ss=new z,Cs=new mi,ws=new mi,Ts=new z,Es=class e extends er{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:ys++}),this.uuid=ar(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(mr(e)?_s:gs)(e,1):e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new fr().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return bs.makeRotationFromQuaternion(e),this.applyMatrix4(bs),this}rotateX(e){return bs.makeRotationX(e),this.applyMatrix4(bs),this}rotateY(e){return bs.makeRotationY(e),this.applyMatrix4(bs),this}rotateZ(e){return bs.makeRotationZ(e),this.applyMatrix4(bs),this}translate(e,t,n){return bs.makeTranslation(e,t,n),this.applyMatrix4(bs),this}scale(e,t,n){return bs.makeScale(e,t,n),this.applyMatrix4(bs),this}lookAt(e){return xs.lookAt(e),xs.updateMatrix(),this.applyMatrix4(xs.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ss).negate(),this.translate(Ss.x,Ss.y,Ss.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new vs(t,3))}else{for(let n=0,r=t.count;n<r;n++){let r=e[n];t.setXYZ(n,r.x,r.y,r.z||0)}e.length>t.count&&console.warn(`THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new mi);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)console.error(`THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new z(-1/0,-1/0,-1/0),new z(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];Cs.setFromBufferAttribute(n),this.morphTargetsRelative?(Ts.addVectors(this.boundingBox.min,Cs.min),this.boundingBox.expandByPoint(Ts),Ts.addVectors(this.boundingBox.max,Cs.max),this.boundingBox.expandByPoint(Ts)):(this.boundingBox.expandByPoint(Cs.min),this.boundingBox.expandByPoint(Cs.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error(`THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new aa);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)console.error(`THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new z,1/0);else if(e){let n=this.boundingSphere.center;if(Cs.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];ws.setFromBufferAttribute(n),this.morphTargetsRelative?(Ts.addVectors(Cs.min,ws.min),Cs.expandByPoint(Ts),Ts.addVectors(Cs.max,ws.max),Cs.expandByPoint(Ts)):(Cs.expandByPoint(ws.min),Cs.expandByPoint(ws.max))}Cs.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)Ts.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(Ts));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)Ts.fromBufferAttribute(a,t),o&&(Ss.fromBufferAttribute(e,t),Ts.add(Ss)),r=Math.max(r,n.distanceToSquared(Ts))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&console.error(`THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error(`THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv;this.hasAttribute(`tangent`)===!1&&this.setAttribute(`tangent`,new hs(new Float32Array(4*n.count),4));let a=this.getAttribute(`tangent`),o=[],s=[];for(let e=0;e<n.count;e++)o[e]=new z,s[e]=new z;let c=new z,l=new z,u=new z,d=new R,f=new R,p=new R,m=new z,h=new z;function g(e,t,r){c.fromBufferAttribute(n,e),l.fromBufferAttribute(n,t),u.fromBufferAttribute(n,r),d.fromBufferAttribute(i,e),f.fromBufferAttribute(i,t),p.fromBufferAttribute(i,r),l.sub(c),u.sub(c),f.sub(d),p.sub(d);let a=1/(f.x*p.y-p.x*f.y);isFinite(a)&&(m.copy(l).multiplyScalar(p.y).addScaledVector(u,-f.y).multiplyScalar(a),h.copy(u).multiplyScalar(f.x).addScaledVector(l,-p.x).multiplyScalar(a),o[e].add(m),o[t].add(m),o[r].add(m),s[e].add(h),s[t].add(h),s[r].add(h))}let _=this.groups;_.length===0&&(_=[{start:0,count:e.count}]);for(let t=0,n=_.length;t<n;++t){let n=_[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)g(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let v=new z,y=new z,b=new z,x=new z;function S(e){b.fromBufferAttribute(r,e),x.copy(b);let t=o[e];v.copy(t),v.sub(b.multiplyScalar(b.dot(t))).normalize(),y.crossVectors(x,t);let n=y.dot(s[e])<0?-1:1;a.setXYZW(e,v.x,v.y,v.z,n)}for(let t=0,n=_.length;t<n;++t){let n=_[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)S(e.getX(t+0)),S(e.getX(t+1)),S(e.getX(t+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0)n=new hs(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new z,i=new z,a=new z,o=new z,s=new z,c=new z,l=new z,u=new z;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Ts.fromBufferAttribute(e,t),Ts.normalize(),e.setXYZ(t,Ts.x,Ts.y,Ts.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new hs(a,r,i)}if(this.index===null)return console.warn(`THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=t(i[e],r);n.setAttribute(e,a)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=t(o[e],r);i.push(n)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.6,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.type,this.name!==``&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone(t));let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:`dispose`})}},ec=new ma,tc=new pa,nc=new aa,rc=new z,ic=new z,ac=new z,oc=new z,sc=new z,cc=new z,lc=new z,uc=new z,V=class extends ho{constructor(e=new Es,t=new us){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){let n=this.geometry,r=n.attributes.position,i=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(r,e);let o=this.morphTargetInfluences;if(i&&o){cc.set(0,0,0);for(let n=0,r=i.length;n<r;n++){let r=o[n],s=i[n];r!==0&&(sc.fromBufferAttribute(s,e),a?cc.addScaledVector(sc,r):cc.addScaledVector(sc.sub(t),r))}t.add(cc)}return t}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),nc.copy(n.boundingSphere),nc.applyMatrix4(i),tc.copy(e.ray).recast(e.near),nc.containsPoint(tc.origin)===!1&&(tc.intersectSphere(nc,rc)===null||tc.origin.distanceToSquared(rc)>(e.far-e.near)**2)||(ec.copy(i).invert(),tc.copy(e.ray).applyMatrix4(ec),(n.boundingBox===null||tc.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,tc)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);(r=dc(this,p,e,n,c,l,u,a,d,f))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);(r=dc(this,a,e,n,c,l,u,i,s,f))&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;(r=dc(this,p,e,n,c,l,u,a,s,d))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;(r=dc(this,a,e,n,c,l,u,i,o,d))&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function dc(e,t,n,r,i,a,o,s,c,l){e.getVertexPosition(s,ic),e.getVertexPosition(c,ac),e.getVertexPosition(l,oc);let u=function(e,t,n,r,i,a,o,s){if((t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s))===null)return null;uc.copy(s),uc.applyMatrix4(e.matrixWorld);let c=n.ray.origin.distanceTo(uc);return c<n.near||c>n.far?null:{distance:c,point:uc.clone(),object:e}}(e,t,n,r,ic,ac,oc,lc);if(u){let e=new z;ns.getBarycoord(lc,ic,ac,oc,e),i&&(u.uv=ns.getInterpolatedAttribute(i,s,c,l,e,new R)),a&&(u.uv1=ns.getInterpolatedAttribute(a,s,c,l,e,new R)),o&&(u.normal=ns.getInterpolatedAttribute(o,s,c,l,e,new z),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let t={a:s,b:c,c:l,normal:new z,materialIndex:0};ns.getNormal(ic,ac,oc,t.normal),u.face=t,u.barycoord=e}return u}var fc=class e extends Es{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new vs(c,3)),this.setAttribute(`normal`,new vs(l,3)),this.setAttribute(`uv`,new vs(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new z;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function pc(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone():Array.isArray(i)?t[n][r]=i.slice():t[n][r]=i}}return t}function mc(e){let t={};for(let n=0;n<e.length;n++){let r=pc(e[n]);for(let e in r)t[e]=r[e]}return t}function hc(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:vr.workingColorSpace}var gc={clone:pc,merge:mc},_c=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,vc=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,yc=class extends ls{static get type(){return`ShaderMaterial`}constructor(e){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=_c,this.fragmentShader=vc,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=pc(e.uniforms),this.uniformsGroups=function(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}},bc=class extends ho{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new ma,this.projectionMatrix=new ma,this.projectionMatrixInverse=new ma,this.coordinateSystem=En}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},xc=new z,Sc=new R,Cc=new R,wc=class extends bc{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=ir*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(rr*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return ir*2*Math.atan(Math.tan(rr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){xc.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(xc.x,xc.y).multiplyScalar(-e/xc.z),xc.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(xc.x,xc.y).multiplyScalar(-e/xc.z)}getViewSize(e,t){return this.getViewBounds(e,Sc,Cc),t.subVectors(Cc,Sc)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(rr*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},Tc=-90,Ec=1,el=class extends ho{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new wc(Tc,Ec,e,t);r.layers=this.layers,this.add(r);let i=new wc(Tc,Ec,e,t);i.layers=this.layers,this.add(i);let a=new wc(Tc,Ec,e,t);a.layers=this.layers,this.add(a);let o=new wc(Tc,Ec,e,t);o.layers=this.layers,this.add(o);let s=new wc(Tc,Ec,e,t);s.layers=this.layers,this.add(s);let c=new wc(Tc,Ec,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,r),e.render(t,i),e.setRenderTarget(n,1,r),e.render(t,a),e.setRenderTarget(n,2,r),e.render(t,o),e.setRenderTarget(n,3,r),e.render(t,s),e.setRenderTarget(n,4,r),e.render(t,c),n.texture.generateMipmaps=m,e.setRenderTarget(n,5,r),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},tl=class extends ai{constructor(e,t,n,r,i,a,o,s,c,l){e=e===void 0?[]:e,t=t===void 0?301:t,super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},nl=class extends ci{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new tl(r,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0&&t.generateMipmaps,this.texture.minFilter=t.minFilter===void 0?ce:t.minFilter}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new fc(5,5,5),i=new yc({name:`CubemapFromEquirect`,uniforms:pc(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new V(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=ce),new el(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t,n,r){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},rl=new z,il=new z,al=new fr,ol=class{constructor(e=new z(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=rl.subVectors(n,t).cross(il.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let n=e.delta(rl),r=this.normal.dot(n);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let i=-(e.start.dot(this.normal)+this.constant)/r;return i<0||i>1?null:t.copy(e.start).addScaledVector(n,i)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||al.getNormalMatrix(e),r=this.coplanarPoint(rl).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},sl=new aa,cl=new z,ll=class{constructor(e=new ol,t=new ol,n=new ol,r=new ol,i=new ol,a=new ol){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=En){let n=this.planes,r=e.elements,i=r[0],a=r[1],o=r[2],s=r[3],c=r[4],l=r[5],u=r[6],d=r[7],f=r[8],p=r[9],m=r[10],h=r[11],g=r[12],_=r[13],v=r[14],y=r[15];if(n[0].setComponents(s-i,d-c,h-f,y-g).normalize(),n[1].setComponents(s+i,d+c,h+f,y+g).normalize(),n[2].setComponents(s+a,d+l,h+p,y+_).normalize(),n[3].setComponents(s-a,d-l,h-p,y-_).normalize(),n[4].setComponents(s-o,d-u,h-m,y-v).normalize(),t===2e3)n[5].setComponents(s+o,d+u,h+m,y+v).normalize();else if(t===2001)n[5].setComponents(o,u,m,v).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),sl.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),sl.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(sl)}intersectsSprite(e){return sl.center.set(0,0,0),sl.radius=.7071067811865476,sl.applyMatrix4(e.matrixWorld),this.intersectsSphere(sl)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(cl.x=r.normal.x>0?e.max.x:e.min.x,cl.y=r.normal.y>0?e.max.y:e.min.y,cl.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(cl)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};function ul(){let e=null,t=!1,n=null,r=null;function i(t,a){n(t,a),r=e.requestAnimationFrame(i)}return{start:function(){t!==!0&&n!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function dl(e){let t=new WeakMap;return{get:function(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)},remove:function(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))},update:function(n,r){if(n.isInterleavedBufferAttribute&&(n=n.data),n.isGLBufferAttribute){let e=t.get(n);(!e||e.version<n.version)&&t.set(n,{buffer:n.buffer,type:n.type,bytesPerElement:n.elementSize,version:n.version});return}let i=t.get(n);if(i===void 0)t.set(n,function(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer(),s;if(e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback(),r instanceof Float32Array)s=e.FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}(n,r));else if(i.version<n.version){if(i.size!==n.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);(function(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()})(i.buffer,n,r),i.version=n.version}}}}var fl=class e extends Es{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new vs(p,3)),this.setAttribute(`normal`,new vs(m,3)),this.setAttribute(`uv`,new vs(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},H={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,cube_uv_reflection_fragment:`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
		
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
		
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		
		#else
		
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distanceRGBA_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distanceRGBA_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},U={common:{diffuse:{value:new B(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new fr},alphaMap:{value:null},alphaMapTransform:{value:new fr},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new fr}},envmap:{envMap:{value:null},envMapRotation:{value:new fr},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new fr}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new fr}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new fr},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new fr},normalScale:{value:new R(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new fr},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new fr}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new fr}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new fr}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new B(0xffffff)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new B(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new fr},alphaTest:{value:0},uvTransform:{value:new fr}},sprite:{diffuse:{value:new B(0xffffff)},opacity:{value:1},center:{value:new R(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new fr},alphaMap:{value:null},alphaMapTransform:{value:new fr},alphaTest:{value:0}}},pl={basic:{uniforms:mc([U.common,U.specularmap,U.envmap,U.aomap,U.lightmap,U.fog]),vertexShader:H.meshbasic_vert,fragmentShader:H.meshbasic_frag},lambert:{uniforms:mc([U.common,U.specularmap,U.envmap,U.aomap,U.lightmap,U.emissivemap,U.bumpmap,U.normalmap,U.displacementmap,U.fog,U.lights,{emissive:{value:new B(0)}}]),vertexShader:H.meshlambert_vert,fragmentShader:H.meshlambert_frag},phong:{uniforms:mc([U.common,U.specularmap,U.envmap,U.aomap,U.lightmap,U.emissivemap,U.bumpmap,U.normalmap,U.displacementmap,U.fog,U.lights,{emissive:{value:new B(0)},specular:{value:new B(1118481)},shininess:{value:30}}]),vertexShader:H.meshphong_vert,fragmentShader:H.meshphong_frag},standard:{uniforms:mc([U.common,U.envmap,U.aomap,U.lightmap,U.emissivemap,U.bumpmap,U.normalmap,U.displacementmap,U.roughnessmap,U.metalnessmap,U.fog,U.lights,{emissive:{value:new B(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:H.meshphysical_vert,fragmentShader:H.meshphysical_frag},toon:{uniforms:mc([U.common,U.aomap,U.lightmap,U.emissivemap,U.bumpmap,U.normalmap,U.displacementmap,U.gradientmap,U.fog,U.lights,{emissive:{value:new B(0)}}]),vertexShader:H.meshtoon_vert,fragmentShader:H.meshtoon_frag},matcap:{uniforms:mc([U.common,U.bumpmap,U.normalmap,U.displacementmap,U.fog,{matcap:{value:null}}]),vertexShader:H.meshmatcap_vert,fragmentShader:H.meshmatcap_frag},points:{uniforms:mc([U.points,U.fog]),vertexShader:H.points_vert,fragmentShader:H.points_frag},dashed:{uniforms:mc([U.common,U.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:H.linedashed_vert,fragmentShader:H.linedashed_frag},depth:{uniforms:mc([U.common,U.displacementmap]),vertexShader:H.depth_vert,fragmentShader:H.depth_frag},normal:{uniforms:mc([U.common,U.bumpmap,U.normalmap,U.displacementmap,{opacity:{value:1}}]),vertexShader:H.meshnormal_vert,fragmentShader:H.meshnormal_frag},sprite:{uniforms:mc([U.sprite,U.fog]),vertexShader:H.sprite_vert,fragmentShader:H.sprite_frag},background:{uniforms:{uvTransform:{value:new fr},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:H.background_vert,fragmentShader:H.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new fr}},vertexShader:H.backgroundCube_vert,fragmentShader:H.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:H.cube_vert,fragmentShader:H.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:H.equirect_vert,fragmentShader:H.equirect_frag},distanceRGBA:{uniforms:mc([U.common,U.displacementmap,{referencePosition:{value:new z},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:H.distanceRGBA_vert,fragmentShader:H.distanceRGBA_frag},shadow:{uniforms:mc([U.lights,U.fog,{color:{value:new B(0)},opacity:{value:1}}]),vertexShader:H.shadow_vert,fragmentShader:H.shadow_frag}};pl.physical={uniforms:mc([pl.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new fr},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new fr},clearcoatNormalScale:{value:new R(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new fr},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new fr},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new fr},sheen:{value:0},sheenColor:{value:new B(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new fr},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new fr},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new fr},transmissionSamplerSize:{value:new R},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new fr},attenuationDistance:{value:0},attenuationColor:{value:new B(0)},specularColor:{value:new B(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new fr},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new fr},anisotropyVector:{value:new R},anisotropyMap:{value:null},anisotropyMapTransform:{value:new fr}}]),vertexShader:H.meshphysical_vert,fragmentShader:H.meshphysical_frag};var ml={r:0,b:0,g:0},hl=new wa,gl=new ma;function _l(e,t,n,r,i,a,o){let s=new B(0),c=a===!0?0:1,l,u,d=null,f=0,p=null;function m(e){let r=e.isScene===!0?e.background:null;return r&&r.isTexture&&(r=(e.backgroundBlurriness>0?n:t).get(r)),r}function h(t,n){t.getRGB(ml,hc(e)),r.buffers.color.setClear(ml.r,ml.g,ml.b,n,o)}return{getClearColor:function(){return s},setClearColor:function(e,t=1){s.set(e),c=t,h(s,c)},getClearAlpha:function(){return c},setClearAlpha:function(e){c=e,h(s,c)},render:function(t){let n=!1,i=m(t);i===null?h(s,c):i&&i.isColor&&(h(i,1),n=!0);let a=e.xr.getEnvironmentBlendMode();a===`additive`?r.buffers.color.setClear(0,0,0,1,o):a===`alpha-blend`&&r.buffers.color.setClear(0,0,0,0,o),(e.autoClear||n)&&(r.buffers.depth.setTest(!0),r.buffers.depth.setMask(!0),r.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))},addToRenderList:function(t,n){let r=m(n);r&&(r.isCubeTexture||r.mapping===306)?(u===void 0&&(u=new V(new fc(1,1,1),new yc({name:`BackgroundCubeMaterial`,uniforms:pc(pl.backgroundCube.uniforms),vertexShader:pl.backgroundCube.vertexShader,fragmentShader:pl.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1})),u.geometry.deleteAttribute(`normal`),u.geometry.deleteAttribute(`uv`),u.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(u.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(u)),hl.copy(n.backgroundRotation),hl.x*=-1,hl.y*=-1,hl.z*=-1,r.isCubeTexture&&r.isRenderTargetTexture===!1&&(hl.y*=-1,hl.z*=-1),u.material.uniforms.envMap.value=r,u.material.uniforms.flipEnvMap.value=r.isCubeTexture&&r.isRenderTargetTexture===!1?-1:1,u.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,u.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,u.material.uniforms.backgroundRotation.value.setFromMatrix4(gl.makeRotationFromEuler(hl)),u.material.toneMapped=vr.getTransfer(r.colorSpace)!==Sn,(d!==r||f!==r.version||p!==e.toneMapping)&&(u.material.needsUpdate=!0,d=r,f=r.version,p=e.toneMapping),u.layers.enableAll(),t.unshift(u,u.geometry,u.material,0,0,null)):r&&r.isTexture&&(l===void 0&&(l=new V(new fl(2,2),new yc({name:`BackgroundMaterial`,uniforms:pc(pl.background.uniforms),vertexShader:pl.background.vertexShader,fragmentShader:pl.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute(`normal`),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=r,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.toneMapped=vr.getTransfer(r.colorSpace)!==Sn,r.matrixAutoUpdate===!0&&r.updateMatrix(),l.material.uniforms.uvTransform.value.copy(r.matrix),(d!==r||f!==r.version||p!==e.toneMapping)&&(l.material.needsUpdate=!0,d=r,f=r.version,p=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null))}}}function vl(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=l(null),a=i,o=!1;function s(t){return e.bindVertexArray(t)}function c(t){return e.deleteVertexArray(t)}function l(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function u(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function d(e){f(e,0)}function f(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function p(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function m(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function h(){g(),o=!0,a!==i&&(a=i,s(a.object))}function g(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:function(n,i,c,h,g){let _=!1,v=function(t,n,i){let a=i.wireframe===!0,o=r[t.id];o===void 0&&(o={},r[t.id]=o);let s=o[n.id];s===void 0&&(s={},o[n.id]=s);let c=s[a];return c===void 0&&(c=l(e.createVertexArray()),s[a]=c),c}(h,c,i);a!==v&&(a=v,s(a.object)),(_=function(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}(n,h,c,g))&&function(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}(n,h,c,g),g!==null&&t.update(g,e.ELEMENT_ARRAY_BUFFER),(_||o)&&(o=!1,function(n,r,i,a){u();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,p=c.bytesPerElement,h=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.stride,g=s.offset;if(t.isInstancedInterleavedBuffer){for(let e=0;e<i.locationSize;e++)f(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)d(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)m(i.location+e,o/i.locationSize,u,r,c*p,(g+o/i.locationSize*e)*p,h)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)f(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)d(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)m(i.location+e,o/i.locationSize,u,r,o*p,o/i.locationSize*e*p,h)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}p()}(n,i,c,h),g!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(g).buffer))},reset:h,resetDefaultState:g,dispose:function(){h();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n)c(n[e].object),delete n[e];delete t[e]}delete r[e]}},releaseStatesOfGeometry:function(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n)c(n[e].object),delete n[e];delete t[e]}delete r[e.id]},releaseStatesOfProgram:function(e){for(let t in r){let n=r[t];if(n[e.id]===void 0)continue;let i=n[e.id];for(let e in i)c(i[e].object),delete i[e];delete n[e.id]}},initAttributes:u,enableAttribute:d,disableUnusedAttributes:p}}function yl(e,t,n){let r;function i(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))}this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=i,this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)},this.renderMultiDrawInstances=function(e,a,o,s){if(o===0)return;let c=t.get(`WEBGL_multi_draw`);if(c===null)for(let t=0;t<e.length;t++)i(e[t],a[t],s[t]);else{c.multiDrawArraysInstancedWEBGL(r,e,0,a,0,s,0,o);let t=0;for(let e=0;e<o;e++)t+=a[e]*s[e];n.update(t,r,1)}}}function bl(e,t,n,r){let i;function a(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let o=n.precision===void 0?`highp`:n.precision,s=a(o);s!==o&&(console.warn(`THREE.WebGLRenderer:`,o,`not supported, using`,s,`instead.`),o=s);let c=n.logarithmicDepthBuffer===!0,l=n.reverseDepthBuffer===!0&&t.has(`EXT_clip_control`),u=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),d=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=e.getParameter(e.MAX_TEXTURE_SIZE),p=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),m=e.getParameter(e.MAX_VERTEX_ATTRIBS),h=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),g=e.getParameter(e.MAX_VARYING_VECTORS),_=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),v=d>0,y=e.getParameter(e.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:function(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i},getMaxPrecision:a,textureFormatReadable:function(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)},textureTypeReadable:function(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE)&&n!==1015&&!i)},precision:o,logarithmicDepthBuffer:c,reverseDepthBuffer:l,maxTextures:u,maxVertexTextures:d,maxTextureSize:f,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:h,maxVaryings:g,maxFragmentUniforms:_,vertexTextures:v,maxSamples:y}}function xl(e){let t=this,n=null,r=0,i=!1,a=!1,o=new ol,s=new fr,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,l(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=l(e,t,0)},this.setState=function(o,s,u){let d=o.clippingPlanes,f=o.clipIntersection,p=o.clipShadows,m=e.get(o);if(!i||d===null||d.length===0||a&&!p)a?l(null):(c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0);else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=l(d,s,t,u);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}function Sl(e){let t=new WeakMap;function n(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function r(e){let n=e.target;n.removeEventListener(`dispose`,r);let i=t.get(n);i!==void 0&&(t.delete(n),i.dispose())}return{get:function(i){if(i&&i.isTexture){let a=i.mapping;if(a===303||a===304){if(t.has(i))return n(t.get(i).texture,i.mapping);{let a=i.image;if(a&&a.height>0){let o=new nl(a.height);return o.fromEquirectangularTexture(e,i),t.set(i,o),i.addEventListener(`dispose`,r),n(o.texture,i.mapping)}return null}}}return i},dispose:function(){t=new WeakMap}}}var Cl=class extends bc{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},wl=4,Tl=[.125,.215,.35,.446,.526,.582],El=20,eu=new Cl,tu=new B,nu=null,ru=0,iu=0,au=!1,ou=(1+Math.sqrt(5))/2,su=1/ou,cu=[new z(-ou,su,0),new z(ou,su,0),new z(-su,0,ou),new z(su,0,ou),new z(0,ou,-su),new z(0,ou,su),new z(-1,1,-1),new z(1,1,-1),new z(-1,1,1),new z(1,1,1)],lu=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,r=100){nu=this._renderer.getRenderTarget(),ru=this._renderer.getActiveCubeFace(),iu=this._renderer.getActiveMipmapLevel(),au=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);let i=this._allocateTargets();return i.depthBuffer=!0,this._sceneToCubeUV(e,n,r,i),t>0&&this._blur(i,0,0,t),this._applyPMREM(i),this._cleanup(i),i}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=pu(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=fu(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=2**this._lodMax}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(nu,ru,iu),this._renderer.xr.enabled=au,e.scissorTest=!1,du(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),nu=this._renderer.getRenderTarget(),ru=this._renderer.getActiveCubeFace(),iu=this._renderer.getActiveMipmapLevel(),au=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:ce,minFilter:ce,generateMipmaps:!1,type:ge,format:Se,colorSpace:bn,depthBuffer:!1},r=uu(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=uu(e,t,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=function(e){let t=[],n=[],r=[],i=e,a=e-wl+1+Tl.length;for(let o=0;o<a;o++){let a=2**i;n.push(a);let s=1/a;o>e-wl?s=Tl[o-e+wl-1]:o===0&&(s=0),r.push(s);let c=1/(a-2),l=-c,u=1+c,d=[l,l,u,l,u,u,l,l,u,u,l,u],f=new Float32Array(108),p=new Float32Array(72),m=new Float32Array(36);for(let e=0;e<6;e++){let t=e%3*2/3-1,n=e>2?0:-1,r=[t,n,0,t+2/3,n,0,t+2/3,n+1,0,t,n,0,t+2/3,n+1,0,t,n+1,0];f.set(r,18*e),p.set(d,12*e);let i=[e,e,e,e,e,e];m.set(i,6*e)}let h=new Es;h.setAttribute(`position`,new hs(f,3)),h.setAttribute(`uv`,new hs(p,2)),h.setAttribute(`faceIndex`,new hs(m,1)),t.push(h),i>wl&&i--}return{lodPlanes:t,sizeLods:n,sigmas:r}}(r)),this._blurMaterial=function(e,t,n){let r=new Float32Array(El),i=new z(0,1,0);return new yc({name:`SphericalGaussianBlur`,defines:{n:El,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/n,CUBEUV_MAX_MIP:`${e}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:r},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:i}},vertexShader:mu(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}(r,e,t)}return r}_compileMaterial(e){let t=new V(this._lodPlanes[0],e);this._renderer.compile(t,eu)}_sceneToCubeUV(e,t,n,r){let i=new wc(90,1,t,n),a=[1,-1,1,1,1,1],o=[1,1,1,-1,-1,-1],s=this._renderer,c=s.autoClear,l=s.toneMapping;s.getClearColor(tu),s.toneMapping=0,s.autoClear=!1;let u=new us({name:`PMREM.Background`,side:1,depthWrite:!1,depthTest:!1}),d=new V(new fc,u),f=!1,p=e.background;p?p.isColor&&(u.color.copy(p),e.background=null,f=!0):(u.color.copy(tu),f=!0);for(let t=0;t<6;t++){let n=t%3;n===0?(i.up.set(0,a[t],0),i.lookAt(o[t],0,0)):n===1?(i.up.set(0,0,a[t]),i.lookAt(0,o[t],0)):(i.up.set(0,a[t],0),i.lookAt(0,0,o[t]));let c=this._cubeSize;du(r,n*c,t>2?c:0,c,c),s.setRenderTarget(r),f&&s.render(d,i),s.render(e,i)}d.geometry.dispose(),d.material.dispose(),s.toneMapping=l,s.autoClear=c,e.background=p}_textureToCubeUV(e,t){let n=this._renderer,r=e.mapping===301||e.mapping===302;r?(this._cubemapMaterial===null&&(this._cubemapMaterial=pu()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=fu());let i=r?this._cubemapMaterial:this._equirectMaterial,a=new V(this._lodPlanes[0],i),o=i.uniforms;o.envMap.value=e;let s=this._cubeSize;du(t,0,0,3*s,2*s),n.setRenderTarget(t),n.render(a,eu)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let r=this._lodPlanes.length;for(let t=1;t<r;t++){let n=Math.sqrt(this._sigmas[t]*this._sigmas[t]-this._sigmas[t-1]*this._sigmas[t-1]),i=cu[(r-t-1)%cu.length];this._blur(e,t-1,t,n,i)}t.autoClear=n}_blur(e,t,n,r,i){let a=this._pingPongRenderTarget;this._halfBlur(e,a,t,n,r,`latitudinal`,i),this._halfBlur(a,e,n,n,r,`longitudinal`,i)}_halfBlur(e,t,n,r,i,a,o){let s=this._renderer,c=this._blurMaterial;a!==`latitudinal`&&a!==`longitudinal`&&console.error(`blur direction must be either latitudinal or longitudinal!`);let l=new V(this._lodPlanes[r],c),u=c.uniforms,d=this._sizeLods[n]-1,f=isFinite(i)?Math.PI/(2*d):2*Math.PI/39,p=i/f,m=isFinite(i)?1+Math.floor(3*p):El;m>El&&console.warn(`sigmaRadians, ${i}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${El}`);let h=[],g=0;for(let e=0;e<El;++e){let t=e/p,n=Math.exp(-t*t/2);h.push(n),e===0?g+=n:e<m&&(g+=2*n)}for(let e=0;e<h.length;e++)h[e]=h[e]/g;u.envMap.value=e.texture,u.samples.value=m,u.weights.value=h,u.latitudinal.value=a===`latitudinal`,o&&(u.poleAxis.value=o);let{_lodMax:_}=this;u.dTheta.value=f,u.mipInt.value=_-n;let v=this._sizeLods[r];du(t,3*v*(r>_-wl?r-_+wl:0),4*(this._cubeSize-v),3*v,2*v),s.setRenderTarget(t),s.render(l,eu)}};function uu(e,t,n){let r=new ci(e,t,n);return r.texture.mapping=306,r.texture.name=`PMREM.cubeUv`,r.scissorTest=!0,r}function du(e,t,n,r,i){e.viewport.set(t,n,r,i),e.scissor.set(t,n,r,i)}function fu(){return new yc({name:`EquirectangularToCubeUV`,uniforms:{envMap:{value:null}},vertexShader:mu(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function pu(){return new yc({name:`CubemapToCubeUV`,uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:mu(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function mu(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function hu(e){let t=new WeakMap,n=null;function r(e){let n=e.target;n.removeEventListener(`dispose`,r);let i=t.get(n);i!==void 0&&(t.delete(n),i.dispose())}return{get:function(i){if(i&&i.isTexture){let a=i.mapping,o=a===303||a===304,s=a===301||a===302;if(o||s){let a=t.get(i),c=a===void 0?0:a.texture.pmremVersion;if(i.isRenderTargetTexture&&i.pmremVersion!==c)return n===null&&(n=new lu(e)),a=o?n.fromEquirectangular(i,a):n.fromCubemap(i,a),a.texture.pmremVersion=i.pmremVersion,t.set(i,a),a.texture;if(a!==void 0)return a.texture;{let c=i.image;return o&&c&&c.height>0||s&&c&&function(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}(c)?(n===null&&(n=new lu(e)),a=o?n.fromEquirectangular(i):n.fromCubemap(i),a.texture.pmremVersion=i.pmremVersion,t.set(i,a),i.addEventListener(`dispose`,r),a.texture):null}}}return i},dispose:function(){t=new WeakMap,n!==null&&(n.dispose(),n=null)}}}function gu(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r;switch(n){case`WEBGL_depth_texture`:r=e.getExtension(`WEBGL_depth_texture`)||e.getExtension(`MOZ_WEBGL_depth_texture`)||e.getExtension(`WEBKIT_WEBGL_depth_texture`);break;case`EXT_texture_filter_anisotropic`:r=e.getExtension(`EXT_texture_filter_anisotropic`)||e.getExtension(`MOZ_EXT_texture_filter_anisotropic`)||e.getExtension(`WEBKIT_EXT_texture_filter_anisotropic`);break;case`WEBGL_compressed_texture_s3tc`:r=e.getExtension(`WEBGL_compressed_texture_s3tc`)||e.getExtension(`MOZ_WEBGL_compressed_texture_s3tc`)||e.getExtension(`WEBKIT_WEBGL_compressed_texture_s3tc`);break;case`WEBGL_compressed_texture_pvrtc`:r=e.getExtension(`WEBGL_compressed_texture_pvrtc`)||e.getExtension(`WEBKIT_WEBGL_compressed_texture_pvrtc`);break;default:r=e.getExtension(n)}return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&_r(`THREE.WebGLRenderer: `+e+` extension not supported.`),t}}}function _u(e,t,n,r){let i={},a=new WeakMap;function o(e){let s=e.target;s.index!==null&&t.remove(s.index);for(let e in s.attributes)t.remove(s.attributes[e]);for(let e in s.morphAttributes){let n=s.morphAttributes[e];for(let e=0,r=n.length;e<r;e++)t.remove(n[e])}s.removeEventListener(`dispose`,o),delete i[s.id];let c=a.get(s);c&&(t.remove(c),a.delete(s)),r.releaseStatesOfGeometry(s),s.isInstancedBufferGeometry===!0&&delete s._maxInstanceCount,n.memory.geometries--}function s(e){let n=[],r=e.index,i=e.attributes.position,o=0;if(r!==null){let e=r.array;o=r.version;for(let t=0,r=e.length;t<r;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];n.push(r,i,i,a,a,r)}}else if(i!==void 0){let e=i.array;o=i.version;for(let t=0,r=e.length/3-1;t<r;t+=3){let e=t+0,r=t+1,i=t+2;n.push(e,r,r,i,i,e)}}else return;let s=new(mr(n)?_s:gs)(n,1);s.version=o;let c=a.get(e);c&&t.remove(c),a.set(e,s)}return{get:function(e,t){return i[t.id]===!0||(t.addEventListener(`dispose`,o),i[t.id]=!0,n.memory.geometries++),t},update:function(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER);let i=n.morphAttributes;for(let n in i){let r=i[n];for(let n=0,i=r.length;n<i;n++)t.update(r[n],e.ARRAY_BUFFER)}},getWireframeAttribute:function(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&s(e)}else s(e);return a.get(e)}}}function vu(e,t,n){let r,i,a;function o(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))}this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=o,this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)},this.renderMultiDrawInstances=function(e,s,c,l){if(c===0)return;let u=t.get(`WEBGL_multi_draw`);if(u===null)for(let t=0;t<e.length;t++)o(e[t]/a,s[t],l[t]);else{u.multiDrawElementsInstancedWEBGL(r,s,0,i,e,0,l,0,c);let t=0;for(let e=0;e<c;e++)t+=s[e]*l[e];n.update(t,r,1)}}}function yu(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};return{memory:t,render:n,programs:null,autoReset:!0,reset:function(){n.calls=0,n.triangles=0,n.points=0,n.lines=0},update:function(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:console.error(`THREE.WebGLInfo: Unknown draw mode:`,r)}}}}function bu(e,t,n){let r=new WeakMap,i=new oi;return{update:function(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new li(h,p,m,u);g.type=he,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}d={count:u,texture:g,size:new R(p,m)},r.set(o,d),o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}}}function xu(e,t,n,r){let i=new WeakMap;function a(e){let t=e.target;t.removeEventListener(`dispose`,a),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:function(o){let s=r.render.frame,c=o.geometry,l=t.get(o,c);if(i.get(l)!==s&&(t.update(l),i.set(l,s)),o.isInstancedMesh&&(o.hasEventListener(`dispose`,a)===!1&&o.addEventListener(`dispose`,a),i.get(o)!==s&&(n.update(o.instanceMatrix,e.ARRAY_BUFFER),o.instanceColor!==null&&n.update(o.instanceColor,e.ARRAY_BUFFER),i.set(o,s))),o.isSkinnedMesh){let e=o.skeleton;i.get(e)!==s&&(e.update(),i.set(e,s))}return l},dispose:function(){i=new WeakMap}}}var Su=class extends ai{constructor(e,t,n,r,i,a,o,s,c,l=Te){if(l!==1026&&l!==1027)throw Error(`DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);n===void 0&&l===1026&&(n=I),n===void 0&&l===1027&&(n=L),super(null,r,i,a,o,s,l,n,c),this.isDepthTexture=!0,this.image={width:e,height:t},this.magFilter=o===void 0?ae:o,this.minFilter=s===void 0?ae:s,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},Cu=new ai,wu=new Su(1,1),Tu=new li,Eu=new ui,ed=new tl,td=[],nd=[],rd=new Float32Array(16),id=new Float32Array(9),ad=new Float32Array(4);function od(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=td[i];if(a===void 0&&(a=new Float32Array(i),td[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function sd(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function cd(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function ld(e,t){let n=nd[t];n===void 0&&(n=new Int32Array(t),nd[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function ud(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function dd(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(sd(n,t))return;e.uniform2fv(this.addr,t),cd(n,t)}}function fd(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(sd(n,t))return;e.uniform3fv(this.addr,t),cd(n,t)}}function pd(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(sd(n,t))return;e.uniform4fv(this.addr,t),cd(n,t)}}function md(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(sd(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),cd(n,t)}else{if(sd(n,r))return;ad.set(r),e.uniformMatrix2fv(this.addr,!1,ad),cd(n,r)}}function hd(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(sd(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),cd(n,t)}else{if(sd(n,r))return;id.set(r),e.uniformMatrix3fv(this.addr,!1,id),cd(n,r)}}function gd(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(sd(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),cd(n,t)}else{if(sd(n,r))return;rd.set(r),e.uniformMatrix4fv(this.addr,!1,rd),cd(n,r)}}function _d(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function vd(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(sd(n,t))return;e.uniform2iv(this.addr,t),cd(n,t)}}function yd(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(sd(n,t))return;e.uniform3iv(this.addr,t),cd(n,t)}}function bd(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(sd(n,t))return;e.uniform4iv(this.addr,t),cd(n,t)}}function xd(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function Sd(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(sd(n,t))return;e.uniform2uiv(this.addr,t),cd(n,t)}}function Cd(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(sd(n,t))return;e.uniform3uiv(this.addr,t),cd(n,t)}}function wd(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(sd(n,t))return;e.uniform4uiv(this.addr,t),cd(n,t)}}function Td(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),this.type===e.SAMPLER_2D_SHADOW?(wu.compareFunction=515,a=wu):a=Cu,n.setTexture2D(t||a,i)}function Ed(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||Eu,i)}function ef(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTextureCube(t||ed,i)}function tf(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||Tu,i)}function nf(e,t){e.uniform1fv(this.addr,t)}function rf(e,t){let n=od(t,this.size,2);e.uniform2fv(this.addr,n)}function af(e,t){let n=od(t,this.size,3);e.uniform3fv(this.addr,n)}function of(e,t){let n=od(t,this.size,4);e.uniform4fv(this.addr,n)}function sf(e,t){let n=od(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function cf(e,t){let n=od(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function lf(e,t){let n=od(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function uf(e,t){e.uniform1iv(this.addr,t)}function df(e,t){e.uniform2iv(this.addr,t)}function ff(e,t){e.uniform3iv(this.addr,t)}function pf(e,t){e.uniform4iv(this.addr,t)}function mf(e,t){e.uniform1uiv(this.addr,t)}function hf(e,t){e.uniform2uiv(this.addr,t)}function gf(e,t){e.uniform3uiv(this.addr,t)}function _f(e,t){e.uniform4uiv(this.addr,t)}function vf(e,t,n){let r=this.cache,i=t.length,a=ld(n,i);sd(r,a)||(e.uniform1iv(this.addr,a),cd(r,a));for(let e=0;e!==i;++e)n.setTexture2D(t[e]||Cu,a[e])}function yf(e,t,n){let r=this.cache,i=t.length,a=ld(n,i);sd(r,a)||(e.uniform1iv(this.addr,a),cd(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||Eu,a[e])}function bf(e,t,n){let r=this.cache,i=t.length,a=ld(n,i);sd(r,a)||(e.uniform1iv(this.addr,a),cd(r,a));for(let e=0;e!==i;++e)n.setTextureCube(t[e]||ed,a[e])}function xf(e,t,n){let r=this.cache,i=t.length,a=ld(n,i);sd(r,a)||(e.uniform1iv(this.addr,a),cd(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||Tu,a[e])}var Sf=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=function(e){switch(e){case 5126:return ud;case 35664:return dd;case 35665:return fd;case 35666:return pd;case 35674:return md;case 35675:return hd;case 35676:return gd;case 5124:case 35670:return _d;case 35667:case 35671:return vd;case 35668:case 35672:return yd;case 35669:case 35673:return bd;case 5125:return xd;case 36294:return Sd;case 36295:return Cd;case 36296:return wd;case 35678:case 36198:case 36298:case 36306:case 35682:return Td;case 35679:case 36299:case 36307:return Ed;case 35680:case 36300:case 36308:case 36293:return ef;case 36289:case 36303:case 36311:case 36292:return tf}}(t.type)}},Cf=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=function(e){switch(e){case 5126:return nf;case 35664:return rf;case 35665:return af;case 35666:return of;case 35674:return sf;case 35675:return cf;case 35676:return lf;case 5124:case 35670:return uf;case 35667:case 35671:return df;case 35668:case 35672:return ff;case 35669:case 35673:return pf;case 5125:return mf;case 36294:return hf;case 36295:return gf;case 36296:return _f;case 35678:case 36198:case 36298:case 36306:case 35682:return vf;case 35679:case 36299:case 36307:return yf;case 35680:case 36300:case 36308:case 36293:return bf;case 36289:case 36303:case 36311:case 36292:return xf}}(t.type)}},wf=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},Tf=/(\w+)(\])?(\[|\.)?/g;function Ef(e,t){e.seq.push(t),e.map[t.id]=t}function ep(e,t,n){let r=e.name,i=r.length;for(Tf.lastIndex=0;;){let a=Tf.exec(r),o=Tf.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){Ef(n,l===void 0?new Sf(s,e,t):new Cf(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new wf(s),Ef(n,e)),n=e}}}var tp=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);ep(n,e.getUniformLocation(t,n.name),this)}}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function np(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var rp=37297,ip=0,ap=new fr;function op(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=e.getShaderInfoLog(t).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+function(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}(e.getShaderSource(t),r)}return i}var sp=new z;function cp(e){return e!==``}function lp(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function up(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var dp=/^[ \t]*#include +<([\w\d./]+)>/gm;function fp(e){return e.replace(dp,mp)}var pp=new Map;function mp(e,t){let n=H[t];if(n===void 0){let e=pp.get(t);if(e!==void 0)n=H[e],console.warn(`THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.`,t,e);else throw Error(`Can not resolve #include <`+t+`>`)}return fp(n)}var hp=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function gp(e){return e.replace(hp,_p)}function _p(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function vp(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}function yp(e,t,n,r){var i;let a=e.getContext(),o=n.defines,s=n.vertexShader,c=n.fragmentShader,l=(i=`SHADOWMAP_TYPE_BASIC`,n.shadowMapType===1?i=`SHADOWMAP_TYPE_PCF`:n.shadowMapType===2?i=`SHADOWMAP_TYPE_PCF_SOFT`:n.shadowMapType===3&&(i=`SHADOWMAP_TYPE_VSM`),i),u=function(e){let t=`ENVMAP_TYPE_CUBE`;if(e.envMap)switch(e.envMapMode){case 301:case 302:t=`ENVMAP_TYPE_CUBE`;break;case 306:t=`ENVMAP_TYPE_CUBE_UV`}return t}(n),d=function(e){let t=`ENVMAP_MODE_REFLECTION`;if(e.envMap)switch(e.envMapMode){case 302:t=`ENVMAP_MODE_REFRACTION`}return t}(n),f=function(e){let t=`ENVMAP_BLENDING_NONE`;if(e.envMap)switch(e.combine){case 0:t=`ENVMAP_BLENDING_MULTIPLY`;break;case 1:t=`ENVMAP_BLENDING_MIX`;break;case 2:t=`ENVMAP_BLENDING_ADD`}return t}(n),p=function(e){let t=e.envMapCubeUVHeight;if(t===null)return null;let n=Math.log2(t)-2,r=1/t;return{texelWidth:1/(3*Math.max(2**n,112)),texelHeight:r,maxMip:n}}(n),m=[n.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,n.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(cp).join(`
`),h=function(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}(o),g=a.createProgram(),_,v,y=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?((_=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,h].filter(cp).join(`
`)).length>0&&(_+=`
`),(v=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,h].filter(cp).join(`
`)).length>0&&(v+=`
`)):(_=[vp(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,h,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+d:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+l:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGDEPTHBUF`:``,n.reverseDepthBuffer?`#define USE_REVERSEDEPTHBUF`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(cp).join(`
`),v=[vp(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,h,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMap?`#define `+f:``,p?`#define CUBEUV_TEXEL_WIDTH `+p.texelWidth:``,p?`#define CUBEUV_TEXEL_HEIGHT `+p.texelHeight:``,p?`#define CUBEUV_MAX_MIP `+p.maxMip+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor||n.batchingColor?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+l:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGDEPTHBUF`:``,n.reverseDepthBuffer?`#define USE_REVERSEDEPTHBUF`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:H.tonemapping_pars_fragment,n.toneMapping===0?``:function(e,t){let n;switch(t){case 1:n=`Linear`;break;case 2:n=`Reinhard`;break;case 3:n=`Cineon`;break;case 4:n=`ACESFilmic`;break;case 6:n=`AgX`;break;case 7:n=`Neutral`;break;case 5:n=`Custom`;break;default:console.warn(`THREE.WebGLProgram: Unsupported toneMapping:`,t),n=`Linear`}return`vec3 toneMapping( vec3 color ) { return `+n+`ToneMapping( color ); }`}(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,H.colorspace_pars_fragment,function(e,t){let n=function(e){vr._getMatrix(ap,vr.workingColorSpace,e);let t=`mat3( ${ap.elements.map(e=>e.toFixed(4))} )`;switch(vr.getTransfer(e)){case xn:return[t,`LinearTransferOETF`];case Sn:return[t,`sRGBTransferOETF`];default:return console.warn(`THREE.WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( value.rgb * ${n[0]}, value.a ) );`,`}`].join(`
`)}(`linearToOutputTexel`,n.outputColorSpace),(vr.getLuminanceCoefficients(sp),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${sp.x.toFixed(4)}, ${sp.y.toFixed(4)}, ${sp.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(cp).join(`
`)),s=fp(s),s=lp(s,n),s=up(s,n),c=fp(c),c=lp(c,n),c=up(c,n),s=gp(s),c=gp(c),n.isRawShaderMaterial!==!0&&(y=`#version 300 es
`,_=[m,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+_,v=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+v);let b=y+_+s,x=y+v+c,S=np(a,a.VERTEX_SHADER,b),C=np(a,a.FRAGMENT_SHADER,x);a.attachShader(g,S),a.attachShader(g,C),n.index0AttributeName===void 0?n.morphTargets===!0&&a.bindAttribLocation(g,0,`position`):a.bindAttribLocation(g,0,n.index0AttributeName),a.linkProgram(g);function w(t){if(e.debug.checkShaderErrors){let n=a.getProgramInfoLog(g).trim(),r=a.getShaderInfoLog(S).trim(),i=a.getShaderInfoLog(C).trim(),o=!0,s=!0;if(a.getProgramParameter(g,a.LINK_STATUS)===!1){if(o=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(a,g,S,C);else{let e=op(a,S,`vertex`),r=op(a,C,`fragment`);console.error(`THREE.WebGLProgram: Shader Error `+a.getError()+` - VALIDATE_STATUS `+a.getProgramParameter(g,a.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+n+`
`+e+`
`+r)}}else n===``?(r===``||i===``)&&(s=!1):console.warn(`THREE.WebGLProgram: Program Info Log:`,n);s&&(t.diagnostics={runnable:o,programLog:n,vertexShader:{log:r,prefix:_},fragmentShader:{log:i,prefix:v}})}a.deleteShader(S),a.deleteShader(C),T=new tp(a,g),E=function(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}(a,g)}let T;this.getUniforms=function(){return T===void 0&&w(this),T};let E;this.getAttributes=function(){return E===void 0&&w(this),E};let D=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return D===!1&&(D=a.getProgramParameter(g,rp)),D},this.destroy=function(){r.releaseStatesOfProgram(this),a.deleteProgram(g),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=ip++,this.cacheKey=t,this.usedTimes=1,this.program=g,this.vertexShader=S,this.fragmentShader=C,this}var bp=0,xp=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,n=e.fragmentShader,r=this._getShaderStage(t),i=this._getShaderStage(n),a=this._getShaderCacheForMaterial(e);return a.has(r)===!1&&(a.add(r),r.usedTimes++),a.has(i)===!1&&(a.add(i),i.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Sp(e),t.set(e,n)),n}},Sp=class{constructor(e){this.id=bp++,this.code=e,this.usedTimes=0}};function Cp(e,t,n,r,i,a,o){let s=new Ta,c=new xp,l=new Set,u=[],d=i.logarithmicDepthBuffer,f=i.vertexTextures,p=i.precision,m={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distanceRGBA`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function h(e){return l.add(e),e===0?`uv`:`uv${e}`}return{getParameters:function(a,s,u,g,_){let v=g.fog,y=_.geometry,b=a.isMeshStandardMaterial?g.environment:null,x=(a.isMeshStandardMaterial?n:t).get(a.envMap||b),S=x&&x.mapping===306?x.image.height:null,C=m[a.type];a.precision!==null&&(p=i.getMaxPrecision(a.precision))!==a.precision&&console.warn(`THREE.WebGLProgram.getParameters:`,a.precision,`not supported, using`,p,`instead.`);let w=y.morphAttributes.position||y.morphAttributes.normal||y.morphAttributes.color,T=w===void 0?0:w.length,E=0,D,O,k,ee;if(y.morphAttributes.position!==void 0&&(E=1),y.morphAttributes.normal!==void 0&&(E=2),y.morphAttributes.color!==void 0&&(E=3),C){let e=pl[C];D=e.vertexShader,O=e.fragmentShader}else D=a.vertexShader,O=a.fragmentShader,c.update(a),k=c.getVertexShaderID(a),ee=c.getFragmentShaderID(a);let A=e.getRenderTarget(),te=e.state.buffers.depth.getReversed(),j=_.isInstancedMesh===!0,M=_.isBatchedMesh===!0,N=!!a.map,P=!!a.matcap,ne=!!x,re=!!a.aoMap,ie=!!a.lightMap,ae=!!a.bumpMap,oe=!!a.normalMap,se=!!a.displacementMap,ce=!!a.emissiveMap,le=!!a.metalnessMap,F=!!a.roughnessMap,ue=a.anisotropy>0,de=a.clearcoat>0,fe=a.dispersion>0,pe=a.iridescence>0,me=a.sheen>0,I=a.transmission>0,he=ue&&!!a.anisotropyMap,ge=de&&!!a.clearcoatMap,_e=de&&!!a.clearcoatNormalMap,ve=de&&!!a.clearcoatRoughnessMap,L=pe&&!!a.iridescenceMap,ye=pe&&!!a.iridescenceThicknessMap,be=me&&!!a.sheenColorMap,xe=me&&!!a.sheenRoughnessMap,Se=!!a.specularMap,Ce=!!a.specularColorMap,we=!!a.specularIntensityMap,Te=I&&!!a.transmissionMap,Ee=I&&!!a.thicknessMap,et=!!a.gradientMap,tt=!!a.alphaMap,nt=a.alphaTest>0,rt=!!a.alphaHash,it=!!a.extensions,at=0;a.toneMapped&&(A===null||A.isXRRenderTarget===!0)&&(at=e.toneMapping);let ot={shaderID:C,shaderType:a.type,shaderName:a.name,vertexShader:D,fragmentShader:O,defines:a.defines,customVertexShaderID:k,customFragmentShaderID:ee,isRawShaderMaterial:a.isRawShaderMaterial===!0,glslVersion:a.glslVersion,precision:p,batching:M,batchingColor:M&&_._colorsTexture!==null,instancing:j,instancingColor:j&&_.instanceColor!==null,instancingMorph:j&&_.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:A===null?e.outputColorSpace:A.isXRRenderTarget===!0?A.texture.colorSpace:bn,alphaToCoverage:!!a.alphaToCoverage,map:N,matcap:P,envMap:ne,envMapMode:ne&&x.mapping,envMapCubeUVHeight:S,aoMap:re,lightMap:ie,bumpMap:ae,normalMap:oe,displacementMap:f&&se,emissiveMap:ce,normalMapObjectSpace:oe&&a.normalMapType===1,normalMapTangentSpace:oe&&a.normalMapType===0,metalnessMap:le,roughnessMap:F,anisotropy:ue,anisotropyMap:he,clearcoat:de,clearcoatMap:ge,clearcoatNormalMap:_e,clearcoatRoughnessMap:ve,dispersion:fe,iridescence:pe,iridescenceMap:L,iridescenceThicknessMap:ye,sheen:me,sheenColorMap:be,sheenRoughnessMap:xe,specularMap:Se,specularColorMap:Ce,specularIntensityMap:we,transmission:I,transmissionMap:Te,thicknessMap:Ee,gradientMap:et,opaque:a.transparent===!1&&a.blending===1&&a.alphaToCoverage===!1,alphaMap:tt,alphaTest:nt,alphaHash:rt,combine:a.combine,mapUv:N&&h(a.map.channel),aoMapUv:re&&h(a.aoMap.channel),lightMapUv:ie&&h(a.lightMap.channel),bumpMapUv:ae&&h(a.bumpMap.channel),normalMapUv:oe&&h(a.normalMap.channel),displacementMapUv:se&&h(a.displacementMap.channel),emissiveMapUv:ce&&h(a.emissiveMap.channel),metalnessMapUv:le&&h(a.metalnessMap.channel),roughnessMapUv:F&&h(a.roughnessMap.channel),anisotropyMapUv:he&&h(a.anisotropyMap.channel),clearcoatMapUv:ge&&h(a.clearcoatMap.channel),clearcoatNormalMapUv:_e&&h(a.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ve&&h(a.clearcoatRoughnessMap.channel),iridescenceMapUv:L&&h(a.iridescenceMap.channel),iridescenceThicknessMapUv:ye&&h(a.iridescenceThicknessMap.channel),sheenColorMapUv:be&&h(a.sheenColorMap.channel),sheenRoughnessMapUv:xe&&h(a.sheenRoughnessMap.channel),specularMapUv:Se&&h(a.specularMap.channel),specularColorMapUv:Ce&&h(a.specularColorMap.channel),specularIntensityMapUv:we&&h(a.specularIntensityMap.channel),transmissionMapUv:Te&&h(a.transmissionMap.channel),thicknessMapUv:Ee&&h(a.thicknessMap.channel),alphaMapUv:tt&&h(a.alphaMap.channel),vertexTangents:!!y.attributes.tangent&&(oe||ue),vertexColors:a.vertexColors,vertexAlphas:a.vertexColors===!0&&!!y.attributes.color&&y.attributes.color.itemSize===4,pointsUvs:_.isPoints===!0&&!!y.attributes.uv&&(N||tt),fog:!!v,useFog:a.fog===!0,fogExp2:!!v&&v.isFogExp2,flatShading:a.flatShading===!0,sizeAttenuation:a.sizeAttenuation===!0,logarithmicDepthBuffer:d,reverseDepthBuffer:te,skinning:_.isSkinnedMesh===!0,morphTargets:y.morphAttributes.position!==void 0,morphNormals:y.morphAttributes.normal!==void 0,morphColors:y.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numDirLights:s.directional.length,numPointLights:s.point.length,numSpotLights:s.spot.length,numSpotLightMaps:s.spotLightMap.length,numRectAreaLights:s.rectArea.length,numHemiLights:s.hemi.length,numDirLightShadows:s.directionalShadowMap.length,numPointLightShadows:s.pointShadowMap.length,numSpotLightShadows:s.spotShadowMap.length,numSpotLightShadowsWithMaps:s.numSpotLightShadowsWithMaps,numLightProbes:s.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:a.dithering,shadowMapEnabled:e.shadowMap.enabled&&u.length>0,shadowMapType:e.shadowMap.type,toneMapping:at,decodeVideoTexture:N&&a.map.isVideoTexture===!0&&vr.getTransfer(a.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:ce&&a.emissiveMap.isVideoTexture===!0&&vr.getTransfer(a.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:a.premultipliedAlpha,doubleSided:a.side===2,flipSided:a.side===1,useDepthPacking:a.depthPacking>=0,depthPacking:a.depthPacking||0,index0AttributeName:a.index0AttributeName,extensionClipCullDistance:it&&a.extensions.clipCullDistance===!0&&r.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(it&&a.extensions.multiDraw===!0||M)&&r.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:r.has(`KHR_parallel_shader_compile`),customProgramCacheKey:a.customProgramCacheKey()};return ot.vertexUv1s=l.has(1),ot.vertexUv2s=l.has(2),ot.vertexUv3s=l.has(3),l.clear(),ot},getProgramCacheKey:function(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(n.push(t.precision),n.push(t.outputColorSpace),n.push(t.envMapMode),n.push(t.envMapCubeUVHeight),n.push(t.mapUv),n.push(t.alphaMapUv),n.push(t.lightMapUv),n.push(t.aoMapUv),n.push(t.bumpMapUv),n.push(t.normalMapUv),n.push(t.displacementMapUv),n.push(t.emissiveMapUv),n.push(t.metalnessMapUv),n.push(t.roughnessMapUv),n.push(t.anisotropyMapUv),n.push(t.clearcoatMapUv),n.push(t.clearcoatNormalMapUv),n.push(t.clearcoatRoughnessMapUv),n.push(t.iridescenceMapUv),n.push(t.iridescenceThicknessMapUv),n.push(t.sheenColorMapUv),n.push(t.sheenRoughnessMapUv),n.push(t.specularMapUv),n.push(t.specularColorMapUv),n.push(t.specularIntensityMapUv),n.push(t.transmissionMapUv),n.push(t.thicknessMapUv),n.push(t.combine),n.push(t.fogExp2),n.push(t.sizeAttenuation),n.push(t.morphTargetsCount),n.push(t.morphAttributeCount),n.push(t.numDirLights),n.push(t.numPointLights),n.push(t.numSpotLights),n.push(t.numSpotLightMaps),n.push(t.numHemiLights),n.push(t.numRectAreaLights),n.push(t.numDirLightShadows),n.push(t.numPointLightShadows),n.push(t.numSpotLightShadows),n.push(t.numSpotLightShadowsWithMaps),n.push(t.numLightProbes),n.push(t.shadowMapType),n.push(t.toneMapping),n.push(t.numClippingPlanes),n.push(t.numClipIntersection),n.push(t.depthPacking),s.disableAll(),t.supportsVertexTextures&&s.enable(0),t.instancing&&s.enable(1),t.instancingColor&&s.enable(2),t.instancingMorph&&s.enable(3),t.matcap&&s.enable(4),t.envMap&&s.enable(5),t.normalMapObjectSpace&&s.enable(6),t.normalMapTangentSpace&&s.enable(7),t.clearcoat&&s.enable(8),t.iridescence&&s.enable(9),t.alphaTest&&s.enable(10),t.vertexColors&&s.enable(11),t.vertexAlphas&&s.enable(12),t.vertexUv1s&&s.enable(13),t.vertexUv2s&&s.enable(14),t.vertexUv3s&&s.enable(15),t.vertexTangents&&s.enable(16),t.anisotropy&&s.enable(17),t.alphaHash&&s.enable(18),t.batching&&s.enable(19),t.dispersion&&s.enable(20),t.batchingColor&&s.enable(21),n.push(s.mask),s.disableAll(),t.fog&&s.enable(0),t.useFog&&s.enable(1),t.flatShading&&s.enable(2),t.logarithmicDepthBuffer&&s.enable(3),t.reverseDepthBuffer&&s.enable(4),t.skinning&&s.enable(5),t.morphTargets&&s.enable(6),t.morphNormals&&s.enable(7),t.morphColors&&s.enable(8),t.premultipliedAlpha&&s.enable(9),t.shadowMapEnabled&&s.enable(10),t.doubleSided&&s.enable(11),t.flipSided&&s.enable(12),t.useDepthPacking&&s.enable(13),t.dithering&&s.enable(14),t.transmission&&s.enable(15),t.sheen&&s.enable(16),t.opaque&&s.enable(17),t.pointsUvs&&s.enable(18),t.decodeVideoTexture&&s.enable(19),t.decodeVideoTextureEmissive&&s.enable(20),t.alphaToCoverage&&s.enable(21),n.push(s.mask),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()},getUniforms:function(e){let t=m[e.type],n;if(t){let e=pl[t];n=gc.clone(e.uniforms)}else n=e.uniforms;return n},acquireProgram:function(t,n){let r;for(let e=0,t=u.length;e<t;e++){let t=u[e];if(t.cacheKey===n){r=t,++r.usedTimes;break}}return r===void 0&&(r=new yp(e,n,t,a),u.push(r)),r},releaseProgram:function(e){if(--e.usedTimes===0){let t=u.indexOf(e);u[t]=u[u.length-1],u.pop(),e.destroy()}},releaseShaderCache:function(e){c.remove(e)},programs:u,dispose:function(){c.dispose()}}}function wp(){let e=new WeakMap;return{has:function(t){return e.has(t)},get:function(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n},remove:function(t){e.delete(t)},update:function(t,n,r){e.get(t)[n]=r},dispose:function(){e=new WeakMap}}}function Tp(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.z===t.z?e.id-t.id:e.z-t.z:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function Ep(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function em(){let e=[],t=0,n=[],r=[],i=[];function a(n,r,i,a,o,s){let c=e[t];return c===void 0?(c={id:n.id,object:n,geometry:r,material:i,groupOrder:a,renderOrder:n.renderOrder,z:o,group:s},e[t]=c):(c.id=n.id,c.object=n,c.geometry=r,c.material=i,c.groupOrder=a,c.renderOrder=n.renderOrder,c.z=o,c.group=s),t++,c}return{opaque:n,transmissive:r,transparent:i,init:function(){t=0,n.length=0,r.length=0,i.length=0},push:function(e,t,o,s,c,l){let u=a(e,t,o,s,c,l);o.transmission>0?r.push(u):o.transparent===!0?i.push(u):n.push(u)},unshift:function(e,t,o,s,c,l){let u=a(e,t,o,s,c,l);o.transmission>0?r.unshift(u):o.transparent===!0?i.unshift(u):n.unshift(u)},finish:function(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}},sort:function(e,t){n.length>1&&n.sort(e||Tp),r.length>1&&r.sort(t||Ep),i.length>1&&i.sort(t||Ep)}}}function tm(){let e=new WeakMap;return{get:function(t,n){let r=e.get(t),i;return r===void 0?(i=new em,e.set(t,[i])):n>=r.length?(i=new em,r.push(i)):i=r[n],i},dispose:function(){e=new WeakMap}}}function nm(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`DirectionalLight`:n={direction:new z,color:new B};break;case`SpotLight`:n={position:new z,direction:new z,color:new B,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new z,color:new B,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new z,skyColor:new B,groundColor:new B};break;case`RectAreaLight`:n={color:new B,position:new z,halfWidth:new z,halfHeight:new z}}return e[t.id]=n,n}}}var rm=0;function im(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function am(e){let t=new nm,n=function(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new R};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new R,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}(),r={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new z);let i=new z,a=new ma,o=new ma;return{setup:function(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0;i.sort(im);for(let e=0,y=i.length;e<y;e++){let y=i[e],b=y.color,x=y.intensity,S=y.distance,C=y.shadow&&y.shadow.map?y.shadow.map.texture:null;if(y.isAmbientLight)a+=b.r*x,o+=b.g*x,s+=b.b*x;else if(y.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(y.sh.coefficients[e],x);v++}else if(y.isDirectionalLight){let e=t.get(y);if(e.color.copy(y.color).multiplyScalar(y.intensity),y.castShadow){let e=y.shadow,t=n.get(y);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[c]=t,r.directionalShadowMap[c]=C,r.directionalShadowMatrix[c]=y.shadow.matrix,p++}r.directional[c]=e,c++}else if(y.isSpotLight){let e=t.get(y);e.position.setFromMatrixPosition(y.matrixWorld),e.color.copy(b).multiplyScalar(x),e.distance=S,e.coneCos=Math.cos(y.angle),e.penumbraCos=Math.cos(y.angle*(1-y.penumbra)),e.decay=y.decay,r.spot[u]=e;let i=y.shadow;if(y.map&&(r.spotLightMap[g]=y.map,g++,i.updateMatrices(y),y.castShadow&&_++),r.spotLightMatrix[u]=i.matrix,y.castShadow){let e=n.get(y);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[u]=e,r.spotShadowMap[u]=C,h++}u++}else if(y.isRectAreaLight){let e=t.get(y);e.color.copy(b).multiplyScalar(x),e.halfWidth.set(y.width*.5,0,0),e.halfHeight.set(0,y.height*.5,0),r.rectArea[d]=e,d++}else if(y.isPointLight){let e=t.get(y);if(e.color.copy(y.color).multiplyScalar(y.intensity),e.distance=y.distance,e.decay=y.decay,y.castShadow){let e=y.shadow,t=n.get(y);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[l]=t,r.pointShadowMap[l]=C,r.pointShadowMatrix[l]=y.shadow.matrix,m++}r.point[l]=e,l++}else if(y.isHemisphereLight){let e=t.get(y);e.skyColor.copy(y.color).multiplyScalar(x),e.groundColor.copy(y.groundColor).multiplyScalar(x),r.hemi[f]=e,f++}}d>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=U.LTC_FLOAT_1,r.rectAreaLTC2=U.LTC_FLOAT_2):(r.rectAreaLTC1=U.LTC_HALF_1,r.rectAreaLTC2=U.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let y=r.hash;(y.directionalLength!==c||y.pointLength!==l||y.spotLength!==u||y.rectAreaLength!==d||y.hemiLength!==f||y.numDirectionalShadows!==p||y.numPointShadows!==m||y.numSpotShadows!==h||y.numSpotMaps!==g||y.numLightProbes!==v)&&(r.directional.length=c,r.spot.length=u,r.rectArea.length=d,r.point.length=l,r.hemi.length=f,r.directionalShadow.length=p,r.directionalShadowMap.length=p,r.pointShadow.length=m,r.pointShadowMap.length=m,r.spotShadow.length=h,r.spotShadowMap.length=h,r.directionalShadowMatrix.length=p,r.pointShadowMatrix.length=m,r.spotLightMatrix.length=h+g-_,r.spotLightMap.length=g,r.numSpotLightShadowsWithMaps=_,r.numLightProbes=v,y.directionalLength=c,y.pointLength=l,y.spotLength=u,y.rectAreaLength=d,y.hemiLength=f,y.numDirectionalShadows=p,y.numPointShadows=m,y.numSpotShadows=h,y.numSpotMaps=g,y.numLightProbes=v,r.version=rm++)},setupView:function(e,t){let n=0,s=0,c=0,l=0,u=0,d=t.matrixWorldInverse;for(let t=0,f=e.length;t<f;t++){let f=e[t];if(f.isDirectionalLight){let e=r.directional[n];e.direction.setFromMatrixPosition(f.matrixWorld),i.setFromMatrixPosition(f.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(d),n++}else if(f.isSpotLight){let e=r.spot[c];e.position.setFromMatrixPosition(f.matrixWorld),e.position.applyMatrix4(d),e.direction.setFromMatrixPosition(f.matrixWorld),i.setFromMatrixPosition(f.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(d),c++}else if(f.isRectAreaLight){let e=r.rectArea[l];e.position.setFromMatrixPosition(f.matrixWorld),e.position.applyMatrix4(d),o.identity(),a.copy(f.matrixWorld),a.premultiply(d),o.extractRotation(a),e.halfWidth.set(f.width*.5,0,0),e.halfHeight.set(0,f.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),l++}else if(f.isPointLight){let e=r.point[s];e.position.setFromMatrixPosition(f.matrixWorld),e.position.applyMatrix4(d),s++}else if(f.isHemisphereLight){let e=r.hemi[u];e.direction.setFromMatrixPosition(f.matrixWorld),e.direction.transformDirection(d),u++}}},state:r}}function om(e){let t=new am(e),n=[],r=[],i={lightsArray:n,shadowsArray:r,camera:null,lights:t,transmissionRenderTarget:{}};return{init:function(e){i.camera=e,n.length=0,r.length=0},state:i,setupLights:function(){t.setup(n)},setupLightsView:function(e){t.setupView(n,e)},pushLight:function(e){n.push(e)},pushShadow:function(e){r.push(e)}}}function sm(e){let t=new WeakMap;return{get:function(n,r=0){let i=t.get(n),a;return i===void 0?(a=new om(e),t.set(n,[a])):r>=i.length?(a=new om(e),i.push(a)):a=i[r],a},dispose:function(){t=new WeakMap}}}var cm=class extends ls{static get type(){return`MeshDepthMaterial`}constructor(e){super(),this.isMeshDepthMaterial=!0,this.depthPacking=_n,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},lm=class extends ls{static get type(){return`MeshDistanceMaterial`}constructor(e){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}},um=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,dm=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function fm(e,t,n){let r=new ll,i=new R,a=new R,o=new oi,s=new cm({depthPacking:vn}),c=new lm,l={},u=n.maxTextureSize,d={0:1,1:0,2:2},f=new yc({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new R},radius:{value:4}},vertexShader:um,fragmentShader:dm}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let m=new Es;m.setAttribute(`position`,new hs(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let h=new V(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let _=this.type;this.render=function(t,n,s){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||t.length===0)return;let c=e.getRenderTarget(),l=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let p=_!==3&&this.type===3,m=_===3&&this.type!==3;for(let c=0,l=t.length;c<l;c++){let l=t[c],d=l.shadow;if(d===void 0){console.warn(`THREE.WebGLShadowMap:`,l,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;i.copy(d.mapSize);let h=d.getFrameExtents();if(i.multiply(h),a.copy(d.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/h.x),i.x=a.x*h.x,d.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/h.y),i.y=a.y*h.y,d.mapSize.y=a.y)),d.map===null||p===!0||m===!0){let e=this.type===3?{}:{minFilter:ae,magFilter:ae};d.map!==null&&d.map.dispose(),d.map=new ci(i.x,i.y,e),d.map.texture.name=l.name+`.shadowMap`,d.camera.updateProjectionMatrix()}e.setRenderTarget(d.map),e.clear();let g=d.getViewportCount();for(let e=0;e<g;e++){let t=d.getViewport(e);o.set(a.x*t.x,a.y*t.y,a.x*t.z,a.y*t.w),f.viewport(o),d.updateMatrices(l,e),r=d.getFrustum(),b(n,s,d.camera,l,this.type)}d.isPointLightShadow!==!0&&this.type===3&&v(d,s),d.needsUpdate=!1}_=this.type,g.needsUpdate=!1,e.setRenderTarget(c,l,d)};function v(n,r){let a=t.update(h);f.defines.VSM_SAMPLES!==n.blurSamples&&(f.defines.VSM_SAMPLES=n.blurSamples,p.defines.VSM_SAMPLES=n.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),n.mapPass===null&&(n.mapPass=new ci(i.x,i.y)),f.uniforms.shadow_pass.value=n.map.texture,f.uniforms.resolution.value=n.mapSize,f.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,f,h,null),p.uniforms.shadow_pass.value=n.mapPass.texture,p.uniforms.resolution.value=n.mapSize,p.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,p,h,null)}function y(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,x)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?d[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function b(n,i,a,o,s){if(n.visible===!1)return;if(n.layers.test(i.layers)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&s===3)&&(!n.frustumCulled||r.intersectsObject(n))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),c=n.material;if(Array.isArray(c)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=c[u.materialIndex];if(d&&d.visible){let t=y(n,d,o,s);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(c.visible){let t=y(n,c,o,s);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let c=n.children;for(let e=0,t=c.length;e<t;e++)b(c[e],i,a,o,s)}function x(e){e.target.removeEventListener(`dispose`,x);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}var pm={0:1,2:6,4:7,3:5,1:0,6:2,7:4,5:3};function mm(e,t){let n=new function(){let t=!1,n=new oi,r=null,i=new oi(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}},r=new function(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let e=t.get(`EXT_clip_control`);r?e.clipControlEXT(e.LOWER_LEFT_EXT,e.ZERO_TO_ONE_EXT):e.clipControlEXT(e.LOWER_LEFT_EXT,e.NEGATIVE_ONE_TO_ONE_EXT);let n=o;o=null,this.setClear(n)}r=e},getReversed:function(){return r},setTest:function(t){t?ae(e.DEPTH_TEST):oe(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=pm[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(r&&(t=1-t),e.clearDepth(t),o=t)},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}},i=new function(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?ae(e.STENCIL_TEST):oe(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}},a=new WeakMap,o=new WeakMap,s={},c={},l=new WeakMap,u=[],d=null,f=!1,p=null,m=null,h=null,g=null,_=null,v=null,y=null,b=new B(0,0,0),x=0,S=!1,C=null,w=null,T=null,E=null,D=null,O=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),k=!1,ee=0,A=e.getParameter(e.VERSION);A.indexOf(`WebGL`)===-1?A.indexOf(`OpenGL ES`)!==-1&&(ee=parseFloat(/^OpenGL ES (\d)/.exec(A)[1]),k=ee>=2):(ee=parseFloat(/^WebGL (\d)/.exec(A)[1]),k=ee>=1);let te=null,j={},M=e.getParameter(e.SCISSOR_BOX),N=e.getParameter(e.VIEWPORT),P=new oi().fromArray(M),ne=new oi().fromArray(N);function re(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let ie={};ie[e.TEXTURE_2D]=re(e.TEXTURE_2D,e.TEXTURE_2D,1),ie[e.TEXTURE_CUBE_MAP]=re(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),ie[e.TEXTURE_2D_ARRAY]=re(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),ie[e.TEXTURE_3D]=re(e.TEXTURE_3D,e.TEXTURE_3D,1,1),n.setClear(0,0,0,1),r.setClear(1),i.setClear(0),ae(e.DEPTH_TEST),r.setFunc(3),F(!1),ue(1),ae(e.CULL_FACE),le(0);function ae(t){s[t]!==!0&&(e.enable(t),s[t]=!0)}function oe(t){s[t]!==!1&&(e.disable(t),s[t]=!1)}let se={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};se[103]=e.MIN,se[104]=e.MAX;let ce={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function le(t,n,r,i,a,o,s,c,l,u){if(t===0)f===!0&&(oe(e.BLEND),f=!1);else if(f===!1&&(ae(e.BLEND),f=!0),t!==5){if(t!==p||u!==S){if((m!==100||_!==100)&&(e.blendEquation(e.FUNC_ADD),m=100,_=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.ZERO,e.SRC_COLOR,e.ZERO,e.SRC_ALPHA);break;default:console.error(`THREE.WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.SRC_ALPHA,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFunc(e.ZERO,e.SRC_COLOR);break;default:console.error(`THREE.WebGLState: Invalid blending: `,t)}h=null,g=null,v=null,y=null,b.set(0,0,0),x=0,p=t,S=u}}else a||=n,o||=r,s||=i,(n!==m||a!==_)&&(e.blendEquationSeparate(se[n],se[a]),m=n,_=a),(r!==h||i!==g||o!==v||s!==y)&&(e.blendFuncSeparate(ce[r],ce[i],ce[o],ce[s]),h=r,g=i,v=o,y=s),(c.equals(b)===!1||l!==x)&&(e.blendColor(c.r,c.g,c.b,l),b.copy(c),x=l),p=t,S=!1}function F(t){C!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),C=t)}function ue(t){t===0?oe(e.CULL_FACE):(ae(e.CULL_FACE),t!==w&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),w=t}function de(t,n,r){t?(ae(e.POLYGON_OFFSET_FILL),(E!==n||D!==r)&&(e.polygonOffset(n,r),E=n,D=r)):oe(e.POLYGON_OFFSET_FILL)}return{buffers:{color:n,depth:r,stencil:i},enable:ae,disable:oe,bindFramebuffer:function(t,n){return c[t]!==n&&(e.bindFramebuffer(t,n),c[t]=n,t===e.DRAW_FRAMEBUFFER&&(c[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(c[e.DRAW_FRAMEBUFFER]=n),!0)},drawBuffers:function(t,n){let r=u,i=!1;if(t){(r=l.get(n))===void 0&&(r=[],l.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)},useProgram:function(t){return d!==t&&(e.useProgram(t),d=t,!0)},setBlending:le,setMaterial:function(t,a){t.side===2?oe(e.CULL_FACE):ae(e.CULL_FACE);let o=t.side===1;a&&(o=!o),F(o),t.blending===1&&t.transparent===!1?le(0):le(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),r.setFunc(t.depthFunc),r.setTest(t.depthTest),r.setMask(t.depthWrite),n.setMask(t.colorWrite);let s=t.stencilWrite;i.setTest(s),s&&(i.setMask(t.stencilWriteMask),i.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),i.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),de(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?ae(e.SAMPLE_ALPHA_TO_COVERAGE):oe(e.SAMPLE_ALPHA_TO_COVERAGE)},setFlipSided:F,setCullFace:ue,setLineWidth:function(t){t!==T&&(k&&e.lineWidth(t),T=t)},setPolygonOffset:de,setScissorTest:function(t){t?ae(e.SCISSOR_TEST):oe(e.SCISSOR_TEST)},activeTexture:function(t){t===void 0&&(t=e.TEXTURE0+O-1),te!==t&&(e.activeTexture(t),te=t)},bindTexture:function(t,n,r){r===void 0&&(r=te===null?e.TEXTURE0+O-1:te);let i=j[r];i===void 0&&(i={type:void 0,texture:void 0},j[r]=i),(i.type!==t||i.texture!==n)&&(te!==r&&(e.activeTexture(r),te=r),e.bindTexture(t,n||ie[t]),i.type=t,i.texture=n)},unbindTexture:function(){let t=j[te];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)},compressedTexImage2D:function(){try{e.compressedTexImage2D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},compressedTexImage3D:function(){try{e.compressedTexImage3D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},texImage2D:function(){try{e.texImage2D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},texImage3D:function(){try{e.texImage3D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},updateUBOMapping:function(t,n){let r=o.get(n);r===void 0&&(r=new WeakMap,o.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),r.set(t,i))},uniformBlockBinding:function(t,n){let r=o.get(n).get(t);a.get(n)!==r&&(e.uniformBlockBinding(n,r,t.__bindingPointIndex),a.set(n,r))},texStorage2D:function(){try{e.texStorage2D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},texStorage3D:function(){try{e.texStorage3D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},texSubImage2D:function(){try{e.texSubImage2D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},texSubImage3D:function(){try{e.texSubImage3D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},compressedTexSubImage2D:function(){try{e.compressedTexSubImage2D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},compressedTexSubImage3D:function(){try{e.compressedTexSubImage3D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}},scissor:function(t){P.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),P.copy(t))},viewport:function(t){ne.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),ne.copy(t))},reset:function(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),r.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),s={},te=null,j={},c={},l=new WeakMap,u=[],d=null,f=!1,p=null,m=null,h=null,g=null,_=null,v=null,y=null,b=new B(0,0,0),x=0,S=!1,C=null,w=null,T=null,E=null,D=null,P.set(0,0,e.canvas.width,e.canvas.height),ne.set(0,0,e.canvas.width,e.canvas.height),n.reset(),r.reset(),i.reset()}}}function hm(e,t,n,r){let i=function(e){switch(e){case ue:case de:return{byteLength:1,components:1};case pe:case fe:case ge:return{byteLength:2,components:1};case _e:case ve:return{byteLength:2,components:4};case I:case me:case he:return{byteLength:4,components:1};case ye:return{byteLength:4,components:3}}throw Error(`Unknown texture type ${e}.`)}(r);switch(n){case be:case Ce:return e*t;case we:return e*t*2;case et:case tt:return e*t/i.components*i.byteLength;case nt:case rt:return e*t*2/i.components*i.byteLength;case xe:return e*t*3/i.components*i.byteLength;case Se:case it:return e*t*4/i.components*i.byteLength;case at:case ot:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case st:case ct:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case ut:case ft:return Math.max(e,16)*Math.max(t,8)/4;case lt:case dt:return Math.max(e,8)*Math.max(t,8)/2;case pt:case mt:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case ht:case gt:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case _t:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case vt:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case yt:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case bt:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case xt:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case St:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case Ct:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case wt:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case Tt:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case Et:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case en:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case tn:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case nn:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case rn:case an:case on:return Math.ceil(e/4)*Math.ceil(t/4)*16;case sn:case cn:return Math.ceil(e/4)*Math.ceil(t/4)*8;case ln:case un:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}function gm(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,c=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),l=new R,u=new WeakMap,d,f=new WeakMap,p=!1;try{p=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function m(e,t){return p?new OffscreenCanvas(e,t):hr(`canvas`)}function h(e,t,n){let r=1,i=me(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);d===void 0&&(d=m(n,a));let o=t?m(n,a):d;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),console.warn(`THREE.WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&console.warn(`THREE.WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function g(e){return e.generateMipmaps}function _(t){e.generateMipmap(t)}function v(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function y(n,r,i,a,o=!1){if(n!==null){if(e[n]!==void 0)return e[n];console.warn(`THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let s=r;if(r===e.RED&&(i===e.FLOAT&&(s=e.R32F),i===e.HALF_FLOAT&&(s=e.R16F),i===e.UNSIGNED_BYTE&&(s=e.R8)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(s=e.R8UI),i===e.UNSIGNED_SHORT&&(s=e.R16UI),i===e.UNSIGNED_INT&&(s=e.R32UI),i===e.BYTE&&(s=e.R8I),i===e.SHORT&&(s=e.R16I),i===e.INT&&(s=e.R32I)),r===e.RG&&(i===e.FLOAT&&(s=e.RG32F),i===e.HALF_FLOAT&&(s=e.RG16F),i===e.UNSIGNED_BYTE&&(s=e.RG8)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(s=e.RG8UI),i===e.UNSIGNED_SHORT&&(s=e.RG16UI),i===e.UNSIGNED_INT&&(s=e.RG32UI),i===e.BYTE&&(s=e.RG8I),i===e.SHORT&&(s=e.RG16I),i===e.INT&&(s=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(s=e.RGB8UI),i===e.UNSIGNED_SHORT&&(s=e.RGB16UI),i===e.UNSIGNED_INT&&(s=e.RGB32UI),i===e.BYTE&&(s=e.RGB8I),i===e.SHORT&&(s=e.RGB16I),i===e.INT&&(s=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(s=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(s=e.RGBA16UI),i===e.UNSIGNED_INT&&(s=e.RGBA32UI),i===e.BYTE&&(s=e.RGBA8I),i===e.SHORT&&(s=e.RGBA16I),i===e.INT&&(s=e.RGBA32I)),r===e.RGB&&i===e.UNSIGNED_INT_5_9_9_9_REV&&(s=e.RGB9_E5),r===e.RGBA){let t=o?xn:vr.getTransfer(a);i===e.FLOAT&&(s=e.RGBA32F),i===e.HALF_FLOAT&&(s=e.RGBA16F),i===e.UNSIGNED_BYTE&&(s=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT_4_4_4_4&&(s=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(s=e.RGB5_A1)}return(s===e.R16F||s===e.R32F||s===e.RG16F||s===e.RG32F||s===e.RGBA16F||s===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),s}function b(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,console.warn(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function x(e,t){return g(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps!==void 0&&e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function S(e){let t=e.target;t.removeEventListener(`dispose`,S),function(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=f.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&w(e),Object.keys(i).length===0&&f.delete(n)}r.remove(e)}(t),t.isVideoTexture&&u.delete(t)}function C(t){let n=t.target;n.removeEventListener(`dispose`,C),function(t){let n=r.get(t);if(t.depthTexture&&(t.depthTexture.dispose(),r.remove(t.depthTexture)),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let i=t.textures;for(let t=0,n=i.length;t<n;t++){let n=r.get(i[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(i[t])}r.remove(t)}(n)}function w(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=f.get(i);delete a[n.__cacheKey],o.memory.textures--}let T=0;function E(t,i){let a=r.get(t);if(t.isVideoTexture&&function(e){let t=o.render.frame;u.get(e)!==t&&(u.set(e,t),e.update())}(t),t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)console.warn(`THREE.WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)console.warn(`THREE.WebGLRenderer: Texture marked for update but image is incomplete`);else{te(a,t,i);return}}n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}let D={[ne]:e.REPEAT,[re]:e.CLAMP_TO_EDGE,[ie]:e.MIRRORED_REPEAT},O={[ae]:e.NEAREST,[oe]:e.NEAREST_MIPMAP_NEAREST,[se]:e.NEAREST_MIPMAP_LINEAR,[ce]:e.LINEAR,[le]:e.LINEAR_MIPMAP_NEAREST,[F]:e.LINEAR_MIPMAP_LINEAR},k={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function ee(n,a){if(a.type===1015&&t.has(`OES_texture_float_linear`)===!1&&(a.magFilter===1006||a.magFilter===1007||a.magFilter===1005||a.magFilter===1008||a.minFilter===1006||a.minFilter===1007||a.minFilter===1005||a.minFilter===1008)&&console.warn(`THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),e.texParameteri(n,e.TEXTURE_WRAP_S,D[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,D[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,D[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,O[a.magFilter]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,O[a.minFilter]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,k[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function A(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,S));let i=n.source,a=f.get(i);a===void 0&&(a={},f.set(i,a));let s=function(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&w(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function te(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=A(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let d=r.get(u);if(u.version!==d.__version||l===!0){n.activeTexture(e.TEXTURE0+s);let t=vr.getPrimaries(vr.workingColorSpace),r=o.colorSpace===``?null:vr.getPrimaries(o.colorSpace),f=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),e.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,f);let p=h(o.image,!1,i.maxTextureSize);p=pe(o,p);let m=a.convert(o.format,o.colorSpace),v=a.convert(o.type),S=y(o.internalFormat,m,v,o.colorSpace,o.isVideoTexture);ee(c,o);let C,w=o.mipmaps,T=o.isVideoTexture!==!0,E=d.__version===void 0||l===!0,D=u.dataReady,O=x(o,p);if(o.isDepthTexture)S=b(o.format===Ee,o.type),E&&(T?n.texStorage2D(e.TEXTURE_2D,1,S,p.width,p.height):n.texImage2D(e.TEXTURE_2D,0,S,p.width,p.height,0,m,v,null));else if(o.isDataTexture){if(w.length>0){T&&E&&n.texStorage2D(e.TEXTURE_2D,O,S,w[0].width,w[0].height);for(let t=0,r=w.length;t<r;t++)C=w[t],T?D&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,C.width,C.height,m,v,C.data):n.texImage2D(e.TEXTURE_2D,t,S,C.width,C.height,0,m,v,C.data);o.generateMipmaps=!1}else T?(E&&n.texStorage2D(e.TEXTURE_2D,O,S,p.width,p.height),D&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,p.width,p.height,m,v,p.data)):n.texImage2D(e.TEXTURE_2D,0,S,p.width,p.height,0,m,v,p.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){T&&E&&n.texStorage3D(e.TEXTURE_2D_ARRAY,O,S,w[0].width,w[0].height,p.depth);for(let t=0,r=w.length;t<r;t++)if(C=w[t],o.format!==1023){if(m!==null){if(T){if(D){if(o.layerUpdates.size>0){let r=hm(C.width,C.height,o.format,o.type);for(let i of o.layerUpdates){let a=C.data.subarray(i*r/C.data.BYTES_PER_ELEMENT,(i+1)*r/C.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,i,C.width,C.height,1,m,a)}o.clearLayerUpdates()}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,C.width,C.height,p.depth,m,C.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,t,S,C.width,C.height,p.depth,0,C.data,0,0)}else console.warn(`THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else T?D&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,C.width,C.height,p.depth,m,v,C.data):n.texImage3D(e.TEXTURE_2D_ARRAY,t,S,C.width,C.height,p.depth,0,m,v,C.data)}else{T&&E&&n.texStorage2D(e.TEXTURE_2D,O,S,w[0].width,w[0].height);for(let t=0,r=w.length;t<r;t++)C=w[t],o.format===1023?T?D&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,C.width,C.height,m,v,C.data):n.texImage2D(e.TEXTURE_2D,t,S,C.width,C.height,0,m,v,C.data):m===null?console.warn(`THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):T?D&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,C.width,C.height,m,C.data):n.compressedTexImage2D(e.TEXTURE_2D,t,S,C.width,C.height,0,C.data)}}else if(o.isDataArrayTexture){if(T){if(E&&n.texStorage3D(e.TEXTURE_2D_ARRAY,O,S,p.width,p.height,p.depth),D){if(o.layerUpdates.size>0){let t=hm(p.width,p.height,o.format,o.type);for(let r of o.layerUpdates){let i=p.data.subarray(r*t/p.data.BYTES_PER_ELEMENT,(r+1)*t/p.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,r,p.width,p.height,1,m,v,i)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,p.width,p.height,p.depth,m,v,p.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,S,p.width,p.height,p.depth,0,m,v,p.data)}else if(o.isData3DTexture)T?(E&&n.texStorage3D(e.TEXTURE_3D,O,S,p.width,p.height,p.depth),D&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,p.width,p.height,p.depth,m,v,p.data)):n.texImage3D(e.TEXTURE_3D,0,S,p.width,p.height,p.depth,0,m,v,p.data);else if(o.isFramebufferTexture){if(E){if(T)n.texStorage2D(e.TEXTURE_2D,O,S,p.width,p.height);else{let t=p.width,r=p.height;for(let i=0;i<O;i++)n.texImage2D(e.TEXTURE_2D,i,S,t,r,0,m,v,null),t>>=1,r>>=1}}}else if(w.length>0){if(T&&E){let t=me(w[0]);n.texStorage2D(e.TEXTURE_2D,O,S,t.width,t.height)}for(let t=0,r=w.length;t<r;t++)C=w[t],T?D&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,m,v,C):n.texImage2D(e.TEXTURE_2D,t,S,m,v,C);o.generateMipmaps=!1}else if(T){if(E){let t=me(p);n.texStorage2D(e.TEXTURE_2D,O,S,t.width,t.height)}D&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,m,v,p)}else n.texImage2D(e.TEXTURE_2D,0,S,m,v,p);g(o)&&_(c),d.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function j(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=y(o.internalFormat,d,f,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),fe(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,de(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function M(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=b(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,l=de(n);fe(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,l,o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,l,o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=y(o.internalFormat,c,l,o.colorSpace),d=de(n);r&&fe(n)===!1?e.renderbufferStorageMultisample(e.RENDERBUFFER,d,u,n.width,n.height):fe(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,d,u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function N(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)throw Error(`target.depthTexture not supported in Cube render targets`);{let a=i.__webglFramebuffer;if(t&&t.isWebGLCubeRenderTarget)throw Error(`Depth Texture with cube render targets is not supported`);if(n.bindFramebuffer(e.FRAMEBUFFER,a),!(t.depthTexture&&t.depthTexture.isDepthTexture))throw Error(`renderTarget.depthTexture must be an instance of THREE.DepthTexture`);let o=r.get(t.depthTexture);o.__renderTarget=t,o.__webglTexture&&t.depthTexture.image.width===t.width&&t.depthTexture.image.height===t.height||(t.depthTexture.image.width=t.width,t.depthTexture.image.height=t.height,t.depthTexture.needsUpdate=!0),E(t.depthTexture,0);let c=o.__webglTexture,l=de(t);if(t.depthTexture.format===1026)fe(t)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,c,0,l):e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,c,0);else if(t.depthTexture.format===1027)fe(t)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,e.DEPTH_STENCIL_ATTACHMENT,e.TEXTURE_2D,c,0,l):e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_STENCIL_ATTACHMENT,e.TEXTURE_2D,c,0);else throw Error(`Unknown depthTexture format`)}}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),M(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),M(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}n.bindFramebuffer(e.FRAMEBUFFER,null)}let P=[],ue=[];function de(e){return Math.min(i.maxSamples,e.samples)}function fe(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function pe(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(vr.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&console.warn(`THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):console.error(`THREE.WebGLTextures: Unsupported texture color space:`,n)),t}function me(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(l.width=e.naturalWidth||e.width,l.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(l.width=e.displayWidth,l.height=e.displayHeight):(l.width=e.width,l.height=e.height),l}this.allocateTextureUnit=function(){let e=T;return e>=i.maxTextures&&console.warn(`THREE.WebGLTextures: Trying to use `+e+` texture units while this GPU supports only `+i.maxTextures),T+=1,e},this.resetTextureUnits=function(){T=0},this.setTexture2D=E,this.setTexture2DArray=function(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?te(a,t,i):n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i)},this.setTexture3D=function(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?te(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)},this.setTextureCube=function(t,o){let s=r.get(t);t.version>0&&s.__version!==t.version?function(t,o,s){if(o.image.length!==6)return;let c=A(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=vr.getPrimaries(vr.workingColorSpace),r=o.colorSpace===``?null:vr.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),e.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=h(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=pe(o,m[e]);let v=m[0],b=a.convert(o.format,o.colorSpace),S=a.convert(o.type),C=y(o.internalFormat,b,S,o.colorSpace),w=o.isVideoTexture!==!0,T=u.__version===void 0||c===!0,E=l.dataReady,D=x(o,v),O;if(ee(e.TEXTURE_CUBE_MAP,o),f){w&&T&&n.texStorage2D(e.TEXTURE_CUBE_MAP,D,C,v.width,v.height);for(let t=0;t<6;t++){O=m[t].mipmaps;for(let r=0;r<O.length;r++){let i=O[r];o.format===1023?w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,b,S,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,C,i.width,i.height,0,b,S,i.data):b===null?console.warn(`THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):w?E&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,b,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,C,i.width,i.height,0,i.data)}}}else{if(O=o.mipmaps,w&&T){O.length>0&&D++;let t=me(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,D,C,t.width,t.height)}for(let t=0;t<6;t++)if(p){w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,b,S,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,C,m[t].width,m[t].height,0,b,S,m[t].data);for(let r=0;r<O.length;r++){let i=O[r].image[t].image;w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,b,S,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,C,i.width,i.height,0,b,S,i.data)}}else{w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,b,S,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,C,b,S,m[t]);for(let r=0;r<O.length;r++){let i=O[r];w?E&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,b,S,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,C,b,S,i.image[t])}}}g(o)&&_(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}(s,t,o):n.bindTexture(e.TEXTURE_CUBE_MAP,s.__webglTexture,e.TEXTURE0+o)},this.rebindTextures=function(t,n,i){let a=r.get(t);n!==void 0&&j(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&N(t)},this.setupRenderTarget=function(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,C);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps&&i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps&&i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&fe(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=y(r.internalFormat,i,o,r.colorSpace,t.isXRRenderTarget===!0),u=de(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),M(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),ee(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps&&i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)j(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else j(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);g(i)&&_(e.TEXTURE_CUBE_MAP),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a);n.bindTexture(e.TEXTURE_2D,o.__webglTexture),ee(e.TEXTURE_2D,a),j(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,e.TEXTURE_2D,0),g(a)&&_(e.TEXTURE_2D)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),ee(r,i),i.mipmaps&&i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)j(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else j(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);g(i)&&_(r),n.unbindTexture()}t.depthBuffer&&N(t)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(g(a)){let t=v(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),_(t),n.unbindTexture()}}},this.updateMultisampleRenderTarget=function(t){if(t.samples>0){if(fe(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,l=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),c===!0&&(P.length=0,ue.length=0,P.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.resolveDepthBuffer===!1&&(P.push(l),ue.push(l),e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,ue)),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,P))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.resolveDepthBuffer===!1&&c){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=N,this.setupFrameBufferTexture=j,this.useMultisampledRTT=fe}function _m(e,t){return{convert:function(n,r=``){let i,a=vr.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1024)return e.LUMINANCE;if(n===1025)return e.LUMINANCE_ALPHA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if((i=t.get(`WEBGL_compressed_texture_s3tc_srgb`))!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if((i=t.get(`WEBGL_compressed_texture_s3tc`))!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if((i=t.get(`WEBGL_compressed_texture_pvrtc`))!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496){if((i=t.get(`WEBGL_compressed_texture_etc`))!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if((i=t.get(`WEBGL_compressed_texture_astc`))!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if((i=t.get(`EXT_texture_compression_bptc`))!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if((i=t.get(`EXT_texture_compression_rgtc`))!==null){if(n===36492)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}}}var vm=class extends wc{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e}},ym=class extends ho{constructor(){super(),this.isGroup=!0,this.type=`Group`}},bm={type:`move`},xm=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ym,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ym,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new z,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new z),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ym,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new z,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new z),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.rotation,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n))!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.rotation,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1);o!==null&&((r=t.getPose(e.targetRaySpace,n))===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(bm)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new ym;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},Sm=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Cm=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,wm=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t,n){if(this.texture===null){let r=new ai,i=e.properties.get(r);i.__webglTexture=t.texture,(t.depthNear!=n.depthNear||t.depthFar!=n.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=r}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new yc({vertexShader:Sm,fragmentShader:Cm,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new V(new fl(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Tm=class extends er{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,d=null,f=null,p=null,m=new wm,h=t.getContextAttributes(),g=null,_=null,v=[],y=[],b=new R,x=null,S=new wc;S.viewport=new oi;let C=new wc;C.viewport=new oi;let w=[S,C],T=new vm,E=null,D=null;function O(e){let t=y.indexOf(e.inputSource);if(t===-1)return;let n=v[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function k(){r.removeEventListener(`select`,O),r.removeEventListener(`selectstart`,O),r.removeEventListener(`selectend`,O),r.removeEventListener(`squeeze`,O),r.removeEventListener(`squeezestart`,O),r.removeEventListener(`squeezeend`,O),r.removeEventListener(`end`,k),r.removeEventListener(`inputsourceschange`,ee);for(let e=0;e<v.length;e++){let t=y[e];t!==null&&(y[e]=null,v[e].disconnect(t))}E=null,D=null,m.reset(),e.setRenderTarget(g),f=null,d=null,u=null,r=null,_=null,N.stop(),n.isPresenting=!1,e.setPixelRatio(x),e.setSize(b.width,b.height,!1),n.dispatchEvent({type:`sessionend`})}this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=v[e];return t===void 0&&(t=new xm,v[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=v[e];return t===void 0&&(t=new xm,v[e]=t),t.getGripSpace()},this.getHand=function(e){let t=v[e];return t===void 0&&(t=new xm,v[e]=t),t.getHandSpace()},this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&console.warn(`THREE.WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&console.warn(`THREE.WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return d===null?f:d},this.getBinding=function(){return u},this.getFrame=function(){return p},this.getSession=function(){return r},this.setSession=async function(l){if((r=l)!==null){if(g=e.getRenderTarget(),r.addEventListener(`select`,O),r.addEventListener(`selectstart`,O),r.addEventListener(`selectend`,O),r.addEventListener(`squeeze`,O),r.addEventListener(`squeezestart`,O),r.addEventListener(`squeezeend`,O),r.addEventListener(`end`,k),r.addEventListener(`inputsourceschange`,ee),h.xrCompatible!==!0&&await t.makeXRCompatible(),x=e.getPixelRatio(),e.getSize(b),r.renderState.layers===void 0){let n={antialias:h.antialias,alpha:!0,depth:h.depth,stencil:h.stencil,framebufferScaleFactor:i};f=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),_=new ci(f.framebufferWidth,f.framebufferHeight,{format:Se,type:ue,colorSpace:e.outputColorSpace,stencilBuffer:h.stencil})}else{let n=null,a=null,o=null;h.depth&&(o=h.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=h.stencil?Ee:Te,a=h.stencil?L:I);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=new XRWebGLBinding(r,t),d=u.createProjectionLayer(s),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),_=new ci(d.textureWidth,d.textureHeight,{format:Se,type:ue,depthTexture:new Su(d.textureWidth,d.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:h.stencil,colorSpace:e.outputColorSpace,samples:h.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1})}_.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),N.setContext(r),N.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function ee(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=y.indexOf(n);r>=0&&(y[r]=null,v[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=y.indexOf(n);if(r===-1){for(let e=0;e<v.length;e++)if(e>=y.length){y.push(n),r=e;break}else if(y[e]===null){y[e]=n,r=e;break}if(r===-1)break}let i=v[r];i&&i.connect(n)}}let A=new z,te=new z;function j(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;m.texture!==null&&(m.depthNear>0&&(t=m.depthNear),m.depthFar>0&&(n=m.depthFar)),T.near=C.near=S.near=t,T.far=C.far=S.far=n,(E!==T.near||D!==T.far)&&(r.updateRenderState({depthNear:T.near,depthFar:T.far}),E=T.near,D=T.far),S.layers.mask=e.layers.mask|2,C.layers.mask=e.layers.mask|4,T.layers.mask=S.layers.mask|C.layers.mask;let i=e.parent,a=T.cameras;j(T,i);for(let e=0;e<a.length;e++)j(a[e],i);a.length===2?function(e,t,n){A.setFromMatrixPosition(t.matrixWorld),te.setFromMatrixPosition(n.matrixWorld);let r=A.distanceTo(te),i=t.projectionMatrix.elements,a=n.projectionMatrix.elements,o=i[14]/(i[10]-1),s=i[14]/(i[10]+1),c=(i[9]+1)/i[5],l=(i[9]-1)/i[5],u=(i[8]-1)/i[0],d=(a[8]+1)/a[0],f=o*u,p=o*d,m=r/(-u+d),h=m*-u;if(t.matrixWorld.decompose(e.position,e.quaternion,e.scale),e.translateX(h),e.translateZ(m),e.matrixWorld.compose(e.position,e.quaternion,e.scale),e.matrixWorldInverse.copy(e.matrixWorld).invert(),i[10]===-1)e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse);else{let t=o+m,n=s+m,i=f-h,a=p+(r-h),u=c*s/n*t,d=l*s/n*t;e.projectionMatrix.makePerspective(i,a,u,d,t,n),e.projectionMatrixInverse.copy(e.projectionMatrix).invert()}}(T,S,C):T.projectionMatrix.copy(S.projectionMatrix),function(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=ir*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}(e,T,i)},this.getCamera=function(){return T},this.getFoveation=function(){if(d!==null||f!==null)return s},this.setFoveation=function(e){s=e,d!==null&&(d.fixedFoveation=e),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=e)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(T)};let M=null,N=new ul;N.setAnimationLoop(function(t,i){if(l=i.getViewerPose(c||a),p=i,l!==null){let t=l.views;f!==null&&(e.setRenderTargetFramebuffer(_,f.framebuffer),e.setRenderTarget(_));let n=!1;t.length!==T.cameras.length&&(T.cameras.length=0,n=!0);for(let r=0;r<t.length;r++){let i=t[r],a=null;if(f!==null)a=f.getViewport(i);else{let t=u.getViewSubImage(d,i);a=t.viewport,r===0&&(e.setRenderTargetTextures(_,t.colorTexture,d.ignoreDepthValues?void 0:t.depthStencilTexture),e.setRenderTarget(_))}let o=w[r];o===void 0&&(o=new wc,o.layers.enable(r),o.viewport=new oi,w[r]=o),o.matrix.fromArray(i.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(i.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),r===0&&(T.matrix.copy(o.matrix),T.matrix.decompose(T.position,T.quaternion,T.scale)),n===!0&&T.cameras.push(o)}let i=r.enabledFeatures;if(i&&i.includes(`depth-sensing`)){let n=u.getDepthInformation(t[0]);n&&n.isValid&&n.texture&&m.init(e,n,r.renderState)}}for(let e=0;e<v.length;e++){let t=y[e],n=v[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}M&&M(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),p=null}),this.setAnimationLoop=function(e){M=e},this.dispose=function(){}}},Em=new wa,eh=new ma;function th(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,Em.copy(o),Em.x*=-1,Em.y*=-1,Em.z*=-1,a.isCubeTexture&&a.isRenderTargetTexture===!1&&(Em.y*=-1,Em.z*=-1),e.envMapRotation.value.setFromMatrix4(eh.makeRotationFromEuler(Em)),e.flipEnvMap.value=a.isCubeTexture&&a.isRenderTargetTexture===!1?-1:1,e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}return{refreshFogUniforms:function(t,n){n.color.getRGB(t.fogColor.value,hc(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)},refreshMaterialUniforms:function(e,i,a,o,s){i.isMeshBasicMaterial||i.isMeshLambertMaterial?r(e,i):i.isMeshToonMaterial?(r(e,i),function(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}(e,i)):i.isMeshPhongMaterial?(r(e,i),function(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}(e,i)):i.isMeshStandardMaterial?(r(e,i),function(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}(e,i),i.isMeshPhysicalMaterial&&function(e,t,r){e.ior.value=t.ior,t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessRange[0],e.iridescenceThicknessMaximum.value=t.iridescenceThicknessRange[1],t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}(e,i,s)):i.isMeshMatcapMaterial?(r(e,i),function(e,t){t.matcap&&(e.matcap.value=t.matcap)}(e,i)):i.isMeshDepthMaterial?r(e,i):i.isMeshDistanceMaterial?(r(e,i),function(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}(e,i)):i.isMeshNormalMaterial?r(e,i):i.isLineBasicMaterial?(function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}(e,i),i.isLineDashedMaterial&&function(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}(e,i)):i.isPointsMaterial?function(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}(e,i,a,o):i.isSpriteMaterial?function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}(e,i):i.isShadowMaterial?(e.color.value.copy(i.color),e.opacity.value=i.opacity):i.isShaderMaterial&&(i.uniformsNeedUpdate=!1)}}}function nh(e,t,n,r){let i={},a={},o=[],s=e.getParameter(e.MAX_UNIFORM_BUFFER_BINDINGS);function c(e,t,n,r){let i=e.value,a=t+`_`+n;if(r[a]===void 0)return r[a]=typeof i==`number`||typeof i==`boolean`?i:i.clone(),!0;{let e=r[a];if(typeof i==`number`||typeof i==`boolean`){if(e!==i)return r[a]=i,!0}else if(e.equals(i)===!1)return e.copy(i),!0}return!1}function l(e){let t={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(t.boundary=4,t.storage=4):e.isVector2?(t.boundary=8,t.storage=8):e.isVector3||e.isColor?(t.boundary=16,t.storage=12):e.isVector4?(t.boundary=16,t.storage=16):e.isMatrix3?(t.boundary=48,t.storage=48):e.isMatrix4?(t.boundary=64,t.storage=64):e.isTexture?console.warn(`THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group.`):console.warn(`THREE.WebGLRenderer: Unsupported uniform value type.`,e),t}function u(t){let n=t.target;n.removeEventListener(`dispose`,u);let r=o.indexOf(n.__bindingPointIndex);o.splice(r,1),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}return{bind:function(e,t){let n=t.program;r.uniformBlockBinding(e,n)},update:function(n,d){let f=i[n.id];f===void 0&&(function(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let e=0,t=r.length;e<t;e++){let t=r[e],i=Array.isArray(t.value)?t.value:[t.value];for(let e=0,r=i.length;e<r;e++){let r=l(i[e]),a=n%16,o=a%r.boundary,s=a+o;n+=o,s!==0&&16-s<r.storage&&(n+=16-s),t.__data=new Float32Array(r.storage/Float32Array.BYTES_PER_ELEMENT),t.__offset=n,n+=r.storage}}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}(n),f=function(t){let n=function(){for(let e=0;e<s;e++)if(o.indexOf(e)===-1)return o.push(e),e;return console.error(`THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached.`),0}();t.__bindingPointIndex=n;let r=e.createBuffer(),i=t.__size,a=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,r),e.bufferData(e.UNIFORM_BUFFER,i,a),e.bindBuffer(e.UNIFORM_BUFFER,null),e.bindBufferBase(e.UNIFORM_BUFFER,n,r),r}(n),i[n.id]=f,n.addEventListener(`dispose`,u));let p=d.program;r.updateUBOMapping(n,p);let m=t.render.frame;a[n.id]!==m&&(function(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let t=0,n=r.length;t<n;t++){let n=Array.isArray(r[t])?r[t]:[r[t]];for(let r=0,i=n.length;r<i;r++){let i=n[r];if(c(i,t,r,a)===!0){let t=i.__offset,n=Array.isArray(i.value)?i.value:[i.value],r=0;for(let a=0;a<n.length;a++){let o=n[a],s=l(o);typeof o==`number`||typeof o==`boolean`?(i.__data[0]=o,e.bufferSubData(e.UNIFORM_BUFFER,t+r,i.__data)):o.isMatrix3?(i.__data[0]=o.elements[0],i.__data[1]=o.elements[1],i.__data[2]=o.elements[2],i.__data[3]=0,i.__data[4]=o.elements[3],i.__data[5]=o.elements[4],i.__data[6]=o.elements[5],i.__data[7]=0,i.__data[8]=o.elements[6],i.__data[9]=o.elements[7],i.__data[10]=o.elements[8],i.__data[11]=0):(o.toArray(i.__data,r),r+=s.storage/Float32Array.BYTES_PER_ELEMENT)}e.bufferSubData(e.UNIFORM_BUFFER,t,i.__data)}}}e.bindBuffer(e.UNIFORM_BUFFER,null)}(n),a[n.id]=m)},dispose:function(){for(let t in i)e.deleteBuffer(i[t]);o=[],i={},a={}}}}var rh=class{constructor(e={}){let{canvas:t=function(){let e=hr(`canvas`);return e.style.display=`block`,e}(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:u=!1,reverseDepthBuffer:d=!1}=e;this.isWebGLRenderer=!0;let f;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);f=n.getContextAttributes().alpha}else f=a;let p=new Uint32Array(4),m=new Int32Array(4),h=null,g=null,_=[],v=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=yn,this.toneMapping=0,this.toneMappingExposure=1;let y=this,b=!1,x=0,S=0,C=null,w=-1,T=null,E=new oi,D=new oi,O=null,k=new B(0),ee=0,A=t.width,te=t.height,j=1,M=null,N=null,P=new oi(0,0,A,te),ne=new oi(0,0,A,te),re=!1,ie=new ll,ae=!1,oe=!1,se=new ma,ce=new ma,le=new z,de=new oi,fe={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},pe=!1;function me(){return C===null?j:1}let I=n;function he(e,n){return t.getContext(e,n)}try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:u};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r170`),t.addEventListener(`webglcontextlost`,ht,!1),t.addEventListener(`webglcontextrestored`,gt,!1),t.addEventListener(`webglcontextcreationerror`,_t,!1),I===null){let t=`webgl2`;if((I=he(t,e))===null)throw he(t)?Error(`Error creating WebGL context with your selected attributes.`):Error(`Error creating WebGL context.`)}}catch(e){throw console.error(`THREE.WebGLRenderer: `+e.message),e}let _e,ve,L,ye,be,xe,Se,Ce,we,Te,Ee,et,tt,nt,rt,it,at,ot,st,ct,lt,ut,dt,ft;function pt(){_e=new gu(I),_e.init(),ut=new _m(I,_e),ve=new bl(I,_e,e,ut),L=new mm(I,_e),ve.reverseDepthBuffer&&d&&L.buffers.depth.setReversed(!0),ye=new yu(I),be=new wp,xe=new gm(I,_e,L,be,ve,ut,ye),Se=new Sl(y),Ce=new hu(y),we=new dl(I),dt=new vl(I,we),Te=new _u(I,we,ye,dt),Ee=new xu(I,Te,we,ye),st=new bu(I,ve,xe),it=new xl(be),et=new Cp(y,Se,Ce,_e,ve,dt,it),tt=new th(y,be),nt=new tm,rt=new sm(_e),ot=new _l(y,Se,Ce,L,Ee,f,s),at=new fm(y,Ee,ve),ft=new nh(I,ye,ve,L),ct=new yl(I,_e,ye),lt=new vu(I,_e,ye),ye.programs=et.programs,y.capabilities=ve,y.extensions=_e,y.properties=be,y.renderLists=nt,y.shadowMap=at,y.state=L,y.info=ye}pt();let mt=new Tm(y,I);function ht(e){e.preventDefault(),console.log(`THREE.WebGLRenderer: Context Lost.`),b=!0}function gt(){console.log(`THREE.WebGLRenderer: Context Restored.`),b=!1;let e=ye.autoReset,t=at.enabled,n=at.autoUpdate,r=at.needsUpdate,i=at.type;pt(),ye.autoReset=e,at.enabled=t,at.autoUpdate=n,at.needsUpdate=r,at.type=i}function _t(e){console.error(`THREE.WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function vt(e){let t=e.target;t.removeEventListener(`dispose`,vt),function(e){(function(e){let t=be.get(e).programs;t!==void 0&&(t.forEach(function(e){et.releaseProgram(e)}),e.isShaderMaterial&&et.releaseShaderCache(e))})(e),be.remove(e)}(t)}function yt(e,t,n){e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,nn(e,t,n),e.side=0,e.needsUpdate=!0,nn(e,t,n),e.side=2):nn(e,t,n)}this.xr=mt,this.getContext=function(){return I},this.getContextAttributes=function(){return I.getContextAttributes()},this.forceContextLoss=function(){let e=_e.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=_e.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return j},this.setPixelRatio=function(e){e!==void 0&&(j=e,this.setSize(A,te,!1))},this.getSize=function(e){return e.set(A,te)},this.setSize=function(e,n,r=!0){mt.isPresenting?console.warn(`THREE.WebGLRenderer: Can't change size while VR device is presenting.`):(A=e,te=n,t.width=Math.floor(e*j),t.height=Math.floor(n*j),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(A*j,te*j).floor()},this.setDrawingBufferSize=function(e,n,r){A=e,te=n,j=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.getCurrentViewport=function(e){return e.copy(E)},this.getViewport=function(e){return e.copy(P)},this.setViewport=function(e,t,n,r){e.isVector4?P.set(e.x,e.y,e.z,e.w):P.set(e,t,n,r),L.viewport(E.copy(P).multiplyScalar(j).round())},this.getScissor=function(e){return e.copy(ne)},this.setScissor=function(e,t,n,r){e.isVector4?ne.set(e.x,e.y,e.z,e.w):ne.set(e,t,n,r),L.scissor(D.copy(ne).multiplyScalar(j).round())},this.getScissorTest=function(){return re},this.setScissorTest=function(e){L.setScissorTest(re=e)},this.setOpaqueSort=function(e){M=e},this.setTransparentSort=function(e){N=e},this.getClearColor=function(e){return e.copy(ot.getClearColor())},this.setClearColor=function(){ot.setClearColor.apply(ot,arguments)},this.getClearAlpha=function(){return ot.getClearAlpha()},this.setClearAlpha=function(){ot.setClearAlpha.apply(ot,arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(C!==null){let t=C.texture.format;e=t===1033||t===1031||t===1029}if(e){let e=C.texture.type,t=e===1009||e===1014||e===1012||e===1020||e===1017||e===1018,n=ot.getClearColor(),r=ot.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(p[0]=i,p[1]=a,p[2]=o,p[3]=r,I.clearBufferuiv(I.COLOR,0,p)):(m[0]=i,m[1]=a,m[2]=o,m[3]=r,I.clearBufferiv(I.COLOR,0,m))}else r|=I.COLOR_BUFFER_BIT}t&&(r|=I.DEPTH_BUFFER_BIT),n&&(r|=I.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),I.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener(`webglcontextlost`,ht,!1),t.removeEventListener(`webglcontextrestored`,gt,!1),t.removeEventListener(`webglcontextcreationerror`,_t,!1),nt.dispose(),rt.dispose(),be.dispose(),Se.dispose(),Ce.dispose(),Ee.dispose(),dt.dispose(),ft.dispose(),et.dispose(),mt.dispose(),mt.removeEventListener(`sessionstart`,xt),mt.removeEventListener(`sessionend`,St),Ct.stop()},this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=fe);let o=i.isMesh&&i.matrixWorld.determinant()<0,s=function(e,t,n,r,i){t.isScene!==!0&&(t=fe),xe.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial?t.environment:null,s=C===null?y.outputColorSpace:C.isXRRenderTarget===!0?C.texture.colorSpace:bn,c=(r.isMeshStandardMaterial?Ce:Se).get(r.envMap||o),l=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,u=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),d=!!n.morphAttributes.position,f=!!n.morphAttributes.normal,p=!!n.morphAttributes.color,m=0;r.toneMapped&&(C===null||C.isXRRenderTarget===!0)&&(m=y.toneMapping);let h=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=h===void 0?0:h.length,v=be.get(r),b=g.state.lights;if(ae===!0&&(oe===!0||e!==T)){let t=e===T&&r.id===w;it.setState(r,e,t)}let x=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==b.state.version?x=!0:v.outputColorSpace===s?i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i.colorTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i.colorTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?x=!0:v.envMap===c?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==it.numPlanes||v.numIntersection!==it.numIntersection)?x=!0:v.vertexAlphas===l&&v.vertexTangents===u&&v.morphTargets===d&&v.morphNormals===f&&v.morphColors===p&&v.toneMapping===m?v.morphTargetsCount!==_&&(x=!0):x=!0:x=!0:x=!0:(x=!0,v.__version=r.version);let S=v.currentProgram;x===!0&&(S=nn(r,t,i));let E=!1,D=!1,O=!1,k=S.getUniforms(),ee=v.uniforms;if(L.useProgram(S.program)&&(O=D=E=!0),r.id!==w&&(w=r.id,D=!0),E||T!==e){L.buffers.depth.getReversed()?(se.copy(e.projectionMatrix),function(e){let t=e.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}(se),function(e){let t=e.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}(se),k.setValue(I,`projectionMatrix`,se)):k.setValue(I,`projectionMatrix`,e.projectionMatrix),k.setValue(I,`viewMatrix`,e.matrixWorldInverse);let t=k.map.cameraPosition;t!==void 0&&t.setValue(I,le.setFromMatrixPosition(e.matrixWorld)),ve.logarithmicDepthBuffer&&k.setValue(I,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&k.setValue(I,`isOrthographic`,e.isOrthographicCamera===!0),T!==e&&(T=e,O=D=!0)}if(i.isSkinnedMesh){k.setOptional(I,i,`bindMatrix`),k.setOptional(I,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),k.setValue(I,`boneTexture`,e.boneTexture,xe))}i.isBatchedMesh&&(k.setOptional(I,i,`batchingTexture`),k.setValue(I,`batchingTexture`,i._matricesTexture,xe),k.setOptional(I,i,`batchingIdTexture`),k.setValue(I,`batchingIdTexture`,i._indirectTexture,xe),k.setOptional(I,i,`batchingColorTexture`),i._colorsTexture!==null&&k.setValue(I,`batchingColorTexture`,i._colorsTexture,xe));let A=n.morphAttributes;if((A.position!==void 0||A.normal!==void 0||A.color!==void 0)&&st.update(i,n,S),(D||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,k.setValue(I,`receiveShadow`,i.receiveShadow)),r.isMeshGouraudMaterial&&r.envMap!==null&&(ee.envMap.value=c,ee.flipEnvMap.value=c.isCubeTexture&&c.isRenderTargetTexture===!1?-1:1),r.isMeshStandardMaterial&&r.envMap===null&&t.environment!==null&&(ee.envMapIntensity.value=t.environmentIntensity),D&&(k.setValue(I,`toneMappingExposure`,y.toneMappingExposure),v.needsLights&&function(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}(ee,O),a&&r.fog===!0&&tt.refreshFogUniforms(ee,a),tt.refreshMaterialUniforms(ee,r,j,te,g.state.transmissionRenderTarget[e.id]),tp.upload(I,rn(v),ee,xe)),r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(tp.upload(I,rn(v),ee,xe),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&k.setValue(I,`center`,i.center),k.setValue(I,`modelViewMatrix`,i.modelViewMatrix),k.setValue(I,`normalMatrix`,i.normalMatrix),k.setValue(I,`modelMatrix`,i.matrixWorld),r.isShaderMaterial||r.isRawShaderMaterial){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];ft.update(n,S),ft.bind(n,S)}}return S}(e,t,n,r,i);L.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if((c=Te.getWireframeAttribute(n))===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;dt.setup(i,r,s,n,c);let h,_=ct;if(c!==null&&(h=we.get(c),(_=lt).setIndex(h)),i.isMesh)r.wireframe===!0?(L.setLineWidth(r.wireframeLinewidth*me()),_.setMode(I.LINES)):_.setMode(I.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),L.setLineWidth(e*me()),i.isLineSegments?_.setMode(I.LINES):i.isLineLoop?_.setMode(I.LINE_LOOP):_.setMode(I.LINE_STRIP)}else i.isPoints?_.setMode(I.POINTS):i.isSprite&&_.setMode(I.TRIANGLES);if(i.isBatchedMesh){if(i._multiDrawInstances!==null)_.renderMultiDrawInstances(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount,i._multiDrawInstances);else if(_e.get(`WEBGL_multi_draw`))_.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?we.get(c).bytesPerElement:1,o=be.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(I,`_gl_DrawID`,r),_.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)_.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);_.renderInstances(f,m,t)}else _.render(f,m)},this.compile=function(e,t,n=null){n===null&&(n=e),g=rt.get(n),g.init(t),v.push(g),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(g.pushLight(e),e.castShadow&&g.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(g.pushLight(e),e.castShadow&&g.pushShadow(e))}),g.setupLights();let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let t=e.material;if(t){if(Array.isArray(t))for(let i=0;i<t.length;i++){let a=t[i];yt(a,n,e),r.add(a)}else yt(t,n,e),r.add(t)}}),v.pop(),g=null,r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){be.get(e).currentProgram.isReady()&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}_e.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let bt=null;function xt(){Ct.stop()}function St(){Ct.start()}let Ct=new ul;function wt(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)g.pushLight(e),e.castShadow&&g.pushShadow(e);else if(e.isSprite){if(!e.frustumCulled||ie.intersectsSprite(e)){r&&de.setFromMatrixPosition(e.matrixWorld).applyMatrix4(ce);let t=Ee.update(e),i=e.material;i.visible&&h.push(e,t,i,n,de.z,null)}}else if((e.isMesh||e.isLine||e.isPoints)&&(!e.frustumCulled||ie.intersectsObject(e))){let t=Ee.update(e),i=e.material;if(r&&(e.boundingSphere===void 0?(t.boundingSphere===null&&t.computeBoundingSphere(),de.copy(t.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),de.copy(e.boundingSphere.center)),de.applyMatrix4(e.matrixWorld).applyMatrix4(ce)),Array.isArray(i)){let r=t.groups;for(let a=0,o=r.length;a<o;a++){let o=r[a],s=i[o.materialIndex];s&&s.visible&&h.push(e,t,s,n,de.z,o)}}else i.visible&&h.push(e,t,i,n,de.z,null)}}let i=e.children;for(let e=0,a=i.length;e<a;e++)wt(i[e],t,n,r)}function Tt(e,t,n,r){let i=e.opaque,a=e.transmissive,o=e.transparent;g.setupLightsView(n),ae===!0&&it.setGlobalState(y.clippingPlanes,n),r&&L.viewport(E.copy(r)),i.length>0&&en(i,t,n),a.length>0&&en(a,t,n),o.length>0&&en(o,t,n),L.buffers.depth.setTest(!0),L.buffers.depth.setMask(!0),L.buffers.color.setMask(!0),L.setPolygonOffset(!1)}function Et(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;g.state.transmissionRenderTarget[r.id]===void 0&&(g.state.transmissionRenderTarget[r.id]=new ci(1,1,{generateMipmaps:!0,type:_e.has(`EXT_color_buffer_half_float`)||_e.has(`EXT_color_buffer_float`)?ge:ue,minFilter:F,samples:4,stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:vr.workingColorSpace}));let a=g.state.transmissionRenderTarget[r.id],o=r.viewport||E;a.setSize(o.z,o.w);let s=y.getRenderTarget();y.setRenderTarget(a),y.getClearColor(k),(ee=y.getClearAlpha())<1&&y.setClearColor(0xffffff,.5),y.clear(),pe&&ot.render(n);let c=y.toneMapping;y.toneMapping=0;let l=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),g.setupLightsView(r),ae===!0&&it.setGlobalState(y.clippingPlanes,r),en(e,n,r),xe.updateMultisampleRenderTarget(a),xe.updateRenderTargetMipmap(a),_e.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let a=t[i],o=a.object,s=a.geometry,c=a.material,l=a.group;if(c.side===2&&o.layers.test(r.layers)){let t=c.side;c.side=1,c.needsUpdate=!0,tn(o,n,r,s,c,l),c.side=t,c.needsUpdate=!0,e=!0}}e===!0&&(xe.updateMultisampleRenderTarget(a),xe.updateRenderTargetMipmap(a))}y.setRenderTarget(s),y.setClearColor(k,ee),l!==void 0&&(r.viewport=l),y.toneMapping=c}function en(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],o=a.object,s=a.geometry,c=r===null?a.material:r,l=a.group;o.layers.test(n.layers)&&tn(o,t,n,s,c,l)}}function tn(e,t,n,r,i,a){e.onBeforeRender(y,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(y,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,y.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,y.renderBufferDirect(n,t,r,i,e,a),i.side=2):y.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(y,t,n,r,i,a)}function nn(e,t,n){t.isScene!==!0&&(t=fe);let r=be.get(e),i=g.state.lights,a=g.state.shadowsArray,o=i.state.version,s=et.getParameters(e,i.state,a,t,n),c=et.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial?t.environment:null,r.fog=t.fog,r.envMap=(e.isMeshStandardMaterial?Ce:Se).get(e.envMap||r.environment),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,vt),l=new Map,r.programs=l);let u=l.get(c);if(u!==void 0){if(r.currentProgram===u&&r.lightsStateVersion===o)return an(e,s),u}else s.uniforms=et.getUniforms(e),e.onBeforeCompile(s,y),u=et.acquireProgram(s,c),l.set(c,u),r.uniforms=s.uniforms;let d=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(d.clippingPlanes=it.uniform),an(e,s),r.needsLights=e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0,r.lightsStateVersion=o,r.needsLights&&(d.ambientLightColor.value=i.state.ambient,d.lightProbe.value=i.state.probe,d.directionalLights.value=i.state.directional,d.directionalLightShadows.value=i.state.directionalShadow,d.spotLights.value=i.state.spot,d.spotLightShadows.value=i.state.spotShadow,d.rectAreaLights.value=i.state.rectArea,d.ltc_1.value=i.state.rectAreaLTC1,d.ltc_2.value=i.state.rectAreaLTC2,d.pointLights.value=i.state.point,d.pointLightShadows.value=i.state.pointShadow,d.hemisphereLights.value=i.state.hemi,d.directionalShadowMap.value=i.state.directionalShadowMap,d.directionalShadowMatrix.value=i.state.directionalShadowMatrix,d.spotShadowMap.value=i.state.spotShadowMap,d.spotLightMatrix.value=i.state.spotLightMatrix,d.spotLightMap.value=i.state.spotLightMap,d.pointShadowMap.value=i.state.pointShadowMap,d.pointShadowMatrix.value=i.state.pointShadowMatrix),r.currentProgram=u,r.uniformsList=null,u}function rn(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=tp.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function an(e,t){let n=be.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}Ct.setAnimationLoop(function(e){bt&&bt(e)}),typeof self<`u`&&Ct.setContext(self),this.setAnimationLoop=function(e){bt=e,mt.setAnimationLoop(e),e===null?Ct.stop():Ct.start()},mt.addEventListener(`sessionstart`,xt),mt.addEventListener(`sessionend`,St),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){console.error(`THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(b===!0)return;if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),mt.enabled===!0&&mt.isPresenting===!0&&(mt.cameraAutoUpdate===!0&&mt.updateCamera(t),t=mt.getCamera()),e.isScene===!0&&e.onBeforeRender(y,e,t,C),g=rt.get(e,v.length),g.init(t),v.push(g),ce.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),ie.setFromProjectionMatrix(ce),oe=this.localClippingEnabled,ae=it.init(this.clippingPlanes,oe),h=nt.get(e,_.length),h.init(),_.push(h),mt.enabled===!0&&mt.isPresenting===!0){let e=y.xr.getDepthSensingMesh();e!==null&&wt(e,t,-1/0,y.sortObjects)}wt(e,t,0,y.sortObjects),h.finish(),y.sortObjects===!0&&h.sort(M,N),(pe=mt.enabled===!1||mt.isPresenting===!1||mt.hasDepthSensing()===!1)&&ot.addToRenderList(h,e),this.info.render.frame++,ae===!0&&it.beginShadows();let n=g.state.shadowsArray;at.render(n,e,t),ae===!0&&it.endShadows(),this.info.autoReset===!0&&this.info.reset();let r=h.opaque,i=h.transmissive;if(g.setupLights(),t.isArrayCamera){let n=t.cameras;if(i.length>0)for(let t=0,a=n.length;t<a;t++)Et(r,i,e,n[t]);pe&&ot.render(e);for(let t=0,r=n.length;t<r;t++){let r=n[t];Tt(h,e,r,r.viewport)}}else i.length>0&&Et(r,i,e,t),pe&&ot.render(e),Tt(h,e,t);C!==null&&(xe.updateMultisampleRenderTarget(C),xe.updateRenderTargetMipmap(C)),e.isScene===!0&&e.onAfterRender(y,e,t),dt.resetDefaultState(),w=-1,T=null,v.pop(),v.length>0?(g=v[v.length-1],ae===!0&&it.setGlobalState(y.clippingPlanes,g.state.camera)):g=null,_.pop(),h=_.length>0?_[_.length-1]:null},this.getActiveCubeFace=function(){return x},this.getActiveMipmapLevel=function(){return S},this.getRenderTarget=function(){return C},this.setRenderTargetTextures=function(e,t,n){be.get(e.texture).__webglTexture=t,be.get(e.depthTexture).__webglTexture=n;let r=be.get(e);r.__hasExternalTextures=!0,r.__autoAllocateDepthBuffer=n===void 0,r.__autoAllocateDepthBuffer||_e.has(`WEBGL_multisampled_render_to_texture`)===!0&&(console.warn(`THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided`),r.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(e,t){let n=be.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){C=e,x=t,S=n;let r=!0,i=null,a=!1,o=!1;if(e){let s=be.get(e);if(s.__useDefaultFramebuffer!==void 0)L.bindFramebuffer(I.FRAMEBUFFER,null),r=!1;else if(s.__webglFramebuffer===void 0)xe.setupRenderTarget(e);else if(s.__hasExternalTextures)xe.rebindTextures(e,be.get(e.texture).__webglTexture,be.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(s.__boundDepthTexture!==t){if(t!==null&&be.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.`);xe.setupDepthRenderbuffer(e)}}let c=e.texture;(c.isData3DTexture||c.isDataArrayTexture||c.isCompressedArrayTexture)&&(o=!0);let l=be.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(i=Array.isArray(l[t])?l[t][n]:l[t],a=!0):i=e.samples>0&&xe.useMultisampledRTT(e)===!1?be.get(e).__webglMultisampledFramebuffer:Array.isArray(l)?l[n]:l,E.copy(e.viewport),D.copy(e.scissor),O=e.scissorTest}else E.copy(P).multiplyScalar(j).floor(),D.copy(ne).multiplyScalar(j).floor(),O=re;if(L.bindFramebuffer(I.FRAMEBUFFER,i)&&r&&L.drawBuffers(e,i),L.viewport(E),L.scissor(D),L.setScissorTest(O),a){let r=be.get(e.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(o){let r=be.get(e.texture),i=t||0;I.framebufferTextureLayer(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,r.__webglTexture,n||0,i)}w=-1},this.readRenderTargetPixels=function(e,t,n,r,i,a,o){if(!(e&&e.isWebGLRenderTarget)){console.error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let s=be.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(s=s[o]),s){L.bindFramebuffer(I.FRAMEBUFFER,s);try{let o=e.texture,s=o.format,c=o.type;if(!ve.textureFormatReadable(s)){console.error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(!ve.textureTypeReadable(c)){console.error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&I.readPixels(t,n,r,i,ut.convert(s),ut.convert(c),a)}finally{let e=C===null?null:be.get(C).__webglFramebuffer;L.bindFramebuffer(I.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let s=be.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(s=s[o]),s){let o=e.texture,c=o.format,l=o.type;if(!ve.textureFormatReadable(c))throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(!ve.textureTypeReadable(l))throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){L.bindFramebuffer(I.FRAMEBUFFER,s);let e=I.createBuffer();I.bindBuffer(I.PIXEL_PACK_BUFFER,e),I.bufferData(I.PIXEL_PACK_BUFFER,a.byteLength,I.STREAM_READ),I.readPixels(t,n,r,i,ut.convert(c),ut.convert(l),0);let o=C===null?null:be.get(C).__webglFramebuffer;L.bindFramebuffer(I.FRAMEBUFFER,o);let u=I.fenceSync(I.SYNC_GPU_COMMANDS_COMPLETE,0);return I.flush(),await function(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}(I,u,4),I.bindBuffer(I.PIXEL_PACK_BUFFER,e),I.getBufferSubData(I.PIXEL_PACK_BUFFER,0,a),I.deleteBuffer(e),I.deleteSync(u),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){e.isTexture!==!0&&(_r(`WebGLRenderer: copyFramebufferToTexture function signature has changed.`),t=arguments[0]||null,e=arguments[1]);let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;xe.setTexture2D(e,0),I.copyTexSubImage2D(I.TEXTURE_2D,n,0,0,o,s,i,a),L.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0){e.isTexture!==!0&&(_r(`WebGLRenderer: copyTextureToTexture function signature has changed.`),r=arguments[0]||null,e=arguments[1],t=arguments[2],i=arguments[3]||0,n=null);let a,o,s,c,l,u,d,f,p,m=e.isCompressedTexture?e.mipmaps[i]:e.image;n===null?(a=m.width,o=m.height,s=m.depth||1,u=l=c=0):(a=n.max.x-n.min.x,o=n.max.y-n.min.y,s=n.isBox3?n.max.z-n.min.z:1,c=n.min.x,l=n.min.y,u=n.isBox3?n.min.z:0),r===null?p=f=d=0:(d=r.x,f=r.y,p=r.z);let h=ut.convert(t.format),g=ut.convert(t.type),_;t.isData3DTexture?(xe.setTexture3D(t,0),_=I.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(xe.setTexture2DArray(t,0),_=I.TEXTURE_2D_ARRAY):(xe.setTexture2D(t,0),_=I.TEXTURE_2D),I.pixelStorei(I.UNPACK_FLIP_Y_WEBGL,t.flipY),I.pixelStorei(I.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),I.pixelStorei(I.UNPACK_ALIGNMENT,t.unpackAlignment);let v=I.getParameter(I.UNPACK_ROW_LENGTH),y=I.getParameter(I.UNPACK_IMAGE_HEIGHT),b=I.getParameter(I.UNPACK_SKIP_PIXELS),x=I.getParameter(I.UNPACK_SKIP_ROWS),S=I.getParameter(I.UNPACK_SKIP_IMAGES);I.pixelStorei(I.UNPACK_ROW_LENGTH,m.width),I.pixelStorei(I.UNPACK_IMAGE_HEIGHT,m.height),I.pixelStorei(I.UNPACK_SKIP_PIXELS,c),I.pixelStorei(I.UNPACK_SKIP_ROWS,l),I.pixelStorei(I.UNPACK_SKIP_IMAGES,u);let C=e.isDataArrayTexture||e.isData3DTexture,w=t.isDataArrayTexture||t.isData3DTexture;if(e.isRenderTargetTexture||e.isDepthTexture){let n=be.get(e),r=be.get(t),m=be.get(n.__renderTarget),h=be.get(r.__renderTarget);L.bindFramebuffer(I.READ_FRAMEBUFFER,m.__webglFramebuffer),L.bindFramebuffer(I.DRAW_FRAMEBUFFER,h.__webglFramebuffer);for(let n=0;n<s;n++)C&&I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,be.get(e).__webglTexture,i,u+n),e.isDepthTexture?(w&&I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,be.get(t).__webglTexture,i,p+n),I.blitFramebuffer(c,l,a,o,d,f,a,o,I.DEPTH_BUFFER_BIT,I.NEAREST)):w?I.copyTexSubImage3D(_,i,d,f,p+n,c,l,a,o):I.copyTexSubImage2D(_,i,d,f,p+n,c,l,a,o);L.bindFramebuffer(I.READ_FRAMEBUFFER,null),L.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else w?e.isDataTexture||e.isData3DTexture?I.texSubImage3D(_,i,d,f,p,a,o,s,h,g,m.data):t.isCompressedArrayTexture?I.compressedTexSubImage3D(_,i,d,f,p,a,o,s,h,m.data):I.texSubImage3D(_,i,d,f,p,a,o,s,h,g,m):e.isDataTexture?I.texSubImage2D(I.TEXTURE_2D,i,d,f,a,o,h,g,m.data):e.isCompressedTexture?I.compressedTexSubImage2D(I.TEXTURE_2D,i,d,f,m.width,m.height,h,m.data):I.texSubImage2D(I.TEXTURE_2D,i,d,f,a,o,h,g,m);I.pixelStorei(I.UNPACK_ROW_LENGTH,v),I.pixelStorei(I.UNPACK_IMAGE_HEIGHT,y),I.pixelStorei(I.UNPACK_SKIP_PIXELS,b),I.pixelStorei(I.UNPACK_SKIP_ROWS,x),I.pixelStorei(I.UNPACK_SKIP_IMAGES,S),i===0&&t.generateMipmaps&&I.generateMipmap(_),L.unbindTexture()},this.copyTextureToTexture3D=function(e,t,n=null,r=null,i=0){return e.isTexture!==!0&&(_r(`WebGLRenderer: copyTextureToTexture3D function signature has changed.`),n=arguments[0]||null,r=arguments[1]||null,e=arguments[2],t=arguments[3],i=arguments[4]||0),_r(`WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.`),this.copyTextureToTexture(e,t,n,r,i)},this.initRenderTarget=function(e){be.get(e).__webglFramebuffer===void 0&&xe.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?xe.setTextureCube(e,0):e.isData3DTexture?xe.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?xe.setTexture2DArray(e,0):xe.setTexture2D(e,0),L.unbindTexture()},this.resetState=function(){x=0,S=0,C=null,L.reset(),dt.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return En}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorspace=vr._getDrawingBufferColorSpace(e),t.unpackColorSpace=vr._getUnpackColorSpace()}},ih=class extends ho{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new wa,this.environmentIntensity=1,this.environmentRotation=new wa,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}},ah=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e===void 0?0:e.length/t,this.usage=wn,this.updateRanges=[],this.version=0,this.uuid=ar()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let r=0,i=this.stride;r<i;r++)this.array[e+r]=t.array[n+r];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=ar()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(t,this.stride);return n.setUsage(this.usage),n}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=ar()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},oh=new z,sh=class e{constructor(e,t,n,r=!1){this.isInterleavedBufferAttribute=!0,this.name=``,this.data=e,this.itemSize=t,this.offset=n,this.normalized=r}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)oh.fromBufferAttribute(this,t),oh.applyMatrix4(e),this.setXYZ(t,oh.x,oh.y,oh.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)oh.fromBufferAttribute(this,t),oh.applyNormalMatrix(e),this.setXYZ(t,oh.x,oh.y,oh.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)oh.fromBufferAttribute(this,t),oh.transformDirection(e),this.setXYZ(t,oh.x,oh.y,oh.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=lr(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=ur(n,this.array)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=ur(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=ur(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=ur(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=ur(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=lr(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=lr(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=lr(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=lr(t,this.array)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=ur(t,this.array),n=ur(n,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=ur(t,this.array),n=ur(n,this.array),r=ur(r,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=ur(t,this.array),n=ur(n,this.array),r=ur(r,this.array),i=ur(i,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this.data.array[e+3]=i,this}clone(t){if(t===void 0){console.log(`THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return new hs(new this.array.constructor(e),this.itemSize,this.normalized)}return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new e(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){console.log(`THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}},ch=class extends ls{static get type(){return`SpriteMaterial`}constructor(e){super(),this.isSpriteMaterial=!0,this.color=new B(0xffffff),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},lh,uh=new z,dh=new z,fh=new z,ph=new R,mh=new R,hh=new ma,gh=new z,_h=new z,vh=new z,yh=new R,bh=new R,xh=new R,Sh=class extends ho{constructor(e=new ch){if(super(),this.isSprite=!0,this.type=`Sprite`,lh===void 0){lh=new Es;let e=new ah(new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),5);lh.setIndex([0,1,2,0,2,3]),lh.setAttribute(`position`,new sh(e,3,0,!1)),lh.setAttribute(`uv`,new sh(e,2,3,!1))}this.geometry=lh,this.material=e,this.center=new R(.5,.5)}raycast(e,t){e.camera===null&&console.error(`THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.`),dh.setFromMatrixScale(this.matrixWorld),hh.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),fh.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&dh.multiplyScalar(-fh.z);let n=this.material.rotation,r,i;n!==0&&(i=Math.cos(n),r=Math.sin(n));let a=this.center;Ch(gh.set(-.5,-.5,0),fh,a,dh,r,i),Ch(_h.set(.5,-.5,0),fh,a,dh,r,i),Ch(vh.set(.5,.5,0),fh,a,dh,r,i),yh.set(0,0),bh.set(1,0),xh.set(1,1);let o=e.ray.intersectTriangle(gh,_h,vh,!1,uh);if(o===null&&(Ch(_h.set(-.5,.5,0),fh,a,dh,r,i),bh.set(0,1),(o=e.ray.intersectTriangle(gh,vh,_h,!1,uh))===null))return;let s=e.ray.origin.distanceTo(uh);s<e.near||s>e.far||t.push({distance:s,point:uh.clone(),uv:ns.getInterpolation(uh,gh,_h,vh,yh,bh,xh,new R),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}};function Ch(e,t,n,r,i,a){ph.subVectors(e,n).addScalar(.5).multiply(r),i===void 0?mh.copy(ph):(mh.x=a*ph.x-i*ph.y,mh.y=i*ph.x+a*ph.y),e.copy(t),e.x+=mh.x,e.y+=mh.y,e.applyMatrix4(hh)}var wh=class extends ai{constructor(e=null,t=1,n=1,r,i,a,o,s,c=ae,l=ae,u,d){super(null,a,o,s,c,l,r,i,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Th=class extends hs{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},Eh=class extends ls{static get type(){return`LineBasicMaterial`}constructor(e){super(),this.isLineBasicMaterial=!0,this.color=new B(0xffffff),this.map=null,this.linewidth=1,this.linecap=`round`,this.linejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},eg=new z,tg=new z,ng=new ma,rg=new pa,ig=new aa,ag=new z,og=new z,sg=class extends ho{constructor(e=new Es,t=new Eh){super(),this.isLine=!0,this.type=`Line`,this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let e=1,r=t.count;e<r;e++)eg.fromBufferAttribute(t,e-1),tg.fromBufferAttribute(t,e),n[e]=n[e-1],n[e]+=eg.distanceTo(tg);e.setAttribute(`lineDistance`,new vs(n,1))}else console.warn(`THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),ig.copy(n.boundingSphere),ig.applyMatrix4(r),ig.radius+=i,e.ray.intersectsSphere(ig)===!1)return;ng.copy(r).invert(),rg.copy(e.ray).applyMatrix4(ng);let o=i/((this.scale.x+this.scale.y+this.scale.z)/3),s=o*o,c=this.isLineSegments?2:1,l=n.index,u=n.attributes.position;if(l!==null){let n=Math.max(0,a.start),r=Math.min(l.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=l.getX(i),r=l.getX(i+1),a=cg(this,e,rg,s,n,r);a&&t.push(a)}if(this.isLineLoop){let i=l.getX(r-1),a=l.getX(n),o=cg(this,e,rg,s,i,a);o&&t.push(o)}}else{let n=Math.max(0,a.start),r=Math.min(u.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=cg(this,e,rg,s,i,i+1);n&&t.push(n)}if(this.isLineLoop){let i=cg(this,e,rg,s,r-1,n);i&&t.push(i)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function cg(e,t,n,r,i,a){let o=e.geometry.attributes.position;if(eg.fromBufferAttribute(o,i),tg.fromBufferAttribute(o,a),n.distanceSqToSegment(eg,tg,ag,og)>r)return;ag.applyMatrix4(e.matrixWorld);let s=t.ray.origin.distanceTo(ag);if(!(s<t.near||s>t.far))return{distance:s,point:og.clone().applyMatrix4(e.matrixWorld),index:i,face:null,faceIndex:null,barycoord:null,object:e}}var lg=new z,ug=new z,dg=class extends sg{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type=`LineSegments`}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let e=0,r=t.count;e<r;e+=2)lg.fromBufferAttribute(t,e),ug.fromBufferAttribute(t,e+1),n[e]=e===0?0:n[e-1],n[e+1]=n[e]+lg.distanceTo(ug);e.setAttribute(`lineDistance`,new vs(n,1))}else console.warn(`THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}},fg=class extends ls{static get type(){return`PointsMaterial`}constructor(e){super(),this.isPointsMaterial=!0,this.color=new B(0xffffff),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},pg=new ma,mg=new pa,hg=new aa,gg=new z,_g=class extends ho{constructor(e=new Es,t=new fg){super(),this.isPoints=!0,this.type=`Points`,this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),hg.copy(n.boundingSphere),hg.applyMatrix4(r),hg.radius+=i,e.ray.intersectsSphere(hg)===!1)return;pg.copy(r).invert(),mg.copy(e.ray).applyMatrix4(pg);let o=i/((this.scale.x+this.scale.y+this.scale.z)/3),s=o*o,c=n.index,l=n.attributes.position;if(c!==null){let n=Math.max(0,a.start),i=Math.min(c.count,a.start+a.count);for(let a=n,o=i;a<o;a++){let n=c.getX(a);gg.fromBufferAttribute(l,n),vg(gg,n,s,r,e,t,this)}}else{let n=Math.max(0,a.start),i=Math.min(l.count,a.start+a.count);for(let a=n,o=i;a<o;a++)gg.fromBufferAttribute(l,a),vg(gg,a,s,r,e,t,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function vg(e,t,n,r,i,a,o){let s=mg.distanceSqToPoint(e);if(s<n){let n=new z;mg.closestPointToPoint(e,n),n.applyMatrix4(r);let c=i.ray.origin.distanceTo(n);if(c<i.near||c>i.far)return;a.push({distance:c,distanceToRay:Math.sqrt(s),point:n,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var yg=class extends ai{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},bg=class{constructor(){this.type=`Curve`,this.arcLengthDivisions=200}getPoint(){return console.warn(`THREE.Curve: .getPoint() not implemented.`),null}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,r=this.getPoint(0),i=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),i+=n.distanceTo(r),t.push(i),r=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t){let n=this.getLengths(),r=0,i=n.length,a;a=t||e*n[i-1];let o=0,s=i-1,c;for(;o<=s;)if(r=Math.floor(o+(s-o)/2),(c=n[r]-a)<0)o=r+1;else if(c>0)s=r-1;else{s=r;break}if(r=s,n[r]===a)return r/(i-1);let l=n[r],u=n[r+1]-l,d=(a-l)/u;return(r+d)/(i-1)}getTangent(e,t){let n=e-1e-4,r=e+1e-4;n<0&&(n=0),r>1&&(r=1);let i=this.getPoint(n),a=this.getPoint(r),o=t||(i.isVector2?new R:new z);return o.copy(a).sub(i).normalize(),o}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t){let n=new z,r=[],i=[],a=[],o=new z,s=new ma;for(let t=0;t<=e;t++){let n=t/e;r[t]=this.getTangentAt(n,new z)}i[0]=new z,a[0]=new z;let c=Number.MAX_VALUE,l=Math.abs(r[0].x),u=Math.abs(r[0].y),d=Math.abs(r[0].z);l<=c&&(c=l,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(r[0],n).normalize(),i[0].crossVectors(r[0],o),a[0].crossVectors(r[0],i[0]);for(let t=1;t<=e;t++){if(i[t]=i[t-1].clone(),a[t]=a[t-1].clone(),o.crossVectors(r[t-1],r[t]),o.length()>2**-52){o.normalize();let e=Math.acos(or(r[t-1].dot(r[t]),-1,1));i[t].applyMatrix4(s.makeRotationAxis(o,e))}a[t].crossVectors(r[t],i[t])}if(t===!0){let t=Math.acos(or(i[0].dot(i[e]),-1,1));t/=e,r[0].dot(o.crossVectors(i[0],i[e]))>0&&(t=-t);for(let n=1;n<=e;n++)i[n].applyMatrix4(s.makeRotationAxis(r[n],t*n)),a[n].crossVectors(r[n],i[n])}return{tangents:r,normals:i,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.6,type:`Curve`,generator:`Curve.toJSON`}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}},xg=class extends bg{constructor(e=0,t=0,n=1,r=1,i=0,a=Math.PI*2,o=!1,s=0){super(),this.isEllipseCurve=!0,this.type=`EllipseCurve`,this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=r,this.aStartAngle=i,this.aEndAngle=a,this.aClockwise=o,this.aRotation=s}getPoint(e,t=new R){let n=Math.PI*2,r=this.aEndAngle-this.aStartAngle,i=Math.abs(r)<2**-52;for(;r<0;)r+=n;for(;r>n;)r-=n;r<2**-52&&(r=i?0:n),this.aClockwise===!0&&!i&&(r===n?r=-n:r-=n);let a=this.aStartAngle+e*r,o=this.aX+this.xRadius*Math.cos(a),s=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let e=Math.cos(this.aRotation),t=Math.sin(this.aRotation),n=o-this.aX,r=s-this.aY;o=n*e-r*t+this.aX,s=n*t+r*e+this.aY}return t.set(o,s)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},Sg=class extends xg{constructor(e,t,n,r,i,a){super(e,t,n,n,r,i,a),this.isArcCurve=!0,this.type=`ArcCurve`}};function Cg(){let e=0,t=0,n=0,r=0;function i(i,a,o,s){e=i,t=o,n=-3*i+3*a-2*o-s,r=2*i-2*a+o+s}return{initCatmullRom:function(e,t,n,r,a){i(t,n,a*(n-e),a*(r-t))},initNonuniformCatmullRom:function(e,t,n,r,a,o,s){let c=(t-e)/a-(n-e)/(a+o)+(n-t)/o,l=(n-t)/o-(r-t)/(o+s)+(r-n)/s;c*=o,l*=o,i(t,n,c,l)},calc:function(i){let a=i*i,o=a*i;return e+t*i+n*a+r*o}}}var wg=new z,Tg=new Cg,Eg=new Cg,e_=new Cg,t_=class extends bg{constructor(e=[],t=!1,n=`centripetal`,r=.5){super(),this.isCatmullRomCurve3=!0,this.type=`CatmullRomCurve3`,this.points=e,this.closed=t,this.curveType=n,this.tension=r}getPoint(e,t=new z){let n=this.points,r=n.length,i=(r-+!this.closed)*e,a=Math.floor(i),o=i-a,s,c;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:o===0&&a===r-1&&(a=r-2,o=1),this.closed||a>0?s=n[(a-1)%r]:(wg.subVectors(n[0],n[1]).add(n[0]),s=wg);let l=n[a%r],u=n[(a+1)%r];if(this.closed||a+2<r?c=n[(a+2)%r]:(wg.subVectors(n[r-1],n[r-2]).add(n[r-1]),c=wg),this.curveType===`centripetal`||this.curveType===`chordal`){let e=this.curveType===`chordal`?.5:.25,t=s.distanceToSquared(l)**+e,n=l.distanceToSquared(u)**+e,r=u.distanceToSquared(c)**+e;n<1e-4&&(n=1),t<1e-4&&(t=n),r<1e-4&&(r=n),Tg.initNonuniformCatmullRom(s.x,l.x,u.x,c.x,t,n,r),Eg.initNonuniformCatmullRom(s.y,l.y,u.y,c.y,t,n,r),e_.initNonuniformCatmullRom(s.z,l.z,u.z,c.z,t,n,r)}else this.curveType===`catmullrom`&&(Tg.initCatmullRom(s.x,l.x,u.x,c.x,this.tension),Eg.initCatmullRom(s.y,l.y,u.y,c.y,this.tension),e_.initCatmullRom(s.z,l.z,u.z,c.z,this.tension));return t.set(Tg.calc(o),Eg.calc(o),e_.calc(o)),t}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new z().fromArray(n))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function n_(e,t,n,r,i){let a=(r-t)*.5,o=(i-n)*.5,s=e*e,c=e*s;return(2*n-2*r+a+o)*c+(-3*n+3*r-2*a-o)*s+a*e+n}function r_(e,t,n,r){return function(e,t){let n=1-e;return n*n*t}(e,t)+2*(1-e)*e*n+e*e*r}function i_(e,t,n,r,i){return function(e,t){let n=1-e;return n*n*n*t}(e,t)+function(e,t){let n=1-e;return 3*n*n*e*t}(e,n)+3*(1-e)*e*e*r+e*e*e*i}var a_=class extends bg{constructor(e=new R,t=new R,n=new R,r=new R){super(),this.isCubicBezierCurve=!0,this.type=`CubicBezierCurve`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new R){let n=this.v0,r=this.v1,i=this.v2,a=this.v3;return t.set(i_(e,n.x,r.x,i.x,a.x),i_(e,n.y,r.y,i.y,a.y)),t}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},o_=class extends bg{constructor(e=new z,t=new z,n=new z,r=new z){super(),this.isCubicBezierCurve3=!0,this.type=`CubicBezierCurve3`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new z){let n=this.v0,r=this.v1,i=this.v2,a=this.v3;return t.set(i_(e,n.x,r.x,i.x,a.x),i_(e,n.y,r.y,i.y,a.y),i_(e,n.z,r.z,i.z,a.z)),t}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},s_=class extends bg{constructor(e=new R,t=new R){super(),this.isLineCurve=!0,this.type=`LineCurve`,this.v1=e,this.v2=t}getPoint(e,t=new R){return e===1?t.copy(this.v2):(t.copy(this.v2).sub(this.v1),t.multiplyScalar(e).add(this.v1)),t}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new R){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},c_=class extends bg{constructor(e=new z,t=new z){super(),this.isLineCurve3=!0,this.type=`LineCurve3`,this.v1=e,this.v2=t}getPoint(e,t=new z){return e===1?t.copy(this.v2):(t.copy(this.v2).sub(this.v1),t.multiplyScalar(e).add(this.v1)),t}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new z){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},l_=class extends bg{constructor(e=new R,t=new R,n=new R){super(),this.isQuadraticBezierCurve=!0,this.type=`QuadraticBezierCurve`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new R){let n=this.v0,r=this.v1,i=this.v2;return t.set(r_(e,n.x,r.x,i.x),r_(e,n.y,r.y,i.y)),t}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},u_=class extends bg{constructor(e=new z,t=new z,n=new z){super(),this.isQuadraticBezierCurve3=!0,this.type=`QuadraticBezierCurve3`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new z){let n=this.v0,r=this.v1,i=this.v2;return t.set(r_(e,n.x,r.x,i.x),r_(e,n.y,r.y,i.y),r_(e,n.z,r.z,i.z)),t}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},d_=Object.freeze({__proto__:null,ArcCurve:Sg,CatmullRomCurve3:t_,CubicBezierCurve:a_,CubicBezierCurve3:o_,EllipseCurve:xg,LineCurve:s_,LineCurve3:c_,QuadraticBezierCurve:l_,QuadraticBezierCurve3:u_,SplineCurve:class extends bg{constructor(e=[]){super(),this.isSplineCurve=!0,this.type=`SplineCurve`,this.points=e}getPoint(e,t=new R){let n=this.points,r=(n.length-1)*e,i=Math.floor(r),a=r-i,o=n[i===0?i:i-1],s=n[i],c=n[i>n.length-2?n.length-1:i+1],l=n[i>n.length-3?n.length-1:i+2];return t.set(n_(a,o.x,s.x,c.x,l.x),n_(a,o.y,s.y,c.y,l.y)),t}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new R().fromArray(n))}return this}}}),f_=class e extends Es{constructor(e=1,t=32,n=0,r=Math.PI*2){super(),this.type=`CircleGeometry`,this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:r},t=Math.max(3,t);let i=[],a=[],o=[],s=[],c=new z,l=new R;a.push(0,0,0),o.push(0,0,1),s.push(.5,.5);for(let i=0,u=3;i<=t;i++,u+=3){let d=n+i/t*r;c.x=e*Math.cos(d),c.y=e*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),l.x=(a[u]/e+1)/2,l.y=(a[u+1]/e+1)/2,s.push(l.x,l.y)}for(let e=1;e<=t;e++)i.push(e,e+1,0);this.setIndex(i),this.setAttribute(`position`,new vs(a,3)),this.setAttribute(`normal`,new vs(o,3)),this.setAttribute(`uv`,new vs(s,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.segments,t.thetaStart,t.thetaLength)}},p_=class e extends Es{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;(function(){let a=new z,_=new z,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let n=0;n<r;n++)for(let r=0;r<i;r++){let a=m[r][n],o=m[r+1][n],s=m[r+1][n+1],c=m[r][n+1];(e>0||r!==0)&&(l.push(a,o,c),v+=3),(t>0||r!==i-1)&&(l.push(o,s,c),v+=3)}c.addGroup(g,v,0),g+=v})(),a===!1&&(e>0&&_(!0),t>0&&_(!1)),this.setIndex(l),this.setAttribute(`position`,new vs(u,3)),this.setAttribute(`normal`,new vs(d,3)),this.setAttribute(`uv`,new vs(f,2));function _(n){let i=p,a=new R,m=new z,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},m_=class e extends p_{constructor(e=1,t=1,n=32,r=1,i=!1,a=0,o=Math.PI*2){super(0,e,t,n,r,i,a,o),this.type=`ConeGeometry`,this.parameters={radius:e,height:t,radialSegments:n,heightSegments:r,openEnded:i,thetaStart:a,thetaLength:o}}static fromJSON(t){return new e(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},h_=class e extends Es{constructor(e=.5,t=1,n=32,r=1,i=0,a=Math.PI*2){super(),this.type=`RingGeometry`,this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:r,thetaStart:i,thetaLength:a},n=Math.max(3,n),r=Math.max(1,r);let o=[],s=[],c=[],l=[],u=e,d=(t-e)/r,f=new z,p=new R;for(let e=0;e<=r;e++){for(let e=0;e<=n;e++){let r=i+e/n*a;f.x=u*Math.cos(r),f.y=u*Math.sin(r),s.push(f.x,f.y,f.z),c.push(0,0,1),p.x=(f.x/t+1)/2,p.y=(f.y/t+1)/2,l.push(p.x,p.y)}u+=d}for(let e=0;e<r;e++){let t=e*(n+1);for(let e=0;e<n;e++){let r=e+t,i=r+n+1,a=r+n+2,s=r+1;o.push(r,i,s),o.push(i,a,s)}}this.setIndex(o),this.setAttribute(`position`,new vs(s,3)),this.setAttribute(`normal`,new vs(c,3)),this.setAttribute(`uv`,new vs(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}},g_=class e extends Es{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new z,d=new z,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=0;f===0&&a===0?v=.5/t:f===n&&s===Math.PI&&(v=-.5/t);for(let n=0;n<=t;n++){let s=n/t;u.x=-e*Math.cos(r+s*i)*Math.sin(a+_*o),u.y=e*Math.cos(a+_*o),u.z=e*Math.sin(r+s*i)*Math.sin(a+_*o),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(s+v,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new vs(p,3)),this.setAttribute(`normal`,new vs(m,3)),this.setAttribute(`uv`,new vs(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},__=class e extends Es{constructor(e=new u_(new z(-1,-1,0),new z(-1,1,0),new z(1,1,0)),t=64,n=1,r=8,i=!1){super(),this.type=`TubeGeometry`,this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:r,closed:i};let a=e.computeFrenetFrames(t,i);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new z,s=new z,c=new R,l=new z,u=[],d=[],f=[],p=[];(function(){for(let e=0;e<t;e++)m(e);m(i===!1?t:0),function(){for(let e=0;e<=t;e++)for(let n=0;n<=r;n++)c.x=e/t,c.y=n/r,f.push(c.x,c.y)}(),function(){for(let e=1;e<=t;e++)for(let t=1;t<=r;t++){let n=(r+1)*(e-1)+(t-1),i=(r+1)*e+(t-1),a=(r+1)*e+t,o=(r+1)*(e-1)+t;p.push(n,i,o),p.push(i,a,o)}}()})(),this.setIndex(p),this.setAttribute(`position`,new vs(u,3)),this.setAttribute(`normal`,new vs(d,3)),this.setAttribute(`uv`,new vs(f,2));function m(i){l=e.getPointAt(i/t,l);let c=a.normals[i],f=a.binormals[i];for(let e=0;e<=r;e++){let t=e/r*Math.PI*2,i=Math.sin(t),a=-Math.cos(t);s.x=a*c.x+i*f.x,s.y=a*c.y+i*f.y,s.z=a*c.z+i*f.z,s.normalize(),d.push(s.x,s.y,s.z),o.x=l.x+n*s.x,o.y=l.y+n*s.y,o.z=l.z+n*s.z,u.push(o.x,o.y,o.z)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(t){return new e(new d_[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}},v_=class extends ls{static get type(){return`MeshLambertMaterial`}constructor(e){super(),this.isMeshLambertMaterial=!0,this.color=new B(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new B(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new R(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new wa,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}};function y_(e,t,n){return!e||!n&&e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}var b_=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];e:{t:{let a;n:{r:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break r;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break t}a=t.length;break n}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break t}a=n,n=0;break n}break e}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],(i=t[n-1])===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`call to abstract method`)}intervalChanged_(){}},x_=class extends b_{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:mn,endingEnd:mn}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case hn:i=e,o=2*t-n;break;case gn:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case hn:a=e,s=2*n-t;break;case gn:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},S_=class extends b_{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},C_=class extends b_{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},w_=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=y_(t,this.TimeBufferType),this.values=y_(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:y_(e.times,Array),values:y_(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new C_(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new S_(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new x_(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case dn:t=this.InterpolantFactoryMethodDiscrete;break;case fn:t=this.InterpolantFactoryMethodLinear;break;case pn:t=this.InterpolantFactoryMethodSmooth}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return console.warn(`THREE.KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return dn;case this.InterpolantFactoryMethodLinear:return fn;case this.InterpolantFactoryMethodSmooth:return pn}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error(`THREE.KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(console.error(`THREE.KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){console.error(`THREE.KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){console.error(`THREE.KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&ArrayBuffer.isView(r)&&!(r instanceof DataView))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){console.error(`THREE.KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===pn,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=new this.constructor(this.name,e,t);return n.createInterpolant=this.createInterpolant,n}};w_.prototype.TimeBufferType=Float32Array,w_.prototype.ValueBufferType=Float32Array,w_.prototype.DefaultInterpolation=fn;var T_=class extends w_{constructor(e,t,n){super(e,t,n)}};T_.prototype.ValueTypeName=`bool`,T_.prototype.ValueBufferType=Array,T_.prototype.DefaultInterpolation=dn,T_.prototype.InterpolantFactoryMethodLinear=void 0,T_.prototype.InterpolantFactoryMethodSmooth=void 0;var E_=class extends w_{};E_.prototype.ValueTypeName=`color`;var e1=class extends w_{};e1.prototype.ValueTypeName=`number`;var t1=class extends b_{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)di.slerpFlat(i,0,a,c-o,a,c,s);return i}},n1=class extends w_{InterpolantFactoryMethodLinear(e){return new t1(this.times,this.values,this.getValueSize(),e)}};n1.prototype.ValueTypeName=`quaternion`,n1.prototype.InterpolantFactoryMethodSmooth=void 0;var r1=class extends w_{constructor(e,t,n){super(e,t,n)}};r1.prototype.ValueTypeName=`string`,r1.prototype.ValueBufferType=Array,r1.prototype.DefaultInterpolation=dn,r1.prototype.InterpolantFactoryMethodLinear=void 0,r1.prototype.InterpolantFactoryMethodSmooth=void 0;var i1=class extends w_{};i1.prototype.ValueTypeName=`vector`;var a1=class extends ho{constructor(e,t=1){super(),this.isLight=!0,this.type=`Light`,this.color=new B(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}},o1=class extends a1{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type=`HemisphereLight`,this.position.copy(ho.DEFAULT_UP),this.updateMatrix(),this.groundColor=new B(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}},s1=new ma,c1=new z,l1=new z,u1=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new R(512,512),this.map=null,this.mapPass=null,this.matrix=new ma,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new ll,this._frameExtents=new R(1,1),this._viewportCount=1,this._viewports=[new oi(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,n=this.matrix;c1.setFromMatrixPosition(e.matrixWorld),t.position.copy(c1),l1.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(l1),t.updateMatrixWorld(),s1.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(s1),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(s1)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},d1=new ma,f1=new z,p1=new z,m1=class extends u1{constructor(){super(new wc(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new R(4,2),this._viewportCount=6,this._viewports=[new oi(2,1,1,1),new oi(0,1,1,1),new oi(3,1,1,1),new oi(1,1,1,1),new oi(3,0,1,1),new oi(1,0,1,1)],this._cubeDirections=[new z(1,0,0),new z(-1,0,0),new z(0,0,1),new z(0,0,-1),new z(0,1,0),new z(0,-1,0)],this._cubeUps=[new z(0,1,0),new z(0,1,0),new z(0,1,0),new z(0,1,0),new z(0,0,1),new z(0,0,-1)]}updateMatrices(e,t=0){let n=this.camera,r=this.matrix,i=e.distance||n.far;i!==n.far&&(n.far=i,n.updateProjectionMatrix()),f1.setFromMatrixPosition(e.matrixWorld),n.position.copy(f1),p1.copy(n.position),p1.add(this._cubeDirections[t]),n.up.copy(this._cubeUps[t]),n.lookAt(p1),n.updateMatrixWorld(),r.makeTranslation(-f1.x,-f1.y,-f1.z),d1.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(d1)}},h1=class extends a1{constructor(e,t,n=0,r=2){super(e,t),this.isPointLight=!0,this.type=`PointLight`,this.distance=n,this.decay=r,this.shadow=new m1}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}},g1=class extends u1{constructor(){super(new Cl(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},_1=class extends a1{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type=`DirectionalLight`,this.position.copy(ho.DEFAULT_UP),this.updateMatrix(),this.target=new ho,this.shadow=new g1}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}},v1=class extends a1{constructor(e,t){super(e,t),this.isAmbientLight=!0,this.type=`AmbientLight`}},y1=class extends Es{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type=`InstancedBufferGeometry`,this.instanceCount=1/0}copy(e){return super.copy(e),this.instanceCount=e.instanceCount,this}toJSON(){let e=super.toJSON();return e.instanceCount=this.instanceCount,e.isInstancedBufferGeometry=!0,e}},b1=RegExp(`[\\[\\]\\.:\\/]`,`g`),x1=`[^\\[\\]\\.:\\/]`,S1=`((?:WC+[\\/:])*)`.replace(`WC`,x1),C1=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,x1),w1=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,x1),T1=RegExp(`^`+S1+`([^\\[\\]:\\/]+)?`+C1+w1+`$`),E1=[`material`,`materials`,`bones`,`map`],e0=class{constructor(e,t,n){let r=n||t0.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},t0=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(b1,``)}static parseTrackName(e){let t=T1.exec(e);if(t===null)throw Error(`PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);E1.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn(`THREE.PropertyBinding: No target node found for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){console.error(`THREE.PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){console.error(`THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){console.error(`THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){console.error(`THREE.PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){console.error(`THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){console.error(`THREE.PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){console.error(`THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){let e=n.nodeName;console.error(`THREE.PropertyBinding: Trying to update property for track: `+e+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.needsUpdate===void 0?t.matrixWorldNeedsUpdate!==void 0&&(s=this.Versioning.MatrixWorldNeedsUpdate):s=this.Versioning.NeedsUpdate;let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){console.error(`THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){console.error(`THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};t0.Composite=e0,t0.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},t0.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},t0.prototype.GetterByBindingType=[t0.prototype._getValue_direct,t0.prototype._getValue_array,t0.prototype._getValue_arrayElement,t0.prototype._getValue_toArray],t0.prototype.SetterByBindingTypeAndVersioning=[[t0.prototype._setValue_direct,t0.prototype._setValue_direct_setNeedsUpdate,t0.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[t0.prototype._setValue_array,t0.prototype._setValue_array_setNeedsUpdate,t0.prototype._setValue_array_setMatrixWorldNeedsUpdate],[t0.prototype._setValue_arrayElement,t0.prototype._setValue_arrayElement_setNeedsUpdate,t0.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[t0.prototype._setValue_fromArray,t0.prototype._setValue_fromArray_setNeedsUpdate,t0.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var n0=new ma,r0=class{constructor(e,t,n=0,r=1/0){this.ray=new pa(e,t),this.near=n,this.far=r,this.camera=null,this.layers=new Ta,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):console.error(`THREE.Raycaster: Unsupported camera type: `+t.type)}setFromXRController(e){return n0.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(n0),this}intersectObject(e,t=!0,n=[]){return a0(e,this,n,t),n.sort(i0),n}intersectObjects(e,t=!0,n=[]){for(let r=0,i=e.length;r<i;r++)a0(e[r],this,n,t);return n.sort(i0),n}};function i0(e,t){return e.distance-t.distance}function a0(e,t,n,r){let i=!0;if(e.layers.test(t.layers)&&e.raycast(t,n)===!1&&(i=!1),i===!0&&r===!0){let r=e.children;for(let e=0,i=r.length;e<i;e++)a0(r[e],t,n,!0)}}var o0=class{constructor(e=1,t=0,n=0){return this.radius=e,this.phi=t,this.theta=n,this}set(e,t,n){return this.radius=e,this.phi=t,this.theta=n,this}copy(e){return this.radius=e.radius,this.phi=e.phi,this.theta=e.theta,this}makeSafe(){return this.phi=Math.max(1e-6,Math.min(Math.PI-1e-6,this.phi)),this}setFromVector3(e){return this.setFromCartesianCoords(e.x,e.y,e.z)}setFromCartesianCoords(e,t,n){return this.radius=Math.sqrt(e*e+t*t+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(e,n),this.phi=Math.acos(or(t/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}},s0=class extends er{constructor(e,t=null){super(),this.object=e,this.domElement=t,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(){}disconnect(){}dispose(){}update(){}};typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`170`}})),typeof window<`u`&&(window.__THREE__?console.warn(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`170`);var c0={type:`change`},l0={type:`start`},u0={type:`end`},d0=new pa,f0=new ol,p0=Math.cos(70*dr.DEG2RAD),m0=new z,h0=2*Math.PI,g0={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},_0=1e-6,v0=class extends s0{constructor(e,t=null){super(e,t),this.state=g0.NONE,this.enabled=!0,this.target=new z,this.cursor=new z,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:`ArrowLeft`,UP:`ArrowUp`,RIGHT:`ArrowRight`,BOTTOM:`ArrowDown`},this.mouseButtons={LEFT:N.ROTATE,MIDDLE:N.DOLLY,RIGHT:N.PAN},this.touches={ONE:P.ROTATE,TWO:P.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._domElementKeyEvents=null,this._lastPosition=new z,this._lastQuaternion=new di,this._lastTargetPosition=new z,this._quat=new di().setFromUnitVectors(e.up,new z(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new o0,this._sphericalDelta=new o0,this._scale=1,this._panOffset=new z,this._rotateStart=new R,this._rotateEnd=new R,this._rotateDelta=new R,this._panStart=new R,this._panEnd=new R,this._panDelta=new R,this._dollyStart=new R,this._dollyEnd=new R,this._dollyDelta=new R,this._dollyDirection=new z,this._mouse=new R,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=b0.bind(this),this._onPointerDown=y0.bind(this),this._onPointerUp=x0.bind(this),this._onContextMenu=tv.bind(this),this._onMouseWheel=w0.bind(this),this._onKeyDown=T0.bind(this),this._onTouchStart=E0.bind(this),this._onTouchMove=ev.bind(this),this._onMouseDown=S0.bind(this),this._onMouseMove=C0.bind(this),this._interceptControlDown=nv.bind(this),this._interceptControlUp=rv.bind(this),this.domElement!==null&&this.connect(),this.update()}connect(){this.domElement.addEventListener(`pointerdown`,this._onPointerDown),this.domElement.addEventListener(`pointercancel`,this._onPointerUp),this.domElement.addEventListener(`contextmenu`,this._onContextMenu),this.domElement.addEventListener(`wheel`,this._onMouseWheel,{passive:!1}),this.domElement.getRootNode().addEventListener(`keydown`,this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction=`none`}disconnect(){this.domElement.removeEventListener(`pointerdown`,this._onPointerDown),this.domElement.removeEventListener(`pointermove`,this._onPointerMove),this.domElement.removeEventListener(`pointerup`,this._onPointerUp),this.domElement.removeEventListener(`pointercancel`,this._onPointerUp),this.domElement.removeEventListener(`wheel`,this._onMouseWheel),this.domElement.removeEventListener(`contextmenu`,this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.getRootNode().removeEventListener(`keydown`,this._interceptControlDown,{capture:!0}),this.domElement.style.touchAction=`auto`}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(e){e.addEventListener(`keydown`,this._onKeyDown),this._domElementKeyEvents=e}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener(`keydown`,this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(c0),this.update(),this.state=g0.NONE}update(e=null){let t=this.object.position;m0.copy(t).sub(this.target),m0.applyQuaternion(this._quat),this._spherical.setFromVector3(m0),this.autoRotate&&this.state===g0.NONE&&this._rotateLeft(this._getAutoRotationAngle(e)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let n=this.minAzimuthAngle,r=this.maxAzimuthAngle;isFinite(n)&&isFinite(r)&&(n<-Math.PI?n+=h0:n>Math.PI&&(n-=h0),r<-Math.PI?r+=h0:r>Math.PI&&(r-=h0),n<=r?this._spherical.theta=Math.max(n,Math.min(r,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(n+r)/2?Math.max(n,this._spherical.theta):Math.min(r,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let i=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let e=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),i=e!=this._spherical.radius}if(m0.setFromSpherical(this._spherical),m0.applyQuaternion(this._quatInverse),t.copy(this.target).add(m0),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let e=null;if(this.object.isPerspectiveCamera){let t=m0.length();e=this._clampDistance(t*this._scale);let n=t-e;this.object.position.addScaledVector(this._dollyDirection,n),this.object.updateMatrixWorld(),i=!!n}else if(this.object.isOrthographicCamera){let t=new z(this._mouse.x,this._mouse.y,0);t.unproject(this.object);let n=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),i=n!==this.object.zoom;let r=new z(this._mouse.x,this._mouse.y,0);r.unproject(this.object),this.object.position.sub(r).add(t),this.object.updateMatrixWorld(),e=m0.length()}else console.warn(`WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled.`),this.zoomToCursor=!1;e!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(e).add(this.object.position):(d0.origin.copy(this.object.position),d0.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(d0.direction))<p0?this.object.lookAt(this.target):(f0.setFromNormalAndCoplanarPoint(this.object.up,this.target),d0.intersectPlane(f0,this.target))))}else if(this.object.isOrthographicCamera){let e=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),e!==this.object.zoom&&(this.object.updateProjectionMatrix(),i=!0)}return this._scale=1,this._performCursorZoom=!1,i||this._lastPosition.distanceToSquared(this.object.position)>_0||8*(1-this._lastQuaternion.dot(this.object.quaternion))>_0||this._lastTargetPosition.distanceToSquared(this.target)>_0?(this.dispatchEvent(c0),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(e){return e===null?h0/60/60*this.autoRotateSpeed:h0/60*this.autoRotateSpeed*e}_getZoomScale(e){let t=Math.abs(e*.01);return .95**(this.zoomSpeed*t)}_rotateLeft(e){this._sphericalDelta.theta-=e}_rotateUp(e){this._sphericalDelta.phi-=e}_panLeft(e,t){m0.setFromMatrixColumn(t,0),m0.multiplyScalar(-e),this._panOffset.add(m0)}_panUp(e,t){this.screenSpacePanning===!0?m0.setFromMatrixColumn(t,1):(m0.setFromMatrixColumn(t,0),m0.crossVectors(this.object.up,m0)),m0.multiplyScalar(e),this._panOffset.add(m0)}_pan(e,t){let n=this.domElement;if(this.object.isPerspectiveCamera){let r=this.object.position;m0.copy(r).sub(this.target);let i=m0.length();i*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*e*i/n.clientHeight,this.object.matrix),this._panUp(2*t*i/n.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(e*(this.object.right-this.object.left)/this.object.zoom/n.clientWidth,this.object.matrix),this._panUp(t*(this.object.top-this.object.bottom)/this.object.zoom/n.clientHeight,this.object.matrix)):(console.warn(`WARNING: OrbitControls.js encountered an unknown camera type - pan disabled.`),this.enablePan=!1)}_dollyOut(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=e:(console.warn(`WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled.`),this.enableZoom=!1)}_dollyIn(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=e:(console.warn(`WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled.`),this.enableZoom=!1)}_updateZoomParameters(e,t){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let n=this.domElement.getBoundingClientRect(),r=e-n.left,i=t-n.top,a=n.width,o=n.height;this._mouse.x=r/a*2-1,this._mouse.y=-(i/o)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(e){return Math.max(this.minDistance,Math.min(this.maxDistance,e))}_handleMouseDownRotate(e){this._rotateStart.set(e.clientX,e.clientY)}_handleMouseDownDolly(e){this._updateZoomParameters(e.clientX,e.clientX),this._dollyStart.set(e.clientX,e.clientY)}_handleMouseDownPan(e){this._panStart.set(e.clientX,e.clientY)}_handleMouseMoveRotate(e){this._rotateEnd.set(e.clientX,e.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(h0*this._rotateDelta.x/t.clientHeight),this._rotateUp(h0*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(e){this._dollyEnd.set(e.clientX,e.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.update()}_handleMouseMovePan(e){this._panEnd.set(e.clientX,e.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(e){this._updateZoomParameters(e.clientX,e.clientY),e.deltaY<0?this._dollyIn(this._getZoomScale(e.deltaY)):e.deltaY>0&&this._dollyOut(this._getZoomScale(e.deltaY)),this.update()}_handleKeyDown(e){let t=!1;switch(e.code){case this.keys.UP:e.ctrlKey||e.metaKey||e.shiftKey?this._rotateUp(h0*this.rotateSpeed/this.domElement.clientHeight):this._pan(0,this.keyPanSpeed),t=!0;break;case this.keys.BOTTOM:e.ctrlKey||e.metaKey||e.shiftKey?this._rotateUp(-h0*this.rotateSpeed/this.domElement.clientHeight):this._pan(0,-this.keyPanSpeed),t=!0;break;case this.keys.LEFT:e.ctrlKey||e.metaKey||e.shiftKey?this._rotateLeft(h0*this.rotateSpeed/this.domElement.clientHeight):this._pan(this.keyPanSpeed,0),t=!0;break;case this.keys.RIGHT:e.ctrlKey||e.metaKey||e.shiftKey?this._rotateLeft(-h0*this.rotateSpeed/this.domElement.clientHeight):this._pan(-this.keyPanSpeed,0),t=!0}t&&(e.preventDefault(),this.update())}_handleTouchStartRotate(e){if(this._pointers.length===1)this._rotateStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),r=.5*(e.pageY+t.y);this._rotateStart.set(n,r)}}_handleTouchStartPan(e){if(this._pointers.length===1)this._panStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),r=.5*(e.pageY+t.y);this._panStart.set(n,r)}}_handleTouchStartDolly(e){let t=this._getSecondPointerPosition(e),n=e.pageX-t.x,r=e.pageY-t.y,i=Math.sqrt(n*n+r*r);this._dollyStart.set(0,i)}_handleTouchStartDollyPan(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enablePan&&this._handleTouchStartPan(e)}_handleTouchStartDollyRotate(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enableRotate&&this._handleTouchStartRotate(e)}_handleTouchMoveRotate(e){if(this._pointers.length==1)this._rotateEnd.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),r=.5*(e.pageY+t.y);this._rotateEnd.set(n,r)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(h0*this._rotateDelta.x/t.clientHeight),this._rotateUp(h0*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(e){if(this._pointers.length===1)this._panEnd.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),r=.5*(e.pageY+t.y);this._panEnd.set(n,r)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(e){let t=this._getSecondPointerPosition(e),n=e.pageX-t.x,r=e.pageY-t.y,i=Math.sqrt(n*n+r*r);this._dollyEnd.set(0,i),this._dollyDelta.set(0,(this._dollyEnd.y/this._dollyStart.y)**+this.zoomSpeed),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let a=(e.pageX+t.x)*.5,o=(e.pageY+t.y)*.5;this._updateZoomParameters(a,o)}_handleTouchMoveDollyPan(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enablePan&&this._handleTouchMovePan(e)}_handleTouchMoveDollyRotate(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enableRotate&&this._handleTouchMoveRotate(e)}_addPointer(e){this._pointers.push(e.pointerId)}_removePointer(e){delete this._pointerPositions[e.pointerId];for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId){this._pointers.splice(t,1);return}}_isTrackingPointer(e){for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId)return!0;return!1}_trackPointer(e){let t=this._pointerPositions[e.pointerId];t===void 0&&(t=new R,this._pointerPositions[e.pointerId]=t),t.set(e.pageX,e.pageY)}_getSecondPointerPosition(e){let t=e.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[t]}_customWheelEvent(e){let t=e.deltaMode,n={clientX:e.clientX,clientY:e.clientY,deltaY:e.deltaY};switch(t){case 1:n.deltaY*=16;break;case 2:n.deltaY*=100}return e.ctrlKey&&!this._controlActive&&(n.deltaY*=10),n}};function y0(e){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(e.pointerId),this.domElement.addEventListener(`pointermove`,this._onPointerMove),this.domElement.addEventListener(`pointerup`,this._onPointerUp)),this._isTrackingPointer(e)||(this._addPointer(e),e.pointerType===`touch`?this._onTouchStart(e):this._onMouseDown(e)))}function b0(e){this.enabled!==!1&&(e.pointerType===`touch`?this._onTouchMove(e):this._onMouseMove(e))}function x0(e){switch(this._removePointer(e),this._pointers.length){case 0:this.domElement.releasePointerCapture(e.pointerId),this.domElement.removeEventListener(`pointermove`,this._onPointerMove),this.domElement.removeEventListener(`pointerup`,this._onPointerUp),this.dispatchEvent(u0),this.state=g0.NONE;break;case 1:let t=this._pointers[0],n=this._pointerPositions[t];this._onTouchStart({pointerId:t,pageX:n.x,pageY:n.y})}}function S0(e){let t;switch(e.button){case 0:t=this.mouseButtons.LEFT;break;case 1:t=this.mouseButtons.MIDDLE;break;case 2:t=this.mouseButtons.RIGHT;break;default:t=-1}switch(t){case N.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(e),this.state=g0.DOLLY;break;case N.ROTATE:if(e.ctrlKey||e.metaKey||e.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(e),this.state=g0.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(e),this.state=g0.ROTATE}break;case N.PAN:if(e.ctrlKey||e.metaKey||e.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(e),this.state=g0.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(e),this.state=g0.PAN}break;default:this.state=g0.NONE}this.state!==g0.NONE&&this.dispatchEvent(l0)}function C0(e){switch(this.state){case g0.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(e);break;case g0.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(e);break;case g0.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(e)}}function w0(e){this.enabled!==!1&&this.enableZoom!==!1&&this.state===g0.NONE&&(e.preventDefault(),this.dispatchEvent(l0),this._handleMouseWheel(this._customWheelEvent(e)),this.dispatchEvent(u0))}function T0(e){this.enabled!==!1&&this.enablePan!==!1&&this._handleKeyDown(e)}function E0(e){switch(this._trackPointer(e),this._pointers.length){case 1:switch(this.touches.ONE){case P.ROTATE:if(this.enableRotate===!1)return;this._handleTouchStartRotate(e),this.state=g0.TOUCH_ROTATE;break;case P.PAN:if(this.enablePan===!1)return;this._handleTouchStartPan(e),this.state=g0.TOUCH_PAN;break;default:this.state=g0.NONE}break;case 2:switch(this.touches.TWO){case P.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(e),this.state=g0.TOUCH_DOLLY_PAN;break;case P.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(e),this.state=g0.TOUCH_DOLLY_ROTATE;break;default:this.state=g0.NONE}break;default:this.state=g0.NONE}this.state!==g0.NONE&&this.dispatchEvent(l0)}function ev(e){switch(this._trackPointer(e),this.state){case g0.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(e),this.update();break;case g0.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(e),this.update();break;case g0.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(e),this.update();break;case g0.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(e),this.update();break;default:this.state=g0.NONE}}function tv(e){this.enabled!==!1&&e.preventDefault()}function nv(e){e.key===`Control`&&(this._controlActive=!0,this.domElement.getRootNode().addEventListener(`keyup`,this._interceptControlUp,{passive:!0,capture:!0}))}function rv(e){e.key===`Control`&&(this._controlActive=!1,this.domElement.getRootNode().removeEventListener(`keyup`,this._interceptControlUp,{passive:!0,capture:!0}))}var iv=class{over;mask;a;m;constructor(e,t){let n=()=>{let n=document.createElement(`canvas`);return n.width=e,n.height=t,n},r=e=>{let t=new yg(e);return t.flipY=!1,t.generateMipmaps=!0,t.minFilter=F,t.anisotropy=8,t};this.a=n(),this.m=n(),this.over=r(this.a),this.mask=r(this.m),this.over.premultiplyAlpha=!0}draw(e,t,n){let r=this.a.width,i=this.a.height,a=r/e.w,o=i/e.h,s=Math.max(1,r/2048),c=(t,n,r)=>{t.beginPath();for(let i of n)for(let n of[0,360,-360])if(!(i.bbox[2]+n<e.x||i.bbox[0]+n>e.x+e.w||i.bbox[3]<e.y||i.bbox[1]>e.y+e.h))for(let s of i.rings){let i=NaN,c=NaN;for(let r=0;r<s.length;r+=2){let l=(s[r]+n-e.x)*a,u=(e.y+e.h-s[r+1])*o;r&&r<s.length-2&&Math.abs(l-i)<.6&&Math.abs(u-c)<.6||(r?t.lineTo(l,u):t.moveTo(l,u),i=l,c=u)}r&&t.closePath()}};if(n){let e=this.m.getContext(`2d`);e.globalCompositeOperation=`source-over`,e.fillStyle=`#000`,e.fillRect(0,0,r,i),e.globalCompositeOperation=`lighter`,c(e,t.countries,!0),e.fillStyle=`#f00`,e.fill(),c(e,t.ice,!0),e.fillStyle=`#00f`,e.fill(),c(e,t.lakes,!0),e.fillStyle=`#0f0`,e.fill(),this.mask.needsUpdate=!0}let l=this.a.getContext(`2d`);if(l.clearRect(0,0,r,i),l.lineJoin=`round`,t.fill&&t.show.fill>0){let e=new Map;for(let n of t.countries){let r=t.fill.get(n.p.a)??`#8f9a9c`;e.has(r)?e.get(r).push(n):e.set(r,[n])}l.globalAlpha=t.show.fill;for(let[t,n]of e)c(l,n,!0),l.fillStyle=t,l.fill(`evenodd`)}if(t.image&&t.show.fill>0){l.save(),c(l,t.countries,!0),l.clip(`evenodd`),l.globalAlpha=t.show.fill,l.imageSmoothingEnabled=!1;for(let n of[0,360,-360])l.drawImage(t.image,(-191+n-e.x)*a,(e.y+e.h-90)*o,360*a,180*o);l.restore()}if(t.zones&&t.show.fill>0){let e=new Map;for(let n of t.zones)e.has(n.c)?e.get(n.c).push(n.f):e.set(n.c,[n.f]);l.globalAlpha=t.show.fill;for(let[t,n]of e)c(l,n,!0),l.fillStyle=t,l.fill(`evenodd`),l.strokeStyle=`#ffffff`,l.lineWidth=.8*s,l.stroke()}let u=360/e.w;if(t.show.rivers>0){l.globalAlpha=t.show.rivers,l.strokeStyle=t.dark?`#4fb3d9`:`#2a7fae`;let e=u<1.5?3:u<4?5:u<9?8:12;for(let[n,r,i]of[[0,3,1.7],[4,6,1.2],[7,12,.8]]){let a=t.rivers.filter(t=>t.p.r>=n&&t.p.r<=r&&t.p.r<=e);a.length&&(c(l,a,!1),l.lineWidth=i*s*(u>6?1.5:.9),l.stroke())}}t.show.lakes>0&&(l.globalAlpha=t.show.lakes,c(l,t.lakes,!0),l.fillStyle=t.dark?`#14506b`:`#5fb0d0`,l.fill(),l.strokeStyle=t.dark?`#3f8fae`:`#2a7fae`,l.lineWidth=.7*s,l.stroke()),t.show.borders>0&&(l.globalAlpha=t.show.borders,l.strokeStyle=t.dark?`#cfe3e6`:`#3a1730`,t.dark&&(l.globalAlpha=t.show.borders*.55),l.lineWidth=(u>6?2:1.15)*s,c(l,t.borders,!1),l.stroke(),l.setLineDash([5*s,4*s]),l.strokeStyle=`#8d2f6b`,c(l,t.disputed,!1),l.stroke(),l.setLineDash([])),t.highlight&&(l.globalAlpha=1,c(l,t.countries.filter(e=>e.p.a===t.highlight),!0),l.strokeStyle=`#ff4fa3`,l.lineWidth=(u>3?4:2.2)*s,l.stroke()),l.globalAlpha=1,this.over.needsUpdate=!0}},av=e({AI:()=>dy,ANOM:()=>vy,AURORA:()=>my,BASIN:()=>r2,CATS:()=>n2,CLASSES:()=>xv,CLOUD:()=>ly,DEPTH:()=>wv,EROS:()=>e2,FRONT:()=>i2,HGT300:()=>bv,ICE:()=>wy,IR:()=>uy,JET:()=>hv,KOP:()=>ry,KOPN:()=>iy,LAND:()=>uv,LAND_CLASSES:()=>fv,MSLP:()=>yv,PLATE:()=>Tv,POPD:()=>Cv,RAIN:()=>oy,RAINY:()=>sy,RH:()=>cy,SAL:()=>yy,SEA:()=>dv,SEA_CLASSES:()=>pv,SOILM:()=>gy,SSH:()=>by,SST:()=>_y,TEMP:()=>_v,TEMP300:()=>vv,TEMPL:()=>py,TIDE:()=>Cy,TPW:()=>gv,TRASH:()=>Ty,TROPO:()=>fy,UV:()=>hy,VEG:()=>Ey,WAVE:()=>xy,WIND:()=>mv,WPER:()=>Sy,classOf:()=>Sv,css:()=>lv,rampColor:()=>sv,rampTexture:()=>cv,zoneColor:()=>ay}),ov=e=>[1,3,5].map(t=>parseInt(e.slice(t,t+2),16));function sv(e,t){if(t<=e[0][0])return ov(e[0][1]);for(let n=1;n<e.length;n++)if(t<=e[n][0]){let r=(t-e[n-1][0])/(e[n][0]-e[n-1][0]),i=ov(e[n-1][1]),a=ov(e[n][1]);return i.map((e,t)=>Math.round(e+(a[t]-e)*r))}return ov(e[e.length-1][1])}function cv(e,t=512){let n=new Uint8Array(t*4),r=e[0][0],i=e[e.length-1][0];for(let a=0;a<t;a++)n.set([...sv(e,r+(i-r)*a/(t-1)),255],a*4);let a=new wh(n,t,1,Se);return a.minFilter=a.magFilter=ce,a.needsUpdate=!0,a}var lv=e=>{let t=e[0][0],n=e[e.length-1][0]-t;return`linear-gradient(90deg,${e.map(([e,r])=>`${r} ${((e-t)/n*100).toFixed(1)}%`).join(`,`)})`},uv=[[-450,`#2f6b52`],[0,`#5f9e68`],[120,`#8dbb74`],[250,`#c0d08a`],[500,`#e6d99a`],[1e3,`#dcb673`],[1800,`#c28d55`],[2800,`#a06a45`],[4e3,`#8a5a4c`],[5200,`#b9a5a3`],[7e3,`#f6f4f2`]],dv=[[0,`#b9e0e3`],[200,`#94cddb`],[1e3,`#64adc9`],[2500,`#3d8ab1`],[4e3,`#276b97`],[5500,`#184d77`],[8e3,`#0c2f52`],[11e3,`#061b35`]],fv=[0,200,500,1e3,1500,3e3,5e3],pv=[0,200,1e3,2e3,4e3,6e3,8e3],mv=[[0,`#23466e`],[4,`#2f7f8f`],[8,`#55b189`],[12,`#c3cf6b`],[17,`#eda04b`],[23,`#d4503f`],[32,`#7d1f56`]],hv=[[0,`#23466e`],[20,`#2f7f8f`],[35,`#55b189`],[50,`#c3cf6b`],[65,`#eda04b`],[80,`#d4503f`],[110,`#7d1f56`]],gv=[[0,`#6b4a2b`],[8,`#b98f55`],[16,`#e6dcb0`],[26,`#8fc9b4`],[40,`#3a93b5`],[55,`#2b4f9c`],[75,`#3b1d6e`]],_v=[[-50,`#5b2a86`],[-30,`#3b57b5`],[-15,`#4f9ed0`],[0,`#d9eef0`],[10,`#bcd98a`],[20,`#f2cf5b`],[30,`#e27a3a`],[45,`#8f1d2c`]],vv=[[-68,`#4b2478`],[-58,`#3b57b5`],[-48,`#4fa3cf`],[-40,`#a8dbc6`],[-32,`#f0dc83`],[-24,`#e0763c`]],yv=[[960,`#4a2a86`],[985,`#3f78bf`],[1003,`#a9d5e3`],[1013,`#f4f1e4`],[1023,`#f0c078`],[1040,`#c4552f`],[1055,`#7d1f2f`]],bv=[[8200,`#40246f`],[8600,`#3767b5`],[9e3,`#54b0c0`],[9300,`#c7dd9a`],[9550,`#f0b75a`],[9750,`#c74f35`]],xv={density:{b:[10,25,50,100,200,500],c:[`#fff3c9`,`#fcd98b`,`#f7b267`,`#ec7f56`,`#cf4c5b`,`#97296a`,`#541a5e`]},gdppc:{b:[1e3,3e3,7e3,15e3,3e4,6e4],c:[`#f3efd6`,`#cfe3b4`,`#93cfae`,`#54b0b0`,`#2f86a6`,`#295a93`,`#2c2f6e`]}},Sv=(e,t)=>{let n=0;for(;n<e.length&&t>=e[n];)n++;return n},Cv=[[0,`#0d141c`],[.5,`#1b1a33`],[1.2,`#43205a`],[1.9,`#8a2468`],[2.5,`#d13c5e`],[3.05,`#f5823c`],[3.6,`#ffc85a`],[4.1,`#fff0b8`],[5,`#ffffff`]],wv=[[70,`#ffd23f`,`0–70 km, sekély`],[300,`#f0713a`,`70–300 km, közepes`],[1e9,`#c41e6a`,`300 km alatt, mély`]],Tv={OSR:[`#ff5a4a`,`Óceáni hátság (távolodó)`],CRB:[`#ff9c3d`,`Kontinentális hasadék (távolodó)`],SUB:[`#ffe14d`,`Szubdukció (közeledő)`],OCB:[`#e8c15a`,`Óceáni közeledő határ`],CCB:[`#c98cff`,`Kontinentális ütközés`],OTF:[`#5ce1c8`,`Óceáni transzform törés`],CTF:[`#8ef07a`,`Kontinentális transzform törés`]},Ev=[`#fff3c9`,`#fcd98b`,`#f7b267`,`#ec7f56`,`#cf4c5b`,`#97296a`,`#541a5e`],ey=[`#f3efd6`,`#cfe3b4`,`#93cfae`,`#54b0b0`,`#2f86a6`,`#295a93`,`#2c2f6e`],ty=[`#f4efda`,`#dbe6ae`,`#b3d487`,`#7fbb6b`,`#4c9a58`,`#287548`,`#124f38`],ny=[`#eef3e2`,`#c6e2e3`,`#90c9dd`,`#57a9d0`,`#2f82ba`,`#1f5a98`,`#163569`],W=(e,t)=>({b:e,c:t});Object.assign(xv,{urban:W([20,35,50,65,80,90],Ev),popgrowth:W([-.5,0,.5,1,2,3],[`#3b57b5`,`#9cc3e6`,`#f3efd6`,`#fcd98b`,`#f7a35c`,`#dc5a4f`,`#8f1d4f`]),medage:W([18,22,27,32,38,43],ey),deathrate:W([4,6,8,10,12,14],Ev),hdi:W([.5,.6,.7,.8,.88,.94],ey),gini:W([26,30,34,38,43,50],Ev),poverty:W([.5,1,3,10,25,50],Ev),agrigdp:W([1,3,6,12,20,30],ty),indgdp:W([10,16,22,28,35,45],Ev),servgdp:W([35,45,52,58,65,73],ey),agriwork:W([2,5,12,25,40,60],ty),internet:W([20,40,60,75,85,93],ey),exports:W([10,20,30,40,60,90],ey),fdi:W([-5,0,1,3,6,12],[`#7b3f8c`,`#c9a4cf`,`#f3efd6`,`#cfe3b4`,`#7cc5a0`,`#2f9a86`,`#0f5c5a`]),energypc:W([2e3,6e3,12e3,25e3,45e3,8e4],Ev),fossil:W([40,55,65,75,85,95],Ev),renelec:W([5,15,30,50,70,90],ty),nucelec:W([.1,5,15,25,40,55],[`#e9e6da`,`#f6e3a1`,`#f5c469`,`#e9984c`,`#cc6147`,`#96324f`,`#571a4a`]),co2pc:W([.5,1.5,3,5,8,14],Ev),co2cum:W([.01,.05,.2,1,5,15],Ev),forest:W([5,15,25,35,50,65],ty),wateruse:W([50,150,300,500,800,1300],ny),agriwater:W([10,25,45,65,80,90],ny),sanitation:W([25,45,65,80,90,97],ny)});var ry=[[`Trópusi esőerdő (Af)`,`#1f5fb8`,[`Af`]],[`Trópusi monszun (Am)`,`#3f8fd8`,[`Am`]],[`Szavanna (Aw, As)`,`#86bfe8`,[`As`,`Aw`]],[`Sivatag (BW)`,`#e2553f`,[`BWh`,`BWk`]],[`Sztyepp (BS)`,`#f2b45c`,[`BSh`,`BSk`]],[`Mediterrán (Cs)`,`#e8d83f`,[`Csa`,`Csb`,`Csc`]],[`Nedves szubtrópusi (Cfa)`,`#b9d65a`,[`Cfa`]],[`Monszunos mérsékelt meleg (Cw)`,`#8fc48f`,[`Cwa`,`Cwb`,`Cwc`]],[`Óceáni (Cfb, Cfc)`,`#4fa24a`,[`Cfb`,`Cfc`]],[`Kontinentális (Dfa, Dfb)`,`#4fc3c9`,[`Dfa`,`Dfb`]],[`Száraz nyarú kontinentális (Ds)`,`#c58ad0`,[`Dsa`,`Dsb`,`Dsc`,`Dsd`]],[`Monszunos kontinentális (Dw)`,`#8d8ed6`,[`Dwa`,`Dwb`,`Dwc`,`Dwd`]],[`Szubarktikus, tajga (Dfc, Dfd)`,`#1c7a80`,[`Dfc`,`Dfd`]],[`Tundra (ET)`,`#b8b8b0`,[`ET`]],[`Állandóan fagyos (EF)`,`#eef2f5`,[`EF`]]],iy=`.Af.Am.As.Aw.BSh.BSk.BWh.BWk.Cfa.Cfb.Cfc.Csa.Csb.Csc.Cwa.Cwb.Cwc.Dfa.Dfb.Dfc.Dfd.Dsa.Dsb.Dsc.Dsd.Dwa.Dwb.Dwc.Dwd.EF.ET.`.split(`.`),ay=e=>[`#c94f6d`,`#e08a4f`,`#e8c45a`,`#8dbf6a`,`#4fae9d`,`#4b86c4`,`#7a65b8`][((Math.floor(e)+12)%7+7)%7],oy=[[0,`#f1e3bd`],[20,`#d9dca0`],[60,`#9fcf9b`],[120,`#4fb0a8`],[200,`#2f86b8`],[320,`#2d57a4`],[500,`#3b2d80`],[700,`#5a1f6b`]],sy=[[0,`#f1e3bd`],[250,`#d9dca0`],[600,`#9fcf9b`],[1100,`#4fb0a8`],[1800,`#2f86b8`],[2800,`#2d57a4`],[4200,`#3b2d80`]],cy=[[0,`#a4693a`],[25,`#d9b26c`],[50,`#f0ead2`],[70,`#9fd0c4`],[85,`#4c9ec0`],[100,`#2a4f94`]],ly=[[0,`#17486e`],[30,`#4d7f9f`],[60,`#a5bfcc`],[100,`#ffffff`]],uy=[[55,`#050a10`],[110,`#3d4850`],[160,`#93a0a8`],[205,`#e6ecef`],[235,`#ffffff`]],dy=[[0,`#22405c`],[.4,`#4d7383`],[.9,`#d8c793`],[1.5,`#e79a45`],[2.2,`#c8502f`],[3.2,`#7a1b2b`]],fy=[[8,`#33307f`],[10,`#3577b8`],[12,`#5fc0b4`],[14,`#e5dd84`],[16,`#e8893f`],[17.5,`#a92f35`]],py=[[-90,`#3b1a63`],[-70,`#5b2a86`],[-50,`#3b57b5`],[-30,`#4f9ed0`],[-10,`#a9dbe0`],[0,`#e6f0d0`],[15,`#f2cf5b`],[35,`#d9582f`]],my=[[0,`#0b1622`],[8,`#0f3a35`],[30,`#1f9a63`],[60,`#7dea6b`],[85,`#f0f29a`],[100,`#ff7fae`]],hy=[[0,`#3f7f5b`],[2.5,`#8fca57`],[4.5,`#f5e14f`],[7,`#f29a35`],[9.5,`#dd3b3b`],[12.5,`#8d3fa8`]],gy=[[2,`#c79a5b`],[12,`#e6d59a`],[22,`#a9cf9a`],[32,`#4fa7ab`],[45,`#27568f`]],_y=[[-2,`#e9f2f7`],[2,`#8db7dd`],[8,`#4180bd`],[14,`#3da7a4`],[20,`#a9d374`],[25,`#f4d356`],[28,`#ec8a3c`],[31,`#b92b35`]],vy=[[-4,`#1f3b8c`],[-2,`#4f8ccc`],[-.7,`#bcd9ea`],[0,`#f5f3ea`],[.7,`#f6cda6`],[2,`#e1693f`],[4,`#8c1626`]],yy=[[28,`#2f7f68`],[31,`#6fb58a`],[33,`#d7e2a4`],[34.5,`#f3d06b`],[36,`#e07f43`],[38,`#a3304a`],[40,`#5e1746`]],by=[[-140,`#2b2a74`],[-80,`#3577b8`],[-20,`#a7d5dc`],[20,`#f3efd6`],[60,`#f0a955`],[110,`#b8323a`]],xy=[[0,`#dcebe6`],[1,`#93cbd0`],[2.5,`#3f93bd`],[4.5,`#2f55a0`],[7,`#5a2b86`],[10,`#b0307a`]],Sy=[[0,`#dcebe6`],[4,`#93cbd0`],[7,`#3f93bd`],[10,`#2f55a0`],[13,`#5a2b86`],[16,`#b0307a`]],Cy=[[-30,`#5b3a21`],[-12,`#b98f55`],[0,`#ece6cf`],[15,`#7ec0cf`],[35,`#2b6cab`],[60,`#262a78`]],wy=[[0,`#0f4468`],[15,`#2f7fa8`],[50,`#9ccbe0`],[85,`#e9f4f8`],[100,`#ffffff`]],Ty=[[0,`#0f3550`],[.6,`#2b6f86`],[1.5,`#d8cf8e`],[4,`#ef9440`],[8,`#d13f3a`],[12,`#7a1446`]],Ey=[[0,`#e0c795`],[20,`#cfd38a`],[45,`#8dbf68`],[70,`#3f9350`],[100,`#0f5a35`]],e2=[[0,`#f2ecd3`],[8,`#e9d18e`],[25,`#e19a4e`],[50,`#c05032`],[80,`#7d1f2f`]],t2=[`#8f2f3f`,`#d9775c`,`#f3c9a5`,`#f3efd6`,`#bfe0b0`,`#6fbf8a`,`#23805a`];Object.assign(xv,{natgrowth:W([-3,0,5,10,20,30],[`#3b57b5`,`#9cc3e6`,`#f3efd6`,`#fcd98b`,`#f7a35c`,`#dc5a4f`,`#8f1d4f`]),fertility:W([1.4,1.8,2.1,3,4,5],[`#3b57b5`,`#9cc3e6`,`#dfe9d2`,`#fcd98b`,`#f7a35c`,`#dc5a4f`,`#8f1d4f`]),youth:W([14,18,23,28,34,40],Ev),old:W([3,5,8,12,17,22],ey),migration:W([-10,-4,-1,1,4,10],t2),gdpppp:W([3e3,7e3,14e3,25e3,42e3,65e3],ey),pm25:W([5,10,15,25,35,50],Ev),protected:W([3,8,13,20,30,40],ty),cereal:W([1,2,3,4.5,6,8],ty),waterres:W([500,1e3,1700,5e3,15e3,5e4],[`#8c2d1f`,`#d2703f`,`#f1c27a`,`#d8e4c0`,`#8cc4d3`,`#3f8fc0`,`#1f4f8f`]),tradebal:W([-25,-10,-3,3,10,25],t2),servwork:W([25,40,50,60,70,78],ey),indwork:W([9,14,18,22,27,33],Ev),tourism:W([2,10,30,80,200,500],ey),forestchg:W([-15,-5,-1,1,5,15],t2),nox:W([4,8,13,20,30,50],Ev),so2:W([1,2.5,5,10,20,50],Ev),co:W([15,30,45,70,100,150],Ev),mpi:W([1,5,15,30,50,70],Ev),plastic:W([1,10,50,150,400,1e3],Ev)});var n2={SOIL:{1:[`#ecd28c`,`Durva: homok, vályogos homok`],4:[`#d3b46a`,`Durva–közepes: homokos vályog`],7:[`#b8925a`,`Vegyes: homokos agyagos vályog`],2:[`#9fae6b`,`Közepes: iszapos agyagos vályog`],6:[`#7d8f58`,`Közepes–finom: agyagos vályog`],5:[`#b0694a`,`Durva–finom: homokos agyag`],3:[`#8a4a3c`,`Finom: agyag`],8:[`#4b3a44`,`Szerves (tőzeg)`],9:[`#e6f1f5`,`Jégtakaró`]},COVER:{1:[`#0f5c3a`,`Trópusi örökzöld erdő`],2:[`#5fa046`,`Lombhullató erdő`],3:[`#3f8558`,`Elegyes erdő`],4:[`#235f57`,`Örökzöld tűlevelű erdő (tajga)`],5:[`#4f7f86`,`Lombhullató tűlevelű erdő (vörösfenyő)`],6:[`#c2b34c`,`Fás szavanna`],7:[`#e0cf74`,`Füves puszta`],8:[`#c99f5a`,`Cserjés, füves aljnövényzettel`],9:[`#d8b98c`,`Félsivatagi cserjés`],10:[`#a5b5a0`,`Tundra`],11:[`#efdcb4`,`Sivatag, csupasz felszín`],12:[`#e98f4a`,`Szántóföld`],13:[`#e6f1f5`,`Jégtakaró`]}},r2=[`#4aa3c7`,`#e0a64a`,`#7fb86a`,`#c9708f`,`#8d86c9`,`#d3c65a`,`#5fb8a4`,`#c98a5f`,`#9aa7b0`,`#b36fb8`,`#6f9fd8`,`#a9c46a`],i2={COLD:[`#4f94ff`,`Hidegfront`],WARM:[`#ff5a4a`,`Melegfront`],OCFNT:[`#c07cff`,`Okklúziós front`],STNRY:[`#7ef0b0`,`Veszteglő front`],TROF:[`#ffb84d`,`Légköri teknő`]},a2=t+`
uniform sampler2D uDem; uniform vec2 uDemN; uniform float uExag; uniform vec2 uShow; // uShow: szárazföld, tengerfenék domborítása
vec2 demUV(vec2 r){float lon=r.x+11.0;return vec2((lon+180.0)/360.0+0.5/uDemN.x,((90.0-r.y)*uDemN.y/180.0+0.5)/uDemN.y);}
float shown(float h){return h>0.0?h*uShow.x:h*uShow.y;}
float demAt(vec2 r){return texture2D(uDem,demUV(r)).r;}
uniform sampler2D uPopH; uniform vec2 uPopHN; uniform float uPopK,uPopS; // népességfelszín: 0..1 áttűnés, magassági lépték
float yOf(float m){return m*uExag/6371008.8;}
vec2 popUV(vec2 r){return vec2((r.x+11.0+180.0)/360.0,(90.0-r.y)/180.0);}
float popH(vec2 r){return texture2D(uPopH,popUV(r)).r*uPopS;}
float surf(vec2 r,float m){float y=yOf(m)*(1.0-uPopK*0.97);return uPopK>0.0?y+popH(r)*uPopK:y;}
uniform float uGlobe; const float GR=1.35;
vec3 dirOf(vec2 r){float a=r.x*D2R,b=r.y*D2R;return vec3(cos(b)*sin(a),sin(b),cos(b)*cos(a));}
vec3 world(vec2 r,float m){vec2 p=eeRel(r);float y=surf(r,m);vec3 f=vec3(p.x,y,-p.y);return uGlobe>0.?mix(f,dirOf(r)*GR*(1.+y),uGlobe):f;}
`,o2=`
${a2}
uniform vec4 uWin; varying vec2 vR; 
void main(){vR=vec2(uWin.x+uv.x*uWin.z,uWin.y+uv.y*uWin.w);gl_Position=projectionMatrix*viewMatrix*vec4(world(vR,shown(demAt(vR))),1.0);}`,s2=`
${a2}
uniform vec4 uWin,uHole; uniform sampler2D uOver,uMask,uLand,uSea,uField,uRamp;
uniform sampler2D uSat,uPopD,uPopRamp; uniform vec3 uSun; uniform float uSunOn; uniform float uFMask,uClasses,uFieldOp,uGrat,uLook,uHiq,uGlow; uniform vec4 uFG; uniform vec2 uFN,uFR; varying vec2 vR;
vec4 cub(float v){vec4 n=vec4(1.,2.,3.,4.)-v;vec4 s=n*n*n;float x=s.x;float y=s.y-4.*s.x;float z=s.z-4.*s.y+6.*s.x;return vec4(x,y,z,6.-x-y-z)/6.;}
float bic(vec2 r){vec2 st=demUV(r)*uDemN-0.5;vec2 f=fract(st);st-=f;vec4 xc=cub(f.x),yc=cub(f.y);vec4 c=st.xxyy+vec2(-.5,1.5).xyxy;vec4 s=vec4(xc.xz+xc.yw,yc.xz+yc.yw);
 vec4 o=(c+vec4(xc.yw,yc.yw)/s)/uDemN.xxyy;float sx=s.x/(s.x+s.y),sy=s.z/(s.z+s.w);
 return mix(mix(texture2D(uDem,o.yw).r,texture2D(uDem,o.xw).r,sx),mix(texture2D(uDem,o.yz).r,texture2D(uDem,o.xz).r,sx),sy);}
float cls(float h,float s){ // iskolai magassági és mélységi övek
 if(s>0.){return h<0.?-200.:h<200.?80.:h<500.?330.:h<1000.?720.:h<1500.?1200.:h<3000.?2200.:h<5000.?3800.:6500.;}
 return h<200.?60.:h<1000.?500.:h<2000.?1500.:h<4000.?3000.:h<6000.?4800.:h<8000.?6800.:9500.;}
void main(){
 if(uHole.z>0.0&&vR.x>uHole.x&&vR.x<uHole.x+uHole.z&&vR.y>uHole.y&&vR.y<uHole.y+uHole.w)discard;
 float px=max(max(abs(dFdx(vR.x)),abs(dFdy(vR.x))),max(abs(dFdx(vR.y)),abs(dFdy(vR.y))));
 float d=clamp(px*1.1,0.03,0.5),cl=max(0.12,cos(vR.y*D2R));
 float h=bic(vR);
 float hx=shown(bic(vR+vec2(d,0.)))-shown(bic(vR-vec2(d,0.))),hy=shown(bic(vR+vec2(0.,d)))-shown(bic(vR-vec2(0.,d)));
 vec2 g=vec2(hx/cl,hy)/(2.*d*111195.);
 vec3 L=normalize(vec3(-.55,.6,.72));
 float zf=uLook>.5?mix(12.,32.,smoothstep(0.03,0.35,d)):mix(8.,26.,smoothstep(0.03,0.35,d));
 vec3 n=normalize(vec3(-g*zf,1.));float sh=dot(n,L)/.68;
 // vetett árnyék: a fény felé lépkedve keressük a takaró hegyet
 float occ=0.;
 if(uHiq>.5&&uPopK<.99){float st=d*1.6;for(int i=1;i<=9;i++){float s=float(i)*st;vec2 q=vR+vec2(-.675/cl,.737)*s;float dz=shown(demAt(q))-shown(h);occ=max(occ,(dz*zf/(s*111195.)-.62)*(1.-float(i)/11.));}occ=clamp(occ*1.3,0.,1.)*(1.-uPopK);}
 vec2 t=vec2((vR.x-uWin.x)/uWin.z,(uWin.y+uWin.w-vR.y)/uWin.w);
 vec3 mk=texture2D(uMask,t).rgb;vec4 ov=texture2D(uOver,t);
 float land=smoothstep(.35,.65,mk.r),ice=smoothstep(.35,.65,mk.b);land=max(land,ice);
 float edge=1.-smoothstep(0.,1.,abs(mk.r-.5)/max(fwidth(mk.r),.02));
 vec3 c;
 if(uLook>.5&&uClasses<.5){ // természetes: NASA-műholdkép és mélységszínezés, erős oldalfénnyel
  vec3 s0=texture2D(uSat,popUV(vR)).rgb;float lum=dot(s0,vec3(.3,.59,.11));vec3 lc=mix(vec3(lum),s0,1.30);lc=pow(max(lc,0.),vec3(.88))*1.36+.02;float up=smoothstep(350.,2200.,h)*(1.-smoothstep(.45,.8,lum));lc=mix(lc,vec3(.50,.41,.30)*(.55+lum),up*.45);lc=mix(lc,vec3(.86,.88,.90),smoothstep(3800.,5600.,h)*.5);
  lc=mix(lc,vec3(.80,.87,.93),ice*.85);if(uShow.x<.5)lc=vec3(.18,.20,.20);
  float dp=max(-h,0.);vec3 sc=dp<200.?mix(vec3(.11,.44,.54),vec3(.06,.30,.45),dp/200.):dp<3500.?mix(vec3(.06,.30,.45),vec3(.030,.155,.31),(dp-200.)/3300.):mix(vec3(.030,.155,.31),vec3(.008,.035,.10),min((dp-3500.)/4000.,1.));if(uShow.y<.5)sc=vec3(.02,.09,.16);
  c=mix(sc,lc,land);c=mix(c,vec3(.45,.75,.80),edge*.22*(1.-ice));
 }else{
  float lh=uClasses>.5?cls(h,1.):h,sd=uClasses>.5?cls(max(-h,0.),-1.):max(-h,1.);
  vec3 lc=uShow.x>.5?texture2D(uLand,vec2((lh+450.)/7450.,.5)).rgb:vec3(.80,.79,.70);
  vec3 sc=uShow.y>.5?texture2D(uSea,vec2(sd/11000.,.5)).rgb:vec3(.36,.62,.72);
  if(uClasses<.5)lc=mix(lc,vec3(.93,.965,.98),ice);
  c=mix(sc,lc,land);c=mix(c,vec3(.10,.27,.36),edge*.65*(1.-ice));
 }
 float fo=0.;
 float fm=uFMask<.5?1.:uFMask<1.5?1.-land:land;if(uFieldOp>0.&&fm>.004){vec2 fu=vec2((mod(vR.x+11.-uFG.x+720.,360.)/uFG.z+.5)/uFN.x,((vR.y-uFG.y)/uFG.w+.5)/uFN.y);vec2 q=texture2D(uField,fu).rg;
  if(q.g>.5){float v=q.r/q.g;fo=uFieldOp*fm;c=mix(c,texture2D(uRamp,vec2(clamp((v-uFR.x)/(uFR.y-uFR.x),.001,.999),.5)).rgb,fo);c=mix(c,vec3(.03,.10,.15),edge*.8);}
  else c=mix(c,vec3(dot(c,vec3(.3,.55,.15)))*.55,uFieldOp*.8*fm);}
 float k=mix(1.,sh,mix(uLook>.5?1.08:.9,.45,max(fo,ov.a*.6)));k=clamp(k,uLook>.5?.36:.34,uLook>.5?1.75:1.42);
 k*=1.-occ*(uLook>.5?.42:.35)*(1.-max(fo,ov.a*.6)*.7);
 if(uPopK>0.){ // népességfelszín: sötét alap, a lakott föld izzik
  float e=max(d,.12);float v=texture2D(uPopD,popUV(vR)).r;
  float px2=popH(vR+vec2(e,0.))-popH(vR-vec2(e,0.)),py=popH(vR+vec2(0.,e))-popH(vR-vec2(0.,e));
  vec3 pn=normalize(vec3(-vec2(px2/cl,py)/(2.*e*D2R)*1.1,1.));float ps=dot(pn,L)/.68;
  vec3 pc=texture2D(uPopRamp,vec2(clamp(v/5.,.001,.999),.5)).rgb;
  vec3 base=mix(vec3(.012,.026,.045),vec3(.050,.066,.085)*clamp(mix(1.,sh,.8),.4,1.7),land);
  vec3 pp=mix(base,pc,smoothstep(.15,1.1,v)*land);float lit=clamp(mix(1.,ps,.62),.30,1.55);pp*=lit;pp+=pc*pc*smoothstep(2.4,3.8,v)*.35;
  pp=mix(pp,vec3(.20,.36,.44),edge*.55);
  c=mix(c*k,pp,uPopK);k=1.;
 }
 c=mix(c*(uPopK>0.?1.:1.),ov.rgb/max(ov.a,.001),ov.a);c*=k;
 if(uSunOn>.5){float la=vR.y*D2R,lo=(vR.x+11.)*D2R;float cz=dot(vec3(cos(la)*cos(lo),cos(la)*sin(lo),sin(la)),uSun);float dayf=smoothstep(-.105,.02,cz);c=mix(c*vec3(.10,.13,.24)+vec3(.004,.007,.018),c*(.62+.62*sqrt(max(cz,0.))),dayf);float tl=1.-smoothstep(0.,1.4,abs(cz)/max(fwidth(cz),1e-5));c=mix(c,vec3(1.,.82,.45),tl*.85);}
 if(uGrat>.5){float st=uWin.z>200.?30.:uWin.z>60.?10.:uWin.z>20.?5.:1.;vec2 gg=abs(fract((vR+vec2(11.,0.))/st-.5)-.5)*st;vec2 fw=fwidth(vR);
  float l=1.-min(smoothstep(0.,1.1,gg.x/max(fw.x,1e-5)),smoothstep(0.,1.1,gg.y/max(fw.y,1e-5)));float eq=1.-smoothstep(0.,1.6,abs(vR.y)/max(fw.y,1e-5));float gs=uLook>.5?.45:1.;c=mix(c,vec3(.8,.92,1.),(l*.16+eq*.32)*gs);}
 gl_FragColor=vec4(c,1.);}`,c2=`
${a2}
attribute vec3 aP; varying float vY; varying float vTop; varying float vS;
void main(){float h=surf(aP.xy,shown(demAt(aP.xy)));vec2 p=eeRel(aP.xy);float y=mix(h,-0.16,aP.z);vY=y;vTop=h;vS=p.x+p.y;gl_Position=projectionMatrix*viewMatrix*vec4(p.x,y,-p.y,1.);}`,l2=`
varying float vY,vTop,vS; void main(){float d=vTop-vY;float w=sin(vS*9.)*.004+sin(vS*23.)*.002;
 vec3 c=d<.018+w?vec3(.30,.235,.18):d<.05+w*2.?vec3(.22,.17,.145):d<.10-w*2.?vec3(.15,.125,.125):vec3(.10,.095,.11);gl_FragColor=vec4(c*(.85+.15*smoothstep(-.16,0.,vY)),1.);}`,u2=`
${a2}
attribute vec4 aSeg; attribute vec4 aMeta; // szín RGB vagy (születés, sebesség), szélesség
uniform vec2 uRes; uniform float uAlt,uFollow,uWidth,uTick,uLife,uPart; uniform sampler2D uRamp; uniform vec2 uFR;
varying vec4 vC; varying float vE;
vec4 clipAt(vec2 r){return projectionMatrix*viewMatrix*vec4(world(r,mix(0.,max(shown(demAt(r)),-12000.),uFollow)+uAlt),1.);}
void main(){vec2 a=vec2(relLon(aSeg.x),aSeg.y),b=vec2(relLon(aSeg.z),aSeg.w);float al=1.;vec3 col=aMeta.rgb;
 if(uPart>.5){float age=uTick-aMeta.x;al=(age<0.||age>=uLife||aMeta.x<0.)?0.:pow(1.-age/uLife,1.4);float s=clamp((aMeta.y-uFR.x)/(uFR.y-uFR.x),0.,1.);col=mix(vec3(.93,.97,1.),texture2D(uRamp,vec2(s,.5)).rgb,.0);al*=mix(.35,1.,smoothstep(0.,.45,s));}
 vec4 p=clipAt(a),q=clipAt(b);
 if(al<=0.||(abs(a.x-b.x)>180.&&uGlobe<.99)||p.w<=.001||q.w<=.001){gl_Position=vec4(2.,2.,2.,1.);vC=vec4(0.);vE=0.;return;}
 vec2 sp=p.xy/p.w*uRes,sq=q.xy/q.w*uRes,dr=sq-sp;float L=length(dr);dr=L>1e-4?dr/L:vec2(1.,0.);vec2 nn=vec2(-dr.y,dr.x);
 vec4 o=mix(p,q,position.x);float w=uWidth*(uPart>.5?1.:aMeta.w);o.xy+=(nn*position.y*w+dr*(position.x*2.-1.)*w*.45)/uRes*o.w;o.z-=.0012*o.w;gl_Position=o;vC=vec4(col,al);vE=position.y;}`,d2=`uniform float uOp; varying vec4 vC; varying float vE; void main(){float a=vC.a*uOp*(1.-smoothstep(.55,1.,abs(vE)));if(a<.01)discard;gl_FragColor=vec4(vC.rgb,a);}`,f2=`
${a2}
attribute vec2 aLL; attribute vec4 aMeta; uniform float uPx,uScale; varying vec3 vC; varying float vS;
void main(){vec2 r=vec2(relLon(aLL.x),aLL.y);vec4 p=projectionMatrix*viewMatrix*vec4(world(r,shown(demAt(r))),1.);p.z-=.002*p.w;gl_Position=p;vC=aMeta.rgb;vS=aMeta.w*uPx*uScale;gl_PointSize=vS+2.;}`,p2=`uniform float uOp,uRing; varying vec3 vC; varying float vS; void main(){float d=length(gl_PointCoord-.5)*2.*(vS+2.)/vS;if(d>1.)discard;if(uRing<-.5){float g=pow(1.-d,1.6);gl_FragColor=vec4(mix(vC,vec3(1.,.95,.7),pow(1.-d,4.)*.7),g*uOp);return;}float aa=1.-smoothstep(1.-3./vS,1.,d);float rim=smoothstep(1.-5./vS,1.-3./vS,d);
 vec3 c=mix(vC,vec3(.05,.10,.14),rim);gl_FragColor=vec4(c,aa*uOp*(uRing>.5?mix(.82,1.,rim):1.));}`,m2=`
${a2}
attribute vec2 aLL; attribute float aV; uniform float uCol,uK; uniform vec3 uTint; varying vec3 vC; varying float vR2;
void main(){vec2 r=vec2(relLon(aLL.x),aLL.y);vec3 c=world(r,max(shown(demAt(r)),0.));float rad=uCol>.5?.017*min(1.,uK*1.4):sqrt(aV)*.17*uK;float hh=uCol>.5?aV*.95*uK:.004;
 vec3 lp=vec3(position.x*rad,position.y*hh+.003,position.z*rad);vec3 p=c+lp;float away=0.;if(uGlobe>.5){vec3 n=dirOf(r);vec3 e=normalize(vec3(cos(r.x*D2R),0.,-sin(r.x*D2R)));vec3 no=cross(n,e);p=c+e*lp.x+n*lp.y+no*lp.z;away=dot(n,normalize(cameraPosition-c))<.05?1.:0.;}gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);vR2=length(position.xz);vC=uTint*(uCol>.5?(.72+.35*max(0.,dot(normal,normalize(vec3(-.5,.8,.5))))):1.);if(aV<=0.||away>.5)gl_Position=vec4(2.);}`,h2=`uniform float uOp,uCol; varying vec3 vC; varying float vR2; void main(){float rim=uCol>.5?0.:smoothstep(.9,.96,vR2);gl_FragColor=vec4(mix(vC,vec3(.12,.04,.12),rim),uOp*(uCol>.5?1.:mix(.62,1.,rim)));}`,g2=1.35,_2=(e,t)=>{let n=e*Math.PI/180,r=t*Math.PI/180;return new z(Math.cos(r)*Math.sin(n),Math.sin(r),Math.cos(r)*Math.cos(n))},v2={x:-180,y:-90,w:360,h:180},y2=e=>{let t=new fl(1,1,e,e/2);return t.translate(.5,.5,0),t},b2=class{el;quality;renderer;scene=new ih;cam=new wc(36,1,.01,60);ctl;dem;exag=25;win=v2;patchOn=!1;dirty=!0;onView=()=>{};onFrame=()=>{};common;gm;pm;gd;pd;patch;fly=null;lastKey=``;drapeData;fps=60;pad=0;padR=0;res=new R(1,1);constructor(e,t){this.el=e,this.quality=t,this.renderer=new rh({antialias:!0,powerPreference:`high-performance`,preserveDrawingBuffer:!1}),this.renderer.setPixelRatio(Math.min(devicePixelRatio,t===`low`?1.25:1.75)),this.renderer.outputColorSpace=bn,this.renderer.setClearColor(new B().setRGB(.012,.026,.036,bn),1),e.appendChild(this.renderer.domElement);let n=this.renderer.domElement;n.tabIndex=0,n.setAttribute(`aria-label`,`Sík, háromdimenziós domborzati világtérkép`),n.setAttribute(`role`,`application`),this.ctl=new v0(this.cam,n),Object.assign(this.ctl,{maxPolarAngle:70*Math.PI/180,minDistance:.07,maxDistance:14,screenSpacePanning:!1,zoomToCursor:!0,enableDamping:!0,dampingFactor:.12,zoomSpeed:1.1}),this.ctl.touches={ONE:P.PAN,TWO:P.DOLLY_ROTATE},this.ctl.mouseButtons={LEFT:N.PAN,MIDDLE:N.DOLLY,RIGHT:N.ROTATE},this.ctl.addEventListener(`change`,()=>{this.dirty=!0}),this.ctl.addEventListener(`start`,()=>{this.fly=null}),this.common={uDem:{value:null},uDemN:{value:new R(1,1)},uExag:{value:this.exag},uShow:{value:new R(1,1)},uPopH:{value:null},uPopHN:{value:new R(1,1)},uPopK:{value:0},uGlobe:{value:0},uPopS:{value:1}};let r=this.renderer.capabilities.maxTextureSize>=4096&&t!==`low`;this.gd=new iv(r?4096:2048,r?2048:1024),this.pd=new iv(2048,1024),this.home(0),new ResizeObserver(()=>this.resize()).observe(e),this.resize()}resize(){let e=Math.max(1,this.el.clientWidth),t=Math.max(1,this.el.clientHeight);this.renderer.setSize(e,t),this.cam.aspect=e/t,this.cam.setViewOffset(e,t,this.padR/2,this.pad/2,e,t),this.renderer.getDrawingBufferSize(this.res),this.dirty=!0}setDem(e){this.dem=e;let{nx:t,ny:n}=e.grid,r=e.data,i=new Uint16Array(65536),a=new Uint16Array(t*n);for(let e=-11500;e<9500;e++)i[e+32768]=fs.toHalfFloat(e);for(let e=0;e<r.length;e++)a[e]=i[r[e]+32768];let o=new wh(a,t,n,et,ge);o.wrapS=ne,o.minFilter=o.magFilter=ce,o.needsUpdate=!0,this.common.uDem.value?.dispose(),this.common.uDem.value=o,this.common.uDemN.value.set(t,n),this.dirty=!0,this.gm||this.build()}setPad(e,t=0){(e!==this.pad||t!==this.padR)&&(this.pad=e,this.padR=t,this.resize(),this.lastKey=``)}build(){let e=cv(uv,1024),t=cv(dv,1024),n=new wh(new Uint8Array(4),1,1);n.needsUpdate=!0,this.shared={uLand:{value:e},uSea:{value:t},uField:{value:n},uRamp:{value:n},uClasses:{value:0},uFieldOp:{value:0},uFMask:{value:0},uGrat:{value:1},uLook:{value:0},uHiq:{value:this.quality===`low`?0:1},uGlow:{value:1},uSun:{value:new z(1,0,0)},uSunOn:{value:0},uSat:{value:n},uPopD:{value:n},uPopRamp:{value:cv(Cv,512)},uFG:{value:new oi(0,90,1,-1)},uFN:{value:new R(1,1)},uFR:{value:new R(0,1)}};let r=e=>new yc({vertexShader:o2,fragmentShader:s2,side:2,uniforms:{...this.common,...this.shared,uWin:{value:new oi(-180,-90,360,180)},uHole:{value:new oi(0,0,0,0)},uOver:{value:e.over},uMask:{value:e.mask}}});this.gm=r(this.gd),this.pm=r(this.pd);let i=new V(y2(this.quality===`low`?420:1e3),this.gm);this.patch=new V(y2(this.quality===`low`?320:640),this.pm),i.frustumCulled=this.patch.frustumCulled=!1,this.patch.visible=!1,this.scene.add(i,this.patch);let a=[];for(let e=0;e<=720;e++)a.push([-180,-90+180*e/720]);for(let e=1;e<=720;e++)a.push([-180+360*e/720,90]);for(let e=1;e<=720;e++)a.push([180,90-180*e/720]);for(let e=1;e<=720;e++)a.push([180-360*e/720,-90]);let o=new Float32Array(a.length*6),s=[];a.forEach((e,t)=>{o.set([e[0],e[1],0,e[0],e[1],1],t*6),t&&s.push(2*t-2,2*t-1,2*t,2*t,2*t-1,2*t+1)});let c=new Es;c.setAttribute(`aP`,new hs(o,3)),c.setAttribute(`position`,new hs(o,3)),c.setIndex(s);let l=new V(c,new yc({vertexShader:c2,fragmentShader:l2,uniforms:this.common,side:2}));l.frustumCulled=!1,this.scene.add(l),this.flatOnly.push(l);let u=new V(new fl(m*2+1.4,p*2+1.4),new yc({vertexShader:`varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 vU;void main(){vec2 p=(vU-.5)*2.;float e=length(p*vec2(1.,1.));float sh=smoothstep(.55,.98,e);vec3 c=mix(vec3(.004,.010,.014),vec3(.012,.026,.036),sh);vec2 b=1.-abs(p);float rr=min(b.x*${(m+.7).toFixed(3)},b.y*${(p+.7).toFixed(3)});gl_FragColor=vec4(c,1.);}`}));u.rotation.x=-Math.PI/2,u.position.y=-.161,this.scene.add(u),this.flatOnly.push(u),this.halo=new V(new g_(g2*1.13,96,64),new yc({side:1,transparent:!0,depthWrite:!1,blending:2,vertexShader:`varying vec3 vP;void main(){vP=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,fragmentShader:`varying vec3 vP;void main(){vec3 d=normalize(vP-cameraPosition);float b=length(cross(cameraPosition,d));float a=1.-smoothstep(${g2.toFixed(2)},${(g2*1.13).toFixed(3)},b);gl_FragColor=vec4(vec3(.25,.55,.85)*a*a*a*.6,1.);}`})),this.halo.visible=!1,this.scene.add(this.halo)}shared;setField(e,t,n=.8,r=0){if(this.shared.uFMask.value=r,!e||!t){this.shared.uFieldOp.value=0,this.dirty=!0;return}let{nx:i,ny:a}=e.grid,o=new Uint16Array(i*a*2),s=fs.toHalfFloat(1);for(let t=0;t<i*a;t++)Number.isNaN(e.data[t])||(o[2*t]=fs.toHalfFloat(e.data[t]),o[2*t+1]=s);let c=new wh(o,i,a,nt,ge);c.wrapS=ne,c.minFilter=c.magFilter=ce,c.needsUpdate=!0,this.shared.uField.value?.dispose?.(),this.shared.uField.value=c;{let e=this.ramps.get(t);e||this.ramps.set(t,e=cv(t)),this.shared.uRamp.value=e}this.shared.uFG.value.set(e.grid.lon0,e.grid.lat0,e.grid.dlon,e.grid.dlat),this.shared.uFN.value.set(i,a),this.shared.uFR.value.set(t[0][0],t[t.length-1][0]),this.shared.uFieldOp.value=n,this.dirty=!0}ramps=new Map;setLook(e){this.shared.uLook.value=e&&this.shared.uSat.value.image?.width>1?1:0,this.dirty=!0}async loadSat(e){let t=await fetch(e);if(!t.ok)throw Error(e);let n=await createImageBitmap(await t.blob()),r=document.createElement(`canvas`),i=Math.min(4096,this.renderer.capabilities.maxTextureSize,this.quality===`low`?2048:4096);r.width=i,r.height=i/2,r.getContext(`2d`).drawImage(n,0,0,i,i/2);let a=new yg(r);a.flipY=!1,a.wrapS=ne,a.generateMipmaps=!0,a.minFilter=F,a.anisotropy=8,this.shared.uSat.value=a,this.dirty=!0}setSun(e){if(this.shared.uSunOn.value=+!!e,e){let t=e[0]*Math.PI/180,n=e[1]*Math.PI/180;this.shared.uSun.value.set(Math.cos(n)*Math.cos(t),Math.cos(n)*Math.sin(t),Math.sin(n))}this.dirty=!0}sleep=!1;pop=null;popHt=null;popTo=0;setPop(e){this.pop=e;let{nx:t,ny:n}=e.grid,r=fs.toHalfFloat,i=new Uint16Array(t*n);for(let t=0;t<i.length;t++)i[t]=r(e.data[t]);let a=(e,t,n)=>{let r=new wh(e,t,n,et,ge);return r.wrapS=ne,r.minFilter=r.magFilter=ce,r.needsUpdate=!0,r};this.shared.uPopD.value=a(i,t,n);let o=t/2,s=n/2,c=new Float32Array(o*s),l=new Uint16Array(o*s);for(let n=0;n<s;n++)for(let r=0;r<o;r++){let i=0;for(let a=0;a<2;a++)for(let o=0;o<2;o++)i+=(10**e.data[(n*2+a)*t+r*2+o]-1)**.45;c[n*o+r]=i/4*.0031}for(let e=0;e<c.length;e++)l[e]=r(c[e]);let u=360/o;this.popHt={grid:{nx:o,ny:s,lon0:-180+u/2,lat0:90-u/2,dlon:u,dlat:-u},data:c},this.common.uPopH.value=a(l,o,s),this.common.uPopHN.value.set(o,s)}showPop(e){this.popTo=e&&this.pop?1:0,matchMedia(`(prefers-reduced-motion: reduce)`).matches&&(this.common.uPopK.value=this.popTo),this.dirty=!0}stepPop(e){let t=this.common.uPopK,n=Math.min(1,Math.max(.02,this.pose()[2]/(this.globe?3.4:5.2)))**.85;if(Math.abs(n-this.common.uPopS.value)>.001&&(this.common.uPopS.value=n,this.dirty=!0),t.value!==this.popTo){let n=e/1300;t.value=this.popTo>t.value?Math.min(1,t.value+n):Math.max(0,t.value-n),this.dirty=!0,this.onView()}}globe=!1;flatOnly=[];halo;gTo=0;setGlobe(e,t=!0){if(e===this.globe)return;let n=this.pose();this.globe=e,this.fly=null,this.gTo=+!!e;let r=this.ctl;r.minPolarAngle=0,r.maxPolarAngle=e?Math.PI:70*Math.PI/180,r.enablePan=!e,r.zoomToCursor=!e,r.minDistance=e?g2*1.09:.07,r.maxDistance=e?11:14,r.mouseButtons={LEFT:e?N.ROTATE:N.PAN,MIDDLE:N.DOLLY,RIGHT:N.ROTATE},r.touches={ONE:e?P.ROTATE:P.PAN,TWO:P.DOLLY_ROTATE},r.rotateSpeed=1;for(let t of this.flatOnly)t.visible=!e;if(this.common.uGlobe.value=this.gTo,this.halo.visible=e,this.patch.visible=this.patchOn=!1,this.gm.uniforms.uHole.value.set(0,0,0,0),t){let t=n[2]>3;e?this.goto(n[0],t?25:n[1],t?this.fit():n[2],0,0,0):t?this.home(0):this.goto(n[0],n[1],n[2],40,0,0)}this.lastKey=``,this.dirty=!0}setExag(e){this.exag=e,this.common.uExag.value=e,this.dirty=!0}height(e,t){return this.dem?T(this.dem,e,t):0}shown(e){let t=this.common.uShow.value;return e>0?e*t.x:e*t.y}world(e,t,n=this.shown(this.height(e,t))){if(this.globe)return _2(l(e),t).multiplyScalar(g2*(1+this.surf(e,t,n)));let[r,i]=f(e,t);return new z(r,this.surf(e,t,n),-i)}surf(e,t,n=this.shown(this.height(e,t))){let r=this.common.uPopK.value,i=n*this.exag/6371008.8*(1-.97*r);return r>0&&this.popHt?i+T(this.popHt,e,t)*this.common.uPopS.value*r:i}screen(e){if(this.globe&&e.dot(this.cam.position.clone().sub(e))<.02)return null;let t=e.clone().project(this.cam);return t.z>1||t.z<-1?null:[(t.x+1)/2*this.el.clientWidth,(1-t.y)/2*this.el.clientHeight]}redrawAll(){this.gm&&(this.gd.draw(v2,this.drapeData,!this.maskDone),this.maskDone=!0,this.lastKey=``,this.dirty=!0)}maskDone=!1;hiData=null;visible(){if(this.globe)return this.visibleGlobe();let e=new r0,t=new ol(new z(0,1,0),0),n=new z,r=999,i=-999,a=99,o=-99;for(let s=-1;s<=1;s+=.25)for(let c=-1;c<=1;c+=.25){if(e.setFromCamera(new R(s,c),this.cam),!e.ray.intersectPlane(t,n))continue;let l=h(n.x,-n.z,!0);r=Math.min(r,l[0]),i=Math.max(i,l[0]),a=Math.min(a,l[1]),o=Math.max(o,l[1])}return i<r?v2:{x:r,y:a,w:i-r,h:o-a}}visibleGlobe(){let e=new r0,t=new aa(new z,g2),n=new z,r=l(this.pose()[0]),i=999,a=-999,o=99,s=-99;for(let c=-1;c<=1;c+=.25)for(let l=-1;l<=1;l+=.25){if(e.setFromCamera(new R(c,l),this.cam),!e.ray.intersectSphere(t,n))return v2;let u=Math.asin(n.y/g2)*180/Math.PI,d=Math.atan2(n.x,n.z)*180/Math.PI;d-r>180&&(d-=360),d-r<-180&&(d+=360),i=Math.min(i,d),a=Math.max(a,d),o=Math.min(o,u),s=Math.max(s,u)}return i<-180||a>180||s>84||o<-84?v2:{x:i,y:o,w:a-i,h:s-o}}updateWindow(){let e=this.visible();this.win=e;let t=e.w*.08+.3,n=e.h*.08+.3,r=Math.max(-180,e.x-t),i=Math.max(-90,e.y-n);e={x:r,y:i,w:Math.min(180,e.x+e.w+t)-r,h:Math.min(90,e.y+e.h+n)-i},this.patchOn=e.w<150&&e.h<100,this.patch.visible=this.patchOn;let a=this.gm.uniforms.uHole.value;this.patchOn?(this.pd.draw(e,this.hiData?this.hiData(e):this.drapeData,!0),this.pm.uniforms.uWin.value.set(e.x,e.y,e.w,e.h),a.set(e.x,e.y,e.w,e.h)):a.set(0,0,0,0),this.dirty=!0}pick(e,t){let n=this.el.getBoundingClientRect(),r=new r0;if(r.setFromCamera(new R((e-n.left)/n.width*2-1,1-(t-n.top)/n.height*2),this.cam),this.globe){let e=null,t=g2,n=new z;for(let i=0;i<6;i++){if(!r.ray.intersectSphere(new aa(new z,t),n))return e;e=[u(Math.atan2(n.x,n.z)*180/Math.PI+11),Math.asin(n.y/n.length())*180/Math.PI],t=g2*(1+this.surf(...e))}return e}let i=0,a=null;for(let e=0;e<14;e++){let e=r.ray.origin,t=r.ray.direction,n=(i-e.y)/t.y;if(n<0)return null;let o=h(e.x+t.x*n,-(e.z+t.z*n));if(!o)return null;a=[u(o[0]+11),o[1]],i=(i+this.surf(...a))/2}return a}pose(){if(this.globe){let e=this.cam.position,t=e.length();return[u(Math.atan2(e.x,e.z)*180/Math.PI+11),Math.asin(e.y/t)*180/Math.PI,(t-g2)/g2,0,0]}let e=h(this.ctl.target.x,-this.ctl.target.z,!0),t=this.cam.position.clone().sub(this.ctl.target),n=t.length();return[u(e[0]+11),e[1],n,Math.acos(t.y/n)*180/Math.PI,Math.atan2(t.x,t.z)*180/Math.PI]}apply(e){if(this.globe){this.ctl.target.set(0,0,0),this.cam.up.set(0,1,0),this.cam.position.copy(_2(l(e[0]),Math.max(-86,Math.min(86,e[1]))).multiplyScalar(g2*(1+e[2]))),this.cam.lookAt(0,0,0),this.dirty=!0;return}let[t,n]=[e[0],e[1]],r=e[3]*Math.PI/180,i=e[4]*Math.PI/180;this.ctl.target.set(t,0,-n),this.cam.position.set(t+e[2]*Math.sin(r)*Math.sin(i),e[2]*Math.cos(r),-n+e[2]*Math.sin(r)*Math.cos(i)),this.cam.lookAt(this.ctl.target),this.dirty=!0}goto(e,t,n,r,i,a=1100){if(this.globe){let r=this.pose(),i=[e,t,Math.max(.1,n>3?Math.max(this.fit(),0):n),0,0];i[0]-r[0]>180&&(r[0]+=360),r[0]-i[0]>180&&(r[0]-=360),!a||matchMedia(`(prefers-reduced-motion: reduce)`).matches?(this.fly=null,this.apply(i)):this.fly={t0:performance.now(),a:r,b:i,ms:a};return}let[o,s]=f(e,t),c=[o,s,n,Math.max(.02,Math.min(70,r)),i];if(matchMedia(`(prefers-reduced-motion: reduce)`).matches&&(a=0),!a){this.fly=null,this.apply(c);return}let l=this.pose(),u=[this.ctl.target.x,-this.ctl.target.z,l[2],l[3],l[4]];c[4]-u[4]>180&&(u[4]+=360),u[4]-c[4]>180&&(u[4]-=360),this.fly={t0:performance.now(),a:u,b:c,ms:a}}fit(){if(this.globe){let e=(this.el.clientWidth-this.padR)/Math.max(1,this.el.clientHeight-this.pad);return Math.min(6,1/(Math.sin(18*Math.PI/180)*.8*Math.min(1,e)*(1-this.pad/Math.max(1,this.el.clientHeight)*.9))-1)}let e=this.cam.aspect*(1-this.padR/Math.max(1,this.el.clientWidth));return Math.min(14,Math.max(4.6,8.3/e))}home(e=1100,t=44){this.globe?this.goto(17,25,this.fit(),0,0,e):this.goto(11,t>5?-6:0,this.fit(),t,0,e)}start(){let e=performance.now(),t=n=>{if(requestAnimationFrame(t),this.sleep){e=n;return}let r=Math.min(200,n-e);if(e=n,r>0&&(this.fps+=(1e3/r-this.fps)*.05),this.fly){let e=Math.min(1,(n-this.fly.t0)/this.fly.ms),t=e<.5?4*e**3:1-(-2*e+2)**3/2,{a:r,b:i}=this.fly;this.apply(r.map((e,n)=>n===2?e*(i[n]/e)**t:e+(i[n]-e)*t)),e>=1&&(this.fly=null)}let i=this.ctl.target;this.globe&&(i.set(0,0,0),this.ctl.rotateSpeed=Math.max(.06,Math.min(.9,this.pose()[2]*.42))),i.y=0,i.x=Math.max(-m,Math.min(m,i.x)),i.z=Math.max(-p,Math.min(p,i.z)),this.ctl.update();let a=this.cam.position.toArray().concat(i.toArray()).map(e=>e.toFixed(4)).join()+this.cam.aspect.toFixed(3);a!==this.lastKey&&(this.lastKey=a,this.settleAt=n+160,this.onView()),this.settleAt&&n>this.settleAt&&this.gm&&(this.settleAt=0,this.updateWindow(),this.onView()),this.stepPop(r),this.onFrame(n),this.dirty&&this.gm&&(this.dirty=!1,this.cam.near=Math.max(.005,this.pose()[2]*(this.globe?.4:.05)),this.cam.far=40,this.cam.updateProjectionMatrix(),this.renderer.render(this.scene,this.cam))};requestAnimationFrame(t)}settleAt=0;isWorld(){return!this.patchOn}},x2=()=>{let e=new y1;return e.setAttribute(`position`,new hs(new Float32Array([0,-1,0,1,-1,0,1,1,0,0,1,0]),3)),e.setIndex([0,1,2,0,2,3]),e},S2=class{max;mesh;seg;meta;u;geo=x2();constructor(e,t,n,r={}){this.max=t,this.seg=new Th(new Float32Array(t*4),4),this.meta=new Th(new Float32Array(t*4),4),this.geo.setAttribute(`aSeg`,this.seg),this.geo.setAttribute(`aMeta`,this.meta),this.geo.instanceCount=0;let i=cv([[0,`#ffffff`],[1,`#ffffff`]],2);this.u={...e.common,uRes:{value:e.res},uAlt:{value:r.alt??0},uFollow:{value:r.follow??1},uWidth:{value:n*e.renderer.getPixelRatio()},uTick:{value:0},uLife:{value:1},uPart:{value:+!!r.part},uRamp:{value:i},uFR:{value:new R(0,1)},uOp:{value:1}},this.mesh=new V(this.geo,new yc({vertexShader:u2,fragmentShader:d2,uniforms:this.u,transparent:!0,depthWrite:!1,side:2})),this.mesh.frustumCulled=!1,this.mesh.renderOrder=r.order??2,e.scene.add(this.mesh)}set(e){e.slice(0,this.max).forEach((e,t)=>{this.seg.array.set(e.slice(0,4),t*4),this.meta.array.set(e.slice(4,8),t*4)}),this.geo.instanceCount=Math.min(this.max,e.length),this.seg.needsUpdate=this.meta.needsUpdate=!0}},C2=class{mesh;u;geo=new Es;constructor(e,t,n=4,r=!1){this.u={...e.common,uPx:{value:e.renderer.getPixelRatio()},uScale:{value:1},uOp:{value:1},uRing:{value:r?-1:+!!t}},this.mesh=new _g(this.geo,new yc({vertexShader:f2,fragmentShader:p2,uniforms:this.u,transparent:!0,depthWrite:!1,blending:1})),this.mesh.frustumCulled=!1,this.mesh.renderOrder=n,e.scene.add(this.mesh)}set(e){let t=new Float32Array(e.length*2),n=new Float32Array(e.length*4);e.forEach((e,r)=>{t.set(e.slice(0,2),r*2),n.set(e.slice(2,6),r*4)}),this.geo.setAttribute(`aLL`,new hs(t,2)),this.geo.setAttribute(`aMeta`,new hs(n,4)),this.geo.setAttribute(`position`,new hs(new Float32Array(e.length*3),3)),this.geo.setDrawRange(0,e.length)}},w2=class{disc;col;u;ll;v;constructor(e,t,n=260){this.u={...e.common,uCol:{value:0},uK:{value:1},uTint:{value:new B().setHex(parseInt(t.slice(1),16),bn)},uOp:{value:1}},this.ll=new Th(new Float32Array(n*2),2),this.v=new Th(new Float32Array(n),1);let r=(t,n)=>{let r=new y1;r.index=t.index,r.setAttribute(`position`,t.getAttribute(`position`)),r.setAttribute(`normal`,t.getAttribute(`normal`)),r.setAttribute(`aLL`,this.ll),r.setAttribute(`aV`,this.v),r.instanceCount=0;let i=new V(r,new yc({vertexShader:m2,fragmentShader:h2,uniforms:{...this.u,uCol:{value:n}},transparent:!0,depthTest:!!n,depthWrite:!!n,side:2}));return i.frustumCulled=!1,i.renderOrder=3,i.visible=!1,e.scene.add(i),i},i=new f_(1,48);i.rotateX(-Math.PI/2),this.disc=r(i,0);let a=new p_(1,1,1,14);a.translate(0,.5,0),this.col=r(a,1)}set(e){e.sort((e,t)=>t[2]-e[2]).forEach((e,t)=>{this.ll.array.set([e[0],e[1]],t*2),this.v.array[t]=e[2]}),this.ll.needsUpdate=this.v.needsUpdate=!0;for(let t of[this.disc,this.col])t.geometry.instanceCount=e.length}},T2=class{e;nMax;vref;s;n;life=40;tick=0;ratio=0;density=1;p;age;acc=0;u=null;v=null;constructor(e,t,n,r){this.e=e,this.nMax=t,this.vref=n,this.n=t,this.s=new S2(e,t*this.life,r.width??1.15,{part:!0,alt:r.alt,follow:r.follow,order:5}),this.s.u.uLife.value=this.life,this.s.u.uFR.value.set(0,n),this.p=new Float32Array(t*2),this.age=new Int16Array(t).map(()=>Math.floor(Math.random()*90)),this.s.seg.setUsage(Tn),this.s.meta.setUsage(Tn),this.s.meta.array.fill(-1)}clear(){this.tick+=this.life+1,this.age.fill(0)}seed(e){let t=this.e.win,n=Math.sin(t.y*Math.PI/180),r=Math.sin((t.y+t.h)*Math.PI/180);this.p[2*e]=u(t.x+Math.random()*t.w+11),this.p[2*e+1]=Math.asin(n+Math.random()*(r-n))*180/Math.PI,this.age[e]=45+Math.floor(Math.random()*90)}step(e,t){if(!this.u||!this.v||(this.acc+=e,this.acc<30))return!1;this.acc=Math.min(60,this.acc-30);let n=this.e.win,r=Math.min(360,Math.max(6,n.w))*111195*.75*.0023/this.vref*2*t;this.ratio=1e3/30*r,this.tick++;let i=this.tick%this.life,a=this.s.seg.array,o=this.s.meta.array,s=i*this.nMax,c=Math.floor(this.n*this.density);for(let e=0;e<this.nMax;e++){let t=(s+e)*4;if(o[t]=-1,e>=c)continue;if(this.age[e]--<=0){this.seed(e);continue}let i=this.p[2*e],u=this.p[2*e+1],d=T(this.u,i,u),f=T(this.v,i,u);if(Number.isNaN(d)||Number.isNaN(f)){this.age[e]=0;continue}let[p,m]=_(i,u,d,f,r),h=l(p);Math.abs(m)>88||h<n.x-8||h>n.x+n.w+8||m<n.y-6||m>n.y+n.h+6?this.age[e]=0:(a[t]=i,a[t+1]=u,a[t+2]=p,a[t+3]=m,o[t]=this.tick,o[t+1]=Math.hypot(d,f),this.p[2*e]=p,this.p[2*e+1]=m)}this.s.geo.instanceCount=this.nMax*this.life;for(let e of[this.s.seg,this.s.meta])e.addUpdateRange(s*4,this.nMax*4),e.needsUpdate=!0;return this.s.u.uTick.value=this.tick,!0}set visible(e){this.s.mesh.visible=e}};function G(e,t={},...n){let r=document.createElement(e);for(let[e,n]of Object.entries(t))n!=null&&n!==!1&&(e.startsWith(`on`)?r.addEventListener(e.slice(2),n):e===`class`?r.className=n:e===`style`?r.style.cssText=n:e in r&&e!==`list`&&typeof n!=`string`?r[e]=n:r.setAttribute(e,n===!0?``:String(n)));return r.append(...n.filter(e=>e!=null&&e!==!1)),r}function K(e,t={},...n){let r=document.createElementNS(`http://www.w3.org/2000/svg`,e);for(let[e,n]of Object.entries(t))r.setAttribute(e,String(n));return r.append(...n),r}var q=e=>document.querySelector(e),E2={top3:`M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1L3.2 9.4l6.1-.8z`,tag:`M4 6h16M12 6v13M8 19h8`,play:`M7 5v14l11-7z`,pause:`M7 5h4v14H7zM14 5h4v14h-4z`,prev:`M6 5h2v14H6zM20 5v14L9 12z`,next:`M16 5h2v14h-2zM4 5v14l11-7z`,close:`M6 6l12 12M18 6L6 18`,layers:`M12 4l9 5-9 5-9-5zM3 14l9 5 9-5`,info:`M12 8v.01M12 11v6M12 3a9 9 0 100 18 9 9 0 000-18z`,section:`M3 19l5-9 4 5 3-7 6 11z`,home:`M4 11l8-7 8 7v9H4z`,top:`M4 4h16v16H4zM4 12h16M12 4v16`,tilt:`M3 17l5-9h8l5 9zM5.5 13h13`,full:`M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5`,torch:`M12 12m-3 0a3 3 0 106 0 3 3 0 10-6 0M12 3v3M12 18v3M3 12h3M18 12h3`,save:`M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6`,globe:`M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18`,star:`M12 3l2.7 5.8 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3.1 1.2-6.2L3 9.6l6.3-.8z`,book:`M4 5c3-1 6-1 8 1 2-2 5-2 8-1v13c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v13`,board:`M3 5h18v11H3zM8 21l4-5 4 5`};function e4(e){let t=[`play`,`pause`,`prev`,`next`].includes(e);return K(`svg`,{viewBox:`0 0 24 24`,width:20,height:20,"aria-hidden":`true`,fill:t?`currentColor`:`none`,stroke:t?`none`:`currentColor`,"stroke-width":1.8,"stroke-linecap":`round`,"stroke-linejoin":`round`},K(`path`,{d:E2[e]}))}var t4=173.1446326846693,n4=149597870.69098932,r4=.017453292519943295,i4=.26179938779914946,a4=57.29577951308232,o4=3.819718634205488,s4=new Date(`2000-01-01T12:00:00Z`),c4=2*Math.PI,l4=180/Math.PI*3600,u4=484813681109536e-20,d4=1296e3,f4=7292115e-11,p4=-.17-5*Math.log10(648e3/Math.PI),m4=29.530588,h4=86400,g4=h4*1e3,_4=.9972695717592592,v4=695700,y4=v4/n4,b4=.996647180302104,x4=b4*b4,S4=6378.1366,C4=S4/n4,w4=6371,T4=6459,E4=1738.1/n4,e3=1737.4,t3=1736,n3=t3/n4,r3=34/60,i3=.0002959122082855911,a3=2.825345909524226e-7,o3=8.459715185680659e-8,s3=1.292024916781969e-8,c3=1.524358900784276e-8;function l3(e){if(e!==!0&&e!==!1)throw console.trace(),`Value is not boolean: ${e}`;return e}function u3(e){if(!Number.isFinite(e))throw console.trace(),`Value is not a finite number: ${e}`;return e}function d3(e){return e-Math.floor(e)}function f3(e,t){let n=e.x*e.x+e.y*e.y+e.z*e.z;if(Math.abs(n)<1e-8)throw`AngleBetween: first vector is too short.`;let r=t.x*t.x+t.y*t.y+t.z*t.z;if(Math.abs(r)<1e-8)throw`AngleBetween: second vector is too short.`;let i=(e.x*t.x+e.y*t.y+e.z*t.z)/Math.sqrt(n*r);return i<=-1?180:i>=1?0:a4*Math.acos(i)}var J;{let e=J||={};e.Sun=`Sun`,e.Moon=`Moon`,e.Mercury=`Mercury`,e.Venus=`Venus`,e.Earth=`Earth`,e.Mars=`Mars`,e.Jupiter=`Jupiter`,e.Saturn=`Saturn`,e.Uranus=`Uranus`,e.Neptune=`Neptune`,e.Pluto=`Pluto`,e.SSB=`SSB`,e.EMB=`EMB`,e.Star1=`Star1`,e.Star2=`Star2`,e.Star3=`Star3`,e.Star4=`Star4`,e.Star5=`Star5`,e.Star6=`Star6`,e.Star7=`Star7`,e.Star8=`Star8`}var p3=[J.Star1,J.Star2,J.Star3,J.Star4,J.Star5,J.Star6,J.Star7,J.Star8],m3=[{ra:0,dec:0,dist:0},{ra:0,dec:0,dist:0},{ra:0,dec:0,dist:0},{ra:0,dec:0,dist:0},{ra:0,dec:0,dist:0},{ra:0,dec:0,dist:0},{ra:0,dec:0,dist:0},{ra:0,dec:0,dist:0}];function h3(e){let t=function(e){let t=p3.indexOf(e);return t>=0?m3[t]:null}(e);return t&&t.dist>0?t:null}var g3;{let e=g3||={};e[e.From2000=0]=`From2000`,e[e.Into2000=1]=`Into2000`}var _3={Mercury:[[[[4.40250710144,0,0],[.40989414977,1.48302034195,26087.9031415742],[.050462942,4.47785489551,52175.8062831484],[.00855346844,1.16520322459,78263.70942472259],[.00165590362,4.11969163423,104351.61256629678],[.00034561897,.77930768443,130439.51570787099],[7583476e-11,3.71348404924,156527.41884944518]],[[26087.90313685529,0,0],[.01131199811,6.21874197797,26087.9031415742],[.00292242298,3.04449355541,52175.8062831484],[.00075775081,6.08568821653,78263.70942472259],[.00019676525,2.80965111777,104351.61256629678]]],[[[.11737528961,1.98357498767,26087.9031415742],[.02388076996,5.03738959686,52175.8062831484],[.01222839532,3.14159265359,0],[.0054325181,1.79644363964,78263.70942472259],[.0012977877,4.83232503958,104351.61256629678],[.00031866927,1.58088495658,130439.51570787099],[7963301e-11,4.60972126127,156527.41884944518]],[[.00274646065,3.95008450011,26087.9031415742],[.00099737713,3.14159265359,0]]],[[[.39528271651,0,0],[.07834131818,6.19233722598,26087.9031415742],[.00795525558,2.95989690104,52175.8062831484],[.00121281764,6.01064153797,78263.70942472259],[.00021921969,2.77820093972,104351.61256629678],[4354065e-11,5.82894543774,130439.51570787099]],[[.0021734774,4.65617158665,26087.9031415742],[.00044141826,1.42385544001,52175.8062831484]]]],Venus:[[[[3.17614666774,0,0],[.01353968419,5.59313319619,10213.285546211],[.00089891645,5.30650047764,20426.571092422],[5477194e-11,4.41630661466,7860.4193924392],[3455741e-11,2.6996444782,11790.6290886588],[2372061e-11,2.99377542079,3930.2096962196],[1317168e-11,5.18668228402,26.2983197998],[1664146e-11,4.25018630147,1577.3435424478],[1438387e-11,4.15745084182,9683.5945811164],[1200521e-11,6.15357116043,30639.856638633]],[[10213.28554621638,0,0],[.00095617813,2.4640651111,10213.285546211],[7787201e-11,.6247848222,20426.571092422]]],[[[.05923638472,.26702775812,10213.285546211],[.00040107978,1.14737178112,20426.571092422],[.00032814918,3.14159265359,0]],[[.00287821243,1.88964962838,10213.285546211]]],[[[.72334820891,0,0],[.00489824182,4.02151831717,10213.285546211],[1658058e-11,4.90206728031,20426.571092422],[1378043e-11,1.12846591367,11790.6290886588],[1632096e-11,2.84548795207,7860.4193924392],[498395e-11,2.58682193892,9683.5945811164],[221985e-11,2.01346696541,19367.1891622328],[237454e-11,2.55136053886,15720.8387848784]],[[.00034551041,.89198706276,10213.285546211]]]],Earth:[[[[1.75347045673,0,0],[.03341656453,4.66925680415,6283.0758499914],[.00034894275,4.62610242189,12566.1516999828],[3417572e-11,2.82886579754,3.523118349],[3497056e-11,2.74411783405,5753.3848848968],[3135899e-11,3.62767041756,77713.7714681205],[2676218e-11,4.41808345438,7860.4193924392],[2342691e-11,6.13516214446,3930.2096962196],[1273165e-11,2.03709657878,529.6909650946],[1324294e-11,.74246341673,11506.7697697936],[901854e-11,2.04505446477,26.2983197998],[1199167e-11,1.10962946234,1577.3435424478],[857223e-11,3.50849152283,398.1490034082],[779786e-11,1.17882681962,5223.6939198022],[99025e-10,5.23268072088,5884.9268465832],[753141e-11,2.53339052847,5507.5532386674],[505267e-11,4.58292599973,18849.2275499742],[492392e-11,4.20505711826,775.522611324],[356672e-11,2.91954114478,.0673103028],[284125e-11,1.89869240932,796.2980068164],[242879e-11,.34481445893,5486.777843175],[317087e-11,5.84901948512,11790.6290886588],[271112e-11,.31486255375,10977.078804699],[206217e-11,4.80646631478,2544.3144198834],[205478e-11,1.86953770281,5573.1428014331],[202318e-11,2.45767790232,6069.7767545534],[126225e-11,1.08295459501,20.7753954924],[155516e-11,.83306084617,213.299095438]],[[6283.0758499914,0,0],[.00206058863,2.67823455808,6283.0758499914],[4303419e-11,2.63512233481,12566.1516999828]],[[8721859e-11,1.07253635559,6283.0758499914]]],[[],[[.00227777722,3.4137662053,6283.0758499914],[3805678e-11,3.37063423795,12566.1516999828]]],[[[1.00013988784,0,0],[.01670699632,3.09846350258,6283.0758499914],[.00013956024,3.05524609456,12566.1516999828],[308372e-10,5.19846674381,77713.7714681205],[1628463e-11,1.17387558054,5753.3848848968],[1575572e-11,2.84685214877,7860.4193924392],[924799e-11,5.45292236722,11506.7697697936],[542439e-11,4.56409151453,3930.2096962196],[47211e-10,3.66100022149,5884.9268465832],[8.5831e-7,1.27079125277,161000.6857376741],[5.7056e-7,2.01374292245,83996.84731811189],[5.5736e-7,5.2415979917,71430.69561812909],[174844e-11,3.01193636733,18849.2275499742],[243181e-11,4.2734953079,11790.6290886588]],[[.00103018607,1.10748968172,6283.0758499914],[1721238e-11,1.06442300386,12566.1516999828]],[[4359385e-11,5.78455133808,6283.0758499914]]]],Mars:[[[[6.20347711581,0,0],[.18656368093,5.0503710027,3340.6124266998],[.01108216816,5.40099836344,6681.2248533996],[.00091798406,5.75478744667,10021.8372800994],[.00027744987,5.97049513147,3.523118349],[.00010610235,2.93958560338,2281.2304965106],[.00012315897,.84956094002,2810.9214616052],[8926784e-11,4.15697846427,.0172536522],[8715691e-11,6.11005153139,13362.4497067992],[6797556e-11,.36462229657,398.1490034082],[7774872e-11,3.33968761376,5621.8429232104],[3575078e-11,1.6618650571,2544.3144198834],[4161108e-11,.22814971327,2942.4634232916],[3075252e-11,.85696614132,191.4482661116],[2628117e-11,.64806124465,3337.0893083508],[2937546e-11,6.07893711402,.0673103028],[2389414e-11,5.03896442664,796.2980068164],[2579844e-11,.02996736156,3344.1355450488],[1528141e-11,1.14979301996,6151.533888305],[1798806e-11,.65634057445,529.6909650946],[1264357e-11,3.62275122593,5092.1519581158],[1286228e-11,3.06796065034,2146.1654164752],[1546404e-11,2.91579701718,1751.539531416],[1024902e-11,3.69334099279,8962.4553499102],[891566e-11,.18293837498,16703.062133499],[858759e-11,2.4009381194,2914.0142358238],[832715e-11,2.46418619474,3340.5951730476],[83272e-10,4.49495782139,3340.629680352],[712902e-11,3.66335473479,1059.3819301892],[748723e-11,3.82248614017,155.4203994342],[723861e-11,.67497311481,3738.761430108],[635548e-11,2.92182225127,8432.7643848156],[655162e-11,.48864064125,3127.3133312618],[550474e-11,3.81001042328,.9803210682],[55275e-10,4.47479317037,1748.016413067],[425966e-11,.55364317304,6283.0758499914],[415131e-11,.49662285038,213.299095438],[472167e-11,3.62547124025,1194.4470102246],[306551e-11,.38052848348,6684.7479717486],[312141e-11,.99853944405,6677.7017350506],[293198e-11,4.22131299634,20.7753954924],[302375e-11,4.48618007156,3532.0606928114],[274027e-11,.54222167059,3340.545116397],[281079e-11,5.88163521788,1349.8674096588],[231183e-11,1.28242156993,3870.3033917944],[283602e-11,5.7688543494,3149.1641605882],[236117e-11,5.75503217933,3333.498879699],[274033e-11,.13372524985,3340.6797370026],[299395e-11,2.78323740866,6254.6266625236]],[[3340.61242700512,0,0],[.01457554523,3.60433733236,3340.6124266998],[.00168414711,3.92318567804,6681.2248533996],[.00020622975,4.26108844583,10021.8372800994],[3452392e-11,4.7321039319,3.523118349],[2586332e-11,4.60670058555,13362.4497067992],[841535e-11,4.45864030426,2281.2304965106]],[[.00058152577,2.04961712429,3340.6124266998],[.00013459579,2.45738706163,6681.2248533996]]],[[[.03197134986,3.76832042431,3340.6124266998],[.00298033234,4.10616996305,6681.2248533996],[.00289104742,0,0],[.00031365539,4.4465105309,10021.8372800994],[34841e-9,4.7881254926,13362.4497067992]],[[.00217310991,6.04472194776,3340.6124266998],[.00020976948,3.14159265359,0],[.00012834709,1.60810667915,6681.2248533996]]],[[[1.53033488271,0,0],[.1418495316,3.47971283528,3340.6124266998],[.00660776362,3.81783443019,6681.2248533996],[.00046179117,4.15595316782,10021.8372800994],[8109733e-11,5.55958416318,2810.9214616052],[7485318e-11,1.77239078402,5621.8429232104],[5523191e-11,1.3643630377,2281.2304965106],[382516e-10,4.49407183687,13362.4497067992],[2306537e-11,.09081579001,2544.3144198834],[1999396e-11,5.36059617709,3337.0893083508],[2484394e-11,4.9254563992,2942.4634232916],[1960195e-11,4.74249437639,3344.1355450488],[1167119e-11,2.11260868341,5092.1519581158],[1102816e-11,5.00908403998,398.1490034082],[899066e-11,4.40791133207,529.6909650946],[992252e-11,5.83861961952,6151.533888305],[807354e-11,2.10217065501,1059.3819301892],[797915e-11,3.44839203899,796.2980068164],[740975e-11,1.49906336885,2146.1654164752]],[[.01107433345,2.03250524857,3340.6124266998],[.00103175887,2.37071847807,6681.2248533996],[128772e-9,0,0],[.0001081588,2.70888095665,10021.8372800994]],[[.00044242249,.47930604954,3340.6124266998],[8138042e-11,.86998389204,6681.2248533996]]]],Jupiter:[[[[.59954691494,0,0],[.09695898719,5.06191793158,529.6909650946],[.00573610142,1.44406205629,7.1135470008],[.00306389205,5.41734730184,1059.3819301892],[.00097178296,4.14264726552,632.7837393132],[.00072903078,3.64042916389,522.5774180938],[.00064263975,3.41145165351,103.0927742186],[.00039806064,2.29376740788,419.4846438752],[.00038857767,1.27231755835,316.3918696566],[.00027964629,1.7845459182,536.8045120954],[.0001358973,5.7748104079,1589.0728952838],[8246349e-11,3.5822792584,206.1855484372],[8768704e-11,3.63000308199,949.1756089698],[7368042e-11,5.0810119427,735.8765135318],[626315e-10,.02497628807,213.299095438],[6114062e-11,4.51319998626,1162.4747044078],[4905396e-11,1.32084470588,110.2063212194],[5305285e-11,1.30671216791,14.2270940016],[5305441e-11,4.18625634012,1052.2683831884],[4647248e-11,4.69958103684,3.9321532631],[3045023e-11,4.31676431084,426.598190876],[2609999e-11,1.56667394063,846.0828347512],[2028191e-11,1.06376530715,3.1813937377],[1764763e-11,2.14148655117,1066.49547719],[1722972e-11,3.88036268267,1265.5674786264],[1920945e-11,.97168196472,639.897286314],[1633223e-11,3.58201833555,515.463871093],[1431999e-11,4.29685556046,625.6701923124],[973272e-11,4.09764549134,95.9792272178]],[[529.69096508814,0,0],[.00489503243,4.2208293947,529.6909650946],[.00228917222,6.02646855621,7.1135470008],[.00030099479,4.54540782858,1059.3819301892],[.0002072092,5.45943156902,522.5774180938],[.00012103653,.16994816098,536.8045120954],[6067987e-11,4.42422292017,103.0927742186],[5433968e-11,3.98480737746,419.4846438752],[4237744e-11,5.89008707199,14.2270940016]],[[.00047233601,4.32148536482,7.1135470008],[.00030649436,2.929777887,529.6909650946],[.00014837605,3.14159265359,0]]],[[[.02268615702,3.55852606721,529.6909650946],[.00109971634,3.90809347197,1059.3819301892],[.00110090358,0,0],[8101428e-11,3.60509572885,522.5774180938],[6043996e-11,4.25883108339,1589.0728952838],[6437782e-11,.30627119215,536.8045120954]],[[.00078203446,1.52377859742,529.6909650946]]],[[[5.20887429326,0,0],[.25209327119,3.49108639871,529.6909650946],[.00610599976,3.84115365948,1059.3819301892],[.00282029458,2.57419881293,632.7837393132],[.00187647346,2.07590383214,522.5774180938],[.00086792905,.71001145545,419.4846438752],[.00072062974,.21465724607,536.8045120954],[.00065517248,5.9799588479,316.3918696566],[.00029134542,1.67759379655,103.0927742186],[.00030135335,2.16132003734,949.1756089698],[.00023453271,3.54023522184,735.8765135318],[.00022283743,4.19362594399,1589.0728952838],[.00023947298,.2745803748,7.1135470008],[.00013032614,2.96042965363,1162.4747044078],[970336e-10,1.90669633585,206.1855484372],[.00012749023,2.71550286592,1052.2683831884],[7057931e-11,2.18184839926,1265.5674786264],[6137703e-11,6.26418240033,846.0828347512],[2616976e-11,2.00994012876,1581.959348283]],[[.0127180152,2.64937512894,529.6909650946],[.00061661816,3.00076460387,1059.3819301892],[.00053443713,3.89717383175,522.5774180938],[.00031185171,4.88276958012,536.8045120954],[.00041390269,0,0]]]],Saturn:[[[[.87401354025,0,0],[.11107659762,3.96205090159,213.299095438],[.01414150957,4.58581516874,7.1135470008],[.00398379389,.52112032699,206.1855484372],[.00350769243,3.30329907896,426.598190876],[.00206816305,.24658372002,103.0927742186],[792713e-9,3.84007056878,220.4126424388],[.00023990355,4.66976924553,110.2063212194],[.00016573588,.43719228296,419.4846438752],[.00014906995,5.76903183869,316.3918696566],[.0001582029,.93809155235,632.7837393132],[.00014609559,1.56518472,3.9321532631],[.00013160301,4.44891291899,14.2270940016],[.00015053543,2.71669915667,639.897286314],[.00013005299,5.98119023644,11.0457002639],[.00010725067,3.12939523827,202.2533951741],[5863206e-11,.23656938524,529.6909650946],[5227757e-11,4.20783365759,3.1813937377],[6126317e-11,1.76328667907,277.0349937414],[5019687e-11,3.17787728405,433.7117378768],[459255e-10,.61977744975,199.0720014364],[4005867e-11,2.24479718502,63.7358983034],[2953796e-11,.98280366998,95.9792272178],[387367e-10,3.22283226966,138.5174968707],[2461186e-11,2.03163875071,735.8765135318],[3269484e-11,.77492638211,949.1756089698],[1758145e-11,3.2658010994,522.5774180938],[1640172e-11,5.5050445305,846.0828347512],[1391327e-11,4.02333150505,323.5054166574],[1580648e-11,4.37265307169,309.2783226558],[1123498e-11,2.83726798446,415.5524906121],[1017275e-11,3.71700135395,227.5261894396],[848642e-11,3.1915017083,209.3669421749]],[[213.2990952169,0,0],[.01297370862,1.82834923978,213.299095438],[.00564345393,2.88499717272,7.1135470008],[.00093734369,1.06311793502,426.598190876],[.00107674962,2.27769131009,206.1855484372],[.00040244455,2.04108104671,220.4126424388],[.00019941774,1.2795439047,103.0927742186],[.00010511678,2.7488034213,14.2270940016],[6416106e-11,.38238295041,639.897286314],[4848994e-11,2.43037610229,419.4846438752],[4056892e-11,2.92133209468,110.2063212194],[3768635e-11,3.6496533078,3.9321532631]],[[.0011644133,1.17988132879,7.1135470008],[.00091841837,.0732519584,213.299095438],[.00036661728,0,0],[.00015274496,4.06493179167,206.1855484372]]],[[[.04330678039,3.60284428399,213.299095438],[.00240348302,2.85238489373,426.598190876],[.00084745939,0,0],[.00030863357,3.48441504555,220.4126424388],[.00034116062,.57297307557,206.1855484372],[.0001473407,2.11846596715,639.897286314],[9916667e-11,5.79003188904,419.4846438752],[6993564e-11,4.7360468972,7.1135470008],[4807588e-11,5.43305312061,316.3918696566]],[[.00198927992,4.93901017903,213.299095438],[.00036947916,3.14159265359,0],[.00017966989,.5197943111,426.598190876]]],[[[9.55758135486,0,0],[.52921382865,2.39226219573,213.299095438],[.01873679867,5.2354960466,206.1855484372],[.01464663929,1.64763042902,426.598190876],[.00821891141,5.93520042303,316.3918696566],[.00547506923,5.0153261898,103.0927742186],[.0037168465,2.27114821115,220.4126424388],[.00361778765,3.13904301847,7.1135470008],[.00140617506,5.70406606781,632.7837393132],[.00108974848,3.29313390175,110.2063212194],[.00069006962,5.94099540992,419.4846438752],[.00061053367,.94037691801,639.897286314],[.00048913294,1.55733638681,202.2533951741],[.00034143772,.19519102597,277.0349937414],[.00032401773,5.47084567016,949.1756089698],[.00020936596,.46349251129,735.8765135318],[9796004e-11,5.20477537945,1265.5674786264],[.00011993338,5.98050967385,846.0828347512],[208393e-9,1.52102476129,433.7117378768],[.00015298404,3.0594381494,529.6909650946],[6465823e-11,.17732249942,1052.2683831884],[.00011380257,1.7310542704,522.5774180938],[3419618e-11,4.94550542171,1581.959348283]],[[.0618298134,.2584351148,213.299095438],[.00506577242,.71114625261,206.1855484372],[.00341394029,5.79635741658,426.598190876],[.00188491195,.47215589652,220.4126424388],[.00186261486,3.14159265359,0],[.00143891146,1.40744822888,7.1135470008]],[[.00436902572,4.78671677509,213.299095438]]]],Uranus:[[[[5.48129294297,0,0],[.09260408234,.89106421507,74.7815985673],[.01504247898,3.6271926092,1.4844727083],[.00365981674,1.89962179044,73.297125859],[.00272328168,3.35823706307,149.5631971346],[.00070328461,5.39254450063,63.7358983034],[.00068892678,6.09292483287,76.2660712756],[.00061998615,2.26952066061,2.9689454166],[.00061950719,2.85098872691,11.0457002639],[.0002646877,3.14152083966,71.8126531507],[.00025710476,6.11379840493,454.9093665273],[.0002107885,4.36059339067,148.0787244263],[.00017818647,1.74436930289,36.6485629295],[.00014613507,4.73732166022,3.9321532631],[.00011162509,5.8268179635,224.3447957019],[.0001099791,.48865004018,138.5174968707],[9527478e-11,2.95516862826,35.1640902212],[7545601e-11,5.236265824,109.9456887885],[4220241e-11,3.23328220918,70.8494453042],[40519e-9,2.277550173,151.0476698429],[3354596e-11,1.0654900738,4.4534181249],[2926718e-11,4.62903718891,9.5612275556],[349034e-10,5.48306144511,146.594251718],[3144069e-11,4.75199570434,77.7505439839],[2922333e-11,5.35235361027,85.8272988312],[2272788e-11,4.36600400036,70.3281804424],[2051219e-11,1.51773566586,.1118745846],[2148602e-11,.60745949945,38.1330356378],[1991643e-11,4.92437588682,277.0349937414],[1376226e-11,2.04283539351,65.2203710117],[1666902e-11,3.62744066769,380.12776796],[1284107e-11,3.11347961505,202.2533951741],[1150429e-11,.93343589092,3.1813937377],[1533221e-11,2.58594681212,52.6901980395],[1281604e-11,.54271272721,222.8603229936],[1372139e-11,4.19641530878,111.4301614968],[1221029e-11,.1990065003,108.4612160802],[946181e-11,1.19253165736,127.4717966068],[1150989e-11,4.17898916639,33.6796175129]],[[74.7815986091,0,0],[.00154332863,5.24158770553,74.7815985673],[.00024456474,1.71260334156,1.4844727083],[9258442e-11,.4282973235,11.0457002639],[8265977e-11,1.50218091379,63.7358983034],[915016e-10,1.41213765216,149.5631971346]]],[[[.01346277648,2.61877810547,74.7815985673],[623414e-9,5.08111189648,149.5631971346],[.00061601196,3.14159265359,0],[9963722e-11,1.61603805646,76.2660712756],[992616e-10,.57630380333,73.297125859]],[[.00034101978,.01321929936,74.7815985673]]],[[[19.21264847206,0,0],[.88784984413,5.60377527014,74.7815985673],[.03440836062,.32836099706,73.297125859],[.0205565386,1.7829515933,149.5631971346],[.0064932241,4.52247285911,76.2660712756],[.00602247865,3.86003823674,63.7358983034],[.00496404167,1.40139935333,454.9093665273],[.00338525369,1.58002770318,138.5174968707],[.00243509114,1.57086606044,71.8126531507],[.00190522303,1.99809394714,1.4844727083],[.00161858838,2.79137786799,148.0787244263],[.00143706183,1.38368544947,11.0457002639],[.00093192405,.17437220467,36.6485629295],[.00071424548,4.24509236074,224.3447957019],[.00089806014,3.66105364565,109.9456887885],[.00039009723,1.66971401684,70.8494453042],[.00046677296,1.39976401694,35.1640902212],[.00039025624,3.36234773834,277.0349937414],[.00036755274,3.88649278513,146.594251718],[.00030348723,.70100838798,151.0476698429],[.00029156413,3.180563367,77.7505439839],[.00022637073,.72518687029,529.6909650946],[.00011959076,1.7504339214,984.6003316219],[.00025620756,5.25656086672,380.12776796]],[[.01479896629,3.67205697578,74.7815985673]]]],Neptune:[[[[5.31188633046,0,0],[.0179847553,2.9010127389,38.1330356378],[.01019727652,.48580922867,1.4844727083],[.00124531845,4.83008090676,36.6485629295],[.00042064466,5.41054993053,2.9689454166],[.00037714584,6.09221808686,35.1640902212],[.00033784738,1.24488874087,76.2660712756],[.00016482741,7727998e-11,491.5579294568],[9198584e-11,4.93747051954,39.6175083461],[899425e-10,.27462171806,175.1660598002]],[[38.13303563957,0,0],[.00016604172,4.86323329249,1.4844727083],[.00015744045,2.27887427527,38.1330356378]]],[[[.03088622933,1.44104372644,38.1330356378],[.00027780087,5.91271884599,76.2660712756],[.00027623609,0,0],[.00015355489,2.52123799551,36.6485629295],[.00015448133,3.50877079215,39.6175083461]]],[[[30.07013205828,0,0],[.27062259632,1.32999459377,38.1330356378],[.01691764014,3.25186135653,36.6485629295],[.00807830553,5.18592878704,1.4844727083],[.0053776051,4.52113935896,35.1640902212],[.00495725141,1.5710564165,491.5579294568],[.00274571975,1.84552258866,175.1660598002],[.0001201232,1.92059384991,1021.2488945514],[.00121801746,5.79754470298,76.2660712756],[.00100896068,.3770272493,73.297125859],[.00135134092,3.37220609835,39.6175083461],[7571796e-11,1.07149207335,388.4651552382]]]]},v3=function(e){var t,n,r,i,a,o,s;let c=2e3+(e-14)/365.24217;return c<-500?(t=(c-1820)/100,-20+32*t*t):c<500?(t=c/100,n=t*t,r=t*n,i=n*n,a=n*r,o=r*r,10583.6-1014.41*t+33.78311*n-5.952053*r-.1798452*i+.022174192*a+.0090316521*o):c<1600?(t=(c-1e3)/100,n=t*t,r=t*n,i=n*n,a=n*r,o=r*r,1574.2-556.01*t+71.23472*n+.319781*r-.8503463*i-.005050998*a+.0083572073*o):c<1700?(t=c-1600,n=t*t,r=t*n,120-.9808*t-.01532*n+r/7129):c<1800?(t=c-1700,n=t*t,r=t*n,i=n*n,8.83+.1603*t-.0059285*n+13336e-8*r-i/1174e3):c<1860?(t=c-1800,n=t*t,r=t*n,i=n*n,a=n*r,o=r*r,s=r*i,13.72-.332447*t+.0068612*n+.0041116*r-37436e-8*i+121272e-10*a-1.699e-7*o+875e-12*s):c<1900?(t=c-1860,n=t*t,r=t*n,i=n*n,a=n*r,7.62+.5737*t-.251754*n+.01680668*r-.0004473624*i+a/233174):c<1920?(t=c-1900,n=t*t,r=t*n,i=n*n,-2.79+1.494119*t-.0598939*n+.0061966*r-197e-6*i):c<1941?(t=c-1920,n=t*t,r=t*n,21.2+.84493*t-.0761*n+.0020936*r):c<1961?(t=c-1950,n=t*t,r=t*n,29.07+.407*t-n/233+r/2547):c<1986?(t=c-1975,n=t*t,r=t*n,45.45+1.067*t-n/260-r/718):c<2005?(t=c-2e3,n=t*t,r=t*n,i=n*n,a=n*r,63.86+.3345*t-.060374*n+.0017275*r+651814e-9*i+2373599e-11*a):c<2050?(t=c-2e3,62.92+.32217*t+.005589*t*t):c<2150?(t=(c-1820)/100,-20+32*t*t-.5628*(2150-c)):(t=(c-1820)/100,-20+32*t*t)};function y3(e){return e+v3(e)/86400}var b3=class e{constructor(t){if(t instanceof e)this.date=t.date,this.ut=t.ut,this.tt=t.tt;else if(t instanceof Date&&Number.isFinite(t.getTime()))this.date=t,this.ut=(t.getTime()-s4.getTime())/864e5,this.tt=y3(this.ut);else if(Number.isFinite(t))this.date=new Date(s4.getTime()+t*864e5),this.ut=t,this.tt=y3(this.ut);else throw`Argument must be a Date object, an AstroTime object, or a numeric UTC Julian date.`}static FromTerrestrialTime(t){let n=new e(t);for(;;){let e=t-n.tt;if(Math.abs(e)<1e-12)return n;n=n.AddDays(e)}}toString(){return this.date.toISOString()}AddDays(t){return new e(this.ut+t)}};function x3(e,t,n){return new b3(e.ut+n*(t.ut-e.ut))}function S3(e){return e instanceof b3?e:new b3(e)}function C3(e){var t=e.tt/36525;return(((((-4.34e-8*t-576e-9)*t+.0020034)*t-1831e-7)*t-46.836769)*t+84381.406)/3600}var w3;function T3(e){if(!w3||Math.abs(w3.tt-e.tt)>1e-6){let t=function(e){function t(e){return e%d4*u4}let n=e.tt/36525,r=t(1287104.79305+n*129596581.0481),i=t(335779.526232+n*1739527262.8478),a=t(1072260.70369+n*1602961601.209),o=t(450160.398036-n*6962890.5431),s=Math.sin(o),c=Math.cos(o),l=(-0xa417da1-174666*n)*s+33386*c,u=(92052331+9086*n)*c+15377*s,d=2*(i-a+o);return s=Math.sin(d),c=Math.cos(d),l+=(-0xc8f8da-1675*n)*s-13696*c,u+=(5730336-3015*n)*c-4587*s,d=2*(i+o),s=Math.sin(d),c=Math.cos(d),l+=(-2276413-234*n)*s+2796*c,u+=(978459-485*n)*c+1374*s,d=2*o,s=Math.sin(d),c=Math.cos(d),l+=(2074554+207*n)*s-698*c,u+=(-897492+470*n)*c-291*s,s=Math.sin(r),c=Math.cos(r),l+=(1475877-3633*n)*s+11817*c,u+=(73871-184*n)*c-1924*s,{dpsi:-135e-6+l*1e-7,deps:388e-6+u*1e-7}}(e),n=C3(e),r=n+t.deps/3600;w3={tt:e.tt,dpsi:t.dpsi,deps:t.deps,ee:t.dpsi*Math.cos(n*r4)/15,mobl:n,tobl:r}}return w3}function E3(e,t){let n=e*r4,r=Math.cos(n),i=Math.sin(n);return[t[0],t[1]*r-t[2]*i,t[1]*i+t[2]*r]}var e6=0;function t6(e){++e6;let t=e.tt/36525;function n(e,t){let n=[],r=0;for(;r<=t-e;++r)n.push(0);return{min:e,array:n}}function r(e,t,r,i){let a=[];for(let o=0;o<=t-e;++o)a.push(n(r,i));return{min:e,array:a}}function i(e,t,n){let r=e.array[t-e.min];return r.array[n-r.min]}function a(e,t,n,r){let i=e.array[t-e.min];i.array[n-i.min]=r}let o,s,c,l,u,d,f,p,m,h,g,_,v,y,b,x,S,C,w,T,E,D,O,k=r(-6,6,1,4),ee=r(-6,6,1,4);function A(e,t){return i(k,e,t)}function te(e,t){return i(ee,e,t)}function j(e,t,n){return a(k,e,t,n)}function M(e,t,n){return a(ee,e,t,n)}function N(e,t,n,r,i){i(e*n-t*r,t*n+e*r)}function P(e){return Math.sin(c4*e)}f=t*t,g=O=m=0,_=3422.7;var ne=P(.19833+.05611*t),re=P(.27869+.04508*t),ie=P(.16827-.36903*t),ae=P(.34734-5.37261*t),oe=P(.10498-5.37899*t),se=P(.42681-.41855*t),ce=P(.14943-5.37511*t);for(C=.84*ne+.31*re+14.27*ie+7.26*ae+.28*oe+.24*se,w=2.94*ne+.31*re+14.27*ie+9.34*ae+1.12*oe+.83*se,T=-6.4*ne-1.89*se,E=.21*ne+.31*re+14.27*ie-88.7*ae-15.3*oe+.24*se-1.86*ce,D=C-T,p=-3332e-9*P(.59734-5.37261*t)-539e-9*P(.35498-5.37899*t)-64e-9*P(.39943-5.37511*t),v=c4*d3(.60643382+1336.85522467*t-313e-8*f)+C/l4,y=c4*d3(.37489701+1325.55240982*t+2565e-8*f)+w/l4,b=c4*d3(.99312619+99.99735956*t-44e-8*f)+T/l4,x=c4*d3(.25909118+1342.2278298*t-892e-8*f)+E/l4,S=c4*d3(.82736186+1236.85308708*t-397e-8*f)+D/l4,u=1;u<=4;++u){switch(u){case 1:c=y,s=4,l=1.000002208;break;case 2:c=b,s=3,l=.997504612-.002495388*t;break;case 3:c=x,s=4,l=1.000002708+139.978*p;break;case 4:c=S,s=6,l=1;break;default:throw`Internal error: I = ${u}`}for(j(0,u,1),j(1,u,Math.cos(c)*l),M(0,u,0),M(1,u,Math.sin(c)*l),d=2;d<=s;++d)N(A(d-1,u),te(d-1,u),A(1,u),te(1,u),(e,t)=>(j(d,u,e),M(d,u,t)));for(d=1;d<=s;++d)j(-d,u,A(d,u)),M(-d,u,-te(d,u))}function le(e,t,n,r){for(var i={x:1,y:0},a=[0,e,t,n,r],o=1;o<=4;++o)a[o]!==0&&N(i.x,i.y,A(a[o],o),te(a[o],o),(e,t)=>(i.x=e,i.y=t));return i}function F(e,t,n,r,i,a,o,s){var c=le(i,a,o,s);m+=e*c.y,O+=t*c.y,g+=n*c.x,_+=r*c.x}function ue(e,t,n,r,i){return e*le(t,n,r,i).y}F(13.902,14.06,-.001,.2607,0,0,0,4),F(.403,-4.01,.394,.0023,0,0,0,3),F(2369.912,2373.36,.601,28.2333,0,0,0,2),F(-125.154,-112.79,-.725,-.9781,0,0,0,1),F(1.979,6.98,-.445,.0433,1,0,0,4),F(191.953,192.72,.029,3.0861,1,0,0,2),F(-8.466,-13.51,.455,-.1093,1,0,0,1),F(22639.5,22609.07,.079,186.5398,1,0,0,0),F(18.609,3.59,-.094,.0118,1,0,0,-1),F(-4586.465,-4578.13,-.077,34.3117,1,0,0,-2),F(3.215,5.44,.192,-.0386,1,0,0,-3),F(-38.428,-38.64,.001,.6008,1,0,0,-4),F(-.393,-1.43,-.092,.0086,1,0,0,-6),F(-.289,-1.59,.123,-.0053,0,1,0,4),F(-24.42,-25.1,.04,-.3,0,1,0,2),F(18.023,17.93,.007,.1494,0,1,0,1),F(-668.146,-126.98,-1.302,-.3997,0,1,0,0),F(.56,.32,-.001,-.0037,0,1,0,-1),F(-165.145,-165.06,.054,1.9178,0,1,0,-2),F(-1.877,-6.46,-.416,.0339,0,1,0,-4),F(.213,1.02,-.074,.0054,2,0,0,4),F(14.387,14.78,-.017,.2833,2,0,0,2),F(-.586,-1.2,.054,-.01,2,0,0,1),F(769.016,767.96,.107,10.1657,2,0,0,0),F(1.75,2.01,-.018,.0155,2,0,0,-1),F(-211.656,-152.53,5.679,-.3039,2,0,0,-2),F(1.225,.91,-.03,-.0088,2,0,0,-3),F(-30.773,-34.07,-.308,.3722,2,0,0,-4),F(-.57,-1.4,-.074,.0109,2,0,0,-6),F(-2.921,-11.75,.787,-.0484,1,1,0,2),F(1.267,1.52,-.022,.0164,1,1,0,1),F(-109.673,-115.18,.461,-.949,1,1,0,0),F(-205.962,-182.36,2.056,1.4437,1,1,0,-2),F(.233,.36,.012,-.0025,1,1,0,-3),F(-4.391,-9.66,-.471,.0673,1,1,0,-4),F(.283,1.53,-.111,.006,1,-1,0,4),F(14.577,31.7,-1.54,.2302,1,-1,0,2),F(147.687,138.76,.679,1.1528,1,-1,0,0),F(-1.089,.55,.021,0,1,-1,0,-1),F(28.475,23.59,-.443,-.2257,1,-1,0,-2),F(-.276,-.38,-.006,-.0036,1,-1,0,-3),F(.636,2.27,.146,-.0102,1,-1,0,-4),F(-.189,-1.68,.131,-.0028,0,2,0,2),F(-7.486,-.66,-.037,-.0086,0,2,0,0),F(-8.096,-16.35,-.74,.0918,0,2,0,-2),F(-5.741,-.04,0,-9e-4,0,0,2,2),F(.255,0,0,0,0,0,2,1),F(-411.608,-.2,0,-.0124,0,0,2,0),F(.584,.84,0,.0071,0,0,2,-1),F(-55.173,-52.14,0,-.1052,0,0,2,-2),F(.254,.25,0,-.0017,0,0,2,-3),F(.025,-1.67,0,.0031,0,0,2,-4),F(1.06,2.96,-.166,.0243,3,0,0,2),F(36.124,50.64,-1.3,.6215,3,0,0,0),F(-13.193,-16.4,.258,-.1187,3,0,0,-2),F(-1.187,-.74,.042,.0074,3,0,0,-4),F(-.293,-.31,-.002,.0046,3,0,0,-6),F(-.29,-1.45,.116,-.0051,2,1,0,2),F(-7.649,-10.56,.259,-.1038,2,1,0,0),F(-8.627,-7.59,.078,-.0192,2,1,0,-2),F(-2.74,-2.54,.022,.0324,2,1,0,-4),F(1.181,3.32,-.212,.0213,2,-1,0,2),F(9.703,11.67,-.151,.1268,2,-1,0,0),F(-.352,-.37,.001,-.0028,2,-1,0,-1),F(-2.494,-1.17,-.003,-.0017,2,-1,0,-2),F(.36,.2,-.012,-.0043,2,-1,0,-4),F(-1.167,-1.25,.008,-.0106,1,2,0,0),F(-7.412,-6.12,.117,.0484,1,2,0,-2),F(-.311,-.65,-.032,.0044,1,2,0,-4),F(.757,1.82,-.105,.0112,1,-2,0,2),F(2.58,2.32,.027,.0196,1,-2,0,0),F(2.533,2.4,-.014,-.0212,1,-2,0,-2),F(-.344,-.57,-.025,.0036,0,3,0,-2),F(-.992,-.02,0,0,1,0,2,2),F(-45.099,-.02,0,-.001,1,0,2,0),F(-.179,-9.52,0,-.0833,1,0,2,-2),F(-.301,-.33,0,.0014,1,0,2,-4),F(-6.382,-3.37,0,-.0481,1,0,-2,2),F(39.528,85.13,0,-.7136,1,0,-2,0),F(9.366,.71,0,-.0112,1,0,-2,-2),F(.202,.02,0,0,1,0,-2,-4),F(.415,.1,0,.0013,0,1,2,0),F(-2.152,-2.26,0,-.0066,0,1,2,-2),F(-1.44,-1.3,0,.0014,0,1,-2,2),F(.384,-.04,0,0,0,1,-2,-2),F(1.938,3.6,-.145,.0401,4,0,0,0),F(-.952,-1.58,.052,-.013,4,0,0,-2),F(-.551,-.94,.032,-.0097,3,1,0,0),F(-.482,-.57,.005,-.0045,3,1,0,-2),F(.681,.96,-.026,.0115,3,-1,0,0),F(-.297,-.27,.002,-9e-4,2,2,0,-2),F(.254,.21,-.003,0,2,-2,0,-2),F(-.25,-.22,.004,.0014,1,3,0,-2),F(-3.996,0,0,4e-4,2,0,2,0),F(.557,-.75,0,-.009,2,0,2,-2),F(-.459,-.38,0,-.0053,2,0,-2,2),F(-1.298,.74,0,4e-4,2,0,-2,0),F(.538,1.14,0,-.0141,2,0,-2,-2),F(.263,.02,0,0,1,1,2,0),F(.426,.07,0,-6e-4,1,1,-2,-2),F(-.304,.03,0,3e-4,1,-1,2,0),F(-.372,-.19,0,-.0027,1,-1,-2,2),F(.418,0,0,0,0,0,4,0),F(-.33,-.04,0,0,3,0,2,0),h=0,h+=ue(-526.069,0,0,1,-2),h+=ue(-3.352,0,0,1,-4),h+=ue(44.297,1,0,1,-2),h+=ue(-6,1,0,1,-4),h+=ue(20.599,-1,0,1,0),h+=ue(-30.598,-1,0,1,-2),h+=ue(-24.649,-2,0,1,0),h+=ue(-2,-2,0,1,-2),h+=ue(-22.571,0,1,1,-2),h+=ue(10.985,0,-1,1,-2),m+=.82*P(.7736-62.5512*t)+.31*P(.0466-125.1025*t)+.35*P(.5785-25.1042*t)+.66*P(.4591+1335.8075*t)+.64*P(.313-91.568*t)+1.14*P(.148+1331.2898*t)+.21*P(.5918+1056.5859*t)+.44*P(.5784+1322.8595*t)+.24*P(.2275-5.7374*t)+.28*P(.2965+2.6929*t)+.33*P(.3132+6.3368*t),o=x+O/l4;let de=(1.000002708+139.978*p)*(18518.511+1.189+g)*Math.sin(o)-6.24*Math.sin(3*o)+h;return{geo_eclip_lon:c4*d3((v+m/l4)/c4),geo_eclip_lat:Math.PI/648e3*de,distance_au:l4*C4/(.999953253*_)}}function n6(e,t){return[e.rot[0][0]*t[0]+e.rot[1][0]*t[1]+e.rot[2][0]*t[2],e.rot[0][1]*t[0]+e.rot[1][1]*t[1]+e.rot[2][1]*t[2],e.rot[0][2]*t[0]+e.rot[1][2]*t[1]+e.rot[2][2]*t[2]]}function r6(e,t,n){return n6(i6(t,n),e)}function i6(e,t){let n=e.tt/36525,r=84381.406,i=((((-9.51e-8*n+132851e-9)*n-.00114045)*n-1.0790069)*n+5038.481507)*n,a=((((3.337e-7*n-467e-9)*n-.00772503)*n+.0512623)*n-.025754)*n+r,o=((((-56e-9*n+170663e-9)*n-.00121197)*n-2.3814292)*n+10.556403)*n;r*=u4,i*=u4,a*=u4,o*=u4;let s=Math.sin(r),c=Math.cos(r),l=Math.sin(-i),u=Math.cos(-i),d=Math.sin(-a),f=Math.cos(-a),p=Math.sin(o),m=Math.cos(o),h=m*u-l*p*f,g=m*l*c+p*f*u*c-s*p*d,_=m*l*s+p*f*u*s+c*p*d,v=-p*u-l*m*f,y=-p*l*c+m*f*u*c-s*m*d,b=-p*l*s+m*f*u*s+c*m*d,x=l*d,S=-d*u*c-s*f,C=-d*u*s+f*c;if(t===g3.Into2000)return new g6([[h,g,_],[v,y,b],[x,S,C]]);if(t===g3.From2000)return new g6([[h,v,x],[g,y,S],[_,b,C]]);throw`Invalid precess direction`}var a6;function o6(e){if(!a6||a6.tt!==e.tt){let t=e.tt/36525,n=15*T3(e).ee,r=function(e){let t=360*((.779057273264+.00273781191135448*e.ut+e.ut%1)%1);return t<0&&(t+=360),t}(e),i=((n+.014506+((((-3.68e-8*t-29956e-9)*t-44e-8)*t+1.3915817)*t+4612.156534)*t)/3600+r)%360/15;i<0&&(i+=24),a6={tt:e.tt,st:i}}return a6.st}function s6(e){return o6(S3(e))}function c6(e,t,n){return n6(l6(t,n),e)}function l6(e,t){let n=T3(e),r=n.mobl*r4,i=n.tobl*r4,a=n.dpsi*u4,o=Math.cos(r),s=Math.sin(r),c=Math.cos(i),l=Math.sin(i),u=Math.cos(a),d=Math.sin(a),f=-d*o,p=-d*s,m=d*c,h=u*o*c+s*l,g=u*s*c-o*l,_=d*l,v=u*o*l-s*c,y=u*s*l+o*c;if(t===g3.From2000)return new g6([[u,m,_],[f,h,v],[p,g,y]]);if(t===g3.Into2000)return new g6([[u,f,p],[m,h,g],[_,v,y]]);throw`Invalid precess direction`}function u6(e,t,n){return n===g3.Into2000?r6(c6(e,t,n),t,n):c6(r6(e,t,n),t,n)}function d6(e,t){return u6(function(e,t){let n=e.latitude*r4,r=Math.sin(n),i=Math.cos(n),a=1/Math.hypot(i,b4*r),o=x4*a,s=e.height/1e3,c=S4*a+s,l=S4*o+s,u=(15*t+e.longitude)*r4,d=Math.sin(u),f=Math.cos(u);return{pos:[c*i*f/n4,c*i*d/n4,l*r/n4],vel:[-7292115e-11*c*i*d*86400/n4,f4*c*i*f*86400/n4,0]}}(t,o6(e)).pos,e,g3.Into2000)}var f6=class{constructor(e,t,n,r){this.x=e,this.y=t,this.z=n,this.t=r}Length(){return Math.hypot(this.x,this.y,this.z)}},p6=class{constructor(e,t,n,r,i,a,o){this.x=e,this.y=t,this.z=n,this.vx=r,this.vy=i,this.vz=a,this.t=o}},m6=class{constructor(e,t,n){this.lat=u3(e),this.lon=u3(t),this.dist=u3(n)}},h6=class{constructor(e,t,n,r){this.ra=u3(e),this.dec=u3(t),this.dist=u3(n),this.vec=r}},g6=class{constructor(e){this.rot=e}},_6=class{constructor(e,t,n,r){this.azimuth=u3(e),this.altitude=u3(t),this.ra=u3(n),this.dec=u3(r)}},v6=class{constructor(e,t,n){this.vec=e,this.elat=u3(t),this.elon=u3(n)}};function y6(e,t){return new f6(e[0],e[1],e[2],t)}function b6(e,t){let n=e*r4,r=Math.cos(n),i=Math.sin(n);return[r*t[0]+i*t[1],r*t[1]-i*t[0],t[2]]}function x6(e,t,n,r,i){let a=S3(e);S6(t),u3(n),u3(r);let o=Math.sin(t.latitude*r4),s=Math.cos(t.latitude*r4),c=Math.sin(t.longitude*r4),l=Math.cos(t.longitude*r4),u=Math.sin(r*r4),d=Math.cos(r*r4),f=Math.sin(n*i4),p=Math.cos(n*i4),m=[s*l,s*c,o],h=[-o*l,-o*c,s],g=[c,-l,0],_=-15*o6(a),v=b6(_,m),y=b6(_,h),b=b6(_,g),x=[d*p,d*f,u],S=x[0]*v[0]+x[1]*v[1]+x[2]*v[2],C=x[0]*y[0]+x[1]*y[1]+x[2]*y[2],w=x[0]*b[0]+x[1]*b[1]+x[2]*b[2],T=Math.hypot(C,w),E;T>0?(E=-57.29577951308232*Math.atan2(w,C))<0&&(E+=360):E=0;let D=a4*Math.atan2(T,S),O=n,k=r;if(i){let e=D,t=function(e,t){let n;if(u3(t),t<-90||t>90)return 0;if(e===`normal`||e===`jplhor`){let r=t;r<-1&&(r=-1),n=1.02/Math.tan((r+10.3/(r+5.11))*r4)/60,e===`normal`&&t<-1&&(n*=(t+90)/89)}else if(!e)n=0;else throw`Invalid refraction option: ${e}`;return n}(i,90-D);if(D-=t,t>0&&D>3e-4){let t=Math.sin(D*r4),n=Math.cos(D*r4),r=Math.sin(e*r4),i=Math.cos(e*r4),a=[];for(let e=0;e<3;++e)a.push((x[e]-i*v[e])/r*t+v[e]*n);(T=Math.hypot(a[0],a[1]))>0?(O=o4*Math.atan2(a[1],a[0]))<0&&(O+=24):O=0,k=a4*Math.atan2(a[2],T)}}return new _6(E,90-D,O,k)}function S6(e){if(!(e instanceof C6))throw`Not an instance of the Observer class: ${e}`;if(u3(e.latitude),u3(e.longitude),u3(e.height),e.latitude<-90||e.latitude>90)throw`Latitude ${e.latitude} is out of range. Must be -90..+90.`;return e}var C6=class{constructor(e,t,n){this.latitude=e,this.longitude=t,this.height=n,S6(this)}};function w6(e){let t=S3(e).AddDays(-1/t4),n=fb(_3.Earth,t),[r,i,a]=u6([-n.x,-n.y,-n.z],t,g3.From2000),o=r4*T3(t).tobl,s=Math.cos(o),c=Math.sin(o);return E6(new f6(r,i,a,t),s,c)}function T6(e,t,n,r,i){S6(n),l3(r),l3(i);let a=S3(t),o=d6(a,n),s=l8(e,a,i),c=[s.x-o[0],s.y-o[1],s.z-o[2]];return function(e,t){let n=y6(e,t),r=n.x*n.x+n.y*n.y,i=Math.sqrt(r+n.z*n.z);if(r===0){if(n.z===0)throw`Indeterminate sky coordinates`;return new h6(0,n.z<0?-90:90,i,n)}let a=o4*Math.atan2(n.y,n.x);a<0&&(a+=24);let o=a4*Math.atan2(e[2],Math.sqrt(r));return new h6(a,o,i,n)}(r?u6(c,a,g3.From2000):c,a)}function E6(e,t,n){let r=e.x,i=e.y*t+e.z*n,a=-e.y*n+e.z*t,o=Math.hypot(r,i),s=0;o>0&&(s=a4*Math.atan2(i,r))<0&&(s+=360);let c=a4*Math.atan2(a,o);return new v6(new f6(r,i,a,e.t),c,s)}function eb(e){let t=T3(e.t),[n,r,i]=c6(r6([e.x,e.y,e.z],e.t,g3.From2000),e.t,g3.From2000),a=new f6(n,r,i,e.t),o=t.tobl*r4;return E6(a,Math.cos(o),Math.sin(o))}function tb(e){let t=S3(e),n=t6(t),r=n.distance_au*Math.cos(n.geo_eclip_lat),i=r6(function(e,t){return E3(C3(e),t)}(t,[r*Math.cos(n.geo_eclip_lon),r*Math.sin(n.geo_eclip_lon),n.distance_au*Math.sin(n.geo_eclip_lat)]),t,g3.Into2000);return new f6(i[0],i[1],i[2],t)}function nb(e){let t=S3(e),n=t.AddDays(-1e-5),r=t.AddDays(1e-5),i=tb(n),a=tb(r);return new p6((i.x+a.x)/2,(i.y+a.y)/2,(i.z+a.z)/2,(a.x-i.x)/2e-5,(a.y-i.y)/2e-5,(a.z-i.z)/2e-5,t)}function rb(e){let t=S3(e),n=nb(t),r=82.30056;return new p6(n.x/r,n.y/r,n.z/r,n.vx/r,n.vy/r,n.vz/r,t)}function ib(e,t,n){let r=1,i=0;for(let a of e){let e=0;for(let[n,r,i]of a)e+=n*Math.cos(r+t*i);let o=r*e;n&&(o%=c4),i+=o,r*=t}return i}function ab(e,t){let n=1,r=0,i=0,a=0;for(let o of e){let e=0,s=0;for(let[n,r,i]of o){let o=r+t*i;e+=n*i*Math.sin(o),a>0&&(s+=n*Math.cos(o))}i+=a*r*s-n*e,r=n,n*=t,++a}return i}var ob=365250,sb=0,cb=1,lb=2;function ub(e){return new vb(e[0]+4.4036e-7*e[1]-1.90919e-7*e[2],-4.79966e-7*e[0]+.917482137087*e[1]-.397776982902*e[2],.397776982902*e[1]+.917482137087*e[2])}function db(e,t,n){let r=n*Math.cos(t),i=Math.cos(e),a=Math.sin(e);return[r*i,r*a,n*Math.sin(t)]}function fb(e,t){let n=t.tt/ob;return ub(db(ib(e[sb],n,!0),ib(e[cb],n,!1),ib(e[lb],n,!1))).ToAstroVector(t)}function pb(e,t){let n=t/ob,r=ib(e[sb],n,!0),i=ib(e[cb],n,!1),a=ib(e[lb],n,!1),o=ab(e[sb],n),s=ab(e[cb],n),c=ab(e[lb],n),l=Math.cos(r),u=Math.sin(r),d=Math.cos(i),f=Math.sin(i),p=+(c*d*l)-a*f*l*s-a*d*u*o,m=+(c*d*u)-a*f*u*s+a*d*l*o,h=+(c*f)+a*d*s,g=db(r,i,a),_=[p/ob,m/ob,h/ob];return new yb(t,ub(g),ub(_))}function mb(e,t,n,r){let i=r/(r+i3),a=fb(_3[n],t);e.x+=i*a.x,e.y+=i*a.y,e.z+=i*a.z}var hb=29200,gb=146,_b=[[-73e4,[-26.118207232108,-14.376168177825,3.384402515299],[.0016339372163656,-.0027861699588508,-.0013585880229445]],[-700800,[41.974905202127,-.448502952929,-12.770351505989],[.00073458569351457,.0022785014891658,.00048619778602049]],[-671600,[14.706930780744,44.269110540027,9.353698474772],[-.00210001479998,.00022295915939915,.00070143443551414]],[-642400,[-29.441003929957,-6.43016153057,6.858481011305],[.00084495803960544,-.0030783914758711,-.0012106305981192]],[-613200,[39.444396946234,-6.557989760571,-13.913760296463],[.0011480029005873,.0022400006880665,.00035168075922288]],[-584e3,[20.2303809507,43.266966657189,7.382966091923],[-.0019754081700585,.00053457141292226,.00075929169129793]],[-554800,[-30.65832536462,2.093818874552,9.880531138071],[61010603013347e-18,-.0031326500935382,-.00099346125151067]],[-525600,[35.737703251673,-12.587706024764,-14.677847247563],[.0015802939375649,.0021347678412429,.00019074436384343]],[-496400,[25.466295188546,41.367478338417,5.216476873382],[-.0018054401046468,.0008328308359951,.00080260156912107]],[-467200,[-29.847174904071,10.636426313081,12.297904180106],[-.00063257063052907,-.0029969577578221,-.00074476074151596]],[-438e3,[30.774692107687,-18.236637015304,-14.945535879896],[.0020113162005465,.0019353827024189,-20937793168297e-19]],[-408800,[30.243153324028,38.656267888503,2.938501750218],[-.0016052508674468,.0011183495337525,.00083333973416824]],[-379600,[-27.288984772533,18.643162147874,14.023633623329],[-.0011856388898191,-.0027170609282181,-.00049015526126399]],[-350400,[24.519605196774,-23.245756064727,-14.626862367368],[.0024322321483154,.0016062008146048,-.00023369181613312]],[-321200,[34.505274805875,35.125338586954,.557361475637],[-.0013824391637782,.0013833397561817,.00084823598806262]],[-292e3,[-23.275363915119,25.818514298769,15.055381588598],[-.0016062295460975,-.0023395961498533,-.00024377362639479]],[-262800,[17.050384798092,-27.180376290126,-13.608963321694],[.0028175521080578,.0011358749093955,-.00049548725258825]],[-233600,[38.093671910285,30.880588383337,-1.843688067413],[-.0011317697153459,.0016128814698472,.00084177586176055]],[-204400,[-18.197852930878,31.932869934309,15.438294826279],[-.0019117272501813,-.0019146495909842,-19657304369835e-18]],[-175200,[8.528924039997,-29.618422200048,-11.805400994258],[.0031034370787005,.0005139363329243,-.00077293066202546]],[-146e3,[40.94685725864,25.904973592021,-4.256336240499],[-.00083652705194051,.0018129497136404,.0008156422827306]],[-116800,[-12.326958895325,36.881883446292,15.217158258711],[-.0021166103705038,-.001481442003599,.00017401209844705]],[-87600,[-.633258375909,-30.018759794709,-9.17193287495],[.0032016994581737,-.00025279858672148,-.0010411088271861]],[-58400,[42.936048423883,20.344685584452,-6.588027007912],[-.00050525450073192,.0019910074335507,.00077440196540269]],[-29200,[-5.975910552974,40.61180995846,14.470131723673],[-.0022184202156107,-.0010562361130164,.00033652250216211]],[0,[-9.875369580774,-27.978926224737,-5.753711824704],[.0030287533248818,-.0011276087003636,-.0012651326732361]],[29200,[43.958831986165,14.214147973292,-8.808306227163],[-.00014717608981871,.0021404187242141,.00071486567806614]],[58400,[.67813676352,43.094461639362,13.243238780721],[-.0022358226110718,-.00063233636090933,.00047664798895648]],[87600,[-18.282602096834,-23.30503958666,-1.766620508028],[.0025567245263557,-.0019902940754171,-.0013943491701082]],[116800,[43.873338744526,7.700705617215,-10.814273666425],[.00023174803055677,.0022402163127924,.00062988756452032]],[146e3,[7.392949027906,44.382678951534,11.629500214854],[-.002193281545383,-.00021751799585364,.00059556516201114]],[175200,[-24.981690229261,-16.204012851426,2.466457544298],[.001819398914958,-.0026765419531201,-.0013848283502247]],[204400,[42.530187039511,.845935508021,-12.554907527683],[.00065059779150669,.0022725657282262,.00051133743202822]],[233600,[13.999526486822,44.462363044894,9.669418486465],[-.0021079296569252,.00017533423831993,.00069128485798076]],[262800,[-29.184024803031,-7.371243995762,6.493275957928],[.00093581363109681,-.0030610357109184,-.0012364201089345]],[292e3,[39.831980671753,-6.078405766765,-13.909815358656],[.0011117769689167,.0022362097830152,.00036230548231153]],[321200,[20.294955108476,43.417190420251,7.450091985932],[-.0019742157451535,.00053102050468554,.00075938408813008]],[350400,[-30.66999230216,2.318743558955,9.973480913858],[45605107450676e-18,-.0031308219926928,-.00099066533301924]],[379600,[35.626122155983,-12.897647509224,-14.777586508444],[.0016015684949743,.0021171931182284,.00018002516202204]],[408800,[26.133186148561,41.232139187599,5.00640132622],[-.0017857704419579,.00086046232702817,.00080614690298954]],[438e3,[-29.57674022923,11.863535943587,12.631323039872],[-.00072292830060955,-.0029587820140709,-.000708242964503]],[467200,[29.910805787391,-19.159019294,-15.013363865194],[.0020871080437997,.0018848372554514,-38528655083926e-18]],[496400,[31.375957451819,38.050372720763,2.433138343754],[-.0015546055556611,.0011699815465629,.00083565439266001]],[525600,[-26.360071336928,20.662505904952,14.414696258958],[-.0013142373118349,-.0026236647854842,-.00042542017598193]],[554800,[22.599441488648,-24.508879898306,-14.484045731468],[.0025454108304806,.0014917058755191,-.00030243665086079]],[584e3,[35.877864013014,33.894226366071,-.224524636277],[-.0012941245730845,.0014560427668319,.00084762160640137]],[613200,[-21.538149762417,28.204068269761,15.321973799534],[-.001731211740901,-.0021939631314577,-.0001631691327518]],[642400,[13.971521374415,-28.339941764789,-13.083792871886],[.0029334630526035,.00091860931752944,-.00059939422488627]],[671600,[39.526942044143,28.93989736011,-2.872799527539],[-.0010068481658095,.001702113288809,.00083578230511981]],[700800,[-15.576200701394,34.399412961275,15.466033737854],[-.0020098814612884,-.0017191109825989,70414782780416e-18]],[73e4,[4.24325283709,-30.118201690825,-10.707441231349],[.0031725847067411,.0001609846120227,-.00090672150593868]]],vb=class e{constructor(e,t,n){this.x=e,this.y=t,this.z=n}clone(){return new e(this.x,this.y,this.z)}ToAstroVector(e){return new f6(this.x,this.y,this.z,e)}static zero(){return new e(0,0,0)}quadrature(){return this.x*this.x+this.y*this.y+this.z*this.z}add(t){return new e(this.x+t.x,this.y+t.y,this.z+t.z)}sub(t){return new e(this.x-t.x,this.y-t.y,this.z-t.z)}incr(e){this.x+=e.x,this.y+=e.y,this.z+=e.z}decr(e){this.x-=e.x,this.y-=e.y,this.z-=e.z}mul(t){return new e(t*this.x,t*this.y,t*this.z)}div(t){return new e(this.x/t,this.y/t,this.z/t)}mean(t){return new e((this.x+t.x)/2,(this.y+t.y)/2,(this.z+t.z)/2)}neg(){return new e(-this.x,-this.y,-this.z)}},yb=class e{constructor(e,t,n){this.tt=e,this.r=t,this.v=n}clone(){return new e(this.tt,this.r,this.v)}sub(t){return new e(this.tt,this.r.sub(t.r),this.v.sub(t.v))}};function bb(e,t,n,r){let i=r/(r+i3),a=pb(_3[n],t);return e.r.incr(a.r.mul(i)),e.v.incr(a.v.mul(i)),a}function xb(e,t,n){let r=n.sub(e),i=r.quadrature();return r.mul(t/(i*Math.sqrt(i)))}var Sb=class{constructor(e){let t=new yb(e,new vb(0,0,0),new vb(0,0,0));this.Jupiter=bb(t,e,J.Jupiter,a3),this.Saturn=bb(t,e,J.Saturn,o3),this.Uranus=bb(t,e,J.Uranus,s3),this.Neptune=bb(t,e,J.Neptune,c3),this.Jupiter.r.decr(t.r),this.Jupiter.v.decr(t.v),this.Saturn.r.decr(t.r),this.Saturn.v.decr(t.v),this.Uranus.r.decr(t.r),this.Uranus.v.decr(t.v),this.Neptune.r.decr(t.r),this.Neptune.v.decr(t.v),this.Sun=new yb(e,t.r.mul(-1),t.v.mul(-1))}Acceleration(e){let t=xb(e,i3,this.Sun.r);return t.incr(xb(e,a3,this.Jupiter.r)),t.incr(xb(e,o3,this.Saturn.r)),t.incr(xb(e,s3,this.Uranus.r)),t.incr(xb(e,c3,this.Neptune.r)),t}},Cb=class e{constructor(e,t,n,r){this.tt=e,this.r=t,this.v=n,this.a=r}clone(){return new e(this.tt,this.r.clone(),this.v.clone(),this.a.clone())}},wb=class{constructor(e,t){this.bary=e,this.grav=t}};function Tb(e,t,n,r){return new vb(t.x+e*(n.x+e*r.x/2),t.y+e*(n.y+e*r.y/2),t.z+e*(n.z+e*r.z/2))}function Eb(e,t,n){return new vb(t.x+e*n.x,t.y+e*n.y,t.z+e*n.z)}function e8(e,t){let n=e-t.tt,r=new Sb(e),i=Tb(n,t.r,t.v,t.a),a=r.Acceleration(i).mean(t.a),o=Tb(n,t.r,t.v,a);return new wb(r,new Cb(e,o,t.v.add(a.mul(n)),r.Acceleration(o)))}var t8=[];function n8(e,t){let n=Math.floor(e);return n<0?0:n>=t?t-1:n}function r8(e){let t=function(e){let[t,[n,r,i],[a,o,s]]=e;return new yb(t,new vb(n,r,i),new vb(a,o,s))}(e),n=new Sb(t.tt),r=t.r.add(n.Sun.r),i=t.v.add(n.Sun.v),a=n.Acceleration(r);return new wb(n,new Cb(t.tt,r,i,a))}function i8(e,t,n){let r=r8(e),i=Math.ceil((t-r.grav.tt)/n);for(let e=0;e<i;++e)r=e8(e+1===i?t:r.grav.tt+n,r.grav);return r}function a8(e,t){let n,r,i,a=function(e,t){let n=_b[0][0];if(t<n||t>_b[50][0])return null;let r=n8((t-n)/hb,50);if(!e[r]){let t=e[r]=[];t[0]=r8(_b[r]).grav,t[200]=r8(_b[r+1]).grav;let n,a=t[0].tt;for(n=1;n<200;++n)t[n]=e8(a+=gb,t[n-1]).grav;a=t[200].tt;var i=[];for(i[200]=t[200],n=199;n>0;--n)i[n]=e8(a-=gb,i[n+1]).grav;for(n=199;n>0;--n){let e=n/200;t[n].r=t[n].r.mul(1-e).add(i[n].r.mul(e)),t[n].v=t[n].v.mul(1-e).add(i[n].v.mul(e)),t[n].a=t[n].a.mul(1-e).add(i[n].a.mul(e))}}return e[r]}(t8,e.tt);if(a){let t=n8((e.tt-a[0].tt)/gb,200),i=a[t],o=a[t+1],s=i.a.mean(o.a),c=Tb(e.tt-i.tt,i.r,i.v,s),l=Eb(e.tt-i.tt,i.v,s),u=Tb(e.tt-o.tt,o.r,o.v,s),d=Eb(e.tt-o.tt,o.v,s),f=(e.tt-i.tt)/gb;n=c.mul(1-f).add(u.mul(f)),r=l.mul(1-f).add(d.mul(f))}else{let t;t=e.tt<_b[0][0]?i8(_b[0],e.tt,-146):i8(_b[50],e.tt,146),n=t.grav.r,r=t.grav.v,i=t.bary}return t&&(i||=new Sb(e.tt),n=n.sub(i.Sun.r),r=r.sub(i.Sun.v)),new p6(n.x,n.y,n.z,r.x,r.y,r.z,e)}new g6([[.999432765338654,-.0336771074697641,0],[.0303959428906285,.902057912352809,.430543388542295],[-.0144994559663353,-.430299169409101,.902569881273754]]);function o8(e,t){var n,r=S3(t);if(e in _3)return fb(_3[e],r);if(e===J.Pluto){let e=a8(r,!0);return new f6(e.x,e.y,e.z,r)}if(e===J.Sun)return new f6(0,0,0,r);if(e===J.Moon){var i=fb(_3.Earth,r),a=tb(r);return new f6(i.x+a.x,i.y+a.y,i.z+a.z,r)}if(e===J.EMB){let e=fb(_3.Earth,r),t=tb(r),n=82.30056;return new f6(e.x+t.x/n,e.y+t.y/n,e.z+t.z/n,r)}if(e===J.SSB)return n=new f6(0,0,0,r),mb(n,r,J.Jupiter,a3),mb(n,r,J.Saturn,o3),mb(n,r,J.Uranus,s3),mb(n,r,J.Neptune,c3),n;let o=h3(e);if(o)return function(e,t){t=S3(t);let n=e.lat*r4,r=e.lon*r4,i=e.dist*Math.cos(n);return new f6(i*Math.cos(r),i*Math.sin(r),e.dist*Math.sin(n),t)}(new m6(o.dec,15*o.ra,o.dist),r);throw`HelioVector: Unknown body "${e}"`}var s8=class{constructor(e,t,n,r){this.observerBody=e,this.targetBody=t,this.aberration=n,this.observerPos=r}Position(e){this.aberration&&(this.observerPos=o8(this.observerBody,e));let t=o8(this.targetBody,e);return new f6(t.x-this.observerPos.x,t.y-this.observerPos.y,t.z-this.observerPos.z,e)}};function c8(e,t,n,r){l3(r);let i=S3(e),a;if(h3(n)){let e=o8(n,i);if(r){let n=function(e,t){let n=S3(t);switch(e){case J.Sun:return new p6(0,0,0,0,0,0,n);case J.SSB:let t=new Sb(n.tt);return new p6(-t.Sun.r.x,-t.Sun.r.y,-t.Sun.r.z,-t.Sun.v.x,-t.Sun.v.y,-t.Sun.v.z,n);case J.Mercury:case J.Venus:case J.Earth:case J.Mars:case J.Jupiter:case J.Saturn:case J.Uranus:case J.Neptune:return u8(pb(_3[e],n.tt),n);case J.Pluto:return a8(n,!0);case J.Moon:case J.EMB:let r=pb(_3.Earth,n.tt),i=e==J.Moon?nb(n):rb(n);return new p6(i.x+r.r.x,i.y+r.r.y,i.z+r.r.z,i.vx+r.v.x,i.vy+r.v.y,i.vz+r.v.z,n);default:if(h3(e)){let t=o8(e,n);return new p6(t.x,t.y,t.z,0,0,0,n)}throw`HelioState: Unsupported body "${e}"`}}(t,i),r=new f6(e.x-n.x,e.y-n.y,e.z-n.z,i),a=t4/r.Length();return new f6(r.x+n.vx/a,r.y+n.vy/a,r.z+n.vz/a,i)}let a=o8(t,i);return new f6(e.x-a.x,e.y-a.y,e.z-a.z,i)}a=r?new f6(0,0,0,i):o8(t,i);let o=new s8(t,n,r,a);return function(e,t){let n=t,r=0;for(let i=0;i<10;++i){let i=e(n),a=i.Length()/t4;if(a>1)throw`Object is too distant for light-travel solver.`;let o=t.AddDays(-a);if((r=Math.abs(o.tt-n.tt))<1e-9)return i;n=o}throw`Light-travel time solver did not converge: dt = ${r}`}(e=>o.Position(e),i)}function l8(e,t,n){l3(n);let r=S3(t);switch(e){case J.Earth:return new f6(0,0,0,r);case J.Moon:return tb(r);default:let t=c8(r,J.Earth,e,n);return t.t=r,t}}function u8(e,t){return new p6(e.r.x,e.r.y,e.r.z,e.v.x,e.v.y,e.v.z,t)}function d8(e,t,n,r,i){let a=(i+n)/2-r,o=(i-n)/2,s;if(a==0){if(o==0||(s=-r/o)<-1||s>1)return null}else{let e=o*o-4*a*r;if(e<=0)return null;let t=Math.sqrt(e),n=(-o+t)/(2*a),i=(-o-t)/(2*a);if(-1<=n&&n<=1){if(-1<=i&&i<=1)return null;s=n}else if(-1<=i&&i<=1)s=i;else return null}return{t:e+s*t,df_dt:(2*a*s+o)/t}}function f8(e,t,n,r){let i=u3(r&&r.dt_tolerance_seconds||1),a=Math.abs(i/h4),o=r&&r.init_f1||e(t),s=r&&r.init_f2||e(n),c=NaN,l=0,u=r&&r.iter_limit||20,d=!0;for(;;){if(++l>u)throw`Excessive iteration in Search()`;let r=x3(t,n,.5),i=r.ut-t.ut;if(Math.abs(i)<a)return r;d?c=e(r):d=!0;let f=d8(r.ut,n.ut-r.ut,o,c,s);if(f){let r=S3(f.t),l=e(r);if(f.df_dt!==0){if(Math.abs(l/f.df_dt)<a)return r;let u=1.2*Math.abs(l/f.df_dt);if(u<i/10){let i=r.AddDays(-u),a=r.AddDays(+u);if((i.ut-t.ut)*(i.ut-n.ut)<0&&(a.ut-t.ut)*(a.ut-n.ut)<0){let r=e(i),u=e(a);if(r<0&&u>=0){o=r,s=u,t=i,n=a,c=l,d=!1;continue}}}}}if(o<0&&c>=0)n=r,s=c;else if(c<0&&s>=0)t=r,o=c;else return null}}function p8(e){let t=e;for(;t<=-180;)t+=360;for(;t>180;)t-=360;return t}var m8=class{constructor(e,t,n,r,i,a,o,s){this.time=e,this.mag=t,this.phase_angle=n,this.helio_dist=r,this.geo_dist=i,this.gc=a,this.hc=o,this.ring_tilt=s,this.phase_fraction=(1+Math.cos(r4*n))/2}};function h8(e){return function(e,t,n){if(e===J.Earth||t===J.Earth)throw`The Earth does not have a longitude as seen from itself.`;let r=S3(n),i=eb(l8(e,r,!1)),a=eb(l8(t,r,!1));return function(e){for(;e<0;)e+=360;for(;e>=360;)e-=360;return e}(i.elon-a.elon)}(J.Moon,J.Sun,e)}function g8(e,t,n){function r(t){return p8(h8(t)-e)}u3(e),u3(n);let i=S3(t),a=r(i),o,s,c;if(n<0){if(a<0&&(a+=360),o=-(m4*a)/360,(c=o+1.5)<n)return null;s=Math.max(n,o-1.5)}else{if(a>0&&(a-=360),o=-(m4*a)/360,(s=o-1.5)>n)return null;c=Math.min(n,o+1.5)}return f8(r,i.AddDays(s),i.AddDays(c),{dt_tolerance_seconds:.1})}var _8=class{constructor(e,t){this.quarter=e,this.time=t}};function v8(e){let t=h8(e),n=(Math.floor(t/90)+1)%4,r=g8(90*n,e,10);if(!r)throw`Cannot find moon quarter`;return new _8(n,r)}function y8(e){return v8(new Date(e.time.date.getTime()+6*g4))}var b8=class{constructor(e,t,n){this.pressure=e,this.temperature=t,this.density=n}};function x8(e,t,n,r,i,a=0){if(!Number.isFinite(a)||a<0)throw`Invalid value for metersAboveGround: ${a}`;let o=function(e){switch(e){case J.Sun:return y4;case J.Moon:return E4;default:return 0}}(e),s=function(e){let t=288.15,n=216.65,r,i;if(!Number.isFinite(e)||e<-500||e>1e5)throw`Invalid elevation: ${e}`;e<=11e3?(r=t-.0065*e,i=101325*(t/r)**-5.25577):e<=2e4?(r=n,i=22632*Math.exp(-.00015768832*(e-11e3))):(r=n+.001*(e-2e4),i=5474.87*(n/r)**34.16319);let a=i/r/(101325/t);return new b8(i,r,a)}(t.height-a);return function(e,t,n,r,i,a,o){if(S6(t),u3(i),u3(a),u3(o),o<-90||o>90)throw`Invalid target altitude angle: ${o}`;let s=function(e,t){if(t<-90||t>90)throw`Invalid geographic latitude: ${t}`;let n,r;switch(e){case J.Moon:n=4.5,r=8.2;break;case J.Sun:n=.8,r=.5;break;case J.Mercury:n=-1.6,r=1;break;case J.Venus:n=-.8,r=.6;break;case J.Mars:n=-.5,r=.4;break;case J.Jupiter:case J.Saturn:case J.Uranus:case J.Neptune:case J.Pluto:n=-.2,r=.2;break;case J.Star1:case J.Star2:case J.Star3:case J.Star4:case J.Star5:case J.Star6:case J.Star7:case J.Star8:n=-.008,r=.008;break;default:throw`Body not allowed for altitude search: ${e}`}let i=r4*t;return Math.abs((360/_4-n)*Math.cos(i))+Math.abs(r*Math.sin(i))}(e,t.latitude);function c(r){let i=T6(e,r,t,!0,!0);return n*(x6(r,t,i.ra,i.dec).altitude+a4*Math.asin(a/i.dist)-o)}let l=S3(r),u=l,d=l,f=c(u),p=f;for(;;){i<0?(u=d.AddDays(-.42),f=c(u)):(d=u.AddDays(.42),p=c(d));let e=C8(0,c,s,u,d,f,p);if(e){let t=f8(c,e.tx,e.ty,{dt_tolerance_seconds:.1,init_f1:e.ax,init_f2:e.ay});if(t){if(i<0){if(t.ut<l.ut+i)return null}else if(t.ut>l.ut+i)return null;return t}throw`Rise/set search failed after finding ascent: t1=${u}, t2=${d}, a1=${f}, a2=${p}`}if(i<0){if(u.ut<l.ut+i)return null;d=u,p=f}else{if(d.ut>l.ut+i)return null;u=d,f=p}}}(e,t,n,r,i,o,function(e,t){let n=e.latitude*r4,r=Math.sin(n),i=Math.cos(n),a=1/Math.hypot(i,r*b4),o=b4*b4*a,s=(e.height-t)/1e3,c=S4*a+s,l=S4*o+s,u=1e3*Math.hypot(c*i,l*r),d=.175*(1-.0065/283.15*(e.height-2/3*t))**3.256;return a4*-(Math.sqrt(2*(1-d)*t/u)/(1-d))}(t,a)-r3*s.density)}var S8=class{constructor(e,t,n,r){this.tx=e,this.ty=t,this.ax=n,this.ay=r}};function C8(e,t,n,r,i,a,o){if(a<0&&o>=0)return new S8(r,i,a,o);if(a>=0&&o<0)return null;if(e>17)throw`Excessive recursion in rise/set ascent search.`;let s=i.ut-r.ut;if(s*h4<1||Math.min(Math.abs(a),Math.abs(o))>s/2*n)return null;let c=new b3((r.ut+i.ut)/2),l=t(c);return C8(1+e,t,n,r,c,a,l)||C8(1+e,t,n,c,i,l,o)}var w8=class{constructor(e,t){this.time=e,this.hor=t}};function T8(e,t,n,r,i=1){S6(t);let a=S3(r),o=0;if(e===J.Earth)throw`Cannot search for hour angle of the Earth.`;if(u3(n),n<0||n>=24)throw`Invalid hour angle ${n}`;if(u3(i),i===0)throw`Direction must be positive or negative.`;for(;;){++o;let r=o6(a),s=T6(e,a,t,!0,!0),c=(n+s.ra-t.longitude/15-r)%24;if(o===1?i>0?c<0&&(c+=24):c>0&&(c-=24):c<-12?c+=24:c>12&&(c-=24),Math.abs(c)*3600<.1){let e=x6(a,t,s.ra,s.dec,`normal`);return new w8(a,e)}let l=c/24*_4;a=a.AddDays(l)}}var E8=class{constructor(e,t,n,r){this.mar_equinox=e,this.jun_solstice=t,this.sep_equinox=n,this.dec_solstice=r}},ex;{let e=ex||={};e[e.Pericenter=0]=`Pericenter`,e[e.Apocenter=1]=`Apocenter`}function tx(e){return new g6([[e.rot[0][0],e.rot[1][0],e.rot[2][0]],[e.rot[0][1],e.rot[1][1],e.rot[2][1]],[e.rot[0][2],e.rot[1][2],e.rot[2][2]]])}function nx(e,t){return new g6([[t.rot[0][0]*e.rot[0][0]+t.rot[1][0]*e.rot[0][1]+t.rot[2][0]*e.rot[0][2],t.rot[0][1]*e.rot[0][0]+t.rot[1][1]*e.rot[0][1]+t.rot[2][1]*e.rot[0][2],t.rot[0][2]*e.rot[0][0]+t.rot[1][2]*e.rot[0][1]+t.rot[2][2]*e.rot[0][2]],[t.rot[0][0]*e.rot[1][0]+t.rot[1][0]*e.rot[1][1]+t.rot[2][0]*e.rot[1][2],t.rot[0][1]*e.rot[1][0]+t.rot[1][1]*e.rot[1][1]+t.rot[2][1]*e.rot[1][2],t.rot[0][2]*e.rot[1][0]+t.rot[1][2]*e.rot[1][1]+t.rot[2][2]*e.rot[1][2]],[t.rot[0][0]*e.rot[2][0]+t.rot[1][0]*e.rot[2][1]+t.rot[2][0]*e.rot[2][2],t.rot[0][1]*e.rot[2][0]+t.rot[1][1]*e.rot[2][1]+t.rot[2][1]*e.rot[2][2],t.rot[0][2]*e.rot[2][0]+t.rot[1][2]*e.rot[2][1]+t.rot[2][2]*e.rot[2][2]]])}function rx(e){let t=function(e){let t=e.x*e.x+e.y*e.y,n=Math.sqrt(t+e.z*e.z),r,i;if(t===0){if(e.z===0)throw`Zero-length vector not allowed.`;i=0,r=e.z<0?-90:90}else(i=a4*Math.atan2(e.y,e.x))<0&&(i+=360),r=a4*Math.atan2(e.z,Math.sqrt(t));return new m6(r,i,n)}(e);return new h6(t.lon/15,t.lat,t.dist,e)}function ix(e,t){return new f6(e.rot[0][0]*t.x+e.rot[1][0]*t.y+e.rot[2][0]*t.z,e.rot[0][1]*t.x+e.rot[1][1]*t.y+e.rot[2][1]*t.z,e.rot[0][2]*t.x+e.rot[1][2]*t.y+e.rot[2][2]*t.z,t.t)}function ax(e){return e=S3(e),nx(i6(e,g3.From2000),l6(e,g3.From2000))}var ox;{let e=ox||={};e.Penumbral=`penumbral`,e.Partial=`partial`,e.Annular=`annular`,e.Total=`total`}var sx=class{constructor(e,t,n,r,i,a){this.kind=e,this.obscuration=t,this.peak=n,this.sd_penum=r,this.sd_partial=i,this.sd_total=a}},cx=class{constructor(e,t,n,r,i,a,o){this.time=e,this.u=t,this.r=n,this.k=r,this.p=i,this.target=a,this.dir=o}};function lx(e,t,n,r){let i=(r.x*n.x+r.y*n.y+r.z*n.z)/(r.x*r.x+r.y*r.y+r.z*r.z),a=i*r.x-n.x,o=i*r.y-n.y,s=i*r.z-n.z;return new cx(t,i,n4*Math.hypot(a,o,s),695700-(1+i)*(v4-e),-695700+(1+i)*(v4+e),n,r)}function ux(e){let t=l8(J.Sun,e,!0),n=new f6(-t.x,-t.y,-t.z,t.t);return lx(T4,e,tb(e),n)}function dx(e){let t=l8(J.Sun,e,!0),n=tb(e),r=new f6(-n.x,-n.y,-n.z,n.t);return n.x-=t.x,n.y-=t.y,n.z-=t.z,lx(e3,e,r,n)}function fx(e,t){let n=d6(e,t),r=l8(J.Sun,e,!0),i=tb(e),a=new f6(n[0]-i.x,n[1]-i.y,n[2]-i.z,e);return i.x-=r.x,i.y-=r.y,i.z-=r.z,lx(e3,e,a,i)}function px(e,t){let n=t.AddDays(-11574074074074073e-21),r=t.AddDays(11574074074074073e-21),i=e(n);return(e(r).r-i.r)/11574074074074073e-21}function mx(e){let t=f8(e=>px(ux,e),e.AddDays(-.03),e.AddDays(.03));if(!t)throw`Failed to find peak Earth shadow time.`;return ux(t)}function hx(e){let t=f8(e=>px(dx,e),e.AddDays(-.03),e.AddDays(.03));if(!t)throw`Failed to find peak Moon shadow time.`;return dx(t)}function gx(e,t){function n(e){return fx(e,t)}let r=f8(e=>px(n,e),e.AddDays(-.2),e.AddDays(.2));if(!r)throw`PeakLocalMoonShadow: search failure for search_center_time = ${e}`;return fx(r,t)}function _x(e,t,n){let r=n/1440,i=e.AddDays(-r),a=e.AddDays(+r),o=f8(e=>-(ux(e).r-t),i,e),s=f8(e=>+(ux(e).r-t),e,a);if(!o||!s)throw`Failed to find shadow semiduration`;return(s.ut-o.ut)*720}function vx(e){return a4*t6(e).geo_eclip_lat}function yx(e,t,n){if(e<=0)throw`Radius of first disc must be positive.`;if(t<=0)throw`Radius of second disc must be positive.`;if(n<0)throw`Distance between discs is not allowed to be negative.`;if(n>=e+t)return 0;if(n==0)return e<=t?1:t*t/(e*e);let r=(e*e-t*t+n*n)/(2*n),i=e*e-r*r;if(i<=0)return e<=t?1:t*t/(e*e);let a=Math.sqrt(i);return(e*e*Math.acos(r/e)-r*a+(t*t*Math.acos((n-r)/t)-(n-r)*a))/(Math.PI*e*e)}function bx(e,t){let n=new f6(e.x+t.x,e.y+t.y,e.z+t.z,e.t),r=yx(Math.asin(y4/n.Length()),Math.asin(n3/t.Length()),f3(t,n)*r4);return Math.min(.9999,r)}var xx=class{constructor(e,t,n,r,i,a){this.kind=e,this.obscuration=t,this.peak=n,this.distance=r,this.latitude=i,this.longitude=a}};function Sx(e){return e>.014?ox.Total:ox.Annular}function Cx(e){let t=ox.Partial,n=e.time,r=e.r,i,a,o=ax(e.time),s=ix(o,e.dir),c=ix(o,e.target);s.x*=n4,s.y*=n4,s.z*=n4/b4,c.x*=n4,c.y*=n4,c.z*=n4/b4;let l=S4,u=s.x*s.x+s.y*s.y+s.z*s.z,d=-2*(s.x*c.x+s.y*c.y+s.z*c.z),f=c.x*c.x+c.y*c.y+c.z*c.z-l*l,p=d*d-4*u*f,m;if(p>0){let r=(-d-Math.sqrt(p))/(2*u),l=r*s.x-c.x,f=r*s.y-c.y,h=(r*s.z-c.z)*b4,g=Math.hypot(l,f)*x4;i=g==0?h>0?90:-90:a4*Math.atan(h/g);let _=o6(n);(a=(a4*Math.atan2(f,l)-15*_)%360)<=-180?a+=360:a>180&&(a-=360);let v=tx(o),y=new f6(l/n4,f/n4,h/n4,e.time);y=ix(v,y),y.x+=e.target.x,y.y+=e.target.y,y.z+=e.target.z;let b=lx(t3,e.time,y,e.dir);if(b.r>1e-9||b.r<0)throw`Unexpected shadow distance from geoid intersection = ${b.r}`;t=Sx(b.k),m=t===ox.Total?1:bx(e.dir,y)}else m=void 0;return new xx(t,m,n,r,i,a)}var wx=class{constructor(e,t){this.time=e,this.altitude=t}},Tx=class{constructor(e,t,n,r,i,a,o){this.kind=e,this.obscuration=t,this.partial_begin=n,this.total_begin=r,this.peak=i,this.total_end=a,this.partial_end=o}};function Ex(e){return e.p-e.r}function e5(e){return Math.abs(e.k)-e.r}function t5(e,t){let n=r5(t,e.time),r=e.time.AddDays(-.2),i=e.time.AddDays(.2),a=n5(t,1,Ex,r,e.time),o=n5(t,-1,Ex,e.time,i),s,c,l;e.r<Math.abs(e.k)?(r=e.time.AddDays(-.01),i=e.time.AddDays(.01),s=n5(t,1,e5,r,e.time),c=n5(t,-1,e5,e.time,i),l=Sx(e.k)):l=ox.Partial;let u=l===ox.Total?1:bx(e.dir,e.target);return new Tx(l,u,a,s,n,c,o)}function n5(e,t,n,r,i){let a=f8(function(r){return t*n(fx(r,e))},r,i);if(!a)throw`Local eclipse transition search failed.`;return r5(e,a)}function r5(e,t){return new wx(t,function(e,t){let n=T6(J.Sun,e,t,!0,!0);return x6(e,t,n.ra,n.dec,`normal`).altitude}(t,e))}var i5;{let e=i5||={};e[e.Invalid=0]=`Invalid`,e[e.Ascending=1]=`Ascending`,e[e.Descending=-1]=`Descending`}var a5=new C6(47.4979,19.0402,110),o5=23.4366;function s5(e){let t=l8(J.Sun,e,!0),n=rx(ix(ax(e),t));return[(((n.ra-s6(e))*15+180)%360+360)%360-180,n.dec]}var c5=[`Újhold`,`Növekvő holdsarló`,`Első negyed`,`Növekvő hold`,`Holdtölte`,`Fogyó hold`,`Utolsó negyed`,`Fogyó holdsarló`];function l5(e){let t=h8(e),n=function(e,t){if(e===J.Earth)throw`The illumination of the Earth is not defined.`;let n=S3(t),r=fb(_3.Earth,n),i,a,o,s;e===J.Sun?(o=new f6(-r.x,-r.y,-r.z,n),a=new f6(0,0,0,n),i=0):(e===J.Moon?(o=tb(n),a=new f6(r.x+o.x,r.y+o.y,r.z+o.z,n)):(a=o8(e,t),o=new f6(a.x-r.x,a.y-r.y,a.z-r.z,n)),i=f3(o,a));let c=o.Length(),l=a.Length(),u;if(e===J.Sun)s=p4+5*Math.log10(c);else if(e===J.Moon)s=function(e,t,n){let r=e*r4,i=r*r,a=i*i,o=-12.717+1.49*Math.abs(r)+.0431*a,s=n/(385000.6/n4);return o+5*Math.log10(t*s)}(i,l,c);else if(e===J.Saturn){let e=function(e,t,n,r,i){let a=eb(r),o=r4*28.06,s=r4*(169.51+382e-7*i.tt),c=r4*a.elat,l=r4*a.elon,u=Math.asin(Math.sin(c)*Math.cos(o)-Math.cos(c)*Math.sin(o)*Math.sin(l-s)),d=Math.sin(Math.abs(u)),f=-9+.044*e;return f+=d*(-2.6+1.2*d),f+=5*Math.log10(t*n),{mag:f,ring_tilt:a4*u}}(i,l,c,o,n);s=e.mag,u=e.ring_tilt}else s=function(e,t,n,r){let i,a=0,o=0,s=0;switch(e){case J.Mercury:i=-.6,a=4.98,o=-4.88,s=3.02;break;case J.Venus:t<163.6?(i=-4.47,a=1.03,o=.57,s=.13):(i=.98,a=-1.02);break;case J.Mars:i=-1.52,a=1.6;break;case J.Jupiter:i=-9.4,a=.5;break;case J.Uranus:i=-7.19,a=.25;break;case J.Neptune:i=-6.87;break;case J.Pluto:i=-1,a=4;break;default:throw`VisualMagnitude: unsupported body ${e}`}let c=t/100;return i+c*(a+c*(o+c*s))+5*Math.log10(n*r)}(e,i,l,c);return new m8(n,s,i,l,c,o,a,u)}(J.Moon,e),r=function(e){let t=S3(e),n=t6(t),r=n.distance_au*Math.cos(n.geo_eclip_lat),i=[r*Math.cos(n.geo_eclip_lon),r*Math.sin(n.geo_eclip_lon),n.distance_au*Math.sin(n.geo_eclip_lat)],a=T3(t),o=y6(c6(E3(a.mobl,i),t,g3.From2000),t),s=a.tobl*r4,c=E6(o,Math.cos(s),Math.sin(s));return new m6(c.elat,c.elon,n.distance_au)}(e);return{phase:t,name:c5[Math.round(t/45)%8],lit:n.phase_fraction,km:r.dist*n4,lat:r.lat}}var u5={penumbral:`félárnyékos`,partial:`részleges`,total:`teljes`,annular:`gyűrűs`};function d5(e){let t=function(e){function t(t,n,r){let i=new Date(Date.UTC(e,n-1,r)),a=function(e,t,n){u3(e),u3(n);let r=S3(t);return f8(function(t){return p8(w6(t).elon-e)},r,r.AddDays(n),{dt_tolerance_seconds:.01})}(t,i,20);if(!a)throw`Cannot find season change near ${i.toISOString()}`;return a}if(e instanceof Date&&Number.isFinite(e.getTime())&&(e=e.getUTCFullYear()),!Number.isSafeInteger(e))throw`Cannot calculate seasons because year argument ${e} is neither a Date nor a safe integer.`;return new E8(t(0,3,10),t(90,6,10),t(180,9,10),t(270,12,10))}(e);return[[`Tavaszi nap-éj egyenlőség`,t.mar_equinox.date],[`Nyári napforduló`,t.jun_solstice.date],[`Őszi nap-éj egyenlőség`,t.sep_equinox.date],[`Téli napforduló`,t.dec_solstice.date]]}var f5=new g6([[1,0,0],[0,.9174821430670688,-.3977769691083922],[0,.3977769691083922,.9174821430670688]]);function p5(e,t){let n=ix(f5,o8(e,t));return[n.x,n.y,n.z]}function m5(e){let t=l8(J.Moon,e,!0),n=rx(ix(ax(e),t));return[(((n.ra-s6(e))*15+180)%360+360)%360-180,n.dec,n.dist*n4]}var h5=`varying vec3 vP,vN,vV; varying vec2 vUv2; void main(){ vP=position; vUv2=uv; vec4 m=modelViewMatrix*vec4(position,1.); vV=-m.xyz; vN=normalize(normalMatrix*normal); gl_Position=projectionMatrix*m; }`,g5=`precision highp float; varying vec3 vP,vN,vV; varying vec2 vUv2; uniform float uT,uCut,uCore,uDim,uSelOn,uSide; uniform vec2 uSel; uniform sampler2D uMap;
float h2(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float h3(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
// forgó gradiensű zaj: helyben örvénylik
float fl(vec2 p,float t){ vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.); float r=0.; for(int k=0;k<4;k++){ vec2 o=vec2(float(k-(k/2)*2),float(k/2)); float a=h2(i+o)*6.2832+t*(.6+h2(i+o+7.)); vec2 w=mix(1.-u,u,o); r+=w.x*w.y*dot(vec2(cos(a),sin(a)),f-o); } return r; }
float n3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
float f3(vec3 p){ return .5*n3(p)+.27*n3(p*2.1+3.)+.15*n3(p*4.3+9.)+.08*n3(p*8.7); }
float wedge(vec3 p){ return abs(atan(p.x-p.z,p.x+p.z)); } // szög a kivágás felezőjétől
vec3 heat(float t){ vec3 c=mix(vec3(.045,.02,.02),vec3(.36,.05,.025),smoothstep(0.,.24,t)); c=mix(c,vec3(.8,.13,.035),smoothstep(.2,.42,t)); c=mix(c,vec3(.96,.38,.08),smoothstep(.4,.6,t)); c=mix(c,vec3(1.,.72,.2),smoothstep(.58,.77,t)); c=mix(c,vec3(1.,.93,.55),smoothstep(.75,.92,t)); return mix(c,vec3(1.,.995,.86),smoothstep(.92,1.08,t)); }
float seg(vec2 p,vec2 a,vec2 b,out float k){ vec2 d=b-a; k=clamp(dot(p-a,d)/dot(d,d),0.,1.); return length(p-a-d*k); }`,_5=`const float RM=2.6,RG=2.566,RL=2.528,RC=${(9048/6371).toFixed(4)},RI=${(3174.6/6371).toFixed(4)};`,v5=`${g5}${_5}
void main(){
  vec2 p=vP.xy; float r=length(p),a=atan(p.y,p.x),d=clamp((RL-r)/(RL-RC),0.,1.),s=uSide; vec2 q=p; if(s>.5) q.x=-q.x;
  // nagy cellák és egyre finomabb torzítás
  float T=uT*.16; vec2 w=q*1.5; w+=1.25*vec2(fl(w*.9+3.,T),fl(w*.9+17.,T+2.)); w+=.75*vec2(fl(w*1.9+31.,T*1.3),fl(w*1.9+47.,T*1.3+1.)); 
  // felszálló csóva: a bal lapon az Afar alatt, a jobb lapon délen
  float pa=s>.5?.21:-.62, sw=.10*sin(d*7.+uT*.25)*(1.-d)+.05*sin(d*17.-uT*.4), da=(a-pa-sw*.55)*r, head=smoothstep(.30,.0,d), wid=.045+.05*d*d+.30*head*smoothstep(.0,.05,d);
  float pl=exp(-da*da/(wid*wid))*smoothstep(1.02,.9,d+0.*r); float st=fl(vec2(da*16.,d*9.+uT*.55),uT*.2);
  // kisebb csóvák
  for(int k=0;k<3;k++){ float b=(s>.5?-.75:1.12)+float(k)*(s>.5?-.27:.16)*(1.+float(k)*.3), e=(a-b-.05*sin(d*11.+float(k)*2.+uT*.2))*r, hh=.38+.14*float(k); pl=max(pl,.85*exp(-e*e/(.0016+.012*smoothstep(hh+.14,hh,d)))*smoothstep(hh-.04,hh+.05,d)); }
  // alábukó lemez
  float sl=0.,se=0.; { vec2 A=RG*vec2(cos(s>.5?1.02:.40),sin(s>.5?1.02:.40)); float hd=s>.5?-1.:1.; vec2 pr=A; float best=9.,bk=0.; for(int k=1;k<=6;k++){ float u=float(k)/6.; float aa=(s>.5?1.02:.40)+hd*(.10*u+.34*u*u)*1.0+.02*sin(u*9.+uT*.1), rr=RG-u*(s>.5?.72:1.02); vec2 B=rr*vec2(cos(aa),sin(aa)); float kk,ds=seg(p,pr,B,kk); if(ds<best){ best=ds; bk=(float(k)-1.+kk)/6.; } pr=B; } float th=.034+.035*bk; sl=smoothstep(th,th*.6,best)*(1.-.75*smoothstep(.45,1.,bk)); se=smoothstep(th*2.6,th,best)*(1.-sl); }
  float n=fl(w*1.1+5.,T)*1.5+fl(w*2.6,T*1.6)*.55;
  float t=.02+.70*pow(d,1.05)+n*.46*(1.-.5*d)+pl*(.62-.22*d)*(1.+st*.5)-se*.10; t+=.42*smoothstep(.12,.0,(r-RC)); t*=mix(1.,.55,smoothstep(.07,.0,d)*(1.-pl)); 
  // barázdák: a torzított mező szintvonalai
  float psi=fl(w*.75+9.,T)*2.2+dot(w,vec2(.42,.3)), fa=psi*17.; if(pl>.02) fa=mix(fa,da*70.+st*2.,smoothstep(.25,.8,pl)*step(.08,d));
  float fw=fwidth(fa),k1=1.-smoothstep(.45,1.1,fw),k2=.45*(1.-smoothstep(.2,.5,fw)),y1=psi*2.,y2=psi*3.+4.; float g1=fl(vec2(fa,y1),0.)*2.,g2=fl(vec2(fa*2.7,y2),0.),hgt=g1*k1+g2*k2;
  float sl1=(fl(vec2(fa+.12,y1),0.)*2.-g1)/.12*k1+(fl(vec2(fa*2.7+.12,y2),0.)-g2)/.12*2.7*k2; vec2 gf=vec2(dFdx(fa),dFdy(fa)); float lit=clamp(sl1*dot(gf/max(length(gf),1e-4),vec2(-.6,.8))*.55,-1.,1.)*smoothstep(0.,.02,length(gf)+.012);
  t+=hgt*.085; vec3 c=heat(t); c*=1.+lit*.42; c+=max(lit,0.)*vec3(.16,.11,.07)*(1.-smoothstep(.7,1.,t));
  vec3 sc=mix(vec3(.25,.23,.25),vec3(.34,.12,.09),smoothstep(.05,.7,d))*(.85+.35*fl(p*22.,0.)+lit*.2); c=mix(c,sc,sl);
  c+=vec3(1.,.9,.55)*exp(-(r-RC)*13.)*.35;
  c*=1.-.22*smoothstep(.012,.0,abs(r-(6371.-660.)*2.6/6371.))*(1.-pl);
  // kőzetburok: barna, a csóva fölött izzó repedéssel
  float cr=smoothstep(RL-.004,RL+.004,r+.006*fl(vec2(a*30.,1.),0.)); if(s>.5) cr*=smoothstep(.0,.05,abs(a-pa)*r-.012-(RG-r)*.9); vec3 cc=mix(vec3(.20,.13,.09),vec3(.42,.38,.35),smoothstep(RL,RG,r))*(.8+.5*n3(vec3(p*40.,1.))); if(sl<.5||r>RL+.01) c=mix(c,cc,cr);
  float in_=step(uSel.x,r)*step(r,uSel.y); c*=1.-.62*uSelOn*(1.-in_); c*=1.-.62*uDim; gl_FragColor=vec4(c,1.);
}`,y5=`${g5}
void main(){ if(wedge(vP)<.7854*uCore) discard; vec3 p=vP*2.3+vec3(0.,uT*.02,0.); vec3 w=p+.55*(vec3(n3(p*1.7+uT*.05),n3(p*1.7+9.),n3(p*1.7+21.-uT*.04))-.5);
  float m=f3(w*2.6), v=1.-abs(2.*n3(w*3.1+uT*.03)-1.), v2=1.-abs(2.*n3(w*6.4+4.)-1.), pa=smoothstep(.42,.66,n3(p*1.3+5.)); float vein=smoothstep(.86,.985,v)*(.45+.55*pa)+.55*smoothstep(.9,1.,v2)*pa;
  vec3 c=mix(vec3(.72,.27,.15),vec3(.97,.62,.42),smoothstep(.28,.68,m)); c=mix(c,vec3(1.,.80,.60),smoothstep(.62,.8,m)); c=mix(c,vec3(.98,1.,.88),clamp(vein,0.,1.)); float f=clamp(dot(vN,normalize(vV)),0.,1.); c*=.72+.36*f; c+=vec3(1.,.82,.4)*pow(1.-f,2.6)*.75; c*=1.-.35*uDim; gl_FragColor=vec4(c,1.); }`,b5=`${g5}${_5}
void main(){ vec2 p=vP.xy; float r=length(p); vec2 q=p; if(uSide>.5) q.x=-q.x; float T=uT*.5,d=(RC-r)/(RC-RI); vec2 w=q*2.6; w+=1.1*vec2(fl(w+3.,T),fl(w+17.,T)); w+=.6*vec2(fl(w*2.1+31.,T),fl(w*2.1+47.,T)); float psi=fl(w*.8,T)*2.+w.x*.4,fa=psi*13.,fw=fwidth(fa),g=fl(vec2(fa,psi*2.),0.)*(1.-smoothstep(.45,1.1,fw)); float t=.70+.2*d+fl(w*1.3,T)*.30+g*.16+.25*smoothstep(.09,.0,r-RI); vec3 c=heat(t);  c*=1.-.45*uDim; gl_FragColor=vec4(c,1.); }`,x5=`${g5}
void main(){ vec3 p=vP*5.; float m=f3(p*1.4), v=1.-abs(2.*n3(p*2.2)-1.); vec3 c=mix(vec3(1.,.82,.46),vec3(1.,.97,.82),smoothstep(.3,.65,m)); c=mix(c,vec3(1.),.6*smoothstep(.9,1.,v)); float f=clamp(dot(vN,normalize(vV)),0.,1.); c*=.80+.25*f; c+=vec3(1.,.7,.25)*pow(1.-f,3.)*.4; gl_FragColor=vec4(c,1.); }`,S5=`${g5}
void main(){ if(wedge(vP)<.7854*uCut+.27*min(1.,uCut*3.)) discard; vec2 u=vec2(vUv2.x+.3611,vUv2.y); vec3 c=pow(texture2D(uMap,u).rgb,vec3(.4545)); float f=clamp(dot(vN,normalize(vV)),0.,1.); vec3 q=normalize(vP); vec3 w=q*3.+.8*(vec3(f3(q*2.+uT*.004),f3(q*2.+7.),f3(q*2.+13.))-.5); float cl=smoothstep(.54,.76,f3(w*1.6+vec3(uT*.006,0.,0.)))*.62; c=mix(c*1.12,vec3(.95,.97,1.),cl); c*=.42+.72*pow(f,.7); c+=vec3(.2,.5,1.)*pow(1.-f,3.)*.65; gl_FragColor=vec4(c,1.); }`,C5=`${g5}
void main(){ float W=wedge(vP); if(W<.7854*uCut) discard; vec3 p=vP; float m=f3(p*4.2),m2=f3(p*15.); vec3 e=vec3(.03,0.,0.); float gx=f3((p+e)*7.)-f3((p-e)*7.),gy=f3((p+e.yxz)*7.)-f3((p-e.yxz)*7.); vec3 c=mix(vec3(.29,.32,.38),vec3(.60,.62,.66),smoothstep(.25,.7,m))*(.72+.5*m2); c*=1.+(gy*1.7-gx*1.4); float f=clamp(dot(vN,normalize(vV)),0.,1.); c*=.55+.6*f;
  float lat=asin(clamp(p.y/length(p),-1.,1.)),k=W-.7854, left=step(p.x-p.z,0.), dv=abs(lat-.21-.035*sin(k*38.)-.015*sin(k*95.+1.)), wd=.020*(1.-smoothstep(.02,.24,k)); float cr=left*smoothstep(wd,wd*.2,dv)*step(.001,wd), gl=left*exp(-dv*26.)*(1.-smoothstep(.0,.27,k)); c=mix(c,c*.6+vec3(.10,.07,.05),gl*.8); c+=vec3(1.,.38,.08)*gl*(.40+.08*sin(uT*2.)); c=mix(c,vec3(1.,.82,.35),cr); c*=1.-.35*uDim; gl_FragColor=vec4(c,1.); }`,w5=6371,T5=2.6,E5=T5/w5,e7=e=>(w5-e)*E5,t7=[{n:`Kéreg`,a:0,b:35,c:`#6b4a34`,st:`szilárd`,mat:`gránitos és bazaltos kőzetek`,T:`0–kb. 900 °C`,rho:`2,6–2,9`,P:`1 GPa-ig`,x:`Az óceánok alatt 5–10, a szárazföldek alatt átlagosan 35, a magas hegységek alatt akár 70 km vastag. Magyarország alatt vékony, 22–30 km, ezért sok nálunk a hévíz.`},{n:`Felső köpeny`,a:35,b:660,c:`#b4532f`,st:`szilárd, a felső része képlékeny`,mat:`peridotit (olivin, piroxén)`,T:`kb. 900–1600 °C`,rho:`3,4–4,4`,P:`1–24 GPa`,x:`A kéreg és a köpeny legfelső, merev része együtt a kőzetburok (litoszféra). Alatta a képlékeny asztenoszférán mozognak a kőzetlemezek.`},{n:`Alsó köpeny`,a:660,b:2891,c:`#d9793b`,st:`szilárd, igen lassan áramlik`,mat:`nagy nyomású szilikátok`,T:`kb. 1600–3700 °C`,rho:`4,4–5,6`,P:`24–136 GPa`,x:`A Föld térfogatának több mint felét adja. A hő áramlással jut fölfelé, évente néhány centiméteres sebességgel.`},{n:`Külső mag`,a:2891,b:5150,c:`#f2a93b`,st:`folyékony`,mat:`vas és nikkel, könnyebb elemekkel`,T:`kb. 3700–5000 °C`,rho:`9,9–12,2`,P:`136–329 GPa`,x:`Az áramló, elektromosan vezető fémolvadék hozza létre a Föld mágneses terét. A másodlagos (S) rengéshullámok nem jutnak át rajta.`},{n:`Belső mag`,a:5150,b:6371,c:`#fff0a8`,st:`szilárd`,mat:`vas és nikkel`,T:`kb. 5000–5500 °C`,rho:`12,8–13,1`,P:`329–364 GPa`,x:`Az óriási nyomás miatt a forró fém szilárd marad. Sugara 1221 km, a Hold sugarának kb. kétharmada.`}],n7=[[0,2.6],[15,2.6],[15,2.9],[24.4,2.9],[24.4,3.38],[220,3.36],[220,3.44],[400,3.54],[400,3.72],[670,3.99],[670,4.38],[1271,4.75],[1871,5.07],[2471,5.37],[2891,5.57],[2891,9.9],[3471,10.71],[4071,11.39],[4671,11.87],[5150,12.17],[5150,12.76],[5771,13.01],[6371,13.09]],r7=e=>{for(let t=1;t<n7.length;t++)if(e<=n7[t][0]){let[n,r]=[n7[t-1],n7[t]];return r[0]===n[0]?r[1]:n[1]+(r[1]-n[1])*(e-n[0])/(r[0]-n[0])}return 13.09},i7=e=>e<35?6.4:e<400?8.1+(e-35)*.0022:e<670?9.1+(e-400)*.0042:e<2891?10.75+(e-670)*.00133:e<5150?8.06+(e-2891)*.00102:11.1,a7=e=>e<35?3.7:e<400?4.48+(e-35)*7e-4:e<670?4.93+(e-400)*.0024:e<2891?5.95+(e-670)*6e-4:0;function o7(e,t){let n=[[0,w5,0]],r=w5*Math.sin(e)/t(0),i=w5,a=0,o=0,s=-1;for(let e=0;e<6e3;e++){let c=i+s*6;if(c>=w5)return n.push([a,w5,o]),{p:n,end:`felszín`};let l=t(w5-c);if(!l)return{p:n,end:`mag`};let u=r*l/Math.max(1,c);if(u>=1||c<=6){s=-s,c<=6&&(a+=Math.PI,i=12);continue}let d=Math.sqrt(1-u*u);a+=u/d*6/c,o+=6/(l*d),i=c,e%8==0&&n.push([a,i,o])}return{p:n,end:`felszín`}}var s7=Math.PI/4,c7=.27,l7=2.5660000000000003,u7=2.528,d7=5,f7=200,p7=e=>{let t=e.map(([e,t])=>[e,new B(t)]);return(e,n)=>{let r=1;for(;r<t.length-1&&e>t[r][0];)r++;let[i,a]=[t[r-1],t[r]];return n.lerpColors(i[1],a[1],Math.max(0,Math.min(1,(e-i[0])/(a[0]-i[0]))))}},m7=p7(uv),h7=p7(dv),g7=[[`naprendszer`,`Naprendszer`],[`evszakok`,`Föld és évszakok`],[`hold`,`Hold és fogyatkozások`],[`eg`,`Csillagos ég`],[`tejut`,`Tejútrendszer`],[`belso`,`A Föld belseje`]],_7=864e5,v7=(e,t=1)=>new z(e[0]*t,e[2]*t,-e[1]*t),y7=e=>e?e.toLocaleDateString(`hu-HU`,{timeZone:`Europe/Budapest`,year:`numeric`,month:`long`,day:`numeric`}):`–`,b7=e=>e?e.toLocaleTimeString(`hu-HU`,{timeZone:`Europe/Budapest`,hour:`2-digit`,minute:`2-digit`}):`–`,x7=[{b:J.Mercury,n:`Merkúr`,t:`kőzetbolygó`,a:.387,T:.241,km:4879,m:0,c:`#b0a89c`,r:.1,x:`A Naphoz legközelebbi és a legkisebb nagybolygó. Szinte nincs légköre, ezért hatalmas a napi hőingása.`},{b:J.Venus,n:`Vénusz`,t:`kőzetbolygó`,a:.723,T:.615,km:12104,m:0,c:`#e6c98a`,r:.15,x:`Sűrű szén-dioxid-légköre erős üvegházhatást okoz, a felszíne kb. 460 °C-os.`},{b:J.Earth,n:`Föld`,t:`kőzetbolygó`,a:1,T:1,km:12742,m:1,c:`#4c93dd`,r:.16,x:`Az egyetlen bolygó, ahol ma ismerten élet van, és a felszínén tartósan folyékony a víz.`},{b:J.Mars,n:`Mars`,t:`kőzetbolygó`,a:1.524,T:1.881,km:6779,m:2,c:`#d0603a`,r:.12,x:`Ritka légkörű, vas-oxidtól vörös felszínű bolygó. Itt van a Naprendszer legmagasabb vulkánja, az Olympus Mons.`},{b:J.Jupiter,n:`Jupiter`,t:`gázbolygó`,a:5.203,T:11.86,km:139820,m:4,c:`#d8b48c`,r:.36,x:`A legnagyobb bolygó, tömege nagyobb az összes többi bolygóénál együttvéve. Négy nagy holdját Galilei fedezte fel.`},{b:J.Saturn,n:`Szaturnusz`,t:`gázbolygó`,a:9.537,T:29.45,km:116460,m:1,c:`#e4cf98`,r:.31,x:`Látványos gyűrűrendszere főként jégdarabokból áll.`},{b:J.Uranus,n:`Uránusz`,t:`gázbolygó (jégóriás)`,a:19.19,T:84,km:50724,m:0,c:`#9fdbe2`,r:.22,x:`Forgástengelye szinte a pályasíkjában fekszik.`},{b:J.Neptune,n:`Neptunusz`,t:`gázbolygó (jégóriás)`,a:30.07,T:164.8,km:49244,m:0,c:`#5b7fe6`,r:.22,x:`A legtávolabbi nagybolygó. A helyét számítással jósolták meg, mielőtt távcsővel meglátták.`},{b:J.Pluto,n:`Plútó`,t:`törpebolygó`,a:39.48,T:247.9,km:2377,m:0,c:`#cbb8a4`,r:.07,x:`2006 óta törpebolygónak számít. Pályája elnyúlt és ferde.`}],S7=[{n:`Ceres`,t:`törpebolygó a kisbolygóövben`,a:2.766,e:.0797,i:10.6,O:80.2,w:73.3,T:1680,tp:2461599.84,c:`#b9b2a6`,r:.06,x:`A kisbolygóöv legnagyobb égitestje, kb. 940 km átmérőjű.`},{n:`Halley-üstökös`,t:`üstökös`,a:17.86,e:.968,i:162,O:59.1,w:112,T:27564,tp:2446469.97,c:`#bfe9ff`,r:.07,x:`Kb. 76 évente tér vissza, a keringése a bolygókéval ellentétes irányú. Legutóbb 1986-ban járt napközelben, legközelebb 2061-ben várható.`},{n:`Encke-üstökös`,t:`üstökös`,a:2.22,e:.847,i:11.3,O:334,w:187,T:1210,tp:2460240.05,c:`#bfe9ff`,r:.06,x:`Rövid, kb. 3,3 éves keringési idejű üstökös.`}],C7=(e,t)=>{let n=((t-e.tp)/e.T%1+1)%1*2*Math.PI,r=n<Math.PI?n+.6*e.e:n-.6*e.e;for(let t=0;t<40;t++)r-=(r-e.e*Math.sin(r)-n)/(1-e.e*Math.cos(r));return w7(e,r)},w7=(e,t)=>{let n=Math.PI/180,r=e.a*(Math.cos(t)-e.e),i=e.a*Math.sqrt(1-e.e*e.e)*Math.sin(t),a=Math.cos(e.w*n),o=Math.sin(e.w*n),s=Math.cos(e.O*n),c=Math.sin(e.O*n),l=Math.cos(e.i*n),u=Math.sin(e.i*n);return[(a*s-o*c*l)*r+(-o*s-a*c*l)*i,(a*c+o*s*l)*r+(-o*c+a*s*l)*i,o*u*r+a*u*i]},T7=e=>e.getTime()/_7+2440587.5,E7=[[`Quadrantidák`,1,3,`Ökörhajcsár`],[`Lyridák`,4,22,`Lant`],[`Éta Aquaridák`,5,6,`Vízöntő`],[`Perseidák`,8,12,`Perzeusz`],[`Orionidák`,10,21,`Orion`],[`Leonidák`,11,17,`Oroszlán`],[`Geminidák`,12,14,`Ikrek`]],e9={And:`Androméda`,Aql:`Sas`,Aqr:`Vízöntő`,Ari:`Kos`,Aur:`Szekeres`,Boo:`Ökörhajcsár`,Cnc:`Rák`,CMa:`Nagy Kutya`,CMi:`Kis Kutya`,CVn:`Vadászebek`,Cam:`Zsiráf`,Cap:`Bak`,Cas:`Kassziopeia`,Cep:`Cefeusz`,Cet:`Cet`,Com:`Bereniké Haja`,CrB:`Északi Korona`,Crt:`Serleg`,Crv:`Holló`,Cyg:`Hattyú`,Del:`Delfin`,Dra:`Sárkány`,Equ:`Csikó`,Eri:`Eridánusz`,Gem:`Ikrek`,Her:`Herkules`,Hya:`Északi Vízikígyó`,Lac:`Gyík`,Leo:`Oroszlán`,LMi:`Kis Oroszlán`,Lep:`Nyúl`,Lib:`Mérleg`,Lyn:`Hiúz`,Lyr:`Lant`,Mon:`Egyszarvú`,Oph:`Kígyótartó`,Ori:`Orion`,Peg:`Pegazus`,Per:`Perzeusz`,PsA:`Déli Hal`,Psc:`Halak`,Sco:`Skorpió`,Sge:`Nyíl`,Sgr:`Nyilas`,Tau:`Bika`,Tri:`Háromszög`,UMa:`Nagy Göncöl (Nagy Medve)`,UMi:`Kis Göncöl (Kis Medve)`,Vir:`Szűz`,Vul:`Kis Róka`},t9={Polaris:`Sarkcsillag`,Sirius:`Szíriusz`,Vega:`Vega`,Betelgeuse:`Betelgeuze`},n9=(e,t,n=.5)=>new sg(new Es().setFromPoints(e),new Eh({color:t,transparent:!0,opacity:n})),r9=e=>G(`dl`,{class:`kv`},...e.flatMap(([e,t])=>[G(`dt`,{},e),G(`dd`,{},t)])),i9=class{base;toTable;onClose;root;date=new Date;view=`naprendszer`;playing=!1;speed=1;R;cam=new wc(42,1,.01,400);ctl;S=new ih;V={};stage;info;bar;tabs;lab;open=!1;infoT=0;last=0;pick=`Föld`;realScale=!1;allStars=!0;constructor(e,t,n,r){this.base=t,this.toTable=n,this.onClose=r,this.stage=G(`div`,{class:`sp-stage`}),this.lab=G(`div`,{class:`sp-lab`,"aria-hidden":`true`}),this.info=G(`div`,{class:`sp-info`}),this.bar=G(`div`,{class:`sp-bar`}),this.tabs=G(`div`,{class:`sp-tabs`,role:`group`,"aria-label":`Csillagászati nézetek`}),this.root=G(`section`,{id:`space`,hidden:!0,"aria-label":`Csillagászat és a Föld belseje`},this.stage,this.lab,this.tabs,this.info,this.bar),e.append(this.root)}init(){this.R=new rh({antialias:!0}),this.R.setPixelRatio(Math.min(devicePixelRatio,1.75)),this.R.autoClear=!1,this.stage.append(this.R.domElement),this.R.domElement.setAttribute(`aria-label`,`Csillagászati modell`),this.R.domElement.tabIndex=0,this.ctl=new v0(this.cam,this.R.domElement),this.ctl.enableDamping=!0,new ResizeObserver(()=>this.size()).observe(this.stage),this.size(),this.R.domElement.addEventListener(`wheel`,e=>{this.view===`eg`&&(this.cam.fov=Math.max(18,Math.min(95,this.cam.fov+e.deltaY*.03)),this.cam.updateProjectionMatrix())},{passive:!0});let e=t=>{if(!this.open){this.running=!1;return}requestAnimationFrame(e);let n=Math.min(100,t-this.last);this.last=t,this.frame(n,t)};this.loop=e}loop;size(){let e=Math.max(1,this.stage.clientWidth),t=Math.max(1,this.stage.clientHeight);this.R.setSize(e,t),this.cam.aspect=e/t;let n=e>700?145:0;this.view===`eg`?this.cam.clearViewOffset():this.cam.setViewOffset(e,t,-n,n?this.view===`belso`?-18:this.view===`tomb`?20:0:t*.12,e,t),this.cam.updateProjectionMatrix()}async show(e,t){if(this.root.hidden=!1,this.R||this.init(),t&&(this.date=t),this.open=!0,this.view=e,this.playing=!1,e===`eg`&&!this.V.eg&&!t&&(this.date=new Date(this.date),this.date.setHours(21,0,0,0)),this.V[e]||(this.V[e]=e===`naprendszer`?this.solar():e===`evszakok`?await this.season():e===`hold`?await this.moonV():e===`eg`?await this.sky():e===`belso`?function(e,t,n,r,i){let a=new ym,o=matchMedia(`(prefers-reduced-motion: reduce)`).matches,s=`Alsó köpeny`,c=``,l=+!!o,u=0,d=-1,f=0;e.wrapS=ne;let p={uT:{value:0},uCut:{value:0},uCore:{value:0},uMap:{value:e},uDim:{value:0},uSel:{value:new R(0,9)},uSelOn:{value:0},uSide:{value:0}},m=(e,t=0,n={})=>new yc({vertexShader:h5,fragmentShader:e,side:t,uniforms:{...p,...n}}),h=(e,t,n=160)=>{let r=new V(new g_(e,n,n/2),t);return a.add(r),r};h(T5,m(S5)),h(l7,m(C5)),h(e7(2891),m(y5),128),h(e7(5150),m(x5),96);let g=(e,t,n)=>new V(new h_(e,t,160,1,-Math.PI/2,Math.PI),n),_=[0,1].map(e=>{let t={uSide:{value:e}},n=g(e7(2891)-.004,l7,m(v5,2,t)),r=g(2.5620000000000003,T5,new us({color:`#0d2c52`,side:2})),i=g(e7(5150)-.004,e7(2891),m(b5,2,t));return a.add(n,r,i),{a:n,b:r,c:i,s:e?-1:1}}),v=new V(new g_(T5*1.035,96,48),new yc({vertexShader:h5,side:1,transparent:!0,depthWrite:!1,blending:2,fragmentShader:`varying vec3 vN,vV; void main(){ float f=pow(clamp(dot(vN,normalize(vV))*-1.,0.,1.),1.7); gl_FragColor=vec4(.25,.55,1.,1.)*f*1.6; }`}));a.add(v);let y=()=>{let e=l*l*(3-2*l),t=u*u*(3-2*u);p.uCut.value=e,p.uCore.value=t;for(let n of _)n.a.rotation.y=-s7+n.s*s7*e,n.b.rotation.y=-s7+n.s*(s7*e+c7*Math.min(1,e*3)),n.c.rotation.y=-s7+n.s*s7*t,n.a.visible=e>.002,n.b.visible=e>.002,n.c.visible=t>.002},b=new ym;b.visible=!1,a.add(b);let x=[],S=Math.PI/2-.12;for(let[e,t]of[[i7,`#ffe14d`],[a7,`#7fd4ff`]])for(let n=8;n<80;n+=5){let r=o7(n*Math.PI/180,e),i=r.p.filter(e=>S-e[0]>-Math.PI/2-.02).map(([e,t])=>{let n=S-e;return new z(t*E5*Math.cos(n),t*E5*Math.sin(n),.016)});if(i.length<2)continue;let a=new V(new __(new t_(i),i.length-1,.013,5),new us({color:t}));b.add(a),x.push({l:a,p:r.p,n:i.length-1})}let C=new V(new g_(.06,16,12),new us({color:`#ff3f6e`}));C.position.set(T5*Math.cos(S),T5*Math.sin(S),.02),b.add(C);let w=()=>l>.9,T=()=>w()&&r().position.z>.25,E=(e,t,n)=>{let r=e7(t);return e?new z(.02,r*Math.sin(n),r*Math.cos(n)):new z(r*Math.cos(n),r*Math.sin(n),.02)},D=e=>{s=e,A(),n()},O=[E(0,30,-.75),E(0,380,-.42),E(0,1750,.02),new z(1,.62,1).normalize().multiplyScalar(e7(2891)),new z(1,.1,1).normalize().multiplyScalar(e7(5150))],k=t7.map((e,n)=>((e,t)=>(e.el.firstElementChild.addEventListener(`click`,t),e))(t(e.n,()=>n===3&&u>.5?E(0,4e3,.42):O[n],`click`,()=>n<3?T():n===3?w():w()&&u>.9),()=>D(e.n))),ee=[[t(`forró anyag száll fel ↑`,()=>E(1,1500,.21),`here`,()=>c===`flow`&&w()&&r().position.x>.25),0],[t(`hideg lemez süllyed le ↓`,()=>E(0,900,.62),`here`,()=>c===`flow`&&T()),0]];k.push(...ee.map(e=>e[0]),t(`rengés fészke`,()=>C.position,`here`,()=>c===`wave`&&T()));let A=()=>{let e=t7.find(e=>e.n===s);p.uSel.value.set(e===t7[0]?u7:e7(e.b),e===t7[1]?u7:e===t7[0]?9:e7(e.a)),b.visible=c===`wave`};A(),y();let te=0,j=0,M=[[0,[3.5,2.6,9.2],[0,0,0],0,`A Föld kívülről`],[5,[4.6,1.9,4.6],[.7,.7,1.4],0,`A lehántott kőzetburok`],[10,[1.9,1,3.15],[0,.55,2.35],0,`Repedés a kőzetburokban: itt magma tör fel`],[16,[1.75,.62,2.5],[0,.36,1.75],0,`Köpenycsóva: forró anyag emelkedik a mélyből`],[22,[2.3,.7,1.5],[.35,.25,.9],0,`A köpeny alja és a külső mag felszíne`],[28,[3.3,2.3,1.7],[1.35,1,0],0,`Alábukó lemez: a hideg kőzetburok visszasüllyed`],[34,[3.4,1,3.4],[0,0,0],1,`Megnyílik a mag`],[39,[2.4,.7,2.4],[0,0,0],1,`Szilárd belső mag a folyékony külső magban`],[46,[5.4,3.1,7.4],[0,.1,0],0,`Vissza a kiindulóponthoz`]],N=G(`div`,{class:`in-cap`,"aria-live":`polite`}),P=()=>{d<0||(d=-1,i().enabled=!0,N.remove(),n())},re=()=>{d=0,l=0,c=``,A(),i().enabled=!1,document.querySelector(`#space`)?.append(N),n()};addEventListener(`keydown`,e=>{e.key===`Escape`&&d>=0&&(e.stopPropagation(),P())},!0);let ie=(e,t,n)=>e.map((e,r)=>e+(t[r]-e)*n),ae=()=>{let e=e=>30+e/w5*232,t=e=>96-e/14*84,n=``;for(let r=0;r<=260;r++){let i=r/260*w5;n+=`${r?`L`:`M`}${e(i).toFixed(1)} ${t(r7(i)).toFixed(1)}`}let r=t7.find(e=>e.n===s);return K(`svg`,{viewBox:`0 0 268 118`,width:`100%`,role:`img`,"aria-label":`A sűrűség a mélység szerint`},K(`rect`,{x:e(r.a),width:Math.max(2,e(r.b)-e(r.a)),y:8,height:88,fill:r.c,opacity:.38}),...[0,5,10].map(e=>K(`text`,{x:24,y:t(e)+4,"text-anchor":`end`,style:`fill:#c9d6d6;font-size:11px`},String(e))),K(`path`,{d:n,fill:`none`,stroke:`#ffd873`,"stroke-width":2.2}),...[0,2891,5150].map(t=>K(`text`,{x:e(t),y:112,"text-anchor":t?`middle`:`start`,style:`fill:#c9d6d6;font-size:11px`},`${t} km`)))},oe=(e,t,n,r)=>G(`button`,{type:`button`,class:`btn`+(n?` main`:``),id:e,style:`margin:0 4px 6px 0`,onclick:r},t);return{g:a,labels:k,cam:[[5.4,3.1,7.4],[0,.1,0]],speed:[0,``],note:`Forgasd meg, nagyíts bele, és kattints egy övre. A köpeny és a mag mélységei arányosak, a kőzetburok vastagsága nagyított. A színek a hőmérsékletet szemléltetik, nem valódi színek.`,update:()=>{},tick:(e,t)=>{let n=t/1e3;if(o||(f+=n*(c===`flow`?3:1)),p.uT.value=f,d>=0){d+=n;let e=M[M.length-1][0];if(d>=e)P();else{let e=0;for(;e<M.length-2&&d>=M[e+1][0];)e++;let t=M[e],n=M[e+1],a=(d-t[0])/(n[0]-t[0]),o=a*a*(3-2*a);r().position.fromArray(ie(t[1],n[1],o)),i().target.fromArray(ie(t[2],n[2],o)),l=Math.min(1,Math.max(0,(d-.8)/3)),u=t[3]+(n[3]-t[3])*o;let s=(a>.45?n:t)[4];N.textContent!==s&&(N.textContent=s)}}else{l=Math.min(1,l+n/2.2);let e=+(s===`Belső mag`||c===`wave`);u+=Math.sign(e-u)*Math.min(Math.abs(e-u),o?1:n/1.2)}let a=+(c===`wave`);if(p.uDim.value+=(a-p.uDim.value)*Math.min(1,n*4),j=+(d<0&&s!==`Alsó köpeny`&&s!==`Külső mag`&&s!==`Belső mag`&&c===``),p.uSelOn.value+=(j-p.uSelOn.value)*Math.min(1,n*4),y(),c===`wave`){te||=e;let t=o?1e6:(e-te)/1e3*190%2100;for(let e of x){let n=0;for(;n<e.n&&(e.p[n]?.[2]??1e9)<=t;)n++;e.l.geometry.setDrawRange(0,Math.max(0,n)*30)}}},info:()=>{let e=t7.find(e=>e.n===s);return d>=0?[G(`h2`,{},`Utazás a mélybe`),G(`p`,{class:`meta`},`Kb. 45 másodperces körút a felszíntől a belső magig.`),oe(`in-stop`,`Megállítás`,!0,P)]:[oe(`in-tour`,`Utazás a mélybe`,!0,re),oe(`in-flow`,`Köpenyáramlás`,c===`flow`,()=>{c=c===`flow`?``:`flow`,A(),n()}),oe(`in-wave`,`Rengéshullámok`,c===`wave`,()=>{c=c===`wave`?``:`wave`,te=0,A(),n()}),G(`div`,{class:`sp-pick`},...t7.map(e=>G(`button`,{type:`button`,"aria-pressed":String(e.n===s),onclick:()=>D(e.n)},e.n))),G(`p`,{class:`meta`},c===`flow`?`Világos: forró, felszálló anyag. Sötét: lehűlt, lesüllyedő kőzet. A köpeny szilárd, mégis áramlik, évente néhány centimétert. A mozgás itt sok milliószorosára gyorsított, az örvények rajza szemléltető.`:c===`wave`?`Sárga: P-hullám, minden közegben terjed, a mag határán megtörik. Kék: S-hullám, folyadékban nem terjed, ezért a külső magnál elakad. Ebből tudjuk, hogy a külső mag folyékony.`:`A Föld belsejét főként a földrengéshullámok útjából ismerjük. A legmélyebb fúrás csak kb. 12 km-es.`),G(`h2`,{},e.n),G(`p`,{class:`meta`},e.x),(e=>G(`dl`,{class:`kv`},...e.flatMap(([e,t])=>[G(`dt`,{},e),G(`dd`,{},t)])))([[`Mélysége`,e.a?`${e.a}–${e.b} km`:`átlagosan 35 km-ig`],[`Halmazállapota`,e.st],[`Anyaga`,e.mat],[`Hőmérséklete`,e.T],[`Sűrűsége`,`${e.rho} g/cm³`],[`Nyomás`,e.P]]),G(`h3`,{},`Sűrűség a mélység szerint, g/cm³`),ae(),G(`p`,{class:`meta`},`Adatok: PREM-modell (Dziewonski és Anderson, 1981), kerekítve.`)]}}}(await this.tex(`fields/bluemarble.jpg`),(e,t,n,r)=>this.label(e,t,n,r),()=>this.drawInfo(),()=>this.cam,()=>this.ctl):this.galaxy(),this.S.add(this.V[e].g)),this.view!==e||!this.open){this.V[e].g.visible=!1;for(let t of this.V[e].labels)t.el.style.display=`none`;return}for(let[t,n]of Object.entries(this.V)){n.g.visible=t===e;for(let e of n.labels)e.el.style.display=`none`}let n=this.V[e];this.cam.fov=e===`eg`?78:42,this.cam.position.fromArray(n.cam[0]),this.ctl.target.fromArray(n.cam[1]),this.ctl.enableZoom=e!==`eg`,this.ctl.enablePan=e!==`eg`,this.ctl.rotateSpeed=e===`eg`?-.35:.8,this.ctl.minDistance=e===`eg`?0:.6,this.ctl.maxDistance=60,this.cam.updateProjectionMatrix(),this.ctl.update(),this.speed=n.speed[0],this.size(),n.update(this.date),this.ui(),this.drawInfo(),this.running||(this.running=!0,this.last=performance.now(),requestAnimationFrame(this.loop))}async showBlock(e,t,n){let r=this.V.tomb;if(r){this.S.remove(r.g),r.g.traverse(e=>{e.geometry?.dispose(),e.material?.dispose?.()});for(let e of r.labels)e.el.remove()}let i=function(e,t,n,r){let i=new ym,a=new ym,o=new ym,s=[],c=5,l=0,u=`ter`,d=!matchMedia(`(prefers-reduced-motion: reduce)`).matches;i.add(a,o),o.visible=!1,i.add(new o1(`#dfefff`,`#4a3c30`,1.5));let f=new _1(`#fff3dc`,2.6);f.position.set(-4,5,3),i.add(f);let p=e.km;p/111.2;let m=new Float32Array(40401),h=1e9,g=-1e9,_=e.p[1]*Math.PI/180,v=(t,n)=>{let r=Math.hypot(t,n);if(r<1e-6)return e.p;let i=2*Math.asin(Math.min(1,r/12742)),a=Math.asin(Math.cos(i)*Math.sin(_)+n*Math.sin(i)*Math.cos(_)/r);return[(((e.p[0]*Math.PI/180+Math.atan2(t*Math.sin(i),r*Math.cos(_)*Math.cos(i)-n*Math.sin(_)*Math.sin(i)))*180/Math.PI+540)%360+360)%360-180,Math.max(-89.9,Math.min(89.9,a*180/Math.PI))]};for(let e=0;e<=f7;e++)for(let n=0;n<=f7;n++){let[r,i]=v((n/f7-.5)*p,(.5-e/f7)*p),a=t(r,i);m[e*201+n]=a,a<h&&(h=a),a>g&&(g=a)}let y=Math.max(300,g-h),b=d7/(p*1e3),x=Math.max(1,d7*(p>2500?.12:.2)/(y*b)),S=[1,2,3,5,8,10,15,20,25,30,40,50,60,80,100,150,200].reduce((e,t)=>Math.abs(t-x)<Math.abs(e-x)?t:e),C=e=>(e-h)*b*S,w=[],T=[],E=[],D=new B,O=e=>(e/f7-.5)*d7;for(let e=0;e<=f7;e++)for(let t=0;t<=f7;t++){let n=m[e*201+t];if(w.push(O(t),C(n),O(e)),n<0&&h<-60?h7(-n,D):m7(n,D),T.push(D.r,D.g,D.b),t<f7&&e<f7){let n=e*201+t;E.push(n,n+f7+1,n+1,n+1,n+f7+1,n+f7+2)}}let k=new Es;k.setAttribute(`position`,new vs(w,3)),k.setAttribute(`color`,new vs(T,3)),k.setIndex(E),k.computeVertexNormals(),a.add(new V(k,new v_({vertexColors:!0})));let ee=[],A=[],te=[],j=new B(`#6d5646`),N=new B(`#2f2520`);for(let e of[0,1,2,3]){let t=ee.length/3;for(let n=0;n<=f7;n++){let[r,i]=e===0?[n,f7]:e===1?[f7,n]:e===2?[n,0]:[0,n],a=C(m[i*201+r]);if(ee.push(O(r),a,O(i),O(r),-.42,O(i)),A.push(j.r,j.g,j.b,N.r,N.g,N.b),n<f7){let e=t+2*n;te.push(e,e+1,e+2,e+2,e+1,e+3)}}}let P=new Es;if(P.setAttribute(`position`,new vs(ee,3)),P.setAttribute(`color`,new vs(A,3)),P.setIndex(te),a.add(new V(P,new us({vertexColors:!0,side:2}))),h<-20&&e.lek?.id!==`melypont`){let e=new V(new fc(d7*.999,Math.max(.001,C(0)- -.42),d7*.999),new v_({color:`#4aa3d8`,transparent:!0,opacity:.3,depthWrite:!1}));e.position.y=(C(0)+-.42)/2+.002,a.add(e)}let ne=t(...e.p),re=e.h??ne,ie=C(ne),ae=Math.max(C(Math.max(re,0)),ie+.42)+.12,oe=new V(new p_(.012,.012,ae-ie,8),new us({color:`#f2689f`})),se=new V(new g_(.05,20,14),new us({color:`#f2689f`}));if(oe.position.y=(ae+ie)/2,se.position.y=ae,a.add(oe,se),a.position.y=-C(g)/2,s.push(n(e.lek?`${e.lek.w}: ${e.lek.v}`:e.t,()=>new z(0,a.position.y+(ae+.24)*a.scale.x,0),`big`,()=>u===`ter`),n(`É`,()=>new z(0,C(m[Math.floor(f7/2)])+.12,-2.7).multiplyScalar(a.scale.x).applyAxisAngle(new z(0,1,0),i.rotation.y).setY(a.position.y+(C(m[Math.floor(f7/2)])+.12)*a.scale.x),``,()=>u===`ter`)),e.lek){let t=e.lek,r=t.q.length,i=Math.max(...t.q.map(e=>e[1])),a=t.s===`pit`,d=[`#d9a562`,`#c98f55`,`#b57c4c`,`#a06c45`,`#8b5d3e`,`#77503a`,`#634333`],f=t.q.map(e=>t.s===`area`?Math.max(.05,2.3*Math.sqrt(e[1]/i)):t.s===`cone`?1.25:.62),p=t.s===`area`?.4:t.s===`cone`?.12:.75,m=f.reduce((e,n)=>e+Math.max(n,t.s===`area`?.75:0),0)+p*(r-1),h=-m/2;c=m+.5;let g=new V(new fl(m+2.4,3.4),new v_({color:a&&!t.neg?`#2f7fb0`:`#16303a`,transparent:!0,opacity:a?.42:1,side:2}));g.rotation.x=-Math.PI/2,o.add(g),t.q.forEach(([e,r],c)=>{let l=f[c],m=Math.max(l,t.s===`area`?.75:0),g=Math.max(.02,r/i*2.7),_=e.startsWith(t.w.split(/[ ,(]/)[0])||c===0&&t.id!==`hu-melypont`,v=new v_({color:_?`#f2689f`:a?[`#3f86c4`,`#3a78b0`,`#356b9d`,`#305e8a`,`#2b5177`][c%5]:d[c%7]}),y,b;if(t.s===`area`)y=new V(new fc(l,.16,l),v),y.position.y=.08,b=.42;else if(t.s===`cone`){let e=new m_(.66,g,40,14),t=e.getAttribute(`position`);for(let e=0;e<t.count;e++){let n=Math.atan2(t.getZ(e),t.getX(e)),r=Math.hypot(t.getX(e),t.getZ(e)),i=1+.16*Math.sin(n*5+c)+.09*Math.sin(n*11+c*2+t.getY(e)*6);r>.01&&t.setXYZ(e,t.getX(e)*i,t.getY(e),t.getZ(e)*i)}e.computeVertexNormals(),y=new V(e,v),y.position.y=g/2,b=g+.3}else a&&!t.neg?(y=new V(new m_(.42,g,36),v),y.rotation.x=Math.PI,y.position.y=-g/2,b=-g-.12):(y=new V(new fc(l,g,.62),v),y.position.y=a?-g/2:g/2,b=a?-g-.12:g+.3);let x=h+m/2;y.position.x=x,h+=m+p,o.add(y);let S=`${t.neg?`−`:``}${M(r,4)} ${t.u}`;s.push(n(`${e}
${S}`,()=>new z(x*o.scale.x,b*o.scale.x+o.position.y,0),`two`+(_?` here`:``),()=>u===`cmp`))}),l=a?1.25:-1.2,o.position.y=l}let ce=(e,t,n,r=``)=>G(`button`,{type:`button`,class:`btn`+(t?` main`:``),id:r||void 0,"aria-pressed":String(t),style:`margin:0 4px 6px 0`,onclick:n},e),le=e=>{u=e,a.visible=e===`ter`,o.visible=e===`cmp`,i.rotation.y=0,r.redraw()};return{g:i,labels:s,cam:[[0,3.3,7.6],[0,0,0]],speed:[0,``],update:()=>{},note:`Forgasd és nagyítsd. A kivágat ${M(p)} km széles, a magasság ${S}-szeresen túlmagasított. A domborzati cellák kb. 9–18 km-esek, ezért a keskeny csúcsok és árkok a modellben laposabbak a valóságosnál.`,tick:(e,t)=>{let n=document.querySelector(`.sp-stage`),r=n.clientWidth,s=Math.max(1,n.clientHeight),f=(r>700?r-310:r)/s*6;o.scale.setScalar(Math.min(1.15,f/c)),a.scale.setScalar(Math.min(1,f/7.2)),o.position.y=r>700?l:l*o.scale.x+.9,d&&u===`ter`&&(i.rotation.y+=t*12e-5)},info:()=>[G(`p`,{class:`meta`},e.sub),G(`h2`,{},e.t),e.lek&&G(`p`,{class:`lekv`},G(`b`,{},e.lek.w),G(`br`),e.lek.v),G(`p`,{class:`meta`},e.x),e.lek&&ce(`3D-domborzat`,u===`ter`,()=>le(`ter`),`bl-ter`),e.lek&&ce(`3D-összehasonlítás`,u===`cmp`,()=>le(`cmp`),`bl-cmp`),u===`ter`&&ce(d?`Forgatás leállítása`:`Forgatás`,!1,()=>{d=!d,r.redraw()}),ce(`Mutasd a térképen`,!1,r.map,`bl-map`),e.lek&&G(`div`,{style:`margin-top:4px`},ce(`Előző`,!1,()=>r.go(-1)),ce(`Következő`,!1,()=>r.go(1),`bl-next`),ce(`Összes`,!1,r.list)),u===`cmp`&&G(`dl`,{class:`kv`},...e.lek.q.flatMap(([t,n])=>[G(`dt`,{},t),G(`dd`,{},`${e.lek.neg?`−`:``}${M(n,4)} ${e.lek.u}`)])),u===`cmp`&&G(`p`,{class:`meta`},e.lek.s===`area`?`A lapok területe arányos az értékekkel.`:`A testek magassága arányos az értékekkel. A forrásokban a számok kissé eltérhetnek.`)].filter(Boolean)}}(e,t,(e,t,n,r)=>this.label(e,t,n,r),{...n,redraw:()=>this.drawInfo()});this.V.tomb=i,this.S.add(i.g),await this.show(`tomb`)}close(){this.open=!1,this.root.hidden=!0,this.onClose()}get active(){return this.open}toggle(){this.V[this.view]?.speed[0]&&(this.playing=!this.playing,this.ui())}step(e){this.set(new Date(this.date.getTime()+e*this.speed*_7))}set(e){let t=e.getUTCFullYear();Number.isNaN(e.getTime())||t<1600||t>2400||(this.date=e,this.V[this.view].update(e),this.ui(),this.drawInfo())}frame(e,t){let n=this.V[this.view];if(!n)return;this.playing&&(this.date=new Date(this.date.getTime()+e/1e3*this.speed*_7),n.update(this.date),t-this.infoT>350&&(this.infoT=t,this.drawInfo(),this.when())),n.tick?.(t,e),this.ctl.update(),this.R.setScissorTest(!1),this.R.setViewport(0,0,this.stage.clientWidth,this.stage.clientHeight),this.R.setClearColor(n.bg?.()??new B(`#020508`),1),this.R.clear(),this.R.render(this.S,this.cam),n.after?.();let r=this.stage.clientWidth,i=this.stage.clientHeight,a=[];for(let e of n.labels){let t=e.at().clone().project(this.cam),n=t.z<1&&Math.abs(t.x)<1&&Math.abs(t.y)<1&&(e.on?.()??!0),o=(t.x+1)/2*r,s=(1-t.y)/2*i,c=e.el.textContent.length*7.5/2+4,l=n&&a.some(e=>Math.abs(e[0]-o)<e[2]+c&&Math.abs(e[1]-s)<15);n&&!l&&a.push([o,s,c]),e.el.style.display=n&&!l?``:`none`,n&&(e.el.style.transform=`translate(${o.toFixed(1)}px,${s.toFixed(1)}px)`)}}label(e,t,n=``,r){return{el:this.lab.appendChild(G(`div`,{class:`sl `+n},G(`span`,{},e))),at:t,on:r}}when(){let e=this.bar.querySelector(`.when`);e&&(e.textContent=`${y7(this.date)}, ${b7(this.date)}`)}ui(){let e=this.V[this.view];if(this.tabs.replaceChildren(...(this.view===`tomb`?[]:g7).map(([e,t])=>G(`button`,{type:`button`,class:`btn`,"aria-pressed":String(e===this.view),onclick:()=>void this.show(e)},t)),G(`button`,{type:`button`,class:`btn main`,id:`sp-close`,onclick:()=>this.close()},`Vissza a terepasztalra`)),!e.speed[0]){this.bar.replaceChildren(G(`p`,{class:`meta`},e.note));return}let t=e=>String(e).padStart(2,`0`),n=this.date,r=`${n.getFullYear()}-${t(n.getMonth()+1)}-${t(n.getDate())}`,i=`${t(n.getHours())}:${t(n.getMinutes())}`,a=()=>{let e=this.bar.querySelector(`#sp-d`).value,t=this.bar.querySelector(`#sp-t`).value;e&&this.set(new Date(`${e}T${t||`12:00`}`))};this.bar.replaceChildren(G(`div`,{class:`row`},G(`button`,{type:`button`,class:`btn play`,id:`sp-play`,"aria-label":this.playing?`Szünet`:`Lejátszás`,onclick:()=>this.toggle()},e4(this.playing?`pause`:`play`)),G(`button`,{type:`button`,class:`btn`,"aria-label":`Vissza`,onclick:()=>this.step(-1)},e4(`prev`)),G(`button`,{type:`button`,class:`btn`,"aria-label":`Előre`,onclick:()=>this.step(1)},e4(`next`)),G(`div`,{style:`flex:1`},G(`div`,{class:`when`},`${y7(n)}, ${b7(n)}`),G(`div`,{class:`sub`},`Lejátszás: 1 mp = ${e.speed[1]}`)),G(`input`,{class:`field`,type:`date`,id:`sp-d`,"aria-label":`Dátum`,value:r,min:`1600-01-01`,max:`2400-12-31`,onchange:a}),G(`input`,{class:`field`,type:`time`,id:`sp-t`,"aria-label":`Időpont`,value:i,onchange:a}),G(`button`,{type:`button`,class:`btn`,onclick:()=>this.set(new Date)},`Most`)),G(`p`,{class:`meta`},e.note))}drawInfo(){innerWidth>860&&innerHeight>520&&(this.info.style.top=`${this.tabs.offsetHeight+18}px`),this.info.replaceChildren(...this.V[this.view].info())}jump(e){return G(`div`,{class:`sp-list`},...e.map(([e,t])=>G(`button`,{type:`button`,onclick:()=>{this.playing=!1,this.set(t)}},e,G(`small`,{},`${y7(t)}, ${b7(t)}`))))}tex(e){return new Promise((t,n)=>{fetch(this.base+e).then(t=>{if(!t.ok)throw Error(e);return t.blob()}).then(e=>createImageBitmap(e,{imageOrientation:`flipY`})).then(e=>{let n=new ai(e);n.flipY=!1,n.colorSpace=yn,n.anisotropy=4,n.needsUpdate=!0,t(n)}).catch(n)})}solar(){let e=new ym,t=e=>this.realScale?e*.42:Math.sqrt(e)*2.25,n=e=>{let n=Math.hypot(...e);return v7(e,t(n)/n)},r=new V(new g_(.42,40,24),new us({color:`#ffd873`}));e.add(r,new h1(`#fff4dc`,3.2,0,0),new v1(`#8fa6c4`,.35));let i=new Sh(new ch({map:o9(),color:`#ffb84a`,transparent:!0,depthWrite:!1,blending:2}));i.scale.setScalar(2.6),e.add(i);let a=new ym;e.add(a);let o={};for(let t of x7){let n=new V(new g_(t.r,32,20),new v_({color:t.c,map:t.r>.3?c9(t.c):null}));if(t.n===`Szaturnusz`){let e=new V(new h_(t.r*1.3,t.r*2.2,64),new us({color:`#d9c79a`,side:2,transparent:!0,opacity:.7}));e.rotation.x=-Math.PI/2+.46,n.add(e)}o[t.n]=n,e.add(n)}let s=new _g(new Es,new fg({color:`#a59b8a`,size:.022,transparent:!0,opacity:.7}));e.add(s);let c=Array.from({length:1800},(e,t)=>{let n=t*2.39996,r=2.15+t*7919%1e3/1e3*1.1;return[r*Math.cos(n),r*Math.sin(n),(t*104729%1e3/1e3-.5)*.35]}),l=S7.map(t=>{let n=new V(new g_(t.r,16,12),new us({color:t.c}));o[t.n]=n,e.add(n);let r=t.t===`üstökös`?n9([new z,new z(0,0,1)],`#a9dcff`,.75):null;return r&&e.add(r),{o:t,m:n,tail:r}}),u=null,d=new Date(`2000-01-01T12:00Z`),f=()=>{a.clear();for(let e of x7){let t=[];for(let r=0;r<=180;r++)t.push(n(p5(e.b,new Date(d.getTime()+r/180*e.T*365.25*_7))));a.add(n9(t,e.t===`törpebolygó`?`#7d6f86`:`#6d8fa8`,.55))}for(let e of S7){let t=[];for(let r=0;r<=360;r++)t.push(n(w7(e,r/180*Math.PI)));a.add(n9(t,e.t===`üstökös`?`#7fd0ef`:`#a59b8a`,.4))}s.geometry.setFromPoints(c.map(n))},p=[...x7,...S7].map(e=>{let t=this.label(e.n,()=>o[e.n].position,`click`);return t.el.firstElementChild.addEventListener(`click`,()=>{this.pick=e.n,this.drawInfo()}),t});return p.push(this.label(`Nap`,()=>r.position,`sun`)),{g:e,labels:p,cam:[[0,9,13.5],[0,0,0]],speed:[20,`20 nap`],note:`A bolygók helyzete a beállított napra számított. A méretük erősen nagyított, a kisbolygóöv pontjai szemléltetők.`,update:e=>{u!==this.realScale&&(u=this.realScale,f());for(let t of x7)o[t.n].position.copy(n(p5(t.b,e)));for(let{o:t,m:r,tail:i}of l){let a=C7(t,T7(e)),o=Math.hypot(...a);if(r.position.copy(n(a)),i){let e=Math.min(2.6,1.7/o);i.visible=o<4,i.geometry.setFromPoints([r.position.clone(),r.position.clone().add(r.position.clone().normalize().multiplyScalar(e))])}}r.scale.setScalar(this.realScale?.35:1)},info:()=>{let e=G(`div`,{class:`sp-pick`},...[...x7,...S7].map(e=>G(`button`,{type:`button`,"aria-pressed":String(e.n===this.pick),onclick:()=>{this.pick=e.n,this.drawInfo()}},e.n))),t=S7.find(e=>e.n===this.pick);if(t){let n=T7(this.date),r=Math.hypot(...C7(t,n)),i=new Date((t.tp+Math.ceil((n-t.tp)/t.T)*t.T-2440587.5)*_7);return[e,G(`h2`,{},t.n),G(`p`,{class:`meta`},`${t.t}. ${t.x}`),r9([[`Távolsága a Naptól most`,`${M(r)} CSE`],[`Napközelben`,`${M(t.a*(1-t.e))} CSE`],[`Naptávolban`,`${M(t.a*(1+t.e))} CSE`],[`Keringési ideje`,`${M(t.T/365.25)} év`],[`Következő napközelsége`,i.toLocaleDateString(`hu-HU`,{year:`numeric`,month:`long`})]]),G(`button`,{type:`button`,class:`more`,onclick:()=>{this.set(i)}},`Ugrás a napközelségre`),G(`p`,{class:`meta`},`Kerekített pályaelemekből számolt, közelítő helyzet. A csóva mindig a Nappal ellentétes irányba mutat.`)]}let n=x7.find(e=>e.n===this.pick),r=Math.hypot(...p5(n.b,this.date)),i=p5(n.b,new Date(this.date.getTime()-_7/2)),a=p5(n.b,new Date(this.date.getTime()+_7/2)),o=Math.hypot(a[0]-i[0],a[1]-i[1],a[2]-i[2])*149597870.7/86400;return[e,G(`h2`,{},n.n),G(`p`,{class:`meta`},`${n.t}. ${n.x}`),r9([[`Távolsága a Naptól most`,`${M(r)} CSE`],[`Átlagos távolsága`,`${M(n.a)} CSE`],[`Keringési ideje`,n.T<2?`${M(Math.round(n.T*365.25))} nap`:`${M(n.T)} év`],[`Sebessége most`,`${M(o)} km/s`],[`Átmérője`,`${M(n.km)} km`],[`Kepler III.: T² / a³`,(n.T**2/n.a**3).toFixed(2).replace(`.`,`,`)]]),G(`button`,{type:`button`,class:`more`,onclick:()=>{this.realScale=!this.realScale,this.V.naprendszer.update(this.date),this.drawInfo()}},this.realScale?`Áttekintő távolságok`:`Arányos távolságok`),G(`p`,{class:`meta`},`Részletesebb böngészéshez: `,G(`a`,{href:`https://solar.papancsev.com/`,target:`_blank`,rel:`noopener`},`Naprendszer most`),` (külső oldal).`)]}}}async season(){let e=new ym,t=1.05,n=new V(new g_(.55,40,24),new us({color:`#ffd873`})),r=new h1(`#fff6e4`,3.4,0,0),i=new Sh(new ch({map:o9(),color:`#ffb84a`,transparent:!0,depthWrite:!1,blending:2}));i.scale.setScalar(3.4),e.add(n,i,r,new v1(`#6f8fb5`,.22));let a=e=>v7(p5(J.Earth,e),5.2),o=[];for(let e=0;e<=120;e++)o.push(a(new Date(Date.UTC(2025,0,1)+e*3.0438*_7)));e.add(n9(o,`#7fa3bd`,.6));let s=new ym;s.rotation.x=-o5*Math.PI/180;let c=new V(new g_(t,72,48),new v_({map:await this.tex(`fields/bluemarble.jpg`)}));s.add(c,n9([new z(0,-1.5225,0),new z(0,t*1.45,0)],`#ff8fc0`,1));let l=(e,n,r)=>{let i=t*1.004*Math.cos(e*Math.PI/180),a=t*1.004*Math.sin(e*Math.PI/180),o=[];for(let e=0;e<=96;e++)o.push(new z(i*Math.cos(e*Math.PI/48),a,i*Math.sin(e*Math.PI/48)));return n9(o,n,r)};s.add(l(0,`#ffffff`,.55),l(o5,`#ffd37a`,.7),l(-o5,`#ffd37a`,.7),l(90-o5,`#a9d8ff`,.7),l(o5-90,`#a9d8ff`,.7),l(47.5,`#ff5fa8`,.95));let u=new V(new g_(.035,12,8),new us({color:`#ff4fa3`})),d=47.5*Math.PI/180,f=19.04*Math.PI/180;u.position.set(t*1.01*Math.cos(d)*Math.cos(f),t*1.01*Math.sin(d),-1.0605*Math.cos(d)*Math.sin(f)),c.add(u),e.add(s);let p=d5(2026).map(([t,n])=>{let r=a(n),i=new V(new g_(.07,12,8),new us({color:`#f1dca4`}));return i.position.copy(r),e.add(i),this.label(t,()=>r)}),m=new z;p.push(this.label(`Budapest`,()=>u.getWorldPosition(m),`here`,()=>{let e=s.position;return m.clone().sub(e).dot(this.cam.position.clone().sub(e))>.25}));let h=null;return{g:e,labels:p,cam:[[12.4,5.2,7.2],[0,0,0]],speed:[6,`6 nap`],note:`A Föld és a Nap mérete és távolsága nem arányos. A tengelyferdeség (23,4°) és a megvilágítás valós.`,update:e=>{let t=a(e);if(h&&this.follow){let e=t.clone().sub(h);this.cam.position.add(e),this.ctl.target.add(e)}h=t,s.position.copy(t),c.rotation.y=s6(e)*Math.PI/12},info:()=>{let e=function(e){let t=new Date(Date.UTC(e.getUTCFullYear(),e.getUTCMonth(),e.getUTCDate(),0)),n=x8(J.Sun,a5,1,t,1),r=n&&x8(J.Sun,a5,-1,n,1),i=n?T8(J.Sun,a5,0,t,1):null;return{rise:n?.date??null,set:r?.date??null,hours:n&&r?(r.date.getTime()-n.date.getTime())/36e5:NaN,noonAlt:i?.hor.altitude??NaN,noon:i?.time.date??null}}(this.date),t=l8(J.Sun,this.date,!0),n=rx(ix(ax(this.date),t)),r=Math.floor(e.hours),i=Math.round((e.hours-r)*60);return[G(`h2`,{},`A Föld keringése és az évszakok`),r9([[`A Nap delelési szélessége`,`${Math.abs(n.dec).toFixed(1).replace(`.`,`,`)}° ${n.dec>=0?`É`:`D`}`],[`Budapesten a Nap dél körül`,`${M(e.noonAlt)}° magasan`],[`Napkelte`,b7(e.rise)],[`Delelés`,b7(e.noon)],[`Napnyugta`,b7(e.set)],[`A nappal hossza`,`${r} óra ${i} perc`],[`Nap–Föld távolság`,`${M(Math.hypot(...p5(J.Earth,this.date))*149.5979,4)} millió km`]]),G(`p`,{class:`meta`},`A Föld januárban van a legközelebb a Naphoz. Az évszakokat nem a távolság, hanem a tengelyferdeség okozza.`),this.jump(d5(this.date.getFullYear())),G(`button`,{type:`button`,class:`more`,onclick:()=>{if(this.follow=!this.follow,this.follow){let e=s.position;this.ctl.target.copy(e),this.cam.position.set(e.x+4.2,e.y+1.2,e.z+1.6)}else this.cam.position.set(12.4,5.2,7.2),this.ctl.target.set(0,0,0);this.drawInfo()}},this.follow?`Teljes pálya mutatása`:`Közelítés a Földre`),G(`button`,{type:`button`,class:`more`,id:`sp-table`,onclick:()=>this.toTable(this.date)},`Nappal és éjszaka a terepasztalon`)]}}}follow=!1;running=!1;async moonV(){let e=new ym,[t,n]=await Promise.all([this.tex(`fields/bluemarble.jpg`),this.tex(`space/moon.jpg`)]),r=new _1(`#fff6e6`,3.2);r.position.set(-20,0,0),e.add(r,r.target,new v1(`#7c93b5`,.18));let i=new ym,a=new V(new g_(.95,64,40),new v_({map:t}));i.add(a),e.add(i);let o=new v_({map:n}),s=new V(new g_(.34,48,30),o);e.add(s);let c=[];for(let e=0;e<=128;e++)c.push(new z(4.4*Math.cos(e*Math.PI/64),0,4.4*Math.sin(e*Math.PI/64)));e.add(n9(c,`#7fa3bd`,.6));for(let t=-3;t<=3;t++)e.add(n9([new z(-9,0,t*1.1),new z(-7.4,0,t*1.1)],`#ffd873`,.8));let l=new V(new m_(.93,9,40,1,!0),new us({color:`#304a6b`,transparent:!0,opacity:.35,depthWrite:!1,side:2}));l.rotation.z=-Math.PI/2,l.position.x=4.56,e.add(l);let u=[`Újhold`,``,`Első negyed`,``,`Holdtölte`,``,`Utolsó negyed`,``].flatMap((e,t)=>{if(!e)return[];let n=Math.PI+t*Math.PI/4,r=new z(5.456*Math.cos(n),0,-5.456*Math.sin(n));return[this.label(e,()=>r)]}),d=new z(-9.2,0,0),f=new z;u.push(this.label(`Napsugarak`,()=>d,`sun`),this.label(`Föld`,()=>f.set(0,1.25,0)));let p=new ih,m=new wc(30,1,.1,20),h=new V(new g_(1,64,40),o),g=new _1(`#fff8ee`,3.4);m.position.z=4.4,h.rotation.y=-Math.PI/2,p.add(h,g,new v1(`#8aa0c0`,.12));let _=null;return{g:e,labels:u,cam:[[0,9.5,13],[0,0,0]],speed:[1,`1 nap`],note:`A Hold helyzete a beállított időpontra számított. A méretek és a távolság nem arányosak, a földárnyék kúpja szemléltető.`,update:e=>{let t=l5(e),n=Math.PI+t.phase*Math.PI/180,r=t.lat*Math.PI/180;s.position.set(4.4*Math.cos(n)*Math.cos(r),4.4*Math.sin(r),-4.4*Math.sin(n)*Math.cos(r)),s.rotation.y=n+Math.PI;let o=t.phase*Math.PI/180;g.position.set(Math.sin(o)*5,0,-Math.cos(o)*5);let c=w6(e).elon,l=Math.PI-c*Math.PI/180;i.rotation.set(0,0,0),i.quaternion.setFromAxisAngle(new z(0,1,0),l).multiply(new di().setFromAxisAngle(new z(1,0,0),-o5*Math.PI/180)),a.rotation.y=s6(e)*Math.PI/12},after:()=>{let e=Math.min(180,this.stage.clientWidth*.26),t=this.stage.clientWidth-e-12,n=this.stage.clientHeight-e-(this.stage.clientWidth>1010?66:122);this.R.setScissorTest(!0),this.R.setViewport(t,n,e,e),this.R.setScissor(t,n,e,e),this.R.setClearColor(`#050b10`,1),this.R.clear(),this.R.render(p,m),this.R.setScissorTest(!1)},info:()=>{var e,t,n,r;let i=l5(this.date);return(!_||this.date.getTime()<_.t||this.date.getTime()>Math.min(..._.e.map(e=>e.d.getTime()),_.p[0][1].getTime()))&&(_={t:this.date.getTime(),e:(e=this.date,t=function(e){let t=S3(e);for(let e=0;e<12;++e){let e=g8(180,t,40);if(!e)throw`Cannot find full moon.`;let n=vx(e);if(Math.abs(n)<1.8){let t=mx(e);if(t.r<t.p+e3){let e=ox.Penumbral,n=0,r=0,i=0,a=_x(t.time,t.p+e3,200);return t.r<t.k+e3&&(e=ox.Partial,i=_x(t.time,t.k+e3,a),t.r+e3<t.k?(e=ox.Total,n=1,r=_x(t.time,t.k-e3,i)):n=yx(e3,t.k,t.r)),new sx(e,n,t.time,a,i,r)}}t=e.AddDays(10)}throw`Failed to find lunar eclipse within 12 full moons.`}(e),n=function(e){e=S3(e);let t=e,n=0;for(;n<12;++n){let e=g8(0,t,40);if(!e)throw`Cannot find new moon`;let n=vx(e);if(Math.abs(n)<1.8){let t=hx(e);if(t.r<t.p+w4)return Cx(t)}t=e.AddDays(10)}throw`Failed to find solar eclipse within 12 full moons.`}(e),r=function(e,t){e=S3(e),S6(t);let n=e;for(;;){let e=g8(0,n,40);if(!e)throw`Cannot find next new moon`;let r=vx(e);if(Math.abs(r)<1.8){let n=gx(e,t);if(n.r<n.p){let e=t5(n,t);if(e.partial_begin.altitude>0||e.partial_end.altitude>0)return e}}n=e.AddDays(10)}}(e,a5),[{n:`Holdfogyatkozás, ${u5[t.kind]}`,d:t.peak.date},{n:`Napfogyatkozás a Földön, ${u5[n.kind]}`,d:n.peak.date,at:n.latitude==null?null:[n.longitude,n.latitude]},{n:`Napfogyatkozás Budapestről, ${u5[r.kind]}`,d:r.peak.time.date,cover:r.obscuration}]),p:function(e){let t=[],n=v8(e);for(let e=0;e<4;e++)t.push([[`Újhold`,`Első negyed`,`Holdtölte`,`Utolsó negyed`][n.quarter],n.time.date]),n=y8(n);return t}(this.date)}),[G(`h2`,{},i.name),r9([[`Megvilágított rész`,`${Math.round(i.lit*100)}%`],[`Távolsága`,`${M(Math.round(i.km/100)*100)} km`],[`Eltérése az ekliptikától`,`${Math.abs(i.lat).toFixed(1).replace(`.`,`,`)}°`]]),G(`p`,{class:`meta`},`A jobb felső képen a Hold úgy látszik, ahogy az északi félgömbről. Fogyatkozás csak akkor lehet, ha újholdkor vagy holdtöltekor az eltérés kicsi.`),G(`h3`,{},`Következő fogyatkozások`),this.jump(_.e.map(e=>[e.cover?`${e.n}, a Nap ${Math.round(e.cover*100)}%-a takarásban`:e.n,e.d])),G(`h3`,{},`Következő holdfázisok`),this.jump(_.p)]}}}async sky(){let e=await O(this.base+`space/sky.json`),t=new ym,n=new ym;n.matrixAutoUpdate=!1,t.add(n);let r=(e,t,n=50)=>{let r=e*Math.PI/180,i=t*Math.PI/180;return new z(n*Math.cos(i)*Math.cos(r),n*Math.cos(i)*Math.sin(r),n*Math.sin(i))},i=e.stars.length,a=new Float32Array(i*3),o=new Float32Array(i*3),s=new Float32Array(i);e.stars.forEach((e,t)=>{r(e[0],e[1]).toArray(a,t*3);let n=(Math.max(-.3,Math.min(1.9,e[3]))+.3)/2.2;o.set([.68+.42*Math.min(1,n*1.7),.8+.18*Math.sin(n*3.1)-.22*n,1.08-.62*n],t*3),s[t]=Math.max(1.3,7.6*10**(-.13*(e[2]+.3)))});let c=new Es;c.setAttribute(`position`,new hs(a,3)),c.setAttribute(`color`,new hs(o,3)),c.setAttribute(`sz`,new hs(s,1));let l={uP:{value:this.R.getPixelRatio()},uA:{value:1}},u=new _g(c,new yc({uniforms:l,transparent:!0,depthWrite:!1,vertexShader:`attribute float sz;attribute vec3 color;uniform float uP;varying vec3 vC;void main(){vC=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=sz*uP*1.9;}`,fragmentShader:`uniform float uA;varying vec3 vC;void main(){float d=length(gl_PointCoord-.5)*2.;float a=1.-smoothstep(.35,1.,d);gl_FragColor=vec4(vC,a*uA);}`}));u.frustumCulled=!1,n.add(u);let d=[];for(let[,t]of e.lines)for(let e of t)for(let t=1;t<e.length;t++)d.push(r(e[t-1][0],e[t-1][1],49),r(e[t][0],e[t][1],49));let f=new Eh({color:`#6fa6c9`,transparent:!0,opacity:.5}),p=new dg(new Es().setFromPoints(d),f);p.frustumCulled=!1,n.add(p);let m=[];for(let e=0;e<=180;e++){let t=e*Math.PI/90,n=o5*Math.PI/180;m.push(new z(Math.cos(t),Math.sin(t)*Math.cos(n),Math.sin(t)*Math.sin(n)).multiplyScalar(48))}let h=n9(m,`#ffd873`,.35);h.frustumCulled=!1,n.add(h);let g=new V(new g_(30,48,16,0,Math.PI*2,Math.PI/2,Math.PI/2),new us({color:`#060c0d`,side:1}));t.add(g);let _=[];for(let e=0;e<=180;e++)_.push(new z(29.8*Math.cos(e*Math.PI/90),.02,29.8*Math.sin(e*Math.PI/90)));t.add(n9(_,`#4f7f86`,.9));let v=[[`Nap`,J.Sun,`#ffe08a`,2.6],[`Hold`,J.Moon,`#f3f1e6`,2.2],[`Merkúr`,J.Mercury,`#d9cfc0`,.55],[`Vénusz`,J.Venus,`#fff3cf`,.95],[`Mars`,J.Mars,`#ff9468`,.7],[`Jupiter`,J.Jupiter,`#ffe7c4`,.9],[`Szaturnusz`,J.Saturn,`#f4e0ac`,.7]],y=v.map(([,,e,t])=>{let r=new Sh(new ch({map:s9(),color:e,transparent:!0,depthWrite:!1}));return r.scale.setScalar(t),n.add(r),r}),b=new z,x=e=>()=>b.copy(e).applyMatrix4(n.matrix),S=e=>()=>e.clone().applyMatrix4(n.matrix).y>.6,C=[];[[`É`,0,-1],[`ÉK`,.7,-.7],[`K`,1,0],[`DK`,.7,.7],[`D`,0,1],[`DNy`,-.7,.7],[`Ny`,-1,0],[`ÉNy`,-.7,-.7]].forEach(([e,t,n])=>{let r=new z(t*29,.6,n*29);C.push(this.label(String(e),()=>r,`dir`))}),v.forEach(([e],t)=>C.push(this.label(e,x(y[t].position),`sun`,S(y[t].position))));for(let[t,n,i,a,o]of e.names){let e=r(a,o,48);(i<=2||e9[t])&&C.push(this.label(e9[t]??n,x(e),`con`,S(e)))}for(let t of e.stars)if(t[4]&&(t[2]<1.35||t[4]===`Polaris`)){let e=r(t[0],t[1]);C.push(this.label(t9[t[4]]??t[4],x(e),`star`,S(e)))}let w=-20;return{g:t,labels:C,cam:[[0,-.0035,-.01],[0,0,0]],speed:[1/48,`30 perc`],note:`Budapest égboltja a beállított időpontban. Húzással körbenézhetsz, görgővel nagyíthatsz. A sárga vonal az ekliptika.`,bg:()=>{let e=dr.smoothstep(w,-14,4);return new B(`#03070d`).lerp(new B(`#2f6ea3`),e)},update:e=>{let t=function(e,t){return tx(function(e,t){return e=S3(e),nx(function(e,t){return tx(function(e,t){e=S3(e);let n=Math.sin(t.latitude*r4),r=Math.cos(t.latitude*r4),i=Math.sin(t.longitude*r4),a=Math.cos(t.longitude*r4),o=[r*a,r*i,n],s=[-n*a,-n*i,r],c=[i,-a,0],l=-15*o6(e),u=b6(l,o),d=b6(l,s),f=b6(l,c);return new g6([[d[0],f[0],u[0]],[d[1],f[1],u[1]],[d[2],f[2],u[2]]])}(e,t))}(e,t),function(e){return e=S3(e),nx(l6(e,g3.Into2000),i6(e,g3.Into2000))}(e))}(e,t))}(e,a5),r=S3(e),i=(e,n,i)=>{let a=ix(t,new f6(e,n,i,r));return[-a.y,a.z,-a.x]},a=i(1,0,0),o=i(0,1,0),s=i(0,0,1);n.matrix.set(a[0],o[0],s[0],0,a[1],o[1],s[1],0,a[2],o[2],s[2],0,0,0,0,1),n.matrixWorldNeedsUpdate=!0,v.forEach(([,t],n)=>{let r=T6(t,e,a5,!1,!0).vec,i=Math.hypot(r.x,r.y,r.z);y[n].position.set(r.x/i,r.y/i,r.z/i).multiplyScalar(47)}),w=Math.asin(Math.max(-1,Math.min(1,y[0].position.clone().applyMatrix4(n.matrix).y/47)))*57.2958;let c=dr.smoothstep(w,-12,0);l.uA.value=1-c*(this.allStars?.45:.97),f.opacity=.5*(1-c*(this.allStars?.3:.97))},info:()=>{let e=v.filter((e,t)=>y[t].position.clone().applyMatrix4(n.matrix).y>0).map(e=>e[0]);return[G(`h2`,{},`Csillagos ég Budapestről`),r9([[`A Nap magassága`,`${M(w)}°`],[`A horizont felett`,e.length?e.join(`, `):`egyik bolygó sem`]]),G(`p`,{class:`meta`},w>0?`Most nappal van. A csillagok a valóságban nem látszanak, itt halványan megjelennek.`:`A Sarkcsillag kb. 47,5° magasan áll észak felé: ez megegyezik Budapest földrajzi szélességével.`),G(`div`,{class:`sp-list`},G(`button`,{type:`button`,onclick:()=>{let e=new Date(this.date);e.setHours(21,0,0,0),this.set(e)}},`Ma este 21 óra`),...[[`Észak felé`,0,-1],[`Kelet felé`,1,0],[`Dél felé`,0,1],[`Nyugat felé`,-1,0]].map(([e,t,n])=>G(`button`,{type:`button`,onclick:()=>{this.cam.position.set(-t*.01,-.0045,-n*.01),this.ctl.update()}},e))),G(`button`,{type:`button`,class:`more`,onclick:()=>{this.allStars=!this.allStars,this.V.eg.update(this.date),this.drawInfo()}},this.allStars?`Valósághű nappali égbolt`:`Csillagok nappal is`),G(`h3`,{},`Meteorrajok`),G(`p`,{class:`meta`},`A csillagkép, ahonnan a hullócsillagok kiindulni látszanak. A maximum évente egy napot változhat.`),this.jump(E7.map(([e,t,n,r])=>[`${e}: ${r}`,new Date(this.date.getFullYear(),t-1,n,23,30)]))]}}}galaxy(){let e=new ym,t=26e3,n=new Float32Array(t*3),r=new Float32Array(t*3),i=11,a=()=>(i=i*16807%0x7fffffff)/0x7fffffff,o=()=>(a()+a()+a()-1.5)/1.5;for(let e=0;e<t;e++){let i=e<t*.22,s,c,l;if(i){let e=Math.abs(o())*1.05,t=a()*6.283,n=Math.acos(2*a()-1);s=e*1.7*Math.sin(n)*Math.cos(t),l=e*Math.sin(n)*Math.sin(t),c=e*.55*Math.cos(n)}else{let e=.7+a()**.8*4.3,t=Math.floor(a()*4),n=Math.log(e/.7)*3.6+t*Math.PI/2+o()*(.26+.3*a());s=e*Math.cos(n),l=e*Math.sin(n),c=o()*.09}n.set([s,c,l],e*3);let u=i?0:a();r.set(u>.93?[1,.5,.62]:i?[1,.84,.58]:[.62+.25*u,.74+.15*u,1],e*3)}let s=new Es;s.setAttribute(`position`,new hs(n,3)),s.setAttribute(`color`,new hs(r,3)),e.add(new _g(s,new fg({size:.03,map:s9(),vertexColors:!0,transparent:!0,opacity:.75,depthWrite:!1,blending:2})));let c=new Sh(new ch({map:o9(),color:`#ffcf8a`,transparent:!0,opacity:.8,depthWrite:!1,blending:2}));c.scale.set(3.4,2.2,1),e.add(c);let l=new z(0,.02,2.6),u=new V(new g_(.05,14,10),new us({color:`#ff4fa3`}));u.position.copy(l),e.add(u);let d=new z(0,.55,0),f=[[`Föld és Hold`,`384 400 km`,`1,3 másodperc`],[`Nap és Föld (1 CSE)`,`149,6 millió km`,`8,3 perc`],[`Nap és Neptunusz`,`30 CSE`,`kb. 4 óra`],[`Legközelebbi csillag, Proxima Centauri`,`4,2 fényév`,`4,2 év`],[`A Tejútrendszer középpontja`,`kb. 26 000 fényév`,`kb. 26 000 év`],[`A Tejútrendszer átmérője`,`kb. 100 000 fényév`,`kb. 100 000 év`],[`Androméda-galaxis`,`kb. 2,5 millió fényév`,`kb. 2,5 millió év`],[`A megfigyelhető Világegyetem átmérője`,`kb. 93 milliárd fényév`,`a tágulás miatt nem számítható így`]];return{g:e,labels:[this.label(`Itt vagyunk: Naprendszer`,()=>l,`here`),this.label(`A Tejútrendszer központja`,()=>d,`sun`)],cam:[[0,6.2,8.6],[0,0,0]],speed:[0,``],update:()=>{},note:`Szemléltető modell: a pontok nem valódi csillagok. A karok helye és a Naprendszer távolsága a középponttól közelítő.`,info:()=>[G(`h2`,{},`A mi galaxisunk`),G(`p`,{class:`meta`},`Küllős spirálgalaxis több százmilliárd csillaggal. A Nap az egyik spirálkar mentén kering, egy kör kb. 230 millió év.`),G(`h3`,{},`Mennyi idő alatt ér ide a fény?`),G(`div`,{class:`sp-lad`},...f.map(([e,t,n])=>G(`div`,{},G(`b`,{},e),G(`span`,{},t),G(`span`,{},n))))]}}},a9=(e,t=128,n=t)=>{let r=document.createElement(`canvas`);r.width=t,r.height=n,e(r.getContext(`2d`));let i=new yg(r);return i.colorSpace=yn,i},o9=()=>a9(e=>{let t=e.createRadialGradient(64,64,4,64,64,64);t.addColorStop(0,`rgba(255,255,255,.9)`),t.addColorStop(.25,`rgba(255,255,255,.35)`),t.addColorStop(1,`rgba(255,255,255,0)`),e.fillStyle=t,e.fillRect(0,0,128,128)}),s9=()=>a9(e=>{let t=e.createRadialGradient(64,64,30,64,64,62);t.addColorStop(0,`#fff`),t.addColorStop(.55,`rgba(255,255,255,.95)`),t.addColorStop(1,`rgba(255,255,255,0)`),e.fillStyle=t,e.fillRect(0,0,128,128)}),c9=e=>a9(t=>{t.fillStyle=`#fff`,t.fillRect(0,0,8,128);for(let n=0;n<128;n+=7)t.fillStyle=`rgba(110,70,40,${(.12+.22*Math.abs(Math.sin(n*1.7+e.length))).toFixed(2)})`,t.fillRect(0,n,8,4)},8,128),l9=Math.PI/180,u9=(e,t)=>{let n=360/e,r=180/e,i={nx:n,ny:r,lon0:-180+e/2,lat0:90-e/2,dlon:e,dlat:-e},a=new Float32Array(n*r);for(let o=0;o<r;o++)for(let r=0;r<n;r++)a[o*n+r]=t(i.lon0+r*e,i.lat0-o*e);return{grid:i,data:a}},d9=[66.5,64.5,62.4,60.4,58.3,56.3,54.2,52.2,50.1,48.1],f9=[80.8*l9,-72.8*l9],p9=e=>{let t=d9[e],n=4.5+.55*e,r=25+8*e;return u9(1,(e,i)=>{let a=Math.abs(Math.asin(Math.sin(i*l9)*Math.sin(f9[0])+Math.cos(i*l9)*Math.cos(f9[0])*Math.cos(e*l9-f9[1]))/l9),o=a<t+n/2?(t+n/2-a)/(n*.36):(a-t-n/2)/(n*.5);return r*Math.exp(-o*o)})},m9=(e,t)=>{let n=Math.cos((e-(e=>23.45*Math.sin(360*(284+e*30.4+15)/365*l9))(t))*l9);return n<=0?0:12.5*n**2.42},h9=e=>u9(2,(t,n)=>m9(n,e)),g9=(e,t,n,r)=>{let i=(n,r)=>Math.sin(t*l9)*Math.sin(r*l9)+Math.cos(t*l9)*Math.cos(r*l9)*Math.cos((e-n)*l9),a=e=>1.5*e*e-.5;return 35.8*(384400/n[2])**3*a(i(n[0],n[1]))+16.4*a(i(r[0],r[1]))},_9=(e,t)=>u9(2,(n,r)=>g9(n,r,e,t)),v9=(e,t,n)=>u9(.5,(r,i)=>{let a=(t,n)=>T(e,t,Math.max(-89.9,Math.min(89.9,n))),o=Math.hypot((a(r+.1,i)-a(r-.1,i))/(22.239*Math.max(.15,Math.cos(i*l9))),(a(r,i+.1)-a(r,i-.1))/22.239),s=T(n,r,i);return 100*(1-Math.exp(-(o/22*(T(t,r,i)/1e3)*(1-.75*(Number.isNaN(s)?0:s)/100))))});function y9(e){let t=[[0,288.15,-6.5],[11,216.65,0],[20,216.65,1],[32,228.65,2.8],[47,270.65,0],[51,270.65,-2.8],[71,214.65,-2]],n=6356.766*e/(6356.766+e),r=101325,i=288.15;for(let e=0;e<t.length;e++){let a=Math.min(n,t[e+1]?.[0]??84.852),[o,s,c]=t[e];if(n<=o&&e||(i=s+c*(a-o),r*=c?(s/i)**(34.1632/c):Math.exp(-34.1632*(a-o)/s),a===n))break}return[i-273.15,r/(287.053*i)]}var b9=[[0,.0266],[2,.0324],[4,.0339],[6,.0411],[8,.0597],[10,.131],[12,.31],[14,.503],[16,.87],[18,1.59],[20,2.58],[22,3.65],[24,4.63],[25,5.12],[27.5,5.8],[30,6.55],[32.5,7.37],[35,7.84],[37.5,7.8],[40,7.3],[42.5,6.2],[45,5.25],[47.5,4.1],[50,3.1],[55,1.8],[60,1.1]],x9=e=>{let t=1;for(;t<b9.length-1&&b9[t][0]<e;)t++;let[n,r]=[b9[t-1],b9[t]],i=Math.max(0,Math.min(1,(e-n[0])/(r[0]-n[0])));return Math.exp(Math.log(n[1])+i*(Math.log(r[1])-Math.log(n[1])))*1e-6*(y9(e)[1]/.0289644)*602214e18*1e-6/1e12},S9=()=>{let e=0;for(let t=0;t<60;t+=.25)e+=x9(t+.125)*1e12*25e3;return e/2687e13};function C9(e,t,n,r,i,a=[16,16,30,62]){let o=[],s=t=>a[3]+(t-n.lo)/(n.hi-n.lo)*(e-a[3]-a[1]),c=e=>t-a[2]-(e-r.lo)/(r.hi-r.lo)*(t-a[2]-a[0]),l=(e,t,n,r={})=>o.push(K(`text`,{x:e,y:t,...r},n));for(let t of r.t)o.push(K(`line`,{x1:a[3],x2:e-a[1],y1:c(t),y2:c(t),stroke:`#eef4ef`,opacity:t===0?.55:.16})),l(a[3]-6,c(t)+4,(r.f??M)(t),{"text-anchor":`end`});for(let e of n.t)o.push(K(`line`,{x1:s(e),x2:s(e),y1:a[0],y2:t-a[2],stroke:`#eef4ef`,opacity:e===0?.55:.1})),l(s(e),t-a[2]+17,(n.f??M)(e),{"text-anchor":`middle`});r.n&&l(a[3]+6,a[0]+4,r.n,{style:`fill:#dbe9ee`}),n.n&&l(e-a[1],t-a[2]-6,n.n,{"text-anchor":`end`,style:`fill:#dbe9ee`});for(let t of i)if(t.bar){let r=(e-a[3]-a[1])/(n.hi-n.lo)*(t.p[1][0]-t.p[0][0]);for(let[e,n]of t.p)o.push(K(`rect`,{x:s(e)-r/2,width:Math.max(.8,r*.98),y:Math.min(c(n),c(0)),height:Math.max(.3,Math.abs(c(n)-c(0))),fill:n>=0?`#e1693f`:`#4f8ccc`}))}else o.push(K(`path`,{d:t.p.map(([e,t],n)=>`${n?`L`:`M`}${s(e).toFixed(1)} ${c(t).toFixed(1)}`).join(``),fill:`none`,stroke:t.c,"stroke-width":t.w??2.5,"stroke-linejoin":`round`}));return{k:o,X:s,Y:c,t:l}}function w9(e){if(!(e=e.trim()).startsWith(`GF1.`))throw Error(`Ismeretlen jelenetkód`);let t=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(e.slice(4).replace(/-/g,`+`).replace(/_/g,`/`)),e=>e.charCodeAt(0)))),n=(e,t,n)=>{if(typeof e!=`number`||!Number.isFinite(e))throw Error(`Hibás szám`);return Math.max(t,Math.min(n,e))};if(t.v!==1||!Array.isArray(t.view)||t.view.length!==5||!Array.isArray(t.on))throw Error(`Hibás jelenet`);let r=(e,t,r)=>Object.fromEntries(Object.entries(e??{}).map(([e,i])=>[e,n(i,t,r)]));return{v:1,view:[n(t.view[0],-180,180),n(t.view[1],-90,90),n(t.view[2],.07,14),n(t.view[3],0,70),n(t.view[4],-360,360)],on:t.on.filter(e=>typeof e==`string`).slice(0,60),op:r(t.op,0,1),idx:r(t.idx,0,500),exag:[`auto`,`1`,`2`,`5`,`10`,`25`,`50`].includes(t.exag)?t.exag:`auto`,sec:Array.isArray(t.sec)&&t.sec.length===2?t.sec.map(e=>[n(e[0],-180,180),n(e[1],-90,90)]):[],col:!!t.col,look:t.look===`atlas`?`atlas`:`sat`,globe:!!t.globe}}var Y=`./data/`,T9=matchMedia(`(max-width:860px),(max-height:520px) and (orientation:landscape)`).matches,X={on:new Set,op:new Map,idx:{gfs:0,gfs300:0,quakes:0,year:0,sun:48,month:new Date().getMonth(),level:0,dec:0,drift:0,kp:3},axis:null,playing:!1,exag:`auto`,columns:!1,look:`sat`,sel:null,tasks:null,lesson:``,sunDate:new Date,scene:``,tool:``,sec:[]},E9,eS={},Z,tS,nS,rS,iS=[],aS=[],oS=[],sS,cS,lS={},uS={},Q=e=>E9.find(t=>t.id===e),dS=e=>e.impl.dataset?eS[e.impl.dataset]:void 0,$=e=>X.on.has(e),fS=e=>X.op.get(e)??(Q(e).impl.adapter===`raster`||Q(e).impl.adapter===`choropleth`?.88:1),pS=e=>!!e.impl.adapter&&e.impl.status!==`BLOCKED`&&e.impl.status!==`TODO`,mS={},hS,gS,_S,vS,yS,bS,xS={},SS=null,CS=null,wS=null,TS=null,ES=null,eC={},tC={},nC=null,rC=``,iC=(e,t,n,r={})=>G(`button`,{class:`btn `+(r.class??``),type:`button`,"aria-label":e,title:r.title??e,onclick:n,id:r.id},t&&e4(t),r.text!==!1&&G(`span`,{class:`txt`},e));q(`#app`).append(G(`header`,{id:`top`},G(`h1`,{},`GeoFlow `,G(`span`,{},`Földlabor`)),iC(`Rétegek`,`layers`,()=>aC(`#left`),{class:`mob`}),iC(`Adatok`,`info`,()=>aC(`#right`),{class:`mob`}),iC(`Órák`,`book`,function(){let e=G(`input`,{class:`field`,id:`lq`,type:`search`,placeholder:`Lecke keresése, például: földrengés`,"aria-label":`Lecke keresése`,style:`width:100%`,oninput:()=>i()}),t=G(`div`,{id:`lessons`}),n=G(`div`,{class:`row`,style:`display:flex;gap:6px;margin:10px 0`}),r=e=>e.toLowerCase().normalize(`NFD`).replace(/[\u0300-\u036f]/g,``),i=()=>{let a=r(e.value.trim());n.replaceChildren(...[9,10,11].map(t=>G(`button`,{class:`btn`,type:`button`,"aria-pressed":String(t===nD&&!a),onclick:()=>{nD=t,e.value=``,i()}},`${t}. évfolyam`))),t.replaceChildren(...eD.filter(e=>a||e.g===nD).map(e=>{let t=e.l.filter(e=>!a||r(e.t).includes(a));return t.length?G(`div`,{},G(`h3`,{},a?`${e.g}. évf. ${e.t}`:e.t),...t.map(e=>G(`button`,{type:`button`,class:`ls`,onclick:()=>void aD(e.id)},G(`span`,{},`${e.n}. ${e.t}`),G(`small`,{},e.space===`belso`?`3D-modell`:e.space?`Csillagászati modell`:e.layers.slice(2).filter(e=>![`borders`,`capitals`,`cities`,`lakes`].includes(e)).map(e=>Q(e).name).join(`, `)||`Domborzat`),G(`em`,{class:`fit `+e.fit},iD[e.fit])))):null}).filter(e=>!!e)),t.children.length||t.append(G(`p`,{class:`meta`},`Nincs ilyen lecke. Próbálj rövidebb szót.`))};yD(`Földrajzórák`,G(`p`,{class:`meta`},`A KorTér leckéi. Egy kattintásra a leckéhez illő nézet, adat és kérdéssor jelenik meg.`),e,n,t),i()},{class:`main`,id:`b-less`}),iC(`Csillagászat`,`star`,()=>oD(),{id:`b-space`}),iC(`Legek 3D`,`top3`,rE,{id:`b-legek`}),iC(`Jelenetek`,`board`,function(){let e=Object.entries(bD());yD(`Órai jelenetek`,G(`div`,{id:`scenes`},...oS.map((e,t)=>G(`button`,{type:`button`,onclick:()=>hD(e.id)},e.name,G(`small`,{},`${t+1}. billentyű`)))),G(`h3`,{},`Saját jelenetek`),e.length?G(`div`,{id:`scenes`},...e.map(([e,t])=>G(`button`,{type:`button`,onclick:()=>{_D(w9(t)),vD().close()}},e))):G(`p`,{class:`meta`},`Állíts be egy nézetet, majd a Mentés gombbal tedd el.`))},{id:`b-scenes`}),iC(`Mentés`,`save`,function(){let e=(e=>`GF1.`+btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(e)))).replace(/\+/g,`-`).replace(/\//g,`_`).replace(/=+$/,``))(gD()),t=G(`p`,{class:`meta`,role:`status`}),n=G(`input`,{class:`field`,id:`sc-name`,style:`flex:1`,"aria-label":`Jelenet neve`,placeholder:`Például: 9.B passzátszél`}),r=G(`textarea`,{class:`field`,id:`sc-code`,readonly:!0,rows:`3`,style:`width:100%;padding:10px`,"aria-label":`A jelenet kódja`}),i=G(`textarea`,{class:`field`,id:`sc-in`,rows:`3`,style:`width:100%;padding:10px`,"aria-label":`Kapott kód`});r.value=e,yD(`Jelenet mentése és megosztása`,G(`p`,{},`A jelenet rögzíti a nézetet, a rétegeket, az időpontot, a túlmagasítást és a metszetet.`),G(`div`,{class:`op`,style:`margin:10px 0`},n,G(`button`,{class:`btn main`,type:`button`,onclick:()=>{n.value.trim()?t.textContent=function(e){try{return localStorage.setItem(`geoflow.scenes`,JSON.stringify(e)),!0}catch{return!1}}({...bD(),[n.value.trim()]:e})?`Elmentve ebben a böngészőben. A Jelenetek alatt találod.`:`Ez a böngésző nem engedi a tárolást. Másold ki a kódot.`:(t.textContent=`Adj nevet a jelenetnek.`,n.focus())}},`Mentés`)),t,G(`h3`,{},`Megosztás kóddal`),r,G(`button`,{class:`btn main`,type:`button`,style:`margin:6px 0`,onclick:async()=>{try{await navigator.clipboard.writeText(e),t.textContent=`A kód a vágólapra került.`}catch{r.select(),t.textContent=`Jelöld ki és másold ki a kódot.`}}},`Kód másolása`),G(`h3`,{},`Kapott kód megnyitása`),i,G(`button`,{class:`btn main`,type:`button`,style:`margin-top:6px`,onclick:()=>{try{_D(w9(i.value)),vD().close()}catch{t.textContent=`Ez a kód nem olvasható. Másold be újra a teljes szöveget.`}}},`Megnyitás`))}),iC(`Források és státusz`,`info`,function(){let e=Object.keys(D),t=(e,t)=>G(`div`,{class:`scroll`},G(`table`,{},G(`thead`,{},G(`tr`,{},...e.map(e=>G(`th`,{},e)))),G(`tbody`,{},...t.map(e=>G(`tr`,{},...e.map(e=>G(`td`,{},e)))))));yD(`Források és státusz`,G(`p`,{},lS.gfs||lS.quakes?`Az élő adatkapcsolat működik. Az időpontokat minden rétegnél külön jelezzük.`:`Ez a változat archív adatokkal fut. Élő kapcsolat most nincs, ezért egyetlen réteg sem mutat mai állapotot.`),G(`h3`,{},`Rétegek állapota`),t([`Státusz`,`Rétegek száma`],e.map(e=>[G(`span`,{class:`st `+e},D[e]),String((e=>E9.filter(t=>t.impl.status===e).length)(e))])),G(`h3`,{},`Használt adatok`),t([`Adat`,`Típus és idő`,`Módszer és korlát`,`Licenc`],Object.values(eS).map(e=>[G(`div`,{},G(`b`,{},e.title),G(`br`),G(`a`,{href:e.url,target:`_blank`,rel:`noopener`},e.provider),G(`br`),e.resolution),`${E[e.mode]}${e.archive?`, archív`:``}. ${e.dataset_date??(e.steps?`${j(e.steps[0].valid_time)} – ${j(e.steps[e.steps.length-1].valid_time)}`:e.start?`${j(e.start)} – ${j(e.end)}`:``)}`,[e.method,e.limits].filter(Boolean).join(` `),`${e.license}. ${e.attribution}`])),G(`h3`,{},`Blokkolt rétegek`),t([`Réteg`,`Ok`],E9.filter(e=>e.impl.status===`BLOCKED`).map(e=>[e.name,e.impl.reason??``])),G(`h3`,{},`Billentyűk`),G(`p`,{},`Szóköz: lejátszás és szünet. Balra, jobbra nyíl: időléptetés. 1–9: jelenetek. M: tanári mód. G: földgömb vagy síktérkép. T: felülnézet. R: alapnézet. S: metszet. P: mutató. Egér: bal gomb mozgat, jobb gomb forgat és dönt, görgő nagyít.`),G(`p`,{class:`meta`,style:`margin-top:12px`},`Oktatási célú megjelenítés, nem hivatalos előrejelzés vagy veszélyjelzés.`))},{class:`desk`,id:`b-src`}),iC(`Tanári mód`,`full`,pD,{class:`desk`,id:`b-present`})),G(`nav`,{id:`left`,"aria-label":`Rétegkatalógus`}),G(`main`,{id:`mapwrap`},G(`div`,{id:`gl`}),G(`div`,{id:`labels`,"aria-hidden":`true`}),G(`div`,{id:`notes`}),G(`div`,{id:`warn`,role:`status`}),G(`div`,{id:`tools`})),G(`aside`,{id:`right`,"aria-label":`Aktív rétegek és kijelölt hely`}),G(`div`,{id:`time`})),document.body.append(G(`div`,{id:`torch`}),G(`dialog`,{id:`dlg`}));function aC(e){for(let t of[`#left`,`#right`])q(t).classList.toggle(`open`,t===e&&!q(t).classList.contains(`open`))}function oC(e){let t=G(`div`,{},e);q(`#warn`).append(t),setTimeout(()=>t.remove(),5200)}var sC={gfs:`Szél 10 m`,gfs300:`300 hPa`,quakes:`Földrengés`,year:`Évek`,sun:`Napszak`,month:`Hónap`,level:`Szint`,dec:`Decemberek`,drift:`Sodródás`,kp:`Kp-index`},cC=[`month`,`level`,`dec`,`drift`,`kp`],lC=e=>cC.includes(e),uC=e=>dS(E9.find(t=>t.impl.axis===e&&pS(t))),dC=()=>{let e=uC(`quakes`);if(!e.start)return[];let t=Date.parse(e.start.slice(0,10)),n=Date.parse(e.end),r=[];for(let e=t;e<=n;e+=864e5)r.push(e);return r},fC=e=>e===`sun`?96:e===`year`?sS.years.length:e===`quakes`?dC().length+1:lC(e)?uC(e).labels.length:uC(e).steps.length,pC=()=>[...new Set([...X.on].map(e=>Q(e).impl.axis).filter(Boolean))],mC=e=>uC(e).steps[Math.min(X.idx[e],fC(e)-1)],hC=()=>{let e=new Date(X.sunDate);return e.setHours(0,X.idx.sun*15,0,0),e};function gC(e,t){let n=fC(e);X.idx[e]=(t%n+n)%n,e===`sun`?(Z.setSun($(`daynight`)?s5(hC()):null),vC(),$(`tide`)?Tw():X.sel&&uT()):Tw()}var _C=0;function vC(){let e=q(`#time`),t=pC();X.axis&&t.includes(X.axis)||(X.axis=t[0]??null);let n=document.activeElement?.id;e.replaceChildren();let r=!SC(),i=G(`button`,{class:`btn play`,id:`t-play`,type:`button`,title:`Lejátszás és szünet (szóköz)`,"aria-label":r?`Lejátszás`:`Szünet`,onclick:CC},e4(r?`play`:`pause`));if(!X.axis){e.append(G(`div`,{class:`row`},G(`div`,{style:`flex:1;padding:6px 0`},G(`div`,{class:`when`},`Időben állandó rétegek`),G(`div`,{class:`sub`},`Kapcsolj be szelet, havi csapadékot, földrengést vagy évenkénti mutatót az idősávhoz.`))));return}let a=X.axis,o=fC(a),s=X.idx[a],c=``,l=``;if(a===`year`){c=`${sS.years[s]}`;let e=[...X.on].map(Q).filter(e=>e.impl.axis===`year`);l=`Éves érték. ${[...new Set(e.map(e=>dS(e).provider))].join(`, `)}`}else if(a===`sun`){let e=hC(),[t,n]=s5(e);c=`${e.toLocaleString(`hu-HU`,{timeZone:`Europe/Budapest`,year:`numeric`,month:`long`,day:`numeric`,hour:`2-digit`,minute:`2-digit`})} (magyar idő)`,l=`Számított helyzet. A Nap a zenitben: ${pT(n,`É`,`D`)}, ${pT(t,`K`,`Ny`)}`}else if(a===`quakes`){let e=uC(a),t=dC();c=s===o-1?`A teljes időszak`:new Date(t[s]).toLocaleDateString(`hu-HU`,{timeZone:`UTC`,year:`numeric`,month:`long`,day:`numeric`}),l=`Megfigyelés, ${e.archive?`archív`:k(e)===`STALE`?`elavult letöltés`:`friss letöltés`}. Forrásidő: ${j(e.start)} – ${j(e.end)}`}else if(lC(a)){let e=dS([...X.on].map(Q).find(e=>e.impl.axis===a));c=uC(a).labels[s],c=c[0].toUpperCase()+c.slice(1),l=`${[...X.on].map(Q).filter(e=>e.impl.axis===a).map(e=>e.name).join(`, `)}. ${e.dataset_date===`számított`?`Számított modell`:e.dataset_date}.`}else{let e=uC(a),t=mC(a);c=`${te(t.valid_time)} (magyar idő)`,l=`${E[e.mode]}${e.archive?`, archív`:``}. Érvényes: ${j(t.valid_time)}. Modellfutás: ${j(t.issue_time)}, +${t.lead_hours} óra`}let u=e=>String(e).padStart(2,`0`);e.append(G(`div`,{class:`row`},G(`div`,{},G(`div`,{class:`when`,id:`t-when`},c),G(`div`,{class:`sub`},l)),a===`sun`&&G(`input`,{class:`field`,type:`date`,id:`t-date`,"aria-label":`Dátum`,style:`margin-left:auto`,value:`${X.sunDate.getFullYear()}-${u(X.sunDate.getMonth()+1)}-${u(X.sunDate.getDate())}`,onchange:e=>{e.target.value&&(X.sunDate=new Date(`${e.target.value}T12:00`),gC(`sun`,X.idx.sun))}}),t.length>1&&G(`div`,{class:`tabs`,role:`group`,"aria-label":`Melyik réteg idejét állítod`},...t.map(e=>G(`button`,{class:`btn`,type:`button`,"aria-pressed":String(e===a),onclick:()=>{X.axis=e,vC()}},sC[e])))),G(`div`,{class:`row`},i,G(`button`,{class:`btn`,id:`t-prev`,type:`button`,"aria-label":`Előző időpont`,onclick:()=>gC(a,s-1)},e4(`prev`)),G(`input`,{type:`range`,id:`t-range`,min:`0`,max:String(o-1),step:`1`,"aria-label":`Időpont`,"aria-valuetext":c,value:String(s),oninput:e=>gC(a,+e.target.value)}),G(`button`,{class:`btn`,id:`t-next`,type:`button`,"aria-label":`Következő időpont`,onclick:()=>gC(a,s+1)},e4(`next`)))),n?.startsWith(`t-`)&&document.getElementById(n)?.focus()}var yC=!matchMedia(`(prefers-reduced-motion: reduce)`).matches,bC=()=>E9.filter(e=>e.impl.adapter===`particles`&&$(e.id)).map(e=>e.id),xC=()=>bC().length>0,SC=()=>X.playing||yC&&xC();function CC(){SC()?(X.playing=!1,yC=!1):(yC=!0,X.playing=!!X.axis,_C=0),vC()}function wC(e,t=!$(e)){let n=Q(e);if(!pS(n))oC(n.impl.reason??`Ez a réteg a fejlesztési terv része, még nem működik.`);else if(n.impl.adapter===`figure`)q(`#sect`)?.dataset.fig===n.impl.figure?xE():CE(n.impl.figure);else if(n.impl.adapter===`space`)oD(n.impl.figure),sT();else{if(t){let t=n.impl.adapter,r=[`raster`,`choropleth`,`popgrid`,`climate`,`zones`,`category`,`basins`];if([`particles`].includes(t))for(let t of bC())t!==e&&(X.on.delete(t),oC(`${Q(t).name} kikapcsolva, mert egyszerre egy áramlás követhető jól.`));if(r.includes(t))for(let t of[...X.on])t!==e&&r.includes(Q(t).impl.adapter)&&(X.on.delete(t),oC(`${Q(t).name} kikapcsolva, mert egyszerre egy színmező olvasható le jól.`));X.on.add(e),n.impl.axis&&(X.axis=n.impl.axis);let i=n.impl.stat;i&&![`pop`,`gdp`,`density`,`gdppc`].includes(i)&&TC(i).then(()=>{let e=sS.years[X.idx.year];(e>xS[i].last||e<xS[i].y0)&&(X.idx.year=sS.years.indexOf(xS[i].last),oC(`Ehhez a mutatóhoz ${xS[i].last} a legfrissebb, sok országra teljes év.`)),Tw()})}else X.on.delete(e);X.scene=``,Tw()}}var TC=async e=>xS[e]??=await O(`${Y}stats/i/${e}.json`);async function EC(){if(TS)return;let e=await fetch(Y+`fields/koppen.png`),t=await createImageBitmap(await e.blob()),n=document.createElement(`canvas`);n.width=3600,n.height=1800;let r=n.getContext(`2d`,{willReadFrequently:!0});r.drawImage(t,0,0);let i=r.getImageData(0,0,3600,1800),a=i.data,o=new Uint8Array(648e4);for(let e=0;e<o.length;e++)o[e]=a[e*4];wS=o;let s=o;for(let e=0;e<4;e++){let e=s.slice();for(let t=3600;t<s.length-3600;t++)s[t]===32&&(e[t]=Math.min(s[t-1],s[t+1],s[t-3600],s[t+3600]));s=e}let c=iy.map(e=>{let t=ry.find(t=>t[2].includes(e));return t?sv([[0,t[1]]],0):null});for(let e=0;e<s.length;e++){let t=c[s[e]];a[e*4+3]=t?255:0,t&&(a[e*4]=t[0],a[e*4+1]=t[1],a[e*4+2]=t[2])}r.putImageData(i,0,0),TS=n}var ew=[`terrain`,`bathymetry`],tw=``,nw=``,rw=0,iw=(e,t,n)=>{let r=sS.data[t]?.[n],i=cS.data[t]?.[n],a=nS.find(e=>e.iso===t);return e===`pop`?r:e===`gdp`?i:xS[e]?xS[e].data[t]?.[sS.years[n]-xS[e].y0]??null:e===`density`?r&&a?r/a.km2:null:r&&i?i/r:null};function aw(e){let t=e&&e.w<42&&e.x>-23&&e.x+e.w<35.5&&e.y>34&&e.y+e.h<62,n=[...X.on].find(e=>[`choropleth`,`climate`,`zones`,`category`,`basins`].includes(Q(e).impl.adapter)),r=n&&Q(n).impl.adapter,i=t?`_eu`:``;return{countries:uS[`countries`+i],borders:uS[`borders`+i],rivers:uS[`rivers`+i],lakes:uS[`lakes`+i],disputed:uS.disputed,ice:uS.ice,image:$(`climate`)?TS:r===`category`?cw[n]?.img??null:null,zones:$(`timezones`)&&ES?ES.map(e=>({f:e,c:ay(e.p.z)})):r===`basins`&&lw?lw.map(e=>({f:e,c:r2[e.p.c]})):null,dark:!n&&!$(`relief_classes`)&&(X.look===`sat`||$(`population_density`)),fill:ow,highlight:sw?.a??null,show:{borders:$(`borders`)?fS(`borders`):0,rivers:$(`rivers`)?fS(`rivers`):0,lakes:$(`lakes`)?fS(`lakes`):0,fill:n?fS(n):0}}}var ow=null,sw=null,cw={},lw=null,uw={},dw={},fw=null,pw=null,mw=[],hw=``,gw=null,_w=null,vw=(e,t)=>(e in uw||(uw[e]=null,O(Y+t).then(t=>{uw[e]=t,Tw()}).catch(()=>{delete uw[e],oC(`Az adat betöltése nem sikerült. Próbáld újra bekapcsolni a réteget.`)})),uw[e]);async function yw(e){let t=Q(e).impl,n=dS(Q(e)),r=n.grid,i=await createImageBitmap(await(await fetch(Y+n.file)).blob()),a=document.createElement(`canvas`);a.width=r.nx,a.height=r.ny;let o=a.getContext(`2d`,{willReadFrequently:!0});o.drawImage(i,0,0);let s=o.getImageData(0,0,r.nx,r.ny),c=new Uint8Array(r.nx*r.ny);for(let e=0;e<c.length;e++){c[e]=s.data[e*4];let n=n2[t.cat][c[e]],r=n?sv([[0,n[0]]],0):[0,0,0];s.data.set([...r,n?255:0],e*4)}o.putImageData(s,0,0),cw[e]={img:a,a:c},Tw()}var bw=e=>sv([[0,e]],0).map(e=>e/255);function xw(e,t){let n=[],r=(e,t,r)=>{for(let i=0;i+3<e.length;i+=2)n.push([e[i],e[i+1],e[i+2],e[i+3],...t,r])};if(e===`railroads`)for(let[e,n]of t)r(n,bw(e<=4?`#ffb36b`:`#d98a4a`),e<=4?1.3:.9);else if(e===`roads`)for(let[e,n]of t)r(n,bw(e<=4?`#ffe08a`:`#e8b95c`),e<=4?1.4:1);else if(e===`lanes_main`)for(let[e,n]of t)r(n,bw(e>25?`#ffd873`:`#8fe3ff`),.9+2.6*Math.sqrt(e/80));else if(e===`fronts`)for(let[e,n]of t.fronts)r(n.flat(),bw(i2[e][0]),e===`TROF`?1.4:2.6);else if(e===`platemotion`)for(let[e,r,i,a,o]of t){let t=Math.hypot(i,a);if(t<.15)continue;let s=Math.max(.25,Math.cos(r*Math.PI/180)),c=(t,n)=>[e+t*.95/s,r+n*.95],l=c(i,a),u=Math.atan2(a,i),d=bw(o===`Csendes-óceáni`?`#ffb86b`:`#fff3c9`),f=c(i-t*.32*Math.cos(u-.5),a-t*.32*Math.sin(u-.5)),p=c(i-t*.32*Math.cos(u+.5),a-t*.32*Math.sin(u+.5));n.push([e,r,l[0],l[1],...d,1.7],[l[0],l[1],f[0],f[1],...d,1.7],[l[0],l[1],p[0],p[1],...d,1.7])}return n}var Sw=new Map;async function Cw(e){let t=e.impl,n=dS(e),r=t.axis;if(t.calc){let e=X.idx.month,n=t.calc===`tide`?``:`${t.calc}|${t.calc===`uv`?e:t.calc===`aurora`?X.idx.kp:``}`,r=Sw.get(n),i;if(r)return r;if(t.calc===`uv`)i=h9(e);else if(t.calc===`aurora`)i=p9(X.idx.kp);else if(t.calc===`tide`)return _9(m5(hC()),s5(hC()));else{let e=eS.gpcp,t=eS.gfs2006;i=v9(Z.dem,await C(Y,e.year,e.grid),await C(Y,t.fields.veg,t.grid))}return Sw.set(n,i),i}if(n.frames&&t.var in n.frames)return C(Y,n.frames[t.var][t.frame??X.idx[r]],n.grid);if(t.var===`year`)return C(Y,n.year,n.grid);if(n.fields)return C(Y,n.fields[t.var],n.grid);let i=mC(r),a=n.grid;if(t.var===`speed`){let[e,t]=await Promise.all([C(Y,i.u,a),C(Y,i.v,a)]);return{grid:a,data:Float32Array.from(e.data,(e,n)=>Math.hypot(e,t.data[n]))}}return C(Y,i[t.var],a)}function ww(e){let t=dS(e),n=t.grid,r=e.impl.axis,i=e=>C(Y,t.frames?t.frames[e][X.idx[r]]:t.fields?t.fields[e]:mC(r)[e],n);return Promise.all([i(`u`),i(`v`)])}async function Tw(){let e=++rw;Z.common.uShow.value.set(...ew.map(e=>+!!$(e))),Z.shared.uClasses.value=+!!$(`relief_classes`),Z.setLook(X.look===`sat`),Z.dirty=!0;let t=[...X.on].find(e=>Q(e).impl.adapter===`choropleth`),n=t?`${t}|${X.idx.year}|${!!xS[Q(t).impl.stat]}`:``;if(t&&Q(t).impl.dataset.startsWith(`i_`)&&!xS[Q(t).impl.stat]&&TC(Q(t).impl.stat).then(()=>Tw()),$(`climate`)&&!TS&&EC().then(()=>Tw()),$(`timezones`)&&!ES&&O(Y+`vector/timezones.json`).then(e=>{ES=y(e),Tw()}),Z.setSun($(`daynight`)?s5(hC()):null),yS.mesh.visible=$(`active_fire`)&&!!SS,$(`active_fire`)&&(yS.u.uOp.value=fS(`active_fire`),SS||O(Y+eS.fires_2018.file).then(e=>{SS=e,yS.set(SS.map(e=>{let t=Math.min(1,Math.log10(1+e[2])/2.6);return[e[0],e[1],1,.34+.4*t,.06+.3*t*t,7+9*t]})),Tw()}).catch(()=>oC(`A tűzadat nem töltődött be.`))),vS.mesh.visible=$(`volcanoes`)&&!!CS,$(`volcanoes`)&&(CS||O(Y+`vector/volcanoes.json`).then(e=>{CS=e,vS.set(CS.map(e=>{let t=e[5]!=null&&e[5]>=1900?[1,.28,.2]:[1,.66,.35];return[e[1],e[2],...t,e[5]!=null&&e[5]>=1900?7:5]})),Tw()}).catch(()=>oC(`A vulkánok adata nem töltődött be.`)),vS.u.uOp.value=fS(`volcanoes`)),n!==tw&&(tw=n,ow=null,t&&([`pop`,`gdp`,`density`,`gdppc`].includes(Q(t).impl.stat)||xS[Q(t).impl.stat]))){ow=new Map;let e=Q(t).impl.stat,n=xv[e];for(let t of nS){let r=iw(e,t.iso,X.idx.year);r!=null&&ow.set(t.a,n.c[Sv(n.b,r)])}}let r=JSON.stringify([n,sw?.a,aw().show,aw().dark,$(`climate`)&&!!TS,$(`timezones`)&&!!ES,[...X.on].filter(e=>[`category`,`basins`].includes(Q(e).impl.adapter)).map(e=>e+!!cw[e]+!!lw)]);r!==nw&&(nw=r,Z.drapeData=aw(),Z.redrawAll());for(let e of[`population_total`,`gdp_total`]){let t=Q(e).impl;eC[e]??=new w2(Z,t.tint);let n=eC[e];n.disc.visible=$(e)&&!X.columns,n.col.visible=$(e)&&X.columns,n.u.uOp.value=fS(e),$(e)&&n.set(nS.map(e=>[e.x,e.y,(iw(t.stat,e.iso,X.idx.year)??0)/t.max]))}for(let e of X.on)Q(e).impl.adapter===`category`&&!cw[e]&&yw(e).catch(()=>oC(`A réteg adata nem töltődött be.`));if($(`watersheds`)&&!lw){let e=vw(`basins`,`vector/basins.json`);e&&(lw=y(e),queueMicrotask(()=>void Tw()))}for(let e of E9)if(e.impl.adapter===`segs`){let t=e.impl.lines;if($(e.id)){let n=vw(t,`vector/${t}.json`);if(n&&!dw[t]){let e=xw(t,n);dw[t]=new S2(Z,e.length,1,{order:3}),dw[t].set(e)}dw[t]&&(dw[t].u.uOp.value=fS(e.id))}dw[t]&&(dw[t].mesh.visible=$(e.id))}if($(`ports`)){let e=vw(`ports`,`vector/ports.json`);e&&!fw&&(fw=new C2(Z,!1)).set(e.map(e=>[e[1],e[2],.45,.9,1,e[3]<=4?7:4.5])),fw&&(fw.u.uOp.value=fS(`ports`))}fw&&(fw.mesh.visible=$(`ports`)),gw&&(gw.mesh.visible=$(`shipping_routes`)),hS.mesh.visible=$(`plate_bounds`),hS.u.uOp.value=$(`plate_bounds`)?fS(`plate_bounds`):1,_S.mesh.visible=$(`earthquakes`),$(`earthquakes`)&&(_S.u.uOp.value=fS(`earthquakes`),_S.set(eT().map(e=>{let[t,n,r]=sv([[0,wv.find(t=>e[4]<t[0])[1]]],0);return[e[2],e[3],t/255,n/255,r/255,4+2.1*Math.max(0,e[5]-2)**1.45]}))),vC(),uE(),sT(),uT(),function(){let e=pC().filter(e=>e!==`year`&&e!==`sun`&&!lC(e)).map(e=>e===`quakes`?uC(e).start.slice(0,10):mC(e).valid_time.slice(0,13)),t=pC().filter(e=>e!==`year`&&e!==`sun`&&!lC(e)).join();new Set(e).size>1&&t!==tT&&oC(`Eltérő időpontú rétegek látszanak együtt. Közvetlenül ne vesd össze őket.`),tT=t}(),dE(),pE();try{if($(`population_density`)&&!Z.pop){let e=eS.gpw_2015;Z.setPop(await C(Y,e.file,e.grid))}Z.showPop($(`population_density`));for(let t of E9)if(t.impl.adapter===`particles`){let n=t.id;if(!$(n)){mS[n]&&(mS[n].visible=!1);continue}mS[n]??=new T2(Z,T9?1100:3400,t.impl.vref,{width:1.1}),mS[n].visible=!0;let[r,i]=await ww(t);if(e!==rw)return;tC[n]?.[0]!==r&&(mS[n].clear(),tC[n]=[r,i]),mS[n].u=r,mS[n].v=i,mS[n].s.u.uOp.value=fS(n)}let t=[...X.on].find(e=>Q(e).impl.adapter===`raster`);if(!t)nC=null,rC=``,Z.setField(null),Ew(null,4);else{let n=Q(t),r=n.impl,i=await Cw(n);if(e!==rw)return;nC=i,rC=t,Z.setField(i,av[r.ramp],fS(t),r.mask??0),Ew(r.iso?i:null,r.iso??4),uT()}}catch(t){if(console.error(t),e!==rw)return;oC(`Az adat betöltése nem sikerült. Ellenőrizd a kapcsolatot, majd kapcsold ki és be a réteget.`),Z.setField(null),nC=null}}function Ew(e,t){if(pw&&(pw.mesh.visible=!!e),!e){mw.length&&(mw=[],pE()),hw=``;return}let n=`${X.idx.month}|${X.idx.gfs}|${rC}`;if(n===hw)return;hw=n;let r=function(e,t){let{nx:n,ny:r,lon0:i,lat0:a,dlon:o,dlat:s}=e.grid,c=e.data,l=[];for(let e=0;e<r-1;e++)for(let r=0;r<n;r++){let u=(r+1)%n,d=c[e*n+r],f=c[e*n+u],p=c[(e+1)*n+u],m=c[(e+1)*n+r],h=Math.min(d,f,p,m),g=Math.max(d,f,p,m);if(Number.isNaN(h+g))continue;let _=i+r*o,v=a+e*s;for(let e=Math.ceil(h/t)*t;e<=g;e+=t){let t=[],n=(t,n)=>(e-t)/(n-t),r=(t,n)=>t<e!=n<e;r(d,f)&&t.push([_+n(d,f)*o,v]),r(f,p)&&t.push([_+o,v+n(f,p)*s]),r(m,p)&&t.push([_+n(m,p)*o,v+s]),r(d,m)&&t.push([_,v+n(d,m)*s]);for(let n=0;n+1<t.length;n+=2)l.push([...t[n],...t[n+1],e])}}return l}(e,t).filter(e=>Math.abs(e[1])<85);pw??=new S2(Z,6e4,1,{order:3}),pw.mesh.visible=!0,pw.set(r.map(e=>[e[0],e[1],e[2],e[3],.1,.16,.24,e[4]===1012?1.5:.95])),mw=function(e,t,n){let{nx:r,ny:i,lon0:a,lat0:o,dlon:s,dlat:c}=e.grid,l=e.data,u=[];for(let e=4;e<i-4;e++){let d=o+e*c;if(Math.abs(d)>72)continue;let f=Math.min(r>>2,Math.round(t/Math.cos(d*Math.PI/180)));for(let o=0;o<r;o++){let c=l[e*r+o],p=!0,m=!0,h=-1e9,g=1e9;for(let n=Math.max(0,e-t);n<=Math.min(i-1,e+t)&&(p||m);n++)for(let t=-f;t<=f;t++){let i=l[n*r+(o+t+r)%r];if((i>c||i===c&&(n<e||n===e&&t<0))&&(p=!1),(i<c||i===c&&(n<e||n===e&&t<0))&&(m=!1),!p&&!m)break;h=Math.max(h,i),g=Math.min(g,i)}p&&c-g>n&&u.push([a+o*s,d,c,1]),m&&h-c>n&&u.push([a+o*s,d,c,-1])}}return u}(e,12,3),pE()}var eT=()=>{let e=dC(),t=X.idx.quakes;return t>=e.length?iS:iS.filter(n=>n[1]>=e[t]&&n[1]<e[t]+864e5)},tT=``,nT=[[`Csillagászat`,[`csillagászat`]],[`Domborzat`,[`domborzat`]],[`Kőzetburok`,[`kőzetburok`]],[`Légkör`,[`légkör`]],[`Vízburok`,[`vízburok`]],[`Talaj és élővilág`,[`talaj`,`élővilág`]],[`Társadalom és gazdaság`,[`társadalom`,`gazdaság`]],[`Közlekedés`,[`közlekedés`]]],rT=new Set([`Csillagászat`,`Domborzat`,`Légkör`,`Társadalom és gazdaság`,`Kőzetburok`]),iT=new Set,aT=``,oT=e=>{let t=dS(e),n=t&&k(t)===`STALE`,r=e.impl.status;return G(`span`,{class:`st `+(n?`STALE`:r)},n?`Elavult`:D[r])};function sT(){let e=q(`#left`),t=e.scrollTop,n=document.activeElement?.id,r=[];r.push(G(`input`,{class:`field`,id:`q`,type:`search`,placeholder:`Réteg vagy hely keresése`,"aria-label":`Réteg vagy hely keresése`,style:`width:100%;margin-bottom:8px`,value:aT,oninput:e=>{aT=e.target.value,sT()}}));let i=e=>e.toLowerCase().normalize(`NFD`).replace(/[\u0300-\u036f]/g,``),a=i(aT.trim());if(a.length>1){let e=hT.filter(e=>e.k!==`ország`&&i(e.n).includes(a)).sort((e,t)=>i(e.n).indexOf(a)-i(t.n).indexOf(a)).slice(0,7);e.length&&r.push(G(`div`,{style:`display:grid;margin-bottom:4px`},...e.map(e=>G(`button`,{class:`more`,type:`button`,onclick:()=>{Z.goto(e.p[0],e.p[1],e.r?Math.max(.09,Math.min(3,e.r/420)):.2,42,0),sE(e.p,e)}},`${e.n} (${(xT[e.k]??e.k).split(`,`)[0].toLowerCase()})`))));let t=[...nS.filter(e=>i(e.hu).includes(a)).slice(0,4).map(e=>[e.hu,e.x,e.y,e.km2>2e6?1.4:e.km2>3e5?.6:.26]),...tS.filter(t=>i(t[0]).startsWith(a)&&!e.some(e=>e.n===t[0])).slice(0,5).map(e=>[e[0],e[1],e[2],.18])];t.length&&r.push(G(`div`,{style:`display:grid;margin-bottom:8px`},...t.map(([e,t,n,r])=>G(`button`,{class:`more`,type:`button`,onclick:()=>{Z.goto(t,n,r,42,0),sE([t,n])}},`${e}: ugrás a térképen`))))}for(let[e,t]of nT){let n=E9.filter(e=>t.includes(e.group)),o=a?n.filter(e=>i(e.name).includes(a)):n;if(!o.length)continue;let s=o.filter(pS),c=o.filter(e=>!pS(e)),l=!!a||iT.has(e),u=e=>G(`label`,{class:`lay`+(pS(e)?``:` off`),title:e.impl.reason??``},G(`input`,{type:`checkbox`,id:`l-`+e.id,checked:$(e.id),disabled:!pS(e),onchange:()=>wC(e.id)}),G(`span`,{},e.name),oT(e)),d=G(`details`,{open:!!a||rT.has(e)},G(`summary`,{},e,G(`small`,{},`${n.filter(pS).length} / ${n.length} működik`)),...s.map(u),...l?c.map(u):[],!a&&c.length>0&&G(`button`,{class:`more`,type:`button`,onclick:()=>{iT.has(e)?iT.delete(e):iT.add(e),sT()}},l?`Tervezett rétegek elrejtése`:`Még ${c.length} tervezett vagy blokkolt réteg`));d.addEventListener(`toggle`,()=>{d.open?rT.add(e):rT.delete(e)}),r.push(d)}if(e.replaceChildren(...r),e.scrollTop=t,n){let t=document.getElementById(n);t&&e.contains(t)&&(t.focus(),n===`q`&&t.setSelectionRange(aT.length,aT.length))}}var cT=(e,t)=>[G(`div`,{class:`bar`,style:`background:`+lv(e)}),G(`div`,{class:`ticks`},...[0,.25,.5,.75,1].map(n=>G(`span`,{},M(Math.round(e[0][0]+(e[e.length-1][0]-e[0][0])*n))+(n===1?` `+t:``))))],lT=e=>G(`div`,{class:`sw`},...e.flatMap(([e,t,n])=>[G(`i`,{class:n??``,style:`background:${e}`}),G(`span`,{},t)]));function uT(){let e=q(`#right`),t=e.scrollTop,n=document.activeElement?.id,r=[];X.lesson&&r.push(function(){let e=rD(),t=e.findIndex(e=>e.id===X.lesson),n=e[t],r=tD[X.lesson.split(`-`)[0]]?.[X.lesson],i=(t,n)=>e[t]&&G(`button`,{class:`more`,type:`button`,onclick:()=>void aD(e[t].id)},n);return G(`section`,{class:`lesson`},G(`p`,{class:`meta`},`${X.lesson.split(`-`)[0]}. évfolyam, ${n.n}. lecke`),G(`h2`,{},n.t),n.miss&&G(`p`,{class:`miss`},n.miss),n.space&&G(`button`,{class:`btn main`,type:`button`,onclick:()=>oD(n.space)},n.space===`belso`?`3D-modell megnyitása`:`Csillagászati modell`),n.figure&&G(`button`,{class:`btn main`,type:`button`,style:`margin:4px 0`,onclick:()=>CE(n.figure)},`Ábra megnyitása`),...r?r.t.map(e=>G(`details`,{},G(`summary`,{},e.k),G(`ul`,{class:`qs`},...e.q.map(e=>G(`li`,{},e))),G(`details`,{class:`ans`},G(`summary`,{},`Válasz mutatása`),G(`ul`,{},...e.p.map(e=>G(`li`,{},e)))))):[],r?.s&&G(`details`,{},G(`summary`,{},`Összefoglalás`),G(`p`,{style:`font-size:15px`},r.s)),G(`div`,{class:`lnav`},i(t-1,`Előző lecke`),i(t+1,`Következő lecke`),G(`button`,{class:`more`,type:`button`,onclick:()=>{X.lesson=``,xD(``),uT()}},`Lecke bezárása`)))}()),X.tasks&&r.push(G(`section`,{},G(`h2`,{},oS.find(e=>e.id===X.scene)?.name??`Feladatok`),G(`div`,{class:`tasks`},...[`Mit figyelsz meg?`,`Mi a jelenség oka?`,`Változtasd meg!`,`Mit nem bizonyít a térkép?`].map((e,t)=>X.tasks[t]?G(`div`,{},G(`b`,{},e),G(`p`,{},X.tasks[t])):null)),G(`button`,{class:`more`,type:`button`,onclick:()=>{X.tasks=null,uT()}},`Feladatok elrejtése`))),X.sel?r.push(function(e){let t=Z.height(...e),n=sw,r=[[`Helyzet`,`${pT(e[1],`É`,`D`)}, ${pT(e[0],`K`,`Ny`)}`]];if(($(`terrain`)||$(`bathymetry`))&&r.push([n||t>0?`Átlagos magasság`:`Átlagos mélység`,n||t>0?`${M(Math.round(t))} m`:`${M(Math.round(-t))} m`]),$(`population_density`)&&Z.pop){let t=10**T(Z.pop,...e)-1;r.push([`Népsűrűség a cellában`,`${M(Math.round(t))} fő/km²`])}let i=[];for(let t of bC())if(mS[t]?.u){let n=T(mS[t].u,...e),i=T(mS[t].v,...e),a=Math.hypot(n,i);r.push([Q(t).name,Number.isNaN(a)?`nincs adat`:`${M(a)} m/s (${M(Math.round(a*3.6))} km/h), ${aE(n,i)}`])}if(nC&&rC&&Q(rC).impl.var!==`speed`){let t=T(nC,...e);r.push([Q(rC).name,Number.isNaN(t)?`nincs adat`:`${M(t)} ${Q(rC).unit}`])}for(let t of X.on)if(cw[t]){let n=dS(Q(t)).grid,i=n2[Q(t).impl.cat][cw[t].a[Math.min(n.ny-1,Math.floor(90-e[1]))*n.nx+Math.floor(e[0]+180)%n.nx]];i&&r.push([Q(t).name,i[1]])}if($(`watersheds`)&&lw){let t=lw.find(t=>b(t,l(e[0]),e[1]));r.push([`Vízgyűjtő`,t?t.p.n:`nem szereplő vízgyűjtő`]),t&&r.push([`Számított területe`,`${M(t.p.km2,2)} km²`],[`Lefolyás`,t.p.e?`lefolyástalan medence`:`a tengerbe jut`])}if($(`plate_motion`)&&uw.platemotion){let t=null,n=900;for(let r of uw.platemotion){let i=g(e,[r[0],r[1]]);i<n&&(n=i,t=r)}t&&r.push([`Kőzetlemez`,t[4]?`${t[4]}-lemez`:`kisebb lemez`],[`Mozgása`,`${dT(Math.round(Math.hypot(t[2],t[3])*10)/10)} cm/év, ${aE(-t[2],-t[3]).replace(/i$/,``)} felé`])}if($(`ports`)&&uw.ports){let t=Z.screen(Z.world(...e)),n=null,i=14;if(t)for(let e of uw.ports){let r=Z.screen(Z.world(e[1],e[2]));if(r){let a=Math.hypot(r[0]-t[0],r[1]-t[1]);a<i&&(i=a,n=e)}}n&&r.push([`Kikötő`,n[0]])}if($(`tide`)&&r.push([`A Hold távolsága`,`${M(Math.round(m5(hC())[2]/1e3)*1e3,3)} km`]),n){let e=X.idx.year,t=[[`pop`,`Népesség`,`fő`],[`density`,`Népsűrűség`,`fő/km²`],[`gdp`,`GDP`,`USD`],[`gdppc`,`GDP/fő`,`USD`]].filter(([e])=>X.on.has({pop:`population_total`,density:`pop_country_density`,gdp:`gdp_total`,gdppc:`gdp_pc`}[e]));for(let[a,o,s]of t){let t=iw(a,n.iso,e);r.push([`${o}, ${sS.years[e]}`,t==null?`nincs adat`:`${M(t)} ${s}`]),i.push(oE(a,o,n,e))}}if($(`plate_bounds`)){let t=null,n=400;for(let r of aS){let i=g(e,[r[1],r[2]]);i<n&&(n=i,t=r)}t&&r.push([`Lemezhatár`,Tv[t[0]][1]],[`Relatív sebesség`,`${M(t[5]/10)} cm/év`],[`Távolsága`,`${M(Math.round(n))} km`])}if($(`climate`)&&wS){let t=iy[wS[Math.min(1799,Math.floor((90-e[1])*10))*3600+Math.min(3599,Math.floor((e[0]+180)*10))]];t&&r.push([`Éghajlat`,`${ry.find(e=>e[2].includes(t))[0].replace(/ \(.*/,``)} (${t})`])}if($(`timezones`)&&ES){let t=ES.find(t=>b(t,l(e[0]),e[1]));if(t){let e=new Date(($(`daynight`)?hC():new Date).getTime()+t.p.z*36e5);r.push([`Időzóna`,`UTC${t.p.z>=0?`+`:`−`}${dT(Math.abs(t.p.z))} óra`],[`Zónaidő`,e.toISOString().slice(11,16)])}}if($(`daynight`)||$(`timezones`)){let t=new Date(($(`daynight`)?hC():new Date).getTime()+e[0]*24e4);r.push([`Helyi idő (4 perc fokonként)`,t.toISOString().slice(11,16)])}if($(`daynight`)){let[t,n]=s5(hC()),i=Math.PI/180,a=Math.asin(Math.sin(e[1]*i)*Math.sin(n*i)+Math.cos(e[1]*i)*Math.cos(n*i)*Math.cos((e[0]-t)*i))/i;r.push([`A Nap magassága`,`${Math.round(a)}°`])}if($(`volcanoes`)&&CS){let t=Z.screen(Z.world(...e)),n=null,i=16;if(t)for(let e of CS){let r=Z.screen(Z.world(e[1],e[2]));if(r){let a=Math.hypot(r[0]-t[0],r[1]-t[1]);a<i&&(i=a,n=e)}}n&&r.push([`Vulkán`,n[0]],[`Magassága`,`${M(n[3])} m`],[`Utolsó kitörés`,n[5]==null?`nem ismert`:n[5]<0?`Kr. e. ${-n[5]}`:`${n[5]}`])}if(n)for(let e of X.on){let t=Q(e).impl;if(t.legend!==`stat`||!xS[t.stat])continue;let a=iw(t.stat,n.iso,X.idx.year);r.push([`${Q(e).name}, ${sS.years[X.idx.year]}`,a==null?`nincs adat`:`${dT(a)} ${Q(e).unit}`]),i.push(oE(t.stat,Q(e).name,n,X.idx.year))}let a=function(e){if(!$(`earthquakes`))return null;let t=Z.screen(Z.world(...e));if(!t)return null;let n=null,r=18;for(let e of eT()){let i=Z.screen(Z.world(e[2],e[3]));if(i){let a=Math.hypot(i[0]-t[0],i[1]-t[1]);a<r&&(r=a,n=e)}}return n}(e);a&&r.push([`Földrengés`,`M ${a[5].toFixed(1).replace(`.`,`,`)}, ${M(a[4])} km mélyen`],[`Ideje`,te(new Date(a[1]).toISOString())]);let o=function(e){let t=wT(e),n=yT&&!t.includes(yT)?yT:yT??t[0],r=sw&&hT.find(e=>e.k===`ország`&&e.a===sw.a),i=n??(r||null);if(!i)return[];let a=t.filter(e=>e!==i);r&&r!==i&&a.push(r);let o=i.r>=60&&![`tenger`,`nemzeti park`].includes(i.k)||i.k===`tenger`&&i.r<=900||[`hegycsúcs`,`vulkán`].includes(i.k)&&i.n!==`Badacsony`;return[G(`div`,{class:`plc`},G(`p`,{class:`meta`},`${xT[i.k]??i.k}, ${i.d}`),G(`h2`,{},i.n),G(`p`,{},i.x),i.f&&G(`dl`,{class:`kv`},...i.f.flatMap(([e,t])=>[G(`dt`,{},e),G(`dd`,{},t)])),...TT(i).map(e=>G(`button`,{type:`button`,class:`btn main`,style:`margin:6px 4px 0 0`,onclick:()=>eE(e)},`★ ${e.c}, 3D`)),o&&!TT(i).length&&G(`button`,{type:`button`,class:`btn main`,id:`p-3d`,style:`margin:6px 4px 0 0`,onclick:()=>tE({t:i.n,sub:`${xT[i.k]}, ${i.d}`,x:i.x,p:i.p,km:Math.round(Math.max(320,Math.min(9e3,i.r*2.5))/10)*10})},`3D-modell`),i.o?.length?G(`p`,{class:`meta`,style:`margin-top:8px`},`Lecke, ahol szerepel: `,...i.o.flatMap((e,t)=>{let n=eD.flatMap(e=>e.l).find(t=>t.id===e);return n?[t?`, `:``,G(`button`,{type:`button`,class:`lnk`,onclick:()=>void aD(e)},n.t)]:[]})):null,a.length?G(`p`,{class:`meta`,style:`margin-top:6px`},`Itt van még: `,...a.flatMap((e,t)=>[t?`, `:``,G(`button`,{type:`button`,class:`lnk`,onclick:()=>{yT=e,uT(),pE()}},e.n)])):null)]}(e);return G(`section`,{},...o,G(`header`,{style:`display:flex;justify-content:space-between;gap:8px`},G(o.length?`h3`:`h2`,{},n?.hu??(t>0?`Szárazföld`:`Tenger`)),G(`button`,{class:`btn`,style:`min-height:32px;min-width:32px`,type:`button`,"aria-label":`Kijelölés törlése`,onclick:()=>sE(null)},e4(`close`))),G(`dl`,{class:`kv`},...r.flatMap(([e,t])=>[G(`dt`,{},e),G(`dd`,{},t)])),...i)}(X.sel)):r.push(G(`section`,{},G(`h2`,{},`Kijelölt hely`),G(`p`,{class:`meta`,style:`margin-top:6px`},`Kattints egy hegységre, folyóra, tóra vagy városra: megkapod a legfontosabb tudnivalókat.`)));let i=E9.filter(e=>$(e.id)).sort((e,t)=>fT(e)-fT(t));r.push(G(`section`,{},G(`h2`,{},`Aktív rétegek`),...i.map(e=>{let t=dS(e);return G(`div`,{class:`card`},G(`header`,{},G(`b`,{},e.name),oT(e)),...function(e){let t=e.impl;if(t.ramp)return cT(av[t.ramp],e.unit);switch(t.legend){case`land`:return $(`relief_classes`)||X.look===`sat`?[]:cT(uv.filter(e=>e[0]>=0),`m`);case`sea`:return $(`relief_classes`)||X.look===`sat`?[]:cT(dv,`m mély`);case`classes`:{let e=(e,t,n,r)=>e.map((i,a)=>[`rgb(${sv(t,n[a])})`,a<e.length-1?`${M(i)}–${M(e[a+1])} ${r}`:`${M(i)} ${r} felett`]);return[lT([...e(fv,uv,[80,330,720,1200,2200,3800,6500],`m`).reverse(),...e(pv,dv,[60,500,1500,3e3,4800,6800,9500],`m mélység`)])]}case`plates`:return[lT(Object.values(Tv).map(([e,t])=>[e,t,`ln`]))];case`quakes`:return[lT(wv.map(e=>[e[1],e[2],`dot`])),G(`p`,{},`A kör mérete a magnitúdót mutatja.`)];case`stat`:{let n=xv[t.stat];return[lT([...n.c.map((e,t)=>[e,t===0?`${dT(n.b[0])} alatt`:t===n.b.length?`${dT(n.b[t-1])} felett`:`${dT(n.b[t-1])}–${dT(n.b[t])}`]).reverse(),[`#8f9a9c`,`nincs adat`]]),G(`p`,{},`Mértékegység: ${e.unit}`)]}case`climate`:return[lT(ry.map(e=>[e[1],e[0]]))];case`zones`:return[G(`p`,{},`A szomszédos zónák színe eltér. Kattints a térképre a zónaidőért.`)];case`volcano`:return[lT([[`#ff4733`,`1900 óta kitört`,`dot`],[`#ffa859`,`korábban működött`,`dot`]])];case`fires`:return[lT([[`#ff7a1f`,`gyengébb hősugárzás`,`dot`],[`#ffe98c`,`erősebb hősugárzás`,`dot`]])];case`category`:return[lT(Object.values(n2[t.cat]).map(([e,t])=>[e,t]))];case`basins`:return[G(`p`,{},`A szomszédos vízgyűjtők színe eltér. A lefolyástalan medencék is szerepelnek.`)];case`platemotion`:return[lT([[`#ffb86b`,`Csendes-óceáni-lemez`,`ln`],[`#fff3c9`,`A többi lemez`,`ln`]])];case`fronts`:return[lT([...Object.values(i2).map(([e,t])=>[e,t,`ln`])]),G(`p`,{},`M: magas, A: alacsony nyomású központ, hPa-ban.`)];case`rail`:return[lT([[`#ffb36b`,`Fővonal`,`ln`],[`#d98a4a`,`Egyéb jelentős vonal`,`ln`]])];case`road`:return[lT([[`#ffe08a`,`Legfontosabb főutak`,`ln`],[`#e8b95c`,`További főutak`,`ln`]])];case`ports`:return[lT([[`#73e6ff`,`Kikötő. Kattints rá a nevéért.`,`dot`]])];case`route`:return[lT([[`#ffd873`,`Sok útvonal közös szakasza`,`ln`],[`#8fe3ff`,`Kevesebb útvonal`,`ln`]]),G(`button`,{class:`btn main`,id:`b-route`,type:`button`,style:`margin:6px 0`,onclick:_E},X.tool===`route`?`Jelöld ki a két pontot`:`Útvonal tervezése`),_w&&G(`p`,{id:`route-out`},`A legrövidebb út: ${M(Math.round(_w.km/10)*10,4)} km (${M(Math.round(_w.km/1.852/10)*10,4)} tengeri mérföld). 16 csomóval kb. ${M(_w.km/29.6/24)} nap.`)];case`daynight`:return[lT([[`#ffd173`,`A napkelte és napnyugta vonala`,`ln`],[`#0a1020`,`Éjszaka`]])];case`density`:case`gdppc`:{let n=xv[t.legend];return[lT([...n.c.map((e,t)=>[e,t===0?`${M(n.b[0])} alatt`:t===n.b.length?`${M(n.b[t-1])} felett`:`${M(n.b[t-1])}–${M(n.b[t])}`]).reverse(),[`#8f9a9c`,`nincs adat`]]),G(`p`,{},e.unit)]}case`symbols`:return[X.columns?null:G(`div`,{class:`kv`},...t.ticks.flatMap(e=>[G(`dt`,{},G(`i`,{style:`display:block;width:${(Math.sqrt(e/t.max)*46).toFixed(0)}px;aspect-ratio:1;border-radius:50%;background:${t.tint};opacity:.85`})),G(`dd`,{style:`text-align:left;align-self:center`},`${M(e)} ${t.stat===`pop`?`fő`:`USD`}`)])),G(`p`,{},X.columns?`Az oszlop magassága arányos az értékkel. A pontos értékhez kattints az országra.`:`A kör területe arányos az értékkel.`),G(`button`,{class:`more`,type:`button`,onclick:()=>{X.columns=!X.columns,Tw()}},X.columns?`Megjelenítés körökkel`:`Megjelenítés oszlopokkal`)];case`particles`:return[G(`p`,{},`Gyorsabb mozgás és fényesebb csík: erősebb ${e.id===`ocean_currents`?`áramlás`:`szél`}. Mértékegység: ${e.unit.split(`;`)[0]}.`)];case`popgrid`:return[G(`div`,{class:`bar`,style:`background:`+lv(Cv.filter(e=>e[0]<=4.5))}),G(`div`,{class:`ticks`},...[`0`,`10`,`100`,`1000`,`10 000 fő/km²`].map(e=>G(`span`,{},e)))];case`borders`:return[lT([[aw().dark?`#cfe3e6`:`#3a1730`,`Országhatár`,`ln`],[`repeating-linear-gradient(90deg,#8d2f6b 0 5px,transparent 5px 9px)`,`Vitatott szakasz`,`ln`]])];case`rivers`:return[lT([[`#2a7fae`,`Folyó`,`ln`]])]}return[]}(e),e.impl.note&&G(`p`,{},e.impl.note),![`dem`,`classes`,`places`,`popgrid`].includes(e.impl.adapter)&&G(`label`,{class:`op`},`Erősség`,G(`input`,{type:`range`,id:`o-`+e.id,min:`10`,max:`100`,value:String(fS(e.id)*100),"aria-label":`${e.name} erőssége`,oninput:t=>{X.op.set(e.id,t.target.value/100),Tw()}})),t&&G(`p`,{class:`meta`},G(`a`,{href:t.url,target:`_blank`,rel:`noopener`},t.provider),`, ${t.dataset_date??(t.steps?t.steps[0].valid_time.slice(0,10):t.start?.slice(0,10)??(e.impl.axis===`year`?sS.years[X.idx.year]:``))}. ${t.license}.`))}))),e.replaceChildren(...r),e.scrollTop=t,n?.startsWith(`o-`)&&document.getElementById(n)?.focus()}var dT=e=>new Intl.NumberFormat(`hu-HU`,{maximumFractionDigits:2}).format(e),fT=e=>e.impl.axis?0:[`dem`,`places`].includes(e.impl.adapter)?3:e.impl.adapter===`vector`?2:1,pT=(e,t,n)=>`${Math.abs(e).toFixed(2).replace(`.`,`,`)}° ${e>=0?t:n}`,mT=e=>{let t=uS.countries.find(t=>b(t,l(e[0]),e[1]));return t?rS.get(t.p.a)??null:null},hT=[],gT=[],_T=!1,vT=!1,yT=null,bT=(e,t)=>Z.screen(Z.world(e,t)),xT={hegység:`Hegység, hegyvidék`,hegycsúcs:`Hegycsúcs`,vulkán:`Vulkán`,táj:`Táj`,folyó:`Folyó`,tó:`Tó`,tenger:`Tenger, óceán`,város:`Város`,település:`Település`,ország:`Ország`,"sziget, félsziget":`Sziget, félsziget`,"szoros, csatorna":`Szoros, csatorna, vízi létesítmény`,"nemzeti park":`Nemzeti park`,világörökség:`Világörökség`,földrész:`Földrész`},ST=e=>e.k===`település`||e.k===`világörökség`||e.r>0&&e.r<=6||e.n===`Badacsony`||e.n===`Írott-kő`,CT=(e,t)=>ST(e)?t<.42:e.k===`város`?ST(e)?t<.42:t<2.2||!!tS.find(t=>t[0]===e.n&&t[5]<=1):!0;function wT(e){let t=bT(...e),n=Z.pose()[2];if(!t)return[];let r=[],i=[],a=[],o=!!uS.lakes?.some(t=>b(t,l(e[0]),e[1])),s=Z.height(...e),c=(e,t)=>e.k===`tó`&&(o||e.r<=40&&t<e.r*.4);for(let o of hT){if(o.k===`ország`)continue;if(o.l){let r=1e9,a=n>2.5?12:n>.8?7:2.5;for(let n of o.l)for(let i=0;i+3<n.length;i+=2){if(Math.abs(l(n[i])-l(e[0]))>a*2||Math.abs(n[i+1]-e[1])>a)continue;let o=bT(n[i],n[i+1]),s=bT(n[i+2],n[i+3]);if(!o||!s)continue;let c=s[0]-o[0],u=s[1]-o[1],d=Math.max(0,Math.min(1,((t[0]-o[0])*c+(t[1]-o[1])*u)/Math.max(1,c*c+u*u)));r=Math.min(r,Math.hypot(t[0]-o[0]-c*d,t[1]-o[1]-u*d))}r<9&&i.push([r,o]);continue}if(o.r===0||o.k===`folyó`||o.r<=5){if(!CT(o,n))continue;let e=bT(...o.p);if(e){let n=Math.hypot(e[0]-t[0],e[1]-t[1]);n<15&&r.push([n-(o.k===`város`?5:2),o])}continue}let u=g(e,o.p);if(u<=o.r){if([`tenger`,`tó`].includes(o.k)!==!sw&&o.k===`tenger`)continue;let e=bT(...o.p),t=bT(o.p[0],o.p[1]+(o.p[1]>0?-1:1)*Math.min(40,o.r/111));if(!c(o,u)&&e&&t&&Math.hypot(e[0]-t[0],e[1]-t[1])<7)continue;a.push([o.r*(.6+.4*u/o.r)*(c(o,u)?.001:/alföld|síkság|mélyföld/i.test(o.n)&&s>500||o.k===`hegység`&&o.r>100&&s<300?4:1),o])}}let u=e=>e.sort((e,t)=>e[0]-t[0]).map(e=>e[1]),d=u(a);return[...d[0]?.k===`tó`&&c(d[0],g(e,d[0].p))?[d.shift()]:[],...u([...r,...i]).slice(0,5),...d.slice(0,5)]}var TT=e=>gT.filter(t=>{let n=e.n.split(` (`)[0];return t.w.includes(n)||t.id===`talp`&&n===`Hawaii-szigetek`}),ET=e=>{let t=bT(...e);if(!t)return null;let n=null,r=20;for(let e of gT){let i=bT(...e.p);if(!i)continue;let a=Math.hypot(i[0]-t[0],i[1]-t[1]);a<r&&(r=a,n=e)}return n};function eE(e){tE({t:e.c,sub:e.g,x:e.x,p:e.p,km:e.km,lek:e,h:e.h})}function tE(e){Z.sleep=!0,q(`#time`).style.visibility=`hidden`,nE(),bS.showBlock(e,(e,t)=>Z.height(e,t),{map:()=>{bS.close(),Z.goto(e.p[0],e.p[1],Math.max(.16,Math.min(2.6,e.km/1500)),42,0),sE(e.p,hT.find(t=>t.n.split(` (`)[0]===e.t||!!e.lek&&e.lek.w.includes(t.n.split(` (`)[0])&&t.k!==`ország`)??null)},list:()=>{bS.close(),rE()},go:t=>{let n=gT.indexOf(e.lek);eE(gT[(n+t+gT.length)%gT.length])}}).catch(e=>{console.error(e),bS.close(),oC(`A 3D-s modell nem nyílt meg. Próbáld újra.`)})}var nE=()=>{let e=document.querySelector(`dialog`);e?.open&&e.close()};function rE(){_T=!0,pE(),sD(),yD(`Földrajzi legek 3D-ben`,G(`p`,{class:`meta`},`Válassz a listából, vagy zárd be, és kattints egy csillagra a térképen.`),...[...new Set(gT.map(e=>e.g))].map(e=>G(`section`,{},G(`h3`,{},e),G(`div`,{class:`legek`},...gT.filter(t=>t.g===e).map(e=>G(`button`,{type:`button`,onclick:()=>eE(e)},G(`small`,{},e.c),G(`b`,{},e.w),G(`span`,{},e.v)))))))}var iE=[`északi`,`északkeleti`,`keleti`,`délkeleti`,`déli`,`délnyugati`,`nyugati`,`északnyugati`],aE=(e,t)=>iE[Math.round((Math.atan2(-e,-t)*180/Math.PI+360)%360/45)%8];function oE(e,t,n,r){let i=sS.years.map((t,r)=>iw(e,n.iso,r)),a=Math.max(1e-9,...i.map(e=>e??0)),o=``,s=!1;i.forEach((e,t)=>{e==null?s=!1:(o+=`${s?`L`:`M`}${(t/(i.length-1)*280).toFixed(1)} ${(52-e/a*48).toFixed(1)}`,s=!0)});let c=r/(i.length-1)*280;return G(`div`,{style:`margin-top:8px`},G(`div`,{class:`ticks`},G(`span`,{},`${sS.years[0]}`),G(`span`,{},`${t}, legnagyobb: ${M(a)}`),G(`span`,{},`${sS.years[sS.years.length-1]}`)),K(`svg`,{viewBox:`0 0 280 54`,width:`100%`,role:`img`,"aria-label":`${n.hu}: ${t} idősora`},K(`path`,{d:o,fill:`none`,stroke:`#f1dca4`,"stroke-width":2}),K(`line`,{x1:c,x2:c,y1:0,y2:54,stroke:`#f2689f`,"stroke-width":2})))}function sE(e,t=null){yT=t,X.sel=e,sw=e?mT(e):null,Tw();let n=q(`#sect`)?.dataset.fig;e&&n&&SE.includes(n)&&CE(n)}var cE=``,lE=()=>{let e=Z.pose()[2];return Z.globe?e>1.4?25:e>.55?14:8:e>3?50:e>1.2?25:e>.5?14:8},uE=()=>{let e=q(`#mapwrap`).getBoundingClientRect(),t=q(`#sect`)??q(`#time`);Z.setPad(Math.max(0,e.bottom-t.getBoundingClientRect().top),document.body.classList.contains(`present`)&&innerWidth>860?340:0)};function dE(){let[e,t,,,n]=Z.pose(),r=q(`#notes`),i=Z.screen(Z.world(e,t,0)),a=Z.screen(Z.world(e+.5,t,0)),o=0;if(cE=``,i&&a){let n=g([e,t],[e+.5,t])/Math.max(.01,Math.hypot(a[0]-i[0],a[1]-i[1]));for(let e of[20,50,100,200,500,1e3,2e3,5e3])e/n<130&&(o=e/n,cE=`${M(e)} km a kép közepén`)}let s=bC()[0],c=s&&mS[s]?mS[s].ratio/3600:0,l=Z.el.clientWidth<830&&!document.body.classList.contains(`present`);r.style.top=l?`auto`:``,r.style.bottom=l?`${Math.max(0,q(`#mapwrap`).getBoundingClientRect().bottom-(q(`#sect`)??q(`#time`)).getBoundingClientRect().top)+8}px`:``,r.replaceChildren(G(`div`,{},G(`b`,{},$(`population_density`)?`A felszín magassága: népsűrűség, nem domborzat`:`Függőleges túlmagasítás: ${Z.exag}×`)),G(`div`,{},Z.globe?`Földgömb: nincs vetületi torzítás`:`Equal Earth vetület: területtartó, az alakok torzulnak`),G(`div`,{},G(`i`,{id:`scale`,style:`width:${o.toFixed(0)}px`}),cE),c>0?G(`div`,{},`Áramlási csíkok gyorsítása: 1 mp ≈ ${M(c>=10?Math.round(c):c)} óra`):``,Math.abs(n)>3?G(`div`,{},`A kép felső széle: ${iE[Math.round((-n%360+360)%360/45)%8].replace(/i$/,``)} felé`):``)}var fE=[];function pE(){let e=q(`#labels`),t=Z.pose()[2],n=Z.el.clientWidth,r=Z.el.clientHeight,i=[[0,0,330,88]],a=document.body.classList.contains(`present`)?1.35:1,o=0,s=(t,s,c,u,d=!1,f=!1)=>{let p=l(c),m=Z.win;if(p<m.x-1||p>m.x+m.w+1||u<m.y-1||u>m.y+m.h+1)return;let h=Z.screen(Z.world(c,u));if(!h||h[0]<4||h[0]>n-30||h[1]<10||h[1]>r-8)return;let g=s.length*7.2*a,_=d?[h[0]-g/2,h[1]-10,h[0]+g/2,h[1]+12]:[h[0]-6,h[1]-9*a,h[0]+10+g,h[1]+9*a];if(!f&&i.some(e=>_[0]<e[2]&&_[2]>e[0]&&_[1]<e[3]&&_[3]>e[1]))return;i.push(_);let v=fE[o]??(fE[o]=e.appendChild(G(`div`,{},G(`span`,{}))));o++,v.className=`lb `+t,v.style.display=``,v.style.transform=`translate(${h[0].toFixed(1)}px,${h[1].toFixed(1)}px)`,v.firstChild.textContent=s};X.sel&&s(`pin`,``,...X.sel,!1,!0),X.sec.forEach((e,t)=>s(`pin`,`AB`[t],...e,!1,!0));for(let[e,t,n,r]of mw)s(`hl `+(r>0?`hi`:`lo`),`${r>0?`M`:`A`} ${Math.round(n)}`,e,t,!0);if($(`fronts`)&&uw.fronts)for(let[e,n,r,i]of uw.fronts.centers)t<1.6&&s(`hl `+(e===`M`?`hi`:`lo`),`${e} ${i}`,n,r,!0);if($(`watersheds`)&&uw.basins)for(let e of[...uw.basins.features].sort((e,t)=>t.properties.km2-e.properties.km2)){if(o>60)break;e.properties.km2>(t>3?12e5:t>1.4?4e5:5e4)&&(e.c??=mE(e.geometry),s(`ctry`,e.properties.n,e.c[0],e.c[1],!0))}if(_T)for(let e of gT)(e.g===`A Föld legjei`||t<1.4)&&s(`star`,e.c,...e.p,!1,t<5&&!1);if(vT)for(let e of hT){if(o>130)break;if(e.k===`ország`)continue;let n=e.r>5&&bT(...e.p),r=n&&bT(e.p[0],e.p[1]+(e.p[1]>0?-1:1)*Math.min(40,e.r/111)),i=n&&r?Math.hypot(n[0]-r[0],n[1]-r[1]):0;(e.l?t<2.6&&(t<.6||(e.f?.length??0)>1):e.r>5?i>16&&i<420:CT(e,t)&&(t<1.1||e.k===`hegycsúcs`||e.k===`vulkán`))&&s(e.r>5?`area`:e.l?`riv`:e.k===`hegycsúcs`||e.k===`vulkán`?`peak`:`city`,e.n.split(` (`)[0],...e.p,e.r>5||!!e.l)}let c=t>3?26:t>.9?45:70,u=tS.find(e=>e[6]===`HUN`&&e[4]);if($(`capitals`)){u&&s(`cap`,u[0],u[1],u[2]);for(let e of tS){if(o>c)break;e[4]&&e!==u&&(t<1.2||e[5]<=(t>3?1:2)||e[3]>5e6)&&s(`cap`,e[0],e[1],e[2])}}if($(`borders`)&&t<2.6)for(let e of[...nS].sort((e,t)=>+(t.a===`HUN`)-(e.a===`HUN`)||e.r-t.r)){if(o>90)break;e.r<=(t>1.1?2:t>.5?4:9)&&s(`ctry`,e.hu,e.x,e.y,!0)}if($(`cities`))for(let e of tS){if(o>c*1.7)break;!e[4]&&(t<.16||e[5]<=(t>3?1:t>1?2:t>.45?4:t>.24?7:8))&&s(`city`,e[0],e[1],e[2])}for(let e=o;e<fE.length;e++)fE[e].style.display=`none`}var mE=e=>{let t=e.type===`Polygon`?[e.coordinates[0]]:e.coordinates.map(e=>e[0]),n=t[0];for(let e of t)e.length>n.length&&(n=e);let r=0,i=0,a=0;for(let e=0;e+1<n.length;e++){let t=n[e][0]*n[e+1][1]-n[e+1][0]*n[e][1];r+=t,i+=(n[e][0]+n[e+1][0])*t,a+=(n[e][1]+n[e+1][1])*t}return[i/(3*r),a/(3*r)]},hE=null;function gE(e,t){let{p:n,e:r}=function(){if(hE)return hE;let e=new Map,t=[],n=[],r=(r,i)=>{let a=`${r>=180?r-360:r},${i}`,o=e.get(a);return o??(o=t.length,e.set(a,o),t.push([r,i]),n.push([])),o};for(let[,e]of uw.sealanes)for(let i=0;i+3<e.length;i+=2){let a=r(e[i],e[i+1]),o=r(e[i+2],e[i+3]),s=g(t[a],t[o]);n[a].push([o,s]),n[o].push([a,s])}return hE={p:t,e:n}}(),i=e=>n.reduce((t,n,i)=>{let a=g(e,n);return r[i].length&&a<t[1]?[i,a]:t},[-1,1e9]),[a,o]=i(e),[s,c]=i(t);if(o>900||c>900)return null;let l=new Float64Array(n.length).fill(1e12),u=new Int32Array(n.length).fill(-1),d=[[0,a]];l[a]=0;let f=e=>{let t=d.push(e)-1;for(;t;){let e=t-1>>1;if(d[e][0]<=d[t][0])break;[d[t],d[e]]=[d[e],d[t]],t=e}},p=()=>{let e=d[0],t=d.pop();if(d.length){d[0]=t;let e=0;for(;;){let t=2*e+1;if(t>=d.length||(t+1<d.length&&d[t+1][0]<d[t][0]&&t++,d[e][0]<=d[t][0]))break;[d[e],d[t]]=[d[t],d[e]],e=t}}return e};for(;d.length;){let[e,t]=p();if(t===s)break;if(!(e>l[t]))for(let[n,i]of r[t])e+i<l[n]&&(l[n]=e+i,u[n]=t,f([e+i,n]))}if(l[s]>1e11)return null;let m=[t];for(let e=s;e>=0;e=u[e])m.push(n[e]);return m.push(e),{km:l[s]+o+c,path:m.reverse()}}function _E(){uw.sealanes||(uw.sealanes=void 0,delete uw.sealanes,vw(`sealanes`,`vector/sealanes.json`)),X.tool=X.tool===`route`?``:`route`,X.sec=[],_w=null,gw?.set([]),Z.dirty=!0,sD(),uT(),pE(),X.tool&&oC(`Jelöld ki az indulási és az érkezési pontot a tenger mellett.`)}async function vE(e,t){for(let e=0;e<100&&!uw.sealanes;e++)await new Promise(e=>setTimeout(e,100));if(!uw.sealanes){X.tool=``,sD();return}let n=gE(e,t);X.tool=``,n?((gw??=new S2(Z,3e3,1,{order:6})).set(n.path.slice(1).map((e,t)=>[...n.path[t],...e,1,.31,.64,3.2])),gw.mesh.visible=!0,_w={km:n.km},Z.dirty=!0):(X.sec=[],oC(`Ehhez a két ponthoz nincs közeli hajóút. Válassz tengerparti helyet.`)),sD(),uT(),pE()}function yE(){X.tool=X.tool===`section`?``:`section`,X.sec=[],q(`#sect`)?.remove(),gS.set([]),Z.dirty=!0,sD(),pE(),X.tool&&oC(`Jelöld ki a metszet két végpontját a térképen.`)}function bE(e,t){X.sec=[e,t],X.tool=``,sD();let n=function(e,t,n){let r=([e,t])=>[Math.cos(t*c)*Math.cos(e*c),Math.cos(t*c)*Math.sin(e*c),Math.sin(t*c)],i=r(e),a=r(t),o=g(e,t)/xr,s=Math.sin(o),l=[];for(let e=0;e<n;e++){let t=e/319,n=s<1e-9?1-t:Math.sin((1-t)*o)/s,r=s<1e-9?t:Math.sin(t*o)/s,[u,d,f]=[0,1,2].map(e=>n*i[e]+r*a[e]);l.push([Math.atan2(d,u)/c,Math.atan2(f,Math.hypot(u,d))/c])}return l}(e,t,320),r=g(e,t),i=n.map(e=>Z.height(...e));gS.set(n.slice(1).map((e,t)=>[...n[t],...e,.95,.41,.62,2.4])),Z.dirty=!0;let a=Math.min(0,...i),o=Math.max(100,...i),s=[100,200,500,1e3,2e3,5e3].find(e=>(o-a)/e<=5)??5e3,l=Math.floor(a/s)*s,u=Math.ceil(o/s)*s,d=e=>58+e/319*830,f=e=>14+(u-e)/(u-l)*130,p=i.map((e,t)=>`${t?`L`:`M`}${d(t).toFixed(1)} ${f(e).toFixed(1)}`).join(``),m=[];a<0&&m.push(K(`rect`,{x:58,y:f(0),width:830,height:f(l)-f(0),fill:`#2c7fa6`,opacity:.5})),m.push(K(`path`,{d:`${p}L${d(319)} ${f(l)}L58 ${f(l)}Z`,fill:`#8a6a4e`}),K(`path`,{d:p,fill:`none`,stroke:`#f1dca4`,"stroke-width":2}));for(let e=l;e<=u;e+=s)m.push(K(`line`,{x1:58,x2:888,y1:f(e),y2:f(e),stroke:`#eef4ef`,opacity:e===0?.6:.16}),K(`text`,{x:52,y:f(e)+4,"text-anchor":`end`},`${M(e)} m`));for(let e=0;e<=4;e++)m.push(K(`text`,{x:d(e/4*319),y:163,"text-anchor":e===0?`start`:e===4?`end`:`middle`},`${e===0?`A, `:``}${M(Math.round(r*e/4))} km${e===4?`, B`:``}`));let h=K(`line`,{y1:14,y2:144,stroke:`#f2689f`,"stroke-width":2,opacity:0}),_=G(`span`,{class:`meta`},`Hossza ${M(Math.round(r))} km. A rajz függőleges túlmagasítása kb. ${M(Math.round(130/(u-l)/(830/(r*1e3))))}×.`),v=K(`svg`,{viewBox:`0 0 900 170`,preserveAspectRatio:`none`,role:`img`,"aria-label":`Domborzati metszet, ${Math.round(r)} km, legmagasabb pont ${Math.round(Math.max(...i))} méter`},...m,h);v.addEventListener(`pointermove`,e=>{let t=v.getBoundingClientRect(),a=Math.max(0,Math.min(319,Math.round(((e.clientX-t.left)/t.width*900-58)/830*319)));h.setAttribute(`x1`,String(d(a))),h.setAttribute(`x2`,String(d(a))),h.setAttribute(`opacity`,`1`),_.textContent=`${M(Math.round(r*a/319))} km-nél ${M(Math.round(i[a]))} m`,X.sel=n[a],pE()}),q(`#sect`)?.remove(),q(`#mapwrap`).append(G(`div`,{id:`sect`},G(`header`,{},G(`h2`,{},`Domborzati metszet`),_,G(`button`,{class:`btn`,type:`button`,"aria-label":`Metszet bezárása`,onclick:xE},e4(`close`))),v)),q(`#sect`).style.setProperty(`--tb`,`${q(`#time`).offsetHeight+20}px`),uE(),pE()}function xE(){X.sec=[],X.sel=null,gS.set([]),Z.dirty=!0,q(`#sect`)?.remove(),uE(),pE()}var SE=[`profil`,`korfa`,`energia`];function CE(e){if(e===`interior`){oD(`belso`);return}SE.includes(e)?(X.sec=[],gS.set([]),q(`#sect`)?.dataset.fig!==e&&q(`#sect`)?.remove()):xE();let t=[],n=(e,n,r,i={})=>t.push(K(`text`,{x:e,y:n,...i},r)),r=``,i=``;if(e===`atmo`){r=`A légkör szerkezete`,i=`Hőmérséklet a magasság szerint, 1976-os szabványlégkör. Az ózonréteg a sztratoszféra része, az ionoszféra több réteget átfed.`;let e=e=>224-e/105*210,a=e=>330+(e+100)/130*300;[[`Troposzféra`,0,11,`#2f6f9c`,`időjárás, repülés`],[`Sztratoszféra`,11,47,`#28507f`,`ózonréteg kb. 15–35 km`],[`Mezoszféra`,47,85,`#1f3764`,`meteorok felizzása`],[`Termoszféra`,85,105,`#182646`,`kb. 600 km-ig, sarki fény. Fölötte az exoszféra`]].forEach(([r,i,a,o,s])=>{t.push(K(`rect`,{x:60,y:e(a),width:828,height:e(i)-e(a),fill:o})),n(72,(e(i)+e(a))/2+5,r,{style:`fill:#fff;font-size:16px;font-weight:650`}),n(655,(e(i)+e(a))/2+5,s,{style:`fill:#dbe9ee`})});let o=[[0,15,-6.5],[11,-56.5,0],[20,-56.5,1],[32,-44.5,2.8],[47,-2.5,0],[51,-2.5,-2.8],[71,-58.5,-2],[84.85,-86.2,0]],s=``;for(let t=0;t<o.length;t++)s+=`${t?`L`:`M`}${a(o[t][1]).toFixed(1)} ${e(o[t][0]).toFixed(1)}`;t.push(K(`path`,{d:s,fill:`none`,stroke:`#ffd873`,"stroke-width":3}));for(let t of[0,20,40,60,80,100])n(52,e(t)+4,`${t} km`,{"text-anchor":`end`});for(let e of[-80,-40,0])t.push(K(`line`,{x1:a(e),x2:a(e),y1:14,y2:224,stroke:`#fff`,opacity:.18})),n(a(e),242,`${e} °C`,{"text-anchor":`middle`});[[`tropopauza`,11],[`sztratopauza`,47],[`mezopauza`,85]].forEach(([r,i])=>{t.push(K(`line`,{x1:60,x2:888,y1:e(i),y2:e(i),stroke:`#fff`,opacity:.55,"stroke-dasharray":`5 4`})),n(200,e(i)-4,`${r}, kb. ${i} km`,{style:`fill:#fff`})})}else{TE(e);return}wE(e,r,i,900,250,t)}function wE(e,t,n,r,i,a,o=[]){q(`#sect`)?.remove(),q(`#mapwrap`).append(G(`div`,{id:`sect`},G(`header`,{},G(`h2`,{},t),G(`span`,{class:`meta`},n),G(`button`,{class:`btn`,type:`button`,"aria-label":`Ábra bezárása`,onclick:xE},e4(`close`))),...o,K(`svg`,{viewBox:`0 0 ${r} ${i}`,role:`img`,"aria-label":`${t}. ${n}`,style:`height:auto;max-height:38vh`},...a))),q(`#sect`).dataset.fig=e,q(`#sect`).style.setProperty(`--tb`,`${q(`#time`).offsetHeight+20}px`),uE(),pE()}async function TE(e){let t=Math.max(500,Math.min(900,q(`#mapwrap`).clientWidth-50)),n=240,r=(e,t,n)=>{let r=[];for(let i=e;i<=t+1e-9;i+=n)r.push(i);return r},i=e=>`${e} km`,a=()=>oC(`Az ábra adata nem töltődött be. Próbáld újra.`);try{if(e===`suruseg`){let a=r(0,40,.5),o=C9(t,n,{lo:0,hi:1.3,t:r(0,1.25,.25),f:dT,n:`kg/m³`},{lo:0,hi:40,t:r(0,40,10),f:i},[{p:a.map(e=>[y9(e)[1],e]),c:`#8fe3ff`,w:3}]);for(let[e,t]of[[0,`tengerszint`],[5.5,`a légkör tömegének fele ez alatt van`],[8.8,`Mount Everest`],[11,`utasszállító repülők`]]){let n=y9(e)[1];o.k.push(K(`circle`,{cx:o.X(n),cy:o.Y(e),r:4,fill:`#ffd873`})),o.t(o.X(n)+(e?9:-4),o.Y(e)-(e>9?16:e?4:8),`${t}: ${dT(n)}`,{style:`fill:#fff`,"text-anchor":e?`start`:`end`})}wE(e,`A levegő sűrűsége a magassággal`,`1976-os szabványlégkör. Kb. 5,5 km-enként feleződik a légnyomás.`,t,n,o.k)}else if(e===`ozon`){let a=r(0,60,.5),o=C9(t,n,{lo:0,hi:6,t:r(0,6,1),n:`ezermilliárd ózonmolekula/cm³`},{lo:0,hi:60,t:r(0,60,15),f:i},[{p:a.map(e=>[x9(e),e]),c:`#c49bff`,w:3}]);o.k.unshift(K(`rect`,{x:62,width:t-78,y:o.Y(35),height:o.Y(15)-o.Y(35),fill:`#6a4bb0`,opacity:.28})),o.t(t-24,o.Y(48),`ózonréteg (sáv): kb. 15–35 km`,{"text-anchor":`end`,style:`fill:#fff`}),o.t(t-24,o.Y(48)+18,`az oszlop összesen kb. ${Math.round(S9()/10)*10} Dobson-egység`,{"text-anchor":`end`}),o.t(o.X(1.1),o.Y(3.5),`felszínközeli ózon: légszennyező`,{style:`fill:#ffcf66`}),wE(e,`Az ózon függőleges eloszlása`,`Közepes szélességre jellemző szabványprofil. Az ózonréteg elnyeli a Nap ibolyántúli sugárzásának nagy részét.`,t,n,o.k)}else if(e===`iono`){n=250;let r=e=>n-26-Math.log(e/50)/Math.log(12)*(n-40),i=[],a=(e,t,n,r={})=>i.push(K(`text`,{x:e,y:t,...r},n));[[`D réteg`,60,90,`#28507f`,`csak nappal, elnyeli a hosszúhullámú rádiójeleket`],[`E réteg`,90,150,`#2f6f7c`,`sarki fény alja kb. 100 km-en`],[`F réteg`,150,500,`#5a3f7c`,`a legtöbb szabad elektron, a rövidhullámokat visszaveri`]].forEach(([e,n,o,s,c])=>{i.push(K(`rect`,{x:62,y:r(o),width:t-78,height:r(n)-r(o),fill:s,opacity:.85})),a(76,(r(n)+r(o))/2+5,e,{style:`fill:#fff;font-size:17px;font-weight:650`}),a(t-26,(r(n)+r(o))/2+5,c,{"text-anchor":`end`,style:`fill:#dbe9ee`})});for(let e of[50,100,200,400,600])a(56,r(e)+4,`${e} km`,{"text-anchor":`end`});i.push(K(`line`,{x1:62,x2:t-16,y1:r(408),y2:r(408),stroke:`#ffd873`,"stroke-dasharray":`6 4`})),a(330,r(408)-5,`Nemzetközi Űrállomás, kb. 400 km`,{style:`fill:#ffd873`}),wE(e,`Az ionoszféra rétegei`,`A Nap ibolyántúli és röntgensugárzása elektronokat szakít le a ritka gázokról. A réteghatárok napszakkal és naptevékenységgel változnak.`,t,n,i)}else if(e===`profil`){let a=eS.era40,o=X.sel??[19,47.5],s=await Promise.all(a.frames.t.map(e=>C(Y,e,a.grid))),c=a.levels_hpa,l=s.map(e=>T(e,...o)),u=.11,d=l.map((e,t)=>(t&&(u+=29.271*((e+l[t-1])/2+273.15)*Math.log(c[t-1]/c[t])/1e3),[e,u]));Z.height(...o)>1200&&d.shift();let f=C9(t,n,{lo:-95,hi:35,t:r(-90,30,20),f:e=>`${e} °C`},{lo:0,hi:32,t:r(0,30,10),f:i},[{p:r(0,32,1).map(e=>[y9(e)[0],e]),c:`#8fa9ad`,w:1.6},{p:d,c:`#ffd873`,w:3}]);for(let[e,t]of d)f.k.push(K(`circle`,{cx:f.X(e),cy:f.Y(t),r:3.5,fill:`#ffd873`}));let p=d.reduce((e,t,n)=>t[0]<d[e][0]?n:e,0);f.t(f.X(d[p][0])+12,f.Y(d[p][1])+5,`leghidegebb: ${Math.round(d[p][0])} °C, kb. ${Math.round(d[p][1])} km-en`,{style:`fill:#fff`}),wE(e,`Hőmérséklet a magasság szerint: ${sw?.hu??(X.sel?`${pT(o[1],`é. sz.`,`d. sz.`)}, ${pT(o[0],`k. h.`,`ny. h.`)}`:`Magyarország`)}`,`2000. januári átlag (sárga) és a szabványlégkör (szürke). Kattints máshová a térképen az összehasonlításhoz.`,t,n,f.k)}else if(e===`enso`){let i=await O(Y+`stats/nino34.json`),a=i.v.map((e,t)=>[i.start+(t+.5)/12,e]),o=C9(t,n,{lo:1970,hi:2022,t:r(1970,2020,10),f:String},{lo:-3,hi:3,t:r(-3,3,1),f:e=>`${e} °C`},[{p:a,c:``,bar:!0}]);for(let[e,t,n]of[[1973.9,`La Niña`,-1],[1982.9,`El Niño 1982–83`,1],[1997.9,`El Niño 1997–98`,1],[2010.8,`La Niña 2010–11`,-1],[2015.9,`El Niño 2015–16`,1]])o.t(o.X(e),o.Y(n>0?2.72:-2.62),t,{"text-anchor":`middle`,style:`fill:#fff`});wE(e,`Niño 3.4-index`,`A Csendes-óceán egyenlítői részének hőmérséklet-eltérése. Tartósan +0,5 °C fölött El Niño, −0,5 °C alatt La Niña.`,t,n,o.k)}else if(e===`ozonlyuk`){let i=await O(Y+`stats/ozonehole.json`),a=C9(t,n,{lo:1978,hi:2021,t:r(1980,2020,10),f:String},{lo:0,hi:30,t:r(0,30,10),f:e=>`${e}`},[{p:i.map(e=>[e[0],e[1]]),c:`#c49bff`,w:3}]),o=a.Y(24.7);a.k.push(K(`line`,{x1:62,x2:t-16,y1:o,y2:o,stroke:`#ffd873`,"stroke-dasharray":`6 4`})),a.t(74,o-6,`Észak-Amerika területe: 24,7 millió km²`,{style:`fill:#ffd873`});let s=a.X(1987);a.k.push(K(`line`,{x1:s,x2:s,y1:60,y2:n-30,stroke:`#7ef0b0`})),a.t(s+6,n-40,`1987: montreali jegyzőkönyv`,{style:`fill:#7ef0b0`}),wE(e,`Az antarktiszi ózonlyuk mérete`,`Átlagos kiterjedés szeptember–októberben, millió km² (NASA). Ott számít „lyuknak”, ahol az oszlopózon 220 Dobson-egység alatti.`,t,n,a.k)}else if(e===`gleccser`){let i=await O(Y+`stats/glaciers.json`),a=Math.floor(i[i.length-1][1]/5)*5,o=C9(t,n,{lo:1955,hi:2026,t:r(1960,2020,10),f:String},{lo:a,hi:1,t:r(Math.ceil(a/10)*10,0,10),f:e=>`${e} m`},[{p:i.map(e=>[e[0],e[1]]),c:`#8fe3ff`,w:3}]),s=i[i.length-1];o.t(o.X(s[0])-40,o.Y(s[1])+4,`${s[0]}: ${dT(Math.round(s[1]*10)/10)} m`,{"text-anchor":`end`,style:`fill:#fff`}),wE(e,`A gleccserek halmozott tömegvesztesége`,`A hosszan mért referenciagleccserek átlaga, vízoszlopméterben, 1956 óta. Ennyivel vékonyodtak átlagosan.`,t,n,o.k)}else if(e===`korfa`){let r=await O(Y+`stats/pyramid.json`),i=sw&&r.data[sw.iso]?sw:nS.find(e=>e.iso===`HUN`),a=r.data[i.iso];EE=Math.min(EE,r.years.length-1),n=262;let[o,s]=a[EE],c=[...o,...s].reduce((e,t)=>e+t,0),l=Math.max(...a.flatMap(e=>{let t=e[0].concat(e[1]).reduce((e,t)=>e+t,0);return[...e[0],...e[1]].map(e=>e/t)})),u=(n-30)/21,d=[],f=(e,t,n,r={})=>d.push(K(`text`,{x:e,y:t,...r},n)),p=Math.min(300,(t-250)/2),m=p+40,h=m+p+36,g=e=>e/c/l*p,_=(e,t)=>Math.round([...o.slice(e,t),...s.slice(e,t)].reduce((e,t)=>e+t,0)/c*100);for(let e=0;e<21;e++){let t=n-24-(e+1)*u,r=e<3||e>12?.72:1;d.push(K(`rect`,{x:m-20-g(o[e]),y:t,width:g(o[e]),height:u-1.4,fill:`#5aa9d6`,opacity:r}),K(`rect`,{x:m+20,y:t,width:g(s[e]),height:u-1.4,fill:`#ec7fa8`,opacity:r})),e%2==0&&f(m,t+u-1.5,e===20?`100+`:`${e*5}–${e*5+4}`,{"text-anchor":`middle`,style:`font-size:11px`})}f(m-25,n-6,`férfiak`,{"text-anchor":`end`,style:`fill:#9fd0ec`}),f(m+25,n-6,`nők`,{style:`fill:#f4a9c4`}),f(h,62,`${M(c*1e3)} fő`,{style:`fill:#fff;font-size:22px;font-weight:650`}),[[`0–14 éves`,_(0,3)],[`15–64 éves`,_(3,13)],[`65 év felett`,_(13,21)]].forEach(([e,t],n)=>f(h,92+n*22,`${e}: ${t}%`)),wE(e,`${i.hu} korfája, ${r.years[EE]}${r.years[EE]>2025?` (előrejelzés)`:``}`,`ENSZ-becslés, ötéves korcsoportok. Kattints egy másik országra a térképen.`,t,n,d,[G(`div`,{class:`tabs`,style:`margin:0 0 6px`},...r.years.map((e,t)=>G(`button`,{class:`btn`,type:`button`,"aria-pressed":String(t===EE),onclick:()=>{EE=t,TE(`korfa`)}},String(e))))])}else if(e===`energia`){await Promise.all([`renelec`,`nucelec`].map(TC));let r=[sw??nS.find(e=>e.iso===`HUN`),...[`HUN`,`FRA`,`DEU`,`POL`,`NOR`,`CHN`,`USA`].map(e=>nS.find(t=>t.iso===e))].filter((e,t,n)=>n.indexOf(e)===t).slice(0,7),i=Math.min(xS.renelec.last,xS.nucelec.last),a=[],o=(e,t,n,r={})=>a.push(K(`text`,{x:e,y:t,...r},n));n=40+r.length*29,r.forEach((e,n)=>{let r=xS.renelec.data[e.iso]?.[i-1990],s=xS.nucelec.data[e.iso]?.[i-1990]??0,c=30+n*29;if(o(196,c+16,e.hu,{"text-anchor":`end`,style:n?``:`fill:#ff9cc6;font-weight:650`}),r==null){o(206,c+16,`nincs adat`);return}let l=204,u=t-230;[[r,`#5fb96a`],[s,`#c49bff`],[Math.max(0,100-r-s),`#8a6a55`]].forEach(([e,t])=>{let n=e/100*u;a.push(K(`rect`,{x:l,y:c,width:Math.max(0,n-1),height:22,fill:t})),n>40&&o(l+n/2,c+16,`${Math.round(e)}%`,{"text-anchor":`middle`,style:`fill:#fff;font-weight:600`}),l+=n})}),[[`megújuló`,`#5fb96a`,204],[`atomenergia`,`#c49bff`,302],[`szén, gáz és egyéb`,`#8a6a55`,408]].forEach(([e,t,n])=>{a.push(K(`rect`,{x:n,y:8,width:12,height:12,fill:t})),o(n+18,19,e)}),wE(e,`Az áramtermelés összetétele, ${i}`,`Our World in Data. Csak az áramtermelésről szól, nem a teljes energiafelhasználásról. Kattints egy országra.`,t,n,a)}}catch(e){console.error(e),a()}}var EE=3,eD=[],tD={},nD=9,rD=()=>eD.flatMap(e=>e.l),iD={jo:`Illik hozzá`,reszben:`Részben`,nincs:`Csak háttér`};async function aD(e){let t=rD().find(t=>t.id===e);if(!t)return;let n=e.split(`-`)[0];nD=+n,vD().close();try{tD[n]??=await O(`${Y}lessons/notes-${n}.json`)}catch{oC(`A lecke jegyzete nem töltődött be.`)}X.on=new Set(t.layers.filter(e=>pS(Q(e)))),X.tasks=null,X.scene=``,X.lesson=e,X.sel=null,sw=null,X.playing=!1,X.axis=null,X.exag=`auto`,xE();let r=[...X.on].map(e=>Q(e).impl.stat).find(e=>e&&Q([...X.on].find(t=>Q(t).impl.stat===e)).impl.dataset.startsWith(`i_`));X.idx.quakes=fC(`quakes`)-1,r?(await TC(r).catch(()=>{}),xS[r]&&(X.idx.year=sS.years.indexOf(xS[r].last))):X.idx.year=t.year?sS.years.indexOf(t.year):sS.years.length-1,X.on.has(`daynight`)&&(X.sunDate=new Date,X.idx.sun=Math.floor((X.sunDate.getHours()*60+X.sunDate.getMinutes())/15)),mD(t.view),uD(),await Tw(),t.section&&bE(t.section[0],t.section[1]),t.figure&&CE(t.figure),sD(),q(`#right`).scrollTop=0,location.hash!==`#ora-`+e&&xD(`#ora-`+e),t.space?oD(t.space):bS.active&&bS.close()}function oD(e=`naprendszer`){Z.sleep=!0,q(`#time`).style.visibility=`hidden`,bS.show(e).catch(e=>{console.error(e),bS.close(),oC(`A csillagászati modell nem töltődött be. Próbáld újra.`)})}function sD(){let e=Z.pose();q(`#tools`).replaceChildren(G(`button`,{class:`btn`,type:`button`,id:`b-globe`,title:`Váltás földgömb és síktérkép között (G)`,onclick:()=>cD(!Z.globe)},e4(`globe`),Z.globe?`Síktérkép`:`Földgömb`),iC(`Alapnézet`,`home`,()=>Z.home(1100,T9?0:44),{text:!1,title:`Alapnézet (R)`}),iC(e[3]<8?`Döntött nézet`:`Felülnézet`,e[3]<8?`tilt`:`top`,lD,{text:!1,title:`Felülnézet vagy döntött nézet (T)`}),G(`button`,{class:`btn`,type:`button`,"aria-pressed":String(X.tool===`section`),title:`Domborzati metszet két pont között (S)`,onclick:yE,id:`b-sect`},e4(`section`),`Metszet`),G(`button`,{class:`btn`,type:`button`,"aria-pressed":String(vT),title:`Hegységek, tájak, vizek és városok neve`,id:`b-names`,onclick:()=>{vT=!vT,sD(),pE()}},e4(`tag`),`Nevek`),_T?G(`button`,{class:`btn`,type:`button`,"aria-pressed":`true`,id:`b-stars`,title:`A legek csillagainak elrejtése`,onclick:()=>{_T=!1,sD(),pE()}},e4(`top3`),`Legek`):``,G(`button`,{class:`btn desk`,type:`button`,"aria-pressed":String(dD),title:`Fénymutató (P)`,onclick:fD},e4(`torch`),`Mutató`),G(`select`,{class:`btn`,"aria-label":`Domborzat színezése`,title:`Domborzat színezése`,id:`look`,onchange:e=>{X.look=e.target.value,Tw()}},...[[`sat`,`Műholdkép`],[`atlas`,`Atlaszszínek`]].map(([e,t])=>G(`option`,{value:e,selected:X.look===e},t))),G(`select`,{class:`btn`,"aria-label":`Függőleges túlmagasítás`,title:`Függőleges túlmagasítás`,id:`exag`,onchange:e=>{X.exag=e.target.value,uD()}},...[[`auto`,`Magasság: auto`],...[1,2,5,10,25,50].map(e=>[String(e),`Magasság: ${e}×`])].map(([e,t])=>G(`option`,{value:e,selected:X.exag===e},t))))}function cD(e,t=!0){Z.setGlobe(e,t);for(let e of Object.values(mS))e.clear();uD(),sD(),pE(),dE()}function lD(){if(Z.globe)return;let e=Z.pose();Z.goto(e[0],e[1],e[2],e[3]<8?45:0,0,700),setTimeout(sD,800)}function uD(){let e=X.exag===`auto`?lE():+X.exag;e!==Z.exag&&Z.setExag(e)}var dD=!1;function fD(){dD=!dD,q(`#torch`).style.display=dD?`block`:`none`,sD()}function pD(){let e=document.body.classList.toggle(`present`);e?document.documentElement.requestFullscreen?.().catch(()=>{}):document.fullscreenElement&&document.exitFullscreen(),e&&oC(`Tanári mód. Kilépés: Esc vagy M. Jelenetek: 1–9.`),setTimeout(()=>{Z.resize(),uE(),Z.isWorld()&&Z.home(500,Math.max(6,Z.pose()[3])),pE(),dE()},80)}var mD=e=>e[2]?Z.goto(e[0],e[1],e[2]*(Z.cam.aspect<1?1.5:1),T9?0:e[3],e[4]):Z.home(1100,T9?0:e[3]);function hD(e){let t=oS.find(t=>t.id===e);t&&(bS.active&&bS.close(),X.lesson=``,X.on=new Set(t.layers.filter(e=>pS(Q(e)))),X.exag=String(t.exag),t.year&&(X.idx.year=sS.years.indexOf(t.year)),X.idx.quakes=99,X.idx.quakes=fC(`quakes`)-1,X.tasks=t.tasks,X.scene=e,X.axis=null,X.playing=!!t.play&&yC&&!!t.layers.length,_C=0,X.sel=null,sw=null,X.sec=[],gS.set([]),q(`#sect`)?.remove(),!!t.globe!==Z.globe&&t.globe&&cD(!0,!1),mD(t.view),uD(),Tw(),t.section&&bE(t.section[0],t.section[1]),sD(),vD().close())}var gD=()=>({v:1,view:Z.pose().map(e=>+e.toFixed(3)),on:[...X.on],op:Object.fromEntries(X.op),idx:{...X.idx},exag:X.exag,sec:X.sec,col:X.columns,look:X.look,globe:Z.globe});function _D(e){X.on=new Set(e.on.filter(e=>E9.some(t=>t.id===e)&&pS(Q(e)))),X.op=new Map(Object.entries(e.op));for(let t of Object.keys(X.idx))X.idx[t]=Math.max(0,Math.min(fC(t)-1,e.idx[t]??X.idx[t]));X.exag=e.exag,X.columns=!!e.col,X.look=e.look===`atlas`?`atlas`:`sat`,X.tasks=null,X.scene=``,X.playing=!1,cD(!!e.globe,!1),Z.goto(e.view[0],e.view[1],e.view[2],e.view[3],e.view[4]),uD(),Tw(),e.sec.length===2&&bE(e.sec[0],e.sec[1]),sD()}var vD=()=>q(`#dlg`);function yD(e,...t){let n=vD();n.replaceChildren(G(`header`,{},G(`h2`,{},e),G(`button`,{class:`btn`,type:`button`,"aria-label":`Bezárás`,onclick:()=>n.close()},e4(`close`))),...t),n.open||n.showModal()}function bD(){try{return JSON.parse(localStorage.getItem(`geoflow.scenes`)??`{}`)}catch{return{}}}var xD=e=>{try{history.replaceState(null,``,e||location.pathname+location.search)}catch{}},SD=()=>{let e=/^#ora-(\d+-\d+)$/.exec(location.hash);e&&e[1]!==X.lesson?aD(e[1]):location.hash===`#csillagaszat`&&oD()};(async function(){let e=q(`#bootbar`),t=0,n=n=>n.then(n=>(e.value=++t,n)),r=await n(O(Y+`manifest.json`));for(let[e,t]of Object.entries(r.datasets))eS[e]={id:e,...t};let[i,a,o]=await n(Promise.all([`catalog/layers.json`,`catalog/layers.impl.json`,`catalog/scenes.json`].map(e=>O(Y+e))));E9=function(e,t){let n={status:`TODO`,adapter:null},r=e.layers.map(e=>({id:e.id,group:e.group,name:t.layers[e.id]?.name??e.name_hu,unit:t.layers[e.id]?.unit??e.unit,priority:e.priority,sources:e.source_ids,impl:t.layers[e.id]??n}));for(let e of t.extensions){let t=r.findIndex(t=>t.id===e.after);r.splice(t+1,0,{id:e.id,group:e.group,name:e.name_hu,unit:e.unit,priority:e.priority,sources:[],impl:e.impl})}return r}(i,a),oS=o;try{let e=await O(Y+`live/status.json`);e.gfs?.last_success&&(lS.gfs=await O(Y+`live/gfs.json`).catch(()=>null)),e.usgs?.last_success&&(lS.quakes=await O(Y+`live/quakes.json`).catch(()=>null)),ee(E9,eS,lS)}catch{}let s=eS.dem.levels,c=n(w(Y+s[0].file,s[0].grid)),[l,u,d,f,p,m,h]=await n(Promise.all([Promise.all([`countries`,`borders`,`disputed`,`rivers`,`lakes`,`ice`].map(async e=>{uS[e]=y(await O(`${Y}vector/${e}.json`))})),O(Y+`stats/countries.json`),O(Y+`vector/cities.json`),O(Y+`stats/pop.json`),O(Y+`stats/gdp.json`),O(Y+eS[Q(`earthquakes`).impl.dataset].file),O(Y+`vector/plates.json`)]));nS=u,rS=new Map(nS.map(e=>[e.a,e])),tS=d,sS=f,cS=p,iS=m,aS=h;for(let e of[`countries`,`borders`,`rivers`,`lakes`])uS[e+`_eu`]=uS[e];Z=new b2(q(`#gl`),T9?`low`:`mid`),Z.hiData=e=>aw(e),Z.drapeData={countries:uS.countries,borders:uS.borders,rivers:uS.rivers,lakes:uS.lakes,disputed:uS.disputed,ice:uS.ice,fill:null,highlight:null,show:{borders:0,rivers:0,lakes:0,fill:0}},Z.setDem(await c),e.value=++t,await Z.loadSat(Y+eS.bluemarble.file).catch(()=>{X.look=`atlas`}),(hS=new S2(Z,aS.length,1)).set(aS.map(e=>{let t=sv([[0,Tv[e[0]][0]]],0);return[e[1],e[2],e[3],e[4],t[0]/255,t[1]/255,t[2]/255,1.9]})),gS=new S2(Z,400,1,{order:6}),_S=new C2(Z,!0),vS=new C2(Z,!1),yS=new C2(Z,!1,4,!0),O(Y+`lessons/index.json`).then(e=>{eD=e,SD()}).catch(()=>oC(`A leckék listája nem töltődött be.`)),bS=new i9(q(`#mapwrap`),Y,e=>{bS.close(),X.sunDate=e,X.idx.sun=Math.floor((e.getHours()*60+e.getMinutes())/15),X.on.add(`daynight`),X.axis=`sun`,Z.home(900,T9?0:20),Tw()},()=>{Z.sleep=!1,Z.dirty=!0,q(`#time`).style.visibility=``}),X.idx.dec=eS.sst_anom.labels.length-7,X.idx.drift=10,mS.wind_10m=new T2(Z,T9?1100:3400,14,{width:1.1}),mS.jetstream=new T2(Z,T9?1e3:3e3,55,{width:1.3,alt:9e3,follow:0}),X.idx.year=sS.years.length-1,X.idx.quakes=fC(`quakes`)-1;for(let e of E9)e.impl.on&&X.on.add(e.id);Z.onView=()=>{yS.u.uScale.value=Math.max(.38,Math.min(1,1.15-.3*Z.pose()[2])),X.exag===`auto`&&uD(),pE(),dE()};let g=0,_=0;Z.onFrame=e=>{let t=g?e-g:16;if(g=e,function(e){!X.playing||!X.axis||e-_C<(X.axis===`sun`?$(`tide`)?260:110:X.axis===`year`?420:lC(X.axis)?1100:2600)||(_C&&gC(X.axis,X.idx[X.axis]+1),_C=e)}(e),yC)for(let e of bC())mS[e]&&(mS[e].density+=((Z.fps<24?.35:1)-mS[e].density)*.01,mS[e].step(t,1)&&(Z.dirty=!0));e-_>1500&&(_=e,yC&&xC()&&dE())},[hT,gT]=await Promise.all([O(Y+`places.json`),O(Y+`legek.json`).then(e=>e.list)]),sD(),T9&&Z.home(0,0),await Tw(),Z.start(),q(`#boot`).remove(),window.__gf={S:X,E:Z,loadScene:hD,state:gD,restore:_D,layers:E9,pick:(e,t)=>Z.pick(e,t),choose:sE,toggle:wC,setIdx:gC,loadLesson:aD,space:()=>bS,openSpace:oD,globe:cD,chapters:()=>eD,ind:xS,field:()=>nC,segs:dw,seaRoute:gE,startRoute:_E,makeRoute:vE,route:()=>_w,VG:uw,figure:CE,basins:()=>lw,placesAt:wT,openLek:eE,openLegek:rE,legek:()=>gT,places:()=>hT},function(){addEventListener(`hashchange`,SD);let e=0,t=0,n=q(`#gl`);n.addEventListener(`pointerdown`,n=>{e=n.clientX,t=n.clientY},!0),n.addEventListener(`click`,n=>{if(Math.hypot(n.clientX-e,n.clientY-t)>5)return;let r=Z.pick(n.clientX,n.clientY);if(!r)sE(null);else if(X.tool)X.sec.push(r),pE(),X.sec.length===2&&(X.tool===`route`?vE(X.sec[0],X.sec[1]):bE(X.sec[0],X.sec[1]));else{if(_T){let e=ET(r);if(e){eE(e);return}}sE(r),(innerWidth<=860||innerHeight<=520)&&(wT(r).length||sw)&&!q(`#right`).classList.contains(`open`)&&aC(`#right`)}}),addEventListener(`pointermove`,e=>{dD&&(q(`#torch`).style.left=e.clientX+`px`,q(`#torch`).style.top=e.clientY+`px`)}),document.addEventListener(`fullscreenchange`,()=>{!document.fullscreenElement&&document.body.classList.contains(`present`)&&pD()}),addEventListener(`keydown`,e=>{let t=e.target;if(e.ctrlKey||e.metaKey||e.altKey||vD().open||/^(TEXTAREA|SELECT)$/.test(t.tagName)||t.tagName===`INPUT`&&!(t.id.startsWith(`t-`)&&e.key===` `)||t.tagName===`BUTTON`&&(e.key===` `||e.key===`Enter`)||t.tagName===`SUMMARY`&&e.key===` `)return;let n=e.key.toLowerCase();bS.active?n===` `?(e.preventDefault(),bS.toggle()):n===`arrowright`?bS.step(1):n===`arrowleft`?bS.step(-1):n===`escape`?bS.close():n===`m`&&pD():n===` `?(e.preventDefault(),CC()):n===`arrowright`&&X.axis?gC(X.axis,X.idx[X.axis]+1):n===`arrowleft`&&X.axis?gC(X.axis,X.idx[X.axis]-1):n===`m`?pD():n===`escape`?document.body.classList.contains(`present`)?pD():X.tool===`route`?_E():X.tool?yE():dD&&fD():n===`g`?cD(!Z.globe):n===`t`?lD():n===`r`?Z.home(1100,38):n===`s`?yE():n===`p`?fD():/^[1-9]$/.test(n)&&oS[n-1]&&hD(oS[n-1].id)})}();for(let e of[`countries`,`borders`,`rivers`,`lakes`])O(`${Y}vector/${e}_eu.json`).then(t=>{uS[e+`_eu`]=y(t),Z.redrawAll()}).catch(()=>{});!T9&&Z.renderer.capabilities.maxTextureSize>=4320&&w(Y+s[1].file,s[1].grid).then(e=>{Z.setDem(e),window.__gf.hi=!0}).catch(()=>oC(`A részletes domborzat nem töltődött be, az alapfelbontás látszik.`))})().catch(e=>{console.error(e);let t=q(`#bootmsg`);t&&(t.textContent=/webgl/i.test(String(e))?`Ez a böngésző nem tudja megjeleníteni a 3D térképet. Frissítsd, vagy kapcsold be a hardveres gyorsítást.`:`A betöltés nem sikerült. Ellenőrizd a kapcsolatot, majd töltsd újra az oldalt.`),q(`#bootbar`)?.remove()});