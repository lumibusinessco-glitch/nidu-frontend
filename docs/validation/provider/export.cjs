const { launch, audit, save, watch, privacy, base, assert } = require('./helpers.cjs');
const { seed, continueStep } = require('./onboarding.cjs');
(async () => {
 const {browser,page}=await launch();
 const report={audits:[],routes:[],checks:[]}; watch(page,report);
 report.httpErrors=[];
 page.on('response', response=>{if(response.status()>=400)report.httpErrors.push({url:response.url(),status:response.status()});});
 try {
  const routes=['/','/registro/prestador','/negocio','/negocio/perfiles','/negocio/agenda','/negocio/reservas','/negocio/clientes','/negocio/calificaciones','/negocio/estadisticas','/negocio/membresia','/negocio/configuracion'];
  for(const id of ['domicilio','hogar','guarderia']) routes.push('/negocio/perfiles/'+id,'/negocio/perfiles/'+id+'/vista-previa');
  for(const route of routes){
   const response=await page.goto(base+route);
   assert.equal(response.status(),200,route);
   assert.equal(await page.locator('h1').count(),1,route);
   report.routes.push({route,status:200});
  }
  await page.goto(base+'/registro/prestador');
  await continueStep(page);
  assert.equal(await page.locator('.field-error').count(),1);
  await page.locator('input[name="modalities"]').first().check();
  assert.equal(await page.locator('.field-error').count(),0,'Correcting selection clears stale error');
  await seed(page);
  await page.getByRole('link',{name:'Ir a mi panel'}).click();
  await page.waitForURL('**/negocio');
  assert.equal(await page.locator('.business-profile-card').count(),3);
  await page.locator('[data-profile="domicilio"]').getByRole('link',{name:/^Editar perfil/}).click();
  await page.getByLabel('Nombre público',{exact:true}).fill('Borrador en exportación');
  await page.getByRole('link',{name:'Vista previa privada',exact:true}).click();
  await page.waitForURL('**/vista-previa');
  assert.equal(await page.locator('h1').innerText(),'Borrador en exportación');
  assert.match(await page.locator('.preview-banner').innerText(),/privada/);
  await audit(page,'export-preview',report,true);
  await page.getByRole('link',{name:'Volver a configurar'}).click();
  assert.equal(await page.getByLabel('Nombre público',{exact:true}).inputValue(),'Borrador en exportación');
  assert.equal(await page.getByRole('button',{name:'Publicar perfil',exact:true}).isDisabled(),true);
  await page.getByRole('navigation',{name:'Administración de negocio'}).getByRole('link',{name:'Agenda',exact:true}).click();
  await page.getByRole('link',{name:'Agenda · Domicilio',exact:true}).click();
  await page.waitForFunction(()=>document.activeElement.id==='disponibilidad');
  await privacy(page,report);
  assert.deepEqual(report.httpErrors,[]);
  await page.reload();
  assert.match(await page.locator('h1').innerText(),/aún no tiene un borrador/);
  report.checks.push('All 17 application routes directly accessible; exported client navigation retains drafts; private preview and blocked publish; agenda keyboard focus; stale error clears; reload clears state; no HTTP/JS errors or submissions');
  report.passed=true;
 }catch(error){report.failure=error.stack;process.exitCode=1;}
 finally{save('export',report);console.log(JSON.stringify({passed:report.passed,failure:report.failure,routes:report.routes.length,httpErrors:report.httpErrors,errors:report.errors},null,2));await browser.close();}
})();
