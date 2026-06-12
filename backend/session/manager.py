"""
Synapse Health — Session Manager
In-memory session store with Redis-ready interface.
"""

import time
import uuid
from typing import Dict, Any, Optional

# ── Try Redis, fall back to in-memory ──
_redis_client = None
_memory_store: Dict[str, Dict[str, Any]] = {}

SESSION_TTL = 1800  # 30 minutes


def _try_redis():
    """Attempt Redis connection (non-blocking)."""
    global _redis_client
    try:
        import redis
        client = redis.Redis(host="localhost", port=6379, db=0, decode_responses=True, socket_timeout=1)
        client.ping()
        _redis_client = client
        print("✅ Redis connected — using Redis session store")
    except Exception:
        _redis_client = None
        print("⚠️  Redis unavailable — using in-memory session store")


def init():
    """Initialize session store."""
    _try_redis()


def create_session(session_id: str = None) -> Dict[str, Any]:
    """Create a new triage session."""
    sid = session_id or f"sess_{uuid.uuid4().hex[:12]}"
    session = {
        "session_id": sid,
        "created_at": time.time(),
        "updated_at": time.time(),
        "step": 0,
        "answers": {},
        "triage_result": None,
        "status": "created",
    }

    if _redis_client:
        import json
        _redis_client.setex(f"session:{sid}", SESSION_TTL, json.dumps(session))
    else:
        _memory_store[sid] = session

    return session


def get_session(session_id: str) -> Optional[Dict[str, Any]]:
    """Retrieve a session by ID."""
    if _redis_client:
        import json
        data = _redis_client.get(f"session:{session_id}")
        return json.loads(data) if data else None
    return _memory_store.get(session_id)


def update_session(session_id: str, updates: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    """Update an existing session."""
    session = get_session(session_id)
    if not session:
        session = create_session(session_id)

    session.update(updates)
    session["updated_at"] = time.time()

    if _redis_client:
        import json
        _redis_client.setex(f"session:{session_id}", SESSION_TTL, json.dumps(session))
    else:
        _memory_store[session_id] = session

    return session


def delete_session(session_id: str) -> bool:
    """Delete a session."""
    if _redis_client:
        return _redis_client.delete(f"session:{session_id}") > 0
    return _memory_store.pop(session_id, None) is not None


def get_stats() -> Dict[str, Any]:
    """Get session store statistics."""
    if _redis_client:
        keys = _redis_client.keys("session:*")
        return {
            "store": "redis",
            "active_sessions": len(keys),
            "ttl_seconds": SESSION_TTL,
        }
    # Clean expired in-memory sessions
    now = time.time()
    expired = [k for k, v in _memory_store.items() if now - v.get("updated_at", 0) > SESSION_TTL]
    for k in expired:
        del _memory_store[k]
    return {
        "store": "in-memory",
        "active_sessions": len(_memory_store),
        "ttl_seconds": SESSION_TTL,
    }
