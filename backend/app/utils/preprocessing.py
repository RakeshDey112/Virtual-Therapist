def normalize_vector(v):
    import numpy as np
    return list(np.array(v) / (max(v) + 1e-9))
