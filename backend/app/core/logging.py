"""Standard logging setup to avoid Cloud Run TypeErrors."""
import logging
import sys
import json

def configure_logging() -> None:
    # Basic config for standard output
    logging.basicConfig(
        format="%(message)s",
        stream=sys.stdout,
        level=logging.INFO,
        force=True, # Force override uvicorn's default root logger block so our logs print to the terminal
    )

def get_logger(name: str = "govbridge-api"):
    return JSONLogger(name)

# Mock structlog behavior if needed or just provide a standard logger
class JSONLogger:
    def __init__(self, name):
        self.logger = logging.getLogger(name)
    
    def info(self, msg, **kwargs):
        log_str = json.dumps({"level": "INFO", "event": msg, **kwargs})
        self.logger.info(log_str)
        print(log_str, flush=True)

    def error(self, msg, **kwargs):
        log_str = json.dumps({"level": "ERROR", "event": msg, **kwargs})
        self.logger.error(log_str)
        print(log_str, flush=True)

    def warning(self, msg, **kwargs):
        log_str = json.dumps({"level": "WARNING", "event": msg, **kwargs})
        self.logger.warning(log_str)
        print(log_str, flush=True)
