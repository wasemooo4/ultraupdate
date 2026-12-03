#!/usr/bin/env python3
"""Exercise original project_design() (AST extracted from server.py) using two revisions.
No production server, disk writes or user credentials are touched.
"""
import ast,asyncio,copy,types,unittest
from pathlib import Path
from aiohttp import web
SRC=Path(__file__).resolve().parents[3]/'backend/server.py'
root=ast.parse(SRC.read_text('utf8'))
fn=next(node for node in root.body if isinstance(node,ast.AsyncFunctionDef) and node.name=='project_design')
code=compile(ast.Module(body=[fn],type_ignores=[]),str(SRC),'exec')

class FakeRequest:
 def __init__(self,revision):
  self.revision=revision;self.match_info={'pid':'test'}

class ConflictTests(unittest.IsolatedAsyncioTestCase):
 async def test_two_clients_conflict_and_disk_commit_failure(self):
  p={'id':'test','owner':'alice','name':'Test','revision':12,'design':{'widgets':[{'id':'keep'}], 'tabs':[]}}
  commits=[];events=[]
  async def body(req):return {'revision':req.revision,'design':{'widgets':[{'id':'new'}],'tabs':[]}}
  async def none(*args):return None
  def persist(project):commits.append(copy.deepcopy(project))
  env={
   'session_user':lambda req:{'username':'alice'},'csrf':lambda req:None,
   'body':body,'project_access':lambda *args:(p,'owner'),
   'is_guest':lambda user:False,'must_write':lambda user:None,
   'lock':asyncio.Lock(),'asyncio':asyncio,'copy':copy,'web':web,'time':types.SimpleNamespace(time=lambda:12345),
   'gpio_widget_definitions':lambda design:[],
   'platform_extensions':types.SimpleNamespace(validate_design=lambda *args:None),
   'persist_project':persist,
   'project_event':none,'parent_notify_subscribers':none,
   'tg_broadcast_mode':none,'GPIO_SYNC_STATUS':{},'gpio_push_device':none,
  }
  exec(code,env)
  handler=env['project_design']
  first=await handler(FakeRequest(12))
  self.assertEqual(first.status,200)
  self.assertEqual(p['revision'],13)
  self.assertEqual(len(commits),1)
  self.assertEqual(p['design']['widgets'][0]['id'],'new')
  before=copy.deepcopy(p)
  with self.assertRaises(web.HTTPConflict):
   await handler(FakeRequest(12))
  self.assertEqual(p,before)
  self.assertEqual(len(commits),1)
  # A failed disk write must not advance the revision or modify in-memory project.
  env['persist_project']=lambda proposed:(_ for _ in ()).throw(OSError('fake disk full'))
  with self.assertRaises(OSError):
   await handler(FakeRequest(13))
  self.assertEqual(p,before)
  print('PASS: two clients, stale revision rejected; failed persistence does not change state')

if __name__=='__main__':unittest.main()
