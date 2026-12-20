import { BrowserProvider,Contract,ContractFactory,id,isAddress,getAddress,hexlify,randomBytes } from 'ethers';
import artifact from './contract.json';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const explorer='https://sepolia.arbiscan.io';
const key='stable-class-demo-v2';
const saved=()=>{try{return JSON.parse(localStorage.getItem(key)||'null')}catch{return null}};
const fresh=()=>({status:'draft',checks:[false,false,false],nonce:hexlify(randomBytes(32)),address:'',registerTx:'',reviewTx:''});
let state=saved()||fresh(), role=state.status==='draft'?'buyer':'review', busy=false, signer=null, provider=null, account='', chainStatus=0, attached=false, chainMessage='';
const checks=[['Medicine and invoice evidence','Sample invoice and shipping record reviewed'],['Participant identity screening','Fictional buyer, seller and institutional identities reviewed'],['Authorization evidence','Sample authorization and payment-route review recorded']];
const meta={review:['Compliance review','Check the invoice evidence before recording your decision.','View evidence'],buyer:['Importer requests','Submit the invoice package for review.','View invoice'],seller:['Pharma receivables','Track the review and simulated payment for Aster Pharma.','View timeline']};
const persist=()=>{try{localStorage.setItem(key,JSON.stringify(state))}catch{}};
const safe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const recordId=()=>id('STABLE academic scenario '+state.nonce);
const invoiceDigest=()=>id(JSON.stringify({demo:true,invoice:'ST-2026-001',buyer:'Meridian Medical Supply',seller:'Aster Pharma',amount:25000,nonce:state.nonce}));
const reviewDigest=()=>id(JSON.stringify({demo:true,record:recordId(),status:state.status,checks:state.checks}));
const statusName=()=>({draft:'Draft',pending:'Pending review',approved:'Approved',rejected:'Rejected'})[state.status];
const isFinal=()=>['approved','rejected'].includes(state.status);
function setRole(next){role=next;render()}
function reset(){state={...fresh(),address:state.address};chainStatus=0;chainMessage='New classroom scenario. Prior on-chain records are unchanged.';persist();render()}
function updateStatus(status){if(state.status!=='pending')return;if(status==='approved'&&!state.checks.every(Boolean))return;state.status=status;persist();render()}
function renderRole(){let html='';
 if(role==='review'){
  html='<div class="panel-heading"><div><h2>Compliance checklist</h2><p>Simulated review of an illustrative evidence package.</p></div><span class="badge gray">'+state.checks.filter(Boolean).length+' of 3 reviewed</span></div>';
  html+=checks.map((x,i)=>'<label class="check"><input type="checkbox" data-check="'+i+'" '+(state.checks[i]?'checked ':'')+(state.status!=='pending'||busy?'disabled':'')+'><div><b>'+x[0]+'</b><small>'+x[1]+'</small></div></label>').join('');
  if(state.status==='pending')html+='<div class="actions"><button class="danger" id="reject" '+(busy?'disabled':'')+'>Reject sample</button><button class="primary" id="approve" '+(state.checks.every(Boolean)&&!busy?'':'disabled')+'>Approve sample</button></div>';
  else html+='<div class="status-card"><b>'+safe(statusName())+'</b><p>'+ (state.status==='draft'?'Submit the sample invoice as the importer.':'The simulated review decision is final for this scenario.')+'</p></div>';
 } else if(role==='buyer'){
  html='<div class="panel-heading"><div><h2>Payment request</h2><p>Importer workspace · sample documents</p></div></div>'+['Commercial invoice','Shipping record','Authorization evidence'].map(x=>'<div class="check doc"><span>PDF</span><div><b>'+x+'</b><small>Fictional document</small></div><span class="badge gray">Attached</span></div>').join('')+'<div class="status-card"><b>'+safe(statusName())+'</b><p>'+(state.status==='draft'?'Submit the fictional invoice for review.':'The evidence package has been submitted. Track the review in the shared timeline.')+'</p></div><div class="actions">'+(state.status==='draft'?'<button class="primary" id="submit">Submit sample invoice</button>':'<button class="secondary" id="goReview">Open reviewer view</button>')+'</div>';
 } else {
  html='<div class="panel-heading"><div><h2>Receivables</h2><p>Aster Pharma · fictional receivables account</p></div><span class="badge '+(state.status==='approved'?'success':state.status==='rejected'?'red':'amber')+'">'+safe(statusName())+'</span></div><div class="status-card"><b>'+ (state.status==='approved'?'$25,000.00 · Simulated settlement':state.status==='rejected'?'Settlement blocked':'$25,000.00 · Awaiting review')+'</b><p>'+ (state.status==='approved'?'The sample review cleared. No tokens or funds moved.':state.status==='rejected'?'The sample was rejected. No settlement occurred.':'The sample payment remains pending until the simulated review is complete.')+'</p></div><div class="actions"><button class="secondary" id="goReview">View compliance record</button></div>';
 }
 $('#rolePanel').innerHTML=html;
 all('[data-check]').forEach(el=>el.addEventListener('change',()=>{state.checks[Number(el.dataset.check)]=el.checked;persist();render()}));
 $('#approve')?.addEventListener('click',()=>updateStatus('approved'));$('#reject')?.addEventListener('click',()=>updateStatus('rejected'));$('#submit')?.addEventListener('click',()=>{state.status='pending';persist();render()});$('#goReview')?.addEventListener('click',()=>setRole('review'));
}
function renderTimeline(){
 const draft=state.status==='draft', approved=state.status==='approved', rejected=state.status==='rejected';
 const items=[['Invoice submitted',draft?'Awaiting sample submission':'Sample evidence package received',draft?'current':'done'],['Compliance review',draft?'Not started':approved?'All sample checks recorded':rejected?'Reviewer rejected the sample':'Awaiting reviewer decision',draft?'':approved?'done':rejected?'blocked':'current'],['On-chain attestation',chainStatus>1?'Review confirmed on testnet':chainStatus===1?'Invoice commitment confirmed; review pending':'No testnet receipt yet',chainStatus>1?'done':chainStatus===1?'current':''],['Settlement outcome',approved?'Simulation complete':rejected?'Blocked in simulation':'Not settled',approved?'done':rejected?'blocked':'']];
 $('#timeline').innerHTML=items.map((x,i)=>'<div class="step '+x[2]+'"><div class="step-icon">'+(x[2]==='done'?'✓':x[2]==='blocked'?'×':String(i+1))+'</div><div><b>'+x[0]+'</b><small>'+x[1]+'</small></div></div>').join('');
}
function renderChain(){
 const b=$('#chainBadge');b.className='badge '+(attached?'success':'gray');b.textContent=attached?'Registry connected':account?'Wallet connected':'Not connected';
 let html='';
 if(!account) html='<button class="secondary" id="connect" '+(busy?'disabled':'')+'>Connect wallet (testnet)</button><div class="terminal-label">Requires a browser wallet and test ETH. No seed phrase needed.</div>';
 else if(!attached)html='<button class="primary" id="deploy" '+(busy?'disabled':'')+'>Deploy evidence registry</button><input id="existing" aria-label="Existing registry address" placeholder="Or paste existing contract address" value="'+safe(state.address)+'"><button class="secondary" id="attach" '+(busy?'disabled':'')+'>Connect existing registry</button>';
 else html='<div class="evidence-code">'+safe(state.address)+'</div><div class="split"><button class="secondary" id="refresh" '+(busy?'disabled':'')+'>Refresh record</button><button class="secondary" id="detach" '+(busy?'disabled':'')+'>Disconnect registry</button></div><button class="primary" id="register" '+(chainStatus!==0||state.status==='draft'||busy?'disabled':'')+'>Record invoice hash</button><button class="primary" id="attest" '+(chainStatus!==1||!isFinal()||busy?'disabled':'')+'>Record review decision</button><div class="terminal-label">On-chain: '+(['Not registered','Pending','Approved','Rejected'][chainStatus]||'Unknown')+'</div>';
 $('#chainControls').innerHTML=html;
 $('#chainMessage').textContent=chainMessage;
 $('#chainLinks').innerHTML=(isAddress(state.address)?'<a target="_blank" rel="noopener" href="'+explorer+'/address/'+safe(state.address)+'">View registry on Arbiscan</a>':'')+(state.registerTx?'<a target="_blank" rel="noopener" href="'+explorer+'/tx/'+safe(state.registerTx)+'">Invoice registration transaction</a>':'')+(state.reviewTx?'<a target="_blank" rel="noopener" href="'+explorer+'/tx/'+safe(state.reviewTx)+'">Review transaction</a>':'');
 $('#connect')?.addEventListener('click',()=>run(connect));$('#deploy')?.addEventListener('click',()=>run(deploy));$('#attach')?.addEventListener('click',()=>{let addr=$('#existing').value.trim();run(()=>attach(addr))});$('#refresh')?.addEventListener('click',()=>run(refresh));$('#detach')?.addEventListener('click',()=>{attached=false;chainStatus=0;state.address='';state.registerTx='';state.reviewTx='';persist();render()});$('#register')?.addEventListener('click',()=>run(register));$('#attest')?.addEventListener('click',()=>run(attest));
}
function render(){
 all('[data-role]').forEach(el=>el.classList.toggle('active',el.dataset.role===role));
 $('#heading').textContent=meta[role][0];$('#crumb').textContent=meta[role][0];$('#subheading').textContent=meta[role][1];$('#contextAction').textContent=meta[role][2];
 $('#metricChecks').innerHTML=state.checks.filter(Boolean).length+'<span> / 3</span>';$('#meter').style.width=(state.checks.filter(Boolean).length/3*100)+'%';
 $('#metricStatus').textContent=state.status==='approved'?'Simulated settlement':state.status==='rejected'?'Blocked':statusName();
 $('#invoiceBadge').textContent=statusName();$('#invoiceBadge').className='badge '+(state.status==='approved'?'success':state.status==='rejected'?'red':'amber');
 $('#reset').disabled=busy;renderRole();renderTimeline();renderChain();
}
async function run(fn){if(busy)return;busy=true;chainMessage='Working… Confirm in your wallet if prompted.';render();try{await fn()}catch(e){chainMessage=e.shortMessage||e.reason||e.message||'Action failed.'}finally{busy=false;persist();render()}}
function requireWallet(){if(!window.ethereum)throw new Error('No browser wallet detected. Open in a desktop browser with MetaMask installed, or use Remix to deploy.');}
async function connect(){
 requireWallet();await window.ethereum.request({method:'eth_requestAccounts'});
 try{await window.ethereum.request({method:'wallet_switchEthereumChain',params:[{chainId:'0x66eee'}]})}catch(e){if(e.code!==4902)throw e;await window.ethereum.request({method:'wallet_addEthereumChain',params:[{chainId:'0x66eee',chainName:'Arbitrum Sepolia',nativeCurrency:{name:'Sepolia ETH',symbol:'ETH',decimals:18},rpcUrls:['https://sepolia-rollup.arbitrum.io/rpc'],blockExplorerUrls:[explorer]}]});}
 provider=new BrowserProvider(window.ethereum);signer=await provider.getSigner();account=await signer.getAddress();await requireTestnet();
 chainMessage='Connected '+account.slice(0,6)+'…'+account.slice(-4)+' on Arbitrum Sepolia.';
 if(state.address)await attach(state.address);
}
async function requireTestnet(){const net=await window.ethereum.request({method:'eth_chainId'});if(Number(net)!==421614)throw new Error('Switch wallet to Arbitrum Sepolia testnet. Mainnet is not supported.')}
async function deploy(){await requireTestnet();const factory=new ContractFactory(artifact.abi,artifact.bytecode,signer);const c=await factory.deploy();await c.waitForDeployment();await attach(await c.getAddress());chainMessage='Evidence registry deployed on Arbitrum Sepolia. No tokens are moved by this contract.';}
async function attach(addr){await requireTestnet();if(!isAddress(addr))throw new Error('Enter a valid contract address.');addr=getAddress(addr);if(await provider.getCode(addr)==='0x')throw new Error('No contract found at that address on Arbitrum Sepolia.');const c=new Contract(addr,artifact.abi,signer);if((await c.reviewer()).toLowerCase()!==account.toLowerCase())throw new Error('This wallet is not the registry reviewer. Use the wallet that deployed it.');state.address=addr;attached=true;await refresh()}
function contract(){if(!attached)throw new Error('Connect registry first.');return new Contract(state.address,artifact.abi,signer)}
async function refresh(){await requireTestnet();const r=await contract().records(recordId());chainStatus=Number(r.status);chainMessage='Registry read confirmed: '+['not registered','pending','approved','rejected'][chainStatus]+'.'}
async function register(){await requireTestnet();const tx=await contract().register(recordId(),invoiceDigest());await tx.wait();state.registerTx=tx.hash;await refresh();chainMessage='Fictional invoice commitment recorded on testnet.'}
async function attest(){await requireTestnet();if(!isFinal())throw new Error('Complete the sample review first.');const tx=await contract().review(recordId(),reviewDigest(),state.status==='approved');await tx.wait();state.reviewTx=tx.hash;await refresh();chainMessage='Review decision confirmed on Arbitrum Sepolia. Settlement remains simulated.'}
all('[data-role]').forEach(el=>el.addEventListener('click',()=>setRole(el.dataset.role)));
$('#reset').addEventListener('click',()=>{if(!busy){reset();role='buyer';state.status='draft';persist();render()}});$('#chain-nav').addEventListener('click',()=>$('#chainPanel').scrollIntoView({behavior:'smooth'}));$('#contextAction').addEventListener('click',()=>{if(role==='seller'){$('.timeline').scrollIntoView({behavior:'smooth'});return} showReport(false)});
window.ethereum?.on?.('accountsChanged',()=>{account='';attached=false;chainStatus=0;signer=null;chainMessage='Wallet changed. Reconnect to continue.';render()});window.ethereum?.on?.('chainChanged',()=>{account='';attached=false;chainStatus=0;signer=null;chainMessage='Network changed. Reconnect to continue.';render()});
persist();render();

import runData from './run.json';
function showReport(test){
 $('#report').innerHTML=test?
 '<div class="eyebrow">LOCAL EVM · GANACHE</div><h2>Contract test receipts</h2><p>StableEvidence ran on a local blockchain. These receipts are separate from the interactive simulation and the Arbitrum deployment.</p>'+runData.records.map(r=>'<div class="status-card"><b>Block '+r.block+' · '+(r.status===2?'Approved':'Rejected')+'</b><small>Transaction hash</small><div class="evidence-code">'+r.tx+'</div><small>Review digest</small><div class="evidence-code">'+r.digest+'</div></div>').join('')+'<p>Tests passed for reviewer permissions, duplicate registration, final decisions and refusal of native funds.</p>':
 '<div class="eyebrow">FICTIONAL EVIDENCE</div><h2>Invoice ST-2026-001</h2><p>Meridian Medical Supply · Aster Pharma</p><div class="status-card"><b>Essential medicines · USD 25,000.00</b><p>Commercial invoice, shipping record and authorization evidence are simulated. Only the sample invoice fields and random nonce are included in this invoice commitment.</p></div><h3>Invoice digest</h3><div class="evidence-code">'+invoiceDigest()+'</div><h3>Review digest</h3><div class="evidence-code">'+(isFinal()?reviewDigest():'Awaiting a decision')+'</div><p>These hashes are calculated in your browser. The registry panel shows confirmed testnet writes separately.</p>';
 $('#audit').showModal()
}
$('#proof').onclick=()=>showReport(true);$('#close').onclick=()=>$('#audit').close();
