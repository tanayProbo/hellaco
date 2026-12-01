FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

# G-A6: Create a dedicated non-root user before installing the package.
# UID 10001 is a conventional non-root UID that avoids conflicts with well-known
# system UIDs (0-999 on Debian/Ubuntu) while being below the 65535 nobody range.
#
# Pre-create the XDG dirs Hellaco uses (platformdirs → ~/.config|.local/share|.local/state
# |.cache /hellaco) owned by the non-root user. The compose recipe mounts NAMED volumes onto
# these paths; a named volume initialises from the image directory it covers, so it inherits
# this `hellaco` ownership and the non-root user can actually write to it. (A host bind mount
# would be created root-owned and break writes for uid 10001 — hence named volumes.)
RUN useradd --create-home --uid 10001 hellaco \
 && mkdir -p /home/hellaco/.config/hellaco \
             /home/hellaco/.local/share/hellaco \
             /home/hellaco/.local/state/hellaco \
             /home/hellaco/.cache/hellaco \
 && chown -R hellaco:hellaco /home/hellaco

WORKDIR /app

# Install the package as root (pip needs write access to site-packages), then
# hand ownership of the working directory to the non-root user.
COPY pyproject.toml README.md /app/
COPY src /app/src
RUN pip install --no-cache-dir . && chown -R hellaco:hellaco /app

# Switch to the non-root user for all subsequent layers and at runtime.
USER hellaco

EXPOSE 8787

CMD ["hellaco", "gateway", "--host", "0.0.0.0", "--port", "8787", "--runtime"]
