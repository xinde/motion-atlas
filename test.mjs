import {chromium} from 'playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader']})
const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'})
const url=process.env.URL||'http://127.0.0.1:5173/'
let errors=[]
page.on('pageerror',e=>{console.log(e);errors.push(e)})
page.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log(m.text().slice(0,350))})
page.setDefaultTimeout(6500)
try{
if(process.argv.includes('--thumbs')){
  await page.goto(url+'?thumb')
  await page.waitForFunction(()=>window.drawThumbnail)
  for(let i=0;i<12;i++){
    const data=await page.evaluate(i=>{window.drawThumbnail(i);return document.querySelector('canvas').toDataURL('image/webp',.94)},i)
    fs.writeFileSync('public/thumb/'+(i+1)+'.webp',Buffer.from(data.split(',')[1],'base64'))
  }
}
await page.goto(url)
await page.waitForSelector('#play svg')
await page.waitForTimeout(400)
await page.screenshot({path:'/tmp/atlas.png'})
for(const [width,height] of [[1280,720],[375,812],[820,840]]){
  await page.setViewportSize({width,height})
  await page.waitForTimeout(250)
  await page.screenshot({path:'/tmp/atlas'+width+'.png'})
}
await page.setViewportSize({width:1360,height:860})
await page.click('#all')
await page.screenshot({path:'/tmp/atlasAll.png'})
await page.click('#close')
if(process.argv.includes('--quick')){assert.deepEqual(errors,[])}else{
  const click=sel=>page.locator(sel).click()
  const photo=async name=>{
    await page.waitForTimeout(200)
    await page.screenshot({path:'/tmp/atlas'+name+'.png'})
  }
  const output=()=>page.locator('output').innerText()
  await click('#restart');assert.equal(await output(),'0°')
  await page.keyboard.press('ArrowRight');assert.equal(await output(),'1°')
  await click('#speed');await click('#speeds button:last-child')
  await click('#reverse');await click('#play')
  await page.waitForTimeout(360)
  await click('#play')
  assert.ok(parseFloat(await output())>180)
  await click('#reverse')
  const rect=await page.locator('#phase').boundingBox()
  await page.mouse.click(rect.x+rect.width/2,rect.y+9)
  assert.ok(Math.abs(parseFloat(await output())-180)<2)
  await click('#plus');await click('#minus')
  await click('#tags');assert.ok(await page.locator('#labels').isHidden())
  await click('#tags')
  for(const name of ['正面','右侧','背面','俯视','仰视','左侧','立体']){
    await click('#views')
    await page.getByRole('button',{name,exact:true}).click()
    if(['右侧','背面','正面'].includes(name))await photo(name)
  }
  await page.mouse.move(740,380);await page.mouse.down()
  await page.mouse.move(981,460,{steps:7});await page.mouse.up()
  await photo('Rotated')
  await click('#home');await click('#help');await page.keyboard.press('Escape')
  await click('#full');await page.waitForTimeout(250)
  assert.ok(await page.locator('.library').isHidden())
  await click('#full');await page.waitForTimeout(250)
  for(let k=1;k<=12;k++){
    await click('#all');await click('.gallery button:nth-child('+k+')')
    await page.waitForSelector('#list button:nth-child('+k+')[aria-current=true]')
    await click('#principle')
    assert.ok(await page.locator('dialog p').count()>=2)
    await click('#close')
    if([3,5,7,10,11].includes(k))await photo('m'+k)
  }
  await page.setViewportSize({width:375,height:812})
  await click('#views');await click('#viewMenu button:nth-child(3)')
  await click('#home');await click('#all');await click('.gallery button:first-child')
  await page.waitForSelector('#list button:first-child[aria-current=true]')
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  assert.deepEqual(errors,[])
}
console.log('Browser checks passed',url)
} finally{await browser.close()}
