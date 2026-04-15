"""Direct test runner."""
import asyncio
import os
os.environ['DATABASE_URL'] = 'sqlite+aiosqlite:///./test_direct.db'
os.environ['GOOGLE_API_KEY'] = 'test'
os.environ['ENVIRONMENT'] = 'development'

from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from httpx import ASGITransport, AsyncClient

from app.core.database import Base, get_db

async def main():
    engine = create_async_engine('sqlite+aiosqlite:///./test_direct.db', echo=False)
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    factory = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    async with factory() as session:
        from main import app

        async def override():
            yield session

        app.dependency_overrides[get_db] = override
        async with AsyncClient(transport=ASGITransport(app=app), base_url='http://test') as client:
            resp = await client.get('/api/profile?session_id=test-xxx')
            print('GET profile status:', resp.status_code)
            print('GET profile body:', resp.text[:500])

            resp2 = await client.post('/api/profile', json={
                'session_id': 'test-profile-01',
                'name': 'Test User',
                'state': 'Bihar',
            })
            print('POST profile status:', resp2.status_code)
            print('POST profile body:', resp2.text[:500])

        app.dependency_overrides.clear()

    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
    await engine.dispose()

asyncio.run(main())
