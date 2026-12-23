import os
from dotenv import load_dotenv
from langchain_neo4j import Neo4jGraph, GraphCypherQAChain
from langchain_core.prompts import PromptTemplate
from app.core.llm_client import get_llm

load_dotenv()

CYPHER_GENERATION_TEMPLATE = """Task: Generate a Cypher statement to query a Neo4j HR Talent Knowledge Graph.
Instructions:
- Use only the provided relationship types and properties in the schema.
- Do not use any other relationship types or properties that are not provided.
- Always return clear, readable columns.

Schema:
{schema}

Examples:
Question: Who reports to Amit Patel?
Cypher: MATCH (e:Employee)-[:REPORTS_TO]->(m:Employee {{name: 'Amit Patel'}}) RETURN e.name AS Employee, e.role AS Role

Question: Which employees know Python and are available?
Cypher: MATCH (e:Employee)-[:HAS_SKILL]->(s:Skill {{name: 'Python'}}) WHERE e.status = 'AVAILABLE' RETURN e.name AS Name, e.emp_code AS Code, e.role AS Role

Question: Who is working on Enterprise Graph AI?
Cypher: MATCH (e:Employee)-[r:WORKS_ON]->(p:Project {{name: 'Enterprise Graph AI'}}) RETURN e.name AS Name, r.role AS ProjectRole

Note: Do not include any explanations or apologies in your responses.
Do not respond to any questions that might ask anything else than for you to construct a Cypher statement.
Do not include any text except the generated Cypher statement.

The question is:
{question}"""

cypher_prompt = PromptTemplate(
    input_variables=["schema", "question"], 
    template=CYPHER_GENERATION_TEMPLATE
)

def query_hr_knowledge_graph(question: str) -> str:
    """
    Translates natural language HR questions into Cypher queries, runs them on Neo4j,
    and returns a natural language answer.
    """
    graph = Neo4jGraph(
        url=os.getenv("NEO4J_URI", "bolt://neo4j-db:7687"),
        username=os.getenv("NEO4J_USER", "neo4j"),
        password=os.getenv("NEO4J_PASSWORD", "neo4j_secret_password")
    )
    graph.refresh_schema()

    llm = get_llm()
    
    chain = GraphCypherQAChain.from_llm(
        llm=llm,
        graph=graph,
        cypher_prompt=cypher_prompt,
        verbose=True,
        allow_dangerous_requests=True
    )
    
    result = chain.invoke({"query": question})
    return result.get("result", "No relevant graph data found.")
