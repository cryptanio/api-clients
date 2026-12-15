import json
from cryptanio import Cryptanio

if __name__ == "__main__":
    print(json.dumps(Cryptanio().get_health(), indent=2))
