# Agent Design

## Autonomous Agent Requirements

- Independent objectives and goals.
- World perception and observation.
- Short-term and long-term memory.
- Autonomous decision-making.
- Multi-step action planning.
- Resource gathering and management.
- Settlement construction.
- Strategic adaptation.
- Communication and negotiation.
- Human-agent collaboration.
- Configurable behaviours.
- Model-independent intelligence.
- Validated world action execution.

## Agent Rules

- Agents are first-class participants within the world.
- Agents operate through validated action interfaces.
- Agents must respect world rules and resource constraints.
- Agents cannot bypass gameplay restrictions.
- Agents maintain independent goals and objectives.
- Agents may cooperate with humans and other agents.
- Agents may accept delegated responsibilities.
- Agent decisions should be observable and understandable.
- Routine actions should not require language model inference.
- External AI providers must remain optional.
- Agent failures must not compromise world integrity.
- External agents must operate within defined permissions.

## Autonomous Intelligence Technology

| Technology      | Purpose                             |
| --------------- | ----------------------------------- |
| Utility AI      | Autonomous decision-making          |
| GOAP            | Goal-oriented action planning       |
| Behaviour Trees | Routine agent behaviours            |
| AI SDK          | Optional language model integration |
| Ollama          | Optional local model inference      |

## Code Layout

Agent code lives in `apps/web/game/agents/`:

- `core/`
- `actions/`
- `behaviours/`
- `goals/`
- `planning/`
- `memory/`
- `perception/`
- `communication/`
- `decision/`

## Future Agent Technology

| Technology | Purpose                       |
| ---------- | ----------------------------- |
| pgvector   | Semantic agent memory         |
| LangGraph  | Advanced agent orchestration  |
| LiteLLM    | Model gateway                 |
| MCP        | External agent integration    |
| FastAPI    | Dedicated AI services         |
