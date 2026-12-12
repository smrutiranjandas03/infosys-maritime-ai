
ARG BASE=python:3.11-slim
FROM ${BASE}

ARG TORCH_INDEX=https://download.pytorch.org/whl/cpu
ARG GPU=0

ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    HF_HOME=/hf-cache \
    APP_DATA_DIR=/data

RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 \
    python3-pip \
    python3-venv \
    build-essential \
    cmake \
    git \
    libgomp1 \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*

RUN python3 -m venv /opt/venv

ENV PATH=/opt/venv/bin:$PATH

WORKDIR /app

COPY requirements.txt .

RUN pip install --no-cache-dir torch==2.6.0 --index-url "$TORCH_INDEX"

RUN pip install --no-cache-dir -r requirements.txt

RUN if [ "$GPU" = 1 ]; then \
        pip install --no-cache-dir bitsandbytes==0.45.5; \
    else \
        CMAKE_ARGS="-DGGML_NATIVE=OFF -DGGML_CCACHE=OFF" \
        CMAKE_BUILD_PARALLEL_LEVEL=2 \
        pip install --no-cache-dir llama-cpp-python==0.3.8; \
    fi

RUN useradd -m -u 10001 appuser \
    && mkdir -p /data /hf-cache \
    && chown -R appuser:appuser /data /hf-cache

COPY --chown=appuser:appuser . .

COPY --chown=appuser:appuser taught_seed.csv /app/taught_seed.csv

COPY --chown=appuser:appuser entrypoint.sh /app/entrypoint.sh

RUN sed -i 's/\r$//' /app/entrypoint.sh \
    && chmod +x /app/entrypoint.sh

USER appuser

EXPOSE 8000

ENTRYPOINT ["/app/entrypoint.sh"]