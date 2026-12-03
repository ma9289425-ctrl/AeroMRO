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
  const registry = () => { const rows=read('aeromro_training_registry',[]); return Array.isArray(rows) ? rows.filter(r=>r && valid(r.id)) : []; };
  return {normalize,valid,currentId,jobKey,testKey,read,jobs,tests,pack,registry};
})();
