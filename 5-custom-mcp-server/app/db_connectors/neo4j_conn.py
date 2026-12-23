import os
from neo4j import AsyncGraphDatabase
from dotenv import load_dotenv

load_dotenv()

class Neo4jConnector:
    def __init__(self):
        self.uri = os.getenv("NEO4J_URI", "bolt://neo4j-db:7687")
        self.user = os.getenv("NEO4J_USER", "neo4j")
        self.password = os.getenv("NEO4J_PASSWORD", "neo4j_secret_password")
        self.driver = AsyncGraphDatabase.driver(self.uri, auth=(self.user, self.password))

    async def execute_query(self, query: str, parameters: dict = None):
        async with self.driver.session() as session:
            result = await session.run(query, parameters or {})
            records = await result.data()
            return records

    async def close(self):
        await self.driver.close()

neo4j_db = Neo4jConnector()
