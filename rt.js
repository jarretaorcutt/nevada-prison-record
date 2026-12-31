/* Small page runtime: fills the template, then patches only what changed. */
(function(){
class DCLogic{constructor(p){this.props=p||{};this.state={}}setState(s){Object.assign(this.state,typeof s==='function'?s(this.state):s);window.__r&&window.__r()}forceUpdate(){window.__r()}}
const boot=()=>{let T=document.getElementById('dc-t'),root,x=document.querySelector('x-dc');
if(T){T=T.content;root=document.getElementById('app');root.replaceChildren()}else{const h=x.querySelector('helmet');if(h){[...h.children].forEach(e=>document.head.append(e));h.remove()}T=x.cloneNode(true);x.replaceChildren();root=x}
const C=new Function('DCLogic',document.querySelector('[data-dc-script]').textContent+';return Component')(DCLogic),c=new C({});window.__miss=[];window.__c=c;
const get=(p,s)=>{p=p.trim();if(p==='true')return true;if(p==='false')return false;let v=s;for(const k of p.split('.'))v=v==null?undefined:v[k];if(v===undefined)window.__miss.push(p);return v},sub=(t,s)=>t.replace(/\{\{([^}]+)\}\}/g,(_,p)=>get(p,s));
const hole=v=>{const m=v&&v.match(/^\{\{([^}]+)\}\}$/);return m&&m[1]};
const go=(n,s,out)=>{if(n.nodeType===3){out.append(n.data.includes('{{')?sub(n.data,s):n.data);return}if(n.nodeType!==1)return;const g=n.localName;
if(g==='sc-for'){const l=get(hole(n.getAttribute('list')),s)||[],a=n.getAttribute('as');l.forEach((it,i)=>{const q={...s,[a]:it,$index:i};n.childNodes.forEach(k=>go(k,q,out))});return}
if(g==='sc-if'){if(get(hole(n.getAttribute('value')),s))n.childNodes.forEach(k=>go(k,s,out));return}
const e=document.createElementNS(n.namespaceURI,n.localName);for(const a of n.attributes){const w=hole(a.value);if(a.name==='ref'&&w)e.__ref=get(w,s);else if(w&&/^on/.test(a.name))(e.__h=e.__h||{})[a.name==='onchange'&&n.getAttribute('type')==='range'?'input':a.name.slice(2)]=get(w,s);else if(a.name.includes(':'))e.setAttributeNS(a.namespaceURI,a.name,a.value);else e.setAttribute(a.name,a.value.includes('{{')?sub(a.value,s):a.value)}
n.childNodes.forEach(k=>go(k,s,e));out.append(e)};
const wire=e=>{if(e.nodeType!==1)return;if(e.dataset&&e.dataset.keep){const k=document.getElementById(e.dataset.keep);k&&e.append(k)}hook(e);e.childNodes.forEach(wire);if(e.__ref){e.__rd=true;const f=e.__ref;refs.push(()=>f(e))}};
const hook=e=>{if(!e.__h)return;e.__l=e.__l||{};for(const t in e.__h)if(!e.__l[t]){e.__l[t]=1;e.addEventListener(t,v=>e.__h&&e.__h[t]&&e.__h[t](v))}};
let refs=[];
const patch=(o,n)=>{const N=[...n.childNodes];N.forEach((b,i)=>{const a=o.childNodes[i];if(!a){o.append(b);wire(b);return}if(a.nodeName!==b.nodeName){o.replaceChild(b,a);wire(b);return}
if(a.nodeType===3){if(a.data!==b.data)a.data=b.data;return}if(a.nodeType!==1||a.hasAttribute('data-keep'))return;
for(const t of [...a.attributes])if(!b.hasAttribute(t.name))a.removeAttribute(t.name);for(const t of b.attributes)if(a.getAttribute(t.name)!==t.value)a.setAttribute(t.name,t.value);
if(a.localName==='input'&&b.hasAttribute('value')&&a.value!==b.getAttribute('value'))a.value=b.getAttribute('value');
a.__h=b.__h;hook(a);if(b.__ref&&!a.__rd){const f=b.__ref;refs.push(()=>f(a))}a.__rd=!!b.__ref;patch(a,b)});
while(o.childNodes.length>N.length)o.lastChild.remove()};
let first=true;window.__r=()=>{const v=c.renderVals(),d=document.createElement('div');T.childNodes.forEach(k=>go(k,v,d));patch(root,d);const q=refs;refs=[];q.forEach(f=>f());if(!first)c.componentDidUpdate&&c.componentDidUpdate()};
window.__r();first=false;c.componentDidMount&&c.componentDidMount()};
document.readyState==='loading'?addEventListener('DOMContentLoaded',boot):boot()})();
