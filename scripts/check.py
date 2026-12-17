from pathlib import Path
from playwright.sync_api import sync_playwright
import shutil,os
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROME_PATH'))
 for w,h in [(360,800),(390,844),(1440,960)]:
  page=b.new_page(viewport=dict(width=w,height=h))
  errors=[]
  page.on('pageerror',lambda err: errors.append(str(err)))
  page.set_default_timeout(1500)
  page.goto((Path(__file__).resolve().parents[1]/'prototype/index.html').as_uri())
  def check(name):
   assert not errors,errors
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
   if os.getenv('CAPTURE'):page.screenshot(path=f'/tmp/{name}{w}.png',full_page=True)
  check('A')
  page.locator('.item').last.click()
  assert '用掩码置位' in page.locator('.hero').inner_text(),errors
  page.locator('.go').click()
  check('B')
  for i in [0,2,1]:
   page.locator('.item').nth(i).click()
   assert ('答对' in page.locator('#feedback').inner_text())==(i==1)
  page.locator('.go').click()
  check('C')
  page.get_by_label('bit 2',exact=True).click()
  assert page.locator('output').inner_text().endswith('0x12')
  page.get_by_text('复位',exact=True).click()
  assert page.locator('output').inner_text().endswith('0x16')
  assert page.evaluate("Array.from({length:256},(_,i)=>{mask=i;draw();return el('out').innerText.split(' = ')[1]} )")==[f'0x{i|18:02X}' for i in range(256)]
  assert not errors
  print(w,'pass')
 b.close()
