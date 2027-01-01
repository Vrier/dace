#!/usr/bin/env bash
# ===========================================================================
# DACE: let the server read the repository with a key of its own, so that the
# repository can be private. Run as root from the Hetzner web console:
#
#   bash /srv/dace/deploy/deploy-key.sh
#
# (That file is already on the server, because /srv/dace is a clone of the
# repository.) The script
#   1. makes an SSH key that only the "compose" user can read;
#   2. shows the PUBLIC half at https://dace.tstephen.com/server-key.txt while it
#      waits, so that it can be copied in a browser: copying out of the web
#      console is unreliable. A public key is not a secret;
#   3. waits until the key has been added on GitHub, read-only, at
#      https://github.com/Vrier/dace/settings/keys ;
#   4. only then moves the clone from the public address to the key, fetches
#      once, and takes the public key off the site again.
# Until step 4 nothing changes, and the site goes on updating as before. If the
# fetch in step 4 fails, the old address is put back. The cron job stays as it is.
# Safe to run again: it then only checks that the key works.
# ===========================================================================
set -euo pipefail

REPO_SSH="${DACE_REPO_SSH:-git@github.com:Vrier/dace.git}"
DIR="${DACE_DIR:-/srv/dace}"
KEYDIR="${DACE_KEYDIR:-/etc/dace-deploy}"
RUN_AS="${DACE_USER:-compose}"
SITE="${DACE_SITE:-https://dace.tstephen.com}"
WAIT_ROUNDS="${DACE_WAIT_ROUNDS:-180}"   # times 10 seconds: half an hour
WAIT_STEP="${DACE_WAIT_STEP:-10}"
# GitHub's own key, from docs.github.com ("GitHub's SSH key fingerprints"):
# SHA256:+DiY3wvvV6TuJJhbpZisF/zLDA0zPMSvHdkr4UvCOqU
HOST_KEY="${DACE_HOST_KEY:-github.com ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIOMqqnkVzrm0SdG6UOoqKLsabgH5C9okWi0dh2l9GKJl}"

KEY="$KEYDIR/id_ed25519"
KNOWN="$KEYDIR/known_hosts"
SHOWN="$DIR/site/server-key.txt"
SSH_CMD="ssh -i $KEY -o IdentitiesOnly=yes -o BatchMode=yes -o ConnectTimeout=15 -o StrictHostKeyChecking=yes -o UserKnownHostsFile=$KNOWN"

as_user() { runuser -u "$RUN_AS" -- env HOME="$KEYDIR" "$@"; }
key_works() { as_user env GIT_SSH_COMMAND="$SSH_CMD" git ls-remote --exit-code "$REPO_SSH" refs/heads/live; }

# Everything is in main(), so that bash has read the whole file before it starts:
# the cron job may replace this very file while it runs.
main() {
  [ "$(id -u)" -eq 0 ] || { echo "Run this as root."; exit 1; }
  id "$RUN_AS" >/dev/null 2>&1 || { echo "There is no '$RUN_AS' user on this server."; exit 1; }
  command -v ssh-keygen >/dev/null || { echo "ssh is not installed: apt install openssh-client"; exit 1; }

  echo "== 1/4  The server's key"
  install -d -m 700 -o "$RUN_AS" -g "$RUN_AS" "$KEYDIR"
  if [ -f "$KEY" ]; then
    echo "   there already"
  else
    as_user ssh-keygen -q -t ed25519 -N "" -C "dace server (read only)" -f "$KEY"
    echo "   made"
  fi
  printf '%s\n' "$HOST_KEY" > "$KNOWN"
  chown "$RUN_AS:$RUN_AS" "$KNOWN"; chmod 600 "$KNOWN"

  if key_works >/dev/null 2>&1; then
    echo "== 2/4  GitHub accepts the key already"
    echo "== 3/4  Nothing to wait for"
  else
    echo "== 2/4  Add the key on GitHub"
    if [ -d "$DIR/site" ]; then
      trap 'rm -f "$SHOWN"' EXIT
      cp "$KEY.pub" "$SHOWN"; chmod 644 "$SHOWN"
      echo "   1. Open     $SITE/server-key.txt   and copy the whole line."
    else
      echo "   1. Copy this line:"; cat "$KEY.pub"
    fi
    echo "   2. Open     https://github.com/Vrier/dace/settings/keys"
    echo "   3. Choose   Add deploy key. Title: dace server. Paste the line."
    echo "   4. Leave    Allow write access   UNticked, and choose Add key."
    echo "== 3/4  Waiting for GitHub to accept it (Ctrl+C stops; nothing has changed yet)"
    local ok="" _
    for _ in $(seq 1 "$WAIT_ROUNDS"); do
      if key_works >/dev/null 2>&1; then ok=1; break; fi
      sleep "$WAIT_STEP"
    done
    if [ -z "$ok" ]; then
      echo "   Not accepted in time. Nothing has changed. GitHub's last answer:"
      { key_works 2>&1 >/dev/null || true; } | grep -iE 'denied|failed|timed|refused|resolve|not found' | head -3 | sed 's/^/     /' || true
      echo "   Run this again when the key is there."
      exit 1
    fi
    echo "   accepted"
  fi

  echo "== 4/4  $DIR"
  if [ -d "$DIR/.git" ]; then
    local old; old="$(as_user git -C "$DIR" remote get-url origin)"
    as_user git -C "$DIR" config core.sshCommand "$SSH_CMD"
    as_user git -C "$DIR" remote set-url origin "$REPO_SSH"
    # the cron job may hold git's lock for a moment: try a few times
    local done_="" _
    for _ in 1 2 3 4 5; do
      if as_user git -C "$DIR" fetch -q origin live && as_user git -C "$DIR" reset -q --hard FETCH_HEAD; then done_=1; break; fi
      sleep 3
    done
    if [ -z "$done_" ]; then
      as_user git -C "$DIR" remote set-url origin "$old"
      echo "   FAILED to fetch with the key. The old address is back, and the site updates as before."
      exit 1
    fi
  else
    # a new server: the first clone (then run deploy/setup-server.sh)
    install -d -o "$RUN_AS" -g "$RUN_AS" "$DIR"
    as_user env GIT_SSH_COMMAND="$SSH_CMD" git clone -q --branch live "$REPO_SSH" "$DIR"
    as_user git -C "$DIR" config core.sshCommand "$SSH_CMD"
  fi
  rm -f "$SHOWN"

  echo "   now at $(as_user git -C "$DIR" log -1 --format='%h, %cd' --date=short)"
  echo
  echo "DONE. The server reads the repository with its own key."
  echo "The repository can be made private now: on GitHub, Settings, at the bottom"
  echo "Danger Zone, Change visibility."
}

main "$@"; exit
