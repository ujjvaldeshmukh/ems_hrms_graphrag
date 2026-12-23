import os
import asyncpg
from dotenv import load_dotenv

load_dotenv()

class PostgresDB:
    def __init__(self):
        self.user = os.getenv("POSTGRES_USER", "hr_admin")
        self.password = os.getenv("POSTGRES_PASSWORD", "hr_secret_password")
        self.database = os.getenv("POSTGRES_DB", "hrms_db")
        self.host = os.getenv("POSTGRES_HOST", "postgres-db")
        self.port = os.getenv("POSTGRES_PORT", "5432")
        self.pool = None

    async def get_pool(self):
        if self.pool is None:
            self.pool = await asyncpg.create_pool(
                user=self.user,
                password=self.password,
                database=self.database,
                host=self.host,
                port=self.port,
                min_size=1,
                max_size=5
            )
        return self.pool

    async def fetch_all(self, query: str, *args):
        pool = await self.get_pool()
        async with pool.acquire() as conn:
            rows = await conn.fetch(query, *args)
            return [dict(row) for row in rows]

    async def fetch_one(self, query: str, *args):
        pool = await self.get_pool()
        async with pool.acquire() as conn:
            row = await conn.fetchrow(query, *args)
            return dict(row) if row else None

    async def execute(self, query: str, *args):
        pool = await self.get_pool()
        async with pool.acquire() as conn:
            return await conn.execute(query, *args)

pg_db = PostgresDB()
