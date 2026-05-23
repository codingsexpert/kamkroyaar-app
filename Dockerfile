FROM node:22-bookworm-slim

WORKDIR /app

RUN apt-get update \
  && apt-get install -y --no-install-recommends python3 python3-venv python3-pip ghostscript \
  && rm -rf /var/lib/apt/lists/*

COPY package*.json ./
RUN npm install

COPY requirements-pdf.txt ./
RUN python3 -m venv /opt/pdf-venv \
  && /opt/pdf-venv/bin/pip install --no-cache-dir -r requirements-pdf.txt

COPY . .

ENV NODE_ENV=production
ENV PYTHON_PDF_BINARY=/opt/pdf-venv/bin/python
ENV PYTHON_PDF_SCRIPT=/app/scripts/compress_pdf.py
ENV PDF_COMPRESSION_BACKEND=auto

RUN npm run build

EXPOSE 3000

CMD ["npm", "run", "start"]
