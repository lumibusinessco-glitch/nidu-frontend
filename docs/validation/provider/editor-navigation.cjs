const { launch, privacy, base, assert, watch, save } = require('./helpers.cjs');
const { seed } = require('./onboarding.cjs');
(async () => {
 const {browser,page}=await launch();
 const report={audits:[],checks:[]};watch(page,report);
 try {
  await seed(page);
  await page.getByRole('link',{name:'Ir a mi panel'}).click();
  await page.getByRole('navigation',{name:'Administración de negocio'}).getByRole('link',{name:'Agenda',exact:true}).click();
  await page.getByRole('link',{name:'Agenda · Hogar',exact:true}).click();
  await page.locator('#disponibilidad').waitFor();
  await page.waitForFunction(()=>document.activeElement.id==='disponibilidad',null,{timeout:5000});
  await privacy(page,report);
  await page.reload();
  assert.match(await page.locator('h1').innerText(),/aún no tiene un borrador/);
  assert.equal(await page.locator('input[type="file"]').count(),0);
  report.checks.push('Agenda deep link focuses availability after navigation; reload clears draft');
  report.passed=true;
 } catch(error) {
  report.failure=error.stack;
  report.focus=await page.evaluate(()=>({active:document.activeElement.outerHTML.slice(0,160),hash:location.hash,top:document.querySelector('#disponibilidad')?.getBoundingClientRect().top}));
  process.exitCode=1;
 } finally {save('editor-navigation',report);console.log(JSON.stringify(report,null,2));await browser.close();}
})();
