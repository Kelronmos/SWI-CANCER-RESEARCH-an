import uuid
import time
import platform
import os

def create_identity(component_id="default"):
    return {
        "system_id": platform.node(),
        "execution_id": str(uuid.uuid4()),
        "session_id": str(uuid.uuid4()),
        "component_id": component_id,
        "version": "1.0",
        "timestamp": str(time.time()),
        "pid": os.getpid()
    }
