import os, sys, traceback
os.environ['DATABASE_URL'] = 'sqlite+aiosqlite:///./test.db'
os.environ['GOOGLE_API_KEY'] = 'test'
os.environ['ENVIRONMENT'] = 'development'

import warnings
warnings.filterwarnings('ignore')

try:
    import main
    print('SUCCESS: main imported')
except Exception as e:
    print('FAIL:', repr(e))
    traceback.print_exc()
