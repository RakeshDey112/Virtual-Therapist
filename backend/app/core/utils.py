import time
import uuid
from typing import Any
import json

def now_ts() -> str:
    """ISO timestamp"""
    return time.strftime("%Y-%m-%dT%H:%M:%S", time.gmtime())

def generate_id(prefix: str = "") -> str:
    return f"{prefix}{uuid.uuid4().hex}"

def safe_json_dumps(obj: Any) -> str:
    try:
        return json.dumps(obj, default=str)
    except Exception:
        return str(obj)
