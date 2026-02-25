import os
import json
from datetime import datetime
from typing import Any

def save_log(folder_name: str, data: Any, ext: str, prefix: str = "log", enabled: bool = True):
    """
    Unified logging function to save generated texts, JSON outputs, or HTML.
    
    :param folder_name: Subfolder inside the 'logs' directory.
    :param data: The text string or dictionary to be saved.
    :param ext: The file extension (e.g., 'json', 'html', 'txt').
    :param prefix: Prefix for the filename.
    :param enabled: If False, skip logging and return immediately.
    """
    if not enabled:
        return
        
    log_dir = os.path.join("logs", folder_name)
    os.makedirs(log_dir, exist_ok=True)
    
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    log_filename = f"{prefix}_{timestamp}.{ext}"
    log_path = os.path.join(log_dir, log_filename)
    
    try:
        with open(log_path, "w", encoding="utf-8") as f:
            # Save as JSON if data is a dict or list regardless of extension, or if extension is 'json'
            if isinstance(data, (dict, list)):
                json.dump(data, f, indent=2)
            else:
                f.write(str(data))
        print(f"Log saved to {log_path}")
    except Exception as e:
        print(f"Failed to save log {log_filename}: {e}")
