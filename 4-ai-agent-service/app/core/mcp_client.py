import os
import traceback
from typing import Any, Dict, Type
from dotenv import load_dotenv
from pydantic import BaseModel, Field, create_model
from mcp import ClientSession
from mcp.client.sse import sse_client
from langchain_core.tools import StructuredTool, Tool
from langgraph.prebuilt import create_react_agent
from app.core.llm_client import get_llm
from app.chains.graph_rag_chain import query_hr_knowledge_graph

load_dotenv()

MCP_SERVER_URL = os.getenv("MCP_SERVER_URL", "http://custom-mcp-server:8003/sse")


def _build_args_schema(tool_name: str, input_schema: Dict[str, Any]) -> Type[BaseModel]:
    """MCP tool ke JSON inputSchema se Pydantic schema banata hai taaki Groq tool calling sahi chale."""
    properties = (input_schema or {}).get("properties", {})
    required = set((input_schema or {}).get("required", []))
    fields = {}

    type_map = {
        "string": str,
        "integer": int,
        "number": float,
        "boolean": bool,
    }

    for prop_name, prop_info in properties.items():
        py_type = type_map.get(prop_info.get("type", "string"), str)
        desc = prop_info.get("description", "")
        if prop_name in required:
            fields[prop_name] = (py_type, Field(..., description=desc))
        else:
            default_val = prop_info.get("default", None)
            fields[prop_name] = (py_type | None, Field(default=default_val, description=desc))

    return create_model(f"{tool_name}_Args", **fields)


async def run_hr_agent(user_query: str) -> str:
    """
    Connects to the Custom MCP Server over SSE, loads all remote MCP tools,
    combines them with the Graph RAG Cypher chain, and executes the ReAct AI Agent.
    """
    try:
        llm = get_llm()

        async with sse_client(MCP_SERVER_URL) as (read_stream, write_stream):
            async with ClientSession(read_stream, write_stream) as session:
                await session.initialize()

                # 1. Dynamically discover tools from Custom MCP Server
                mcp_tools_response = await session.list_tools()
                langchain_tools = []

                for mcp_tool in mcp_tools_response.tools:
                    def make_tool_fn(t_name: str):
                        async def _call_mcp_tool(**kwargs) -> str:
                            clean_args = {k: v for k, v in kwargs.items() if v is not None}
                            res = await session.call_tool(t_name, arguments=clean_args)
                            return "\n".join([c.text for c in res.content if hasattr(c, "text")])
                        return _call_mcp_tool

                    args_model = _build_args_schema(mcp_tool.name, mcp_tool.inputSchema)
                    lc_tool = StructuredTool.from_function(
                        coroutine=make_tool_fn(mcp_tool.name),
                        name=mcp_tool.name,
                        description=mcp_tool.description or f"MCP Tool: {mcp_tool.name}",
                        args_schema=args_model
                    )
                    langchain_tools.append(lc_tool)

                # 2. Add Graph RAG Cypher QA Chain
                graph_rag_tool = Tool(
                    name="deep_graph_cypher_qa",
                    func=query_hr_knowledge_graph,
                    description=(
                        "Use this tool ONLY ONCE for complex multi-hop organizational questions, reporting hierarchies, "
                        "counting total employees/projects, or general Neo4j Knowledge Graph queries."
                    )
                )
                langchain_tools.append(graph_rag_tool)

                # 3. Create LangGraph ReAct Agent with strict loop prevention
                system_prompt = (
                    "You are an intelligent Enterprise HR Copilot. Prefer using `search_talent_graph` for skill searches, "
                    "`check_leave_balance` for employee leave/status, and `assign_employee_to_project` for project assignments. "
                    "Use `deep_graph_cypher_qa` at most ONCE if needed. NEVER repeat the exact same tool call. "
                    "Once you receive tool output, immediately summarize it clearly and concisely for the user."
                )

                agent = create_react_agent(llm, tools=langchain_tools, prompt=system_prompt)

                # 4. Invoke Agent with recursion_limit=10 to avoid infinite loops
                response = await agent.ainvoke(
                    {"messages": [("user", user_query)]},
                    config={"recursion_limit": 10}
                )
                return response["messages"][-1].content

    except Exception as e:
        traceback.print_exc()
        if hasattr(e, "exceptions") and e.exceptions:
            sub_errors = "; ".join([f"{type(sub).__name__}: {sub}" for sub in e.exceptions])
            raise RuntimeError(sub_errors) from e
        raise
