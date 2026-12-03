/* Browser-local training prototype, not authentication or authorization. */
window.AeroStorage = (() => {
  const normalize = value => String(value ?? '').trim().toUpperCase();
  const valid = value => /^[A-Z0-9_-]{2,64}$/.test(normalize(value)) && normalize(value) !== 'UNASSIGNED';
  const currentId = () => { const id = normalize(sessionStorage.getItem('aeromro_id')); return valid(id) ? id : null; };
  const jobKey = (kind,id) => valid(id) ? `aeromro_${kind.toLowerCase()}_${normalize(id)}` : null;
  const testKey = id => valid(id) ? `aeromro_proplab_tests_${normalize(id)}` : null;
  const read = (key,fallback) => { try { return key ? JSON.parse(localStorage.getItem(key) || 'null') ?? fallback : fallback; } catch { return fallback; } };
  const jobs = (kind,id) => { const record=read(jobKey(kind,id),null); return record?.trainingId===normalize(id) && record.id===`JC-${kind.slice(2)}` ? record : null; };
  const unpack = t => { if(!t.packedRows) return t; const {packedRows,...rest}=t; return {...rest,rows:packedRows.values.map(row=>Object.fromEntries(packedRows.keys.map((k,i)=>[k,row[i]])))}; };
  const pack = t => { const {rows,...rest}=t; const keys=[...new Set(rows.flatMap(r=>Object.keys(r)))]; return {...rest,packedRows:{keys,values:rows.map(r=>keys.map(k=>r[k]??null))}}; };
  const tests = id => { const rows=read(testKey(id),[]); return Array.isArray(rows) ? rows.filter(t=>t && t.trainingId===normalize(id)).map(unpack) : []; };
  // Large experimental datasets live in IndexedDB; old localStorage records remain untouched.
  const legacyTests = tests;
  const cache = new Map();
  let dbPromise;
  function openDB(){
    if(!dbPromise) dbPromise=new Promise((resolve,reject)=>{
      const req=indexedDB.open('AeroMROExperimentalData',1);
      req.onupgradeneeded=()=>req.result.createObjectStore('tests');
      req.onsuccess=()=>resolve(req.result);
      req.onerror=()=>reject(req.error);
      req.onblocked=()=>reject(new Error('Database upgrade blocked'));
    }).catch(e=>{dbPromise=null;throw e;});
    return dbPromise;
  }
  async function loadTests(id){
    if(!valid(id))return [];
    const owner=normalize(id), db=await openDB();
    const stored=await new Promise((resolve,reject)=>{
      const tx=db.transaction('tests','readonly'), req=tx.objectStore('tests').get(owner);
      req.onsuccess=()=>resolve(req.result||[]);req.onerror=()=>reject(req.error);
      tx.onabort=()=>reject(tx.error);
    });
    const merged=new Map(legacyTests(owner).map(t=>[t.id,t]));
    for(const t of stored)if(t.trainingId===owner)merged.set(t.id,t);
    const result=[...merged.values()];cache.set(owner,result);return result;
  }
  async function saveTest(id,test){
    const owner=normalize(id);
    if(!valid(owner)||test.trainingId!==owner)throw new Error('Invalid test owner');
    if(legacyTests(owner).some(t=>t.id===test.id))throw new Error('Duplicate Test ID');
    const db=await openDB();
    await new Promise((resolve,reject)=>{
      const tx=db.transaction('tests','readwrite'), store=tx.objectStore('tests'), req=store.get(owner);
      let duplicate=false;
      req.onsuccess=()=>{const list=req.result||[];if(list.some(t=>t.id===test.id)){duplicate=true;tx.abort();return;}store.put([...list,test],owner);};
      tx.oncomplete=resolve;tx.onabort=()=>reject(duplicate?new Error('Duplicate Test ID'):tx.error||new Error('Save aborted'));tx.onerror=()=>reject(tx.error);
    });
    const prior=cache.get(owner)||legacyTests(owner);cache.set(owner,[...prior.filter(t=>t.id!==test.id),test]);
  }
  const cachedTests=id=>cache.get(normalize(id))||legacyTests(id);
  const registry = () => { const rows=read('aeromro_training_registry',[]); return Array.isArray(rows) ? rows.filter(r=>r && valid(r.id)) : []; };
  return {normalize,valid,currentId,jobKey,testKey,read,jobs,tests:cachedTests,pack,registry,loadTests,saveTest};
})();
