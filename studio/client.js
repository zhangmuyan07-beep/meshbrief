// Only injected by the loopback server.
async function requestStudio(idea,language,signal){
  const response=await fetch('/generate',{
    method:'POST',
    signal,
    headers:{'Content-Type':'application/json','X-MeshBrief':'2'},
    body:JSON.stringify({idea,language})
  });
  if(!response.ok)throw Error('studio');
  return response.json();
}
