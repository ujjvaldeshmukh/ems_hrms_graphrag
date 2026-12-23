import os
from dotenv import load_dotenv
from mcp import ClientSession
from mcp.client.sse import sse_client
from langchain_core.tools import StructuredTool, Tool
from langgraph.prebuilt import create_react_agent
from app.core.llm_client import get_llm
from app.chains.graph_rag_chain import query_hr_knowledge_graph

load_dotenv()

MCP_SERVER_URL = os.getenv("MCP_SERVER_URL", "http://custom-mcp-server:8003/sse")

async def run_hr_agent(user_query: str) -> str:
    """
    Connects to the Custom MCP Server over SSE, loads all remote MCP tools,
    combines them with the Graph RAG Cypher chain, and executes the ReAct AI Agent.
    """
    llm = get_llm()

    # Connect to Custom MCP Server via SSE
    async with sse_client(MCP_SERVER_URL) as (read_stream, write_stream):
        async with ClientSession(read_stream, write_stream) as session:
            await session.initialize()
            
            # 1. Dynamically discover tools from our Custom MCP Server
            mcp_tools_response = await session.list_tools()
            langchain_tools = []

            for mcp_tool in mcp_tools_response.tools:
                # Create an async wrapper for each MCP tool
                def make_tool_fn(t_name: str):
                    async def _call_mcp_tool(**kwargs) -> str:
                        res = await session.call_tool(t_name, arguments=kwargs)
                        return "\n".join([c.text for c in res.content if hasattr(c, "text")])
                    return _call_mcp_tool

                lc_tool = StructuredTool.from_function(
                    coroutine=make_tool_fn(mcp_tool.name),
                    name=mcp_tool.name,
                    description=mcp_tool.description or f"MCP Tool: {mcp_tool.name}"
                )
                langchain_tools.append(lc_tool)

            # 2. Add the Deep Graph RAG Cypher QA Chain as a fallback/complex reasoning tool
            graph_rag_tool = Tool(
                name="deep_graph_cypher_qa",
                func=query_hr_knowledge_graph,
                description=(
                    "Use this tool for complex multi-hop organizational questions, reporting hierarchies "
                    "(e.g., who reports to whom), or general Neo4j Knowledge Graph queries."
                )
            )
            langchain_tools.append(graph_rag_tool)

            # 3. Create LangGraph ReAct Agent with System Prompt
            system_prompt = (
                "You are an intelligent Enterprise HR Copilot. You have access to Custom MCP Tools "
                "and a Neo4j Talent Knowledge Graph. Always check employee availability or leave status "
                "before assigning them to a project. Respond clearly, concisely, and professionally."
            )
            
            agent = create_react_agent(llm, tools=langchain_tools, prompt=system_prompt)
            
            # 4. Invoke Agent
            response = await agent.ainvoke({"messages": [("user", user_query)]})
            final_message = response["messages"][-1].content
            return final_message
