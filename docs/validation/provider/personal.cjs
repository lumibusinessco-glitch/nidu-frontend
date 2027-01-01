const { launch, audit, save, watch, privacy, base, assert } = require('./helpers.cjs');
const { fillPersonal, continueStep, reviewContact, widths, names } = require('./onboarding.cjs');
const { natural, legal } = require('./personal-fixtures.cjs');
async function fillLegal(page) {
 for (const [label, value] of [['Razón social', legal.companyName], ['NIT', legal.nit], ['Dígito de verificación', legal.verificationDigit], ['Nombres del representante legal', legal.representative.firstName], ['Apellidos del representante legal', legal.representative.lastName], ['Número de documento del representante', legal.representative.documentNumber], ['Correo electrónico', legal.email], ['Celular', legal.phone], ['Departamento', legal.department], ['Municipio', legal.municipality]]) await page.getByLabel(label, { exact: true }).fill(value);
 await page.getByLabel('Tipo de documento del representante', { exact: true }).selectOption(legal.representative.documentType);
}
(async () => {
 const { browser, page } = await launch();
 const report = { audits: [], checks: [] }; watch(page, report);
 const requests=[]; page.on('request', req => requests.push({ url:req.url(), method:req.method(), body:req.postData() || '' }));
 const privateValues=[natural.identity.documentNumber, legal.nit, legal.representative.documentNumber];
 try {
  await page.setViewportSize({width:320,height:900});
  await page.goto(base+'/registro/prestador');
  for(const name of names) await page.getByRole('checkbox',{name:new RegExp(name)}).check();
  await continueStep(page);
  assert.equal(await page.getByRole('radio',{name:'Persona natural',exact:true}).isChecked(),true);
  assert.equal(await page.getByLabel('Razón social',{exact:true}).count(),0);
  assert.equal(await page.getByLabel('País',{exact:true}).count(),0);
  await continueStep(page);
  await page.waitForFunction(()=>document.activeElement.id==='identity.firstName');
  assert.equal(await page.locator('[aria-invalid="true"]').count(),8);
  await audit(page,'identificacion-natural-errores',report,true);
  await fillPersonal(page);
  await page.getByLabel('Número de documento',{exact:true}).fill('ABC');
  await continueStep(page);
  assert.equal(await page.getByLabel('Número de documento',{exact:true}).getAttribute('aria-invalid'),'true');
  await page.getByLabel('Número de documento',{exact:true}).fill(natural.identity.documentNumber);
  await page.getByLabel('Correo electrónico',{exact:true}).fill('incorrecto@');
  await continueStep(page);
  assert.equal(await page.getByLabel('Correo electrónico',{exact:true}).getAttribute('aria-invalid'),'true');
  await page.getByLabel('Correo electrónico',{exact:true}).fill(natural.email);
  await continueStep(page); await reviewContact(page);
  assert.match(await page.locator('.account-details').innerText(),/••••0042/);
  assert.equal((await page.locator('body').innerText()).includes(natural.identity.documentNumber),false);
  await page.getByRole('button',{name:'Anterior',exact:true}).click();
  assert.equal(await page.getByLabel('Número de documento',{exact:true}).inputValue(),natural.identity.documentNumber);
  await page.getByRole('radio',{name:'Persona jurídica',exact:true}).check();
  assert.equal(await page.getByLabel('Nombres',{exact:true}).count(),0);
  assert.equal(await page.getByLabel('Correo electrónico',{exact:true}).inputValue(),natural.email);
  assert.equal(await page.getByLabel('Número de documento del representante',{exact:true}).inputValue(),'');
  await continueStep(page);
  await page.waitForFunction(()=>document.activeElement.id==='companyName');
  await audit(page,'identificacion-juridica-errores',report,true);
  await fillLegal(page);
  await page.getByLabel('Dígito de verificación',{exact:true}).fill('1');
  await continueStep(page);
  assert.match(await page.locator('[id="verificationDigit-error"]').innerText(),/no coinciden/);
  await page.getByLabel('Dígito de verificación',{exact:true}).fill(legal.verificationDigit);
  for(const width of widths){await page.setViewportSize({width,height:900});await audit(page,'identificacion-juridica',report,[320,1440].includes(width));}
  await continueStep(page);await reviewContact(page);
  assert.match(await page.locator('.account-details').innerText(),/Persona jurídica/);
  for(const value of privateValues)assert.equal((await page.locator('body').innerText()).includes(value),false);
  for(const width of widths){await page.setViewportSize({width,height:900});await audit(page,'revision-juridica',report,[320,1440].includes(width));}
  await page.getByRole('button',{name:'Anterior',exact:true}).click();
  assert.equal(await page.getByLabel('NIT',{exact:true}).inputValue(),legal.nit);
  await page.getByRole('radio',{name:'Persona natural',exact:true}).check();
  assert.equal(await page.getByLabel('Número de documento',{exact:true}).inputValue(),'');
  assert.equal(await page.getByLabel('Municipio',{exact:true}).inputValue(),legal.municipality);
  await page.getByRole('radio',{name:'Persona jurídica',exact:true}).check();
  assert.equal(await page.getByLabel('NIT',{exact:true}).inputValue(),'');
  await fillLegal(page); await continueStep(page); await continueStep(page);
  assert.equal(await page.getByLabel('Nombre público',{exact:true}).inputValue(),'');
  await page.getByRole('button',{name:'Completar perfiles después'}).click();
  await page.getByRole('button',{name:'Ver resumen'}).click();
  await page.getByRole('link',{name:'Ir a mi panel'}).click();
  await page.waitForURL('**/negocio');
  await page.locator('#business-navigation').getByRole('link',{name:'Configuración',exact:true}).click();
  assert.match(await page.locator('.account-details').innerText(),/Empresa Ficticia Nidú SAS/);
  assert.match(await page.locator('.account-details').innerText(),/Verificación\s*Pendiente/);
  for(const value of privateValues)assert.equal((await page.locator('body').innerText()).includes(value),false);
  for(const id of ['domicilio','hogar','guarderia']){
   await page.locator('#business-navigation').getByRole('link',{name:'Mis perfiles',exact:true}).click();
   await page.locator('[data-profile="'+id+'"]').getByRole('link',{name:/^Editar perfil/}).click();
   await page.getByLabel('Nombre público',{exact:true}).fill('Cuidado Ficticio '+id);
   assert.equal(await page.getByRole('button',{name:'Publicar perfil',exact:true}).isDisabled(),true);
   await page.getByRole('link',{name:'Vista previa privada',exact:true}).click();
   await page.waitForURL('**/vista-previa');
   const publicText=await page.locator('main').innerText();
   for(const value of [...privateValues,legal.email,legal.phone,legal.companyName,legal.representative.firstName+' '+legal.representative.lastName])assert.equal(publicText.includes(value),false,'Private data must not enter public profiles');
   assert.equal(await page.locator('main input, main select').count(),0);
  }
  for(const request of requests)for(const value of privateValues)assert.equal(decodeURIComponent(request.url+request.body).includes(value),false,'No identification in network traffic');
  await privacy(page,report);
  assert.equal(await page.evaluate(async()=> (await indexedDB.databases()).length),0);
  if(base.includes(':4174'))assert.equal(requests.some(r=>!['GET','HEAD'].includes(r.method)),false,'Export must never submit personal data');
  await page.reload();assert.match(await page.locator('h1').innerText(),/aún no tiene un borrador/);
  await page.goto(base+'/registro/prestador');
  await page.getByRole('checkbox',{name:/Cuidado a domicilio/}).check();await continueStep(page);
  assert.equal(await page.getByLabel('Número de documento',{exact:true}).inputValue(),'');
  report.checks.push('Natural/legal fields and requirements, invalid formats/email/NIT digit, inline errors and focus, leading zeros, backward navigation, contact preserved and identification cleared on switch, masked review, all three public previews exclude identification/contact, pending verification, no transmission or browser persistence, reload clearing');
  report.passed=true;
 }catch(error){report.failure=error.stack;process.exitCode=1;}
 finally{save('personal',report);console.log(JSON.stringify({passed:report.passed,failure:report.failure,audits:report.audits.length,errors:report.errors},null,2));await browser.close();}
})();
