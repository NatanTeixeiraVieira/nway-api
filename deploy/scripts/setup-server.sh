#!/usr/bin/env bash
# One-time server preparation for Ubuntu 24.04. Safe to run again. Usage:
#   scp deploy/scripts/setup-server.sh root@SERVER_IP:/tmp/
#   ssh root@SERVER_IP "bash /tmp/setup-server.sh '$(cat ~/.ssh/id_ed25519.pub)' '$(cat ~/.ssh/nway_deploy.pub)'"
set -euo pipefail

personal_key="${1:?first argument: your personal SSH public key}"
ci_key="${2:?second argument: the CI SSH public key}"

app_dir=/opt/nway
deploy_user=deploy

[[ "$(id -u)" -eq 0 ]] || { echo "Run as root." >&2; exit 1; }
# shellcheck source=/dev/null
[[ "$(. /etc/os-release && echo "$ID")" == "ubuntu" ]] || { echo "Only Ubuntu is supported." >&2; exit 1; }

export DEBIAN_FRONTEND=noninteractive

echo "==> System packages"
apt-get update -y
apt-get upgrade -y
apt-get install -y ca-certificates curl ufw fail2ban unattended-upgrades
systemctl enable --now fail2ban
dpkg-reconfigure -f noninteractive unattended-upgrades

echo "==> Docker"
if ! command -v docker >/dev/null; then
  install -m 0755 -d /etc/apt/keyrings
  curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
  chmod a+r /etc/apt/keyrings/docker.asc
  # shellcheck source=/dev/null
  codename="$(. /etc/os-release && echo "$VERSION_CODENAME")"
  echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $codename stable" \
    > /etc/apt/sources.list.d/docker.list
  apt-get update -y
  apt-get install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin
fi
cat > /etc/docker/daemon.json <<'JSON'
{
  "log-driver": "json-file",
  "log-opts": { "max-size": "10m", "max-file": "5" }
}
JSON
systemctl enable docker
systemctl restart docker

echo "==> Deploy user"
id "$deploy_user" >/dev/null 2>&1 || useradd -m -s /bin/bash "$deploy_user"
usermod -aG docker "$deploy_user"
install -d -m 700 -o "$deploy_user" -g "$deploy_user" "/home/$deploy_user/.ssh"
printf '%s\n%s\n' "$personal_key" "$ci_key" > "/home/$deploy_user/.ssh/authorized_keys"
chown "$deploy_user:$deploy_user" "/home/$deploy_user/.ssh/authorized_keys"
chmod 600 "/home/$deploy_user/.ssh/authorized_keys"
install -d -m 755 -o "$deploy_user" -g "$deploy_user" "$app_dir"

echo "==> SSH: keys only"
# Root keeps key-based access so the server stays manageable with passwords off.
install -d -m 700 /root/.ssh
grep -qxF "$personal_key" /root/.ssh/authorized_keys 2>/dev/null \
  || echo "$personal_key" >> /root/.ssh/authorized_keys
chmod 600 /root/.ssh/authorized_keys
cat > /etc/ssh/sshd_config.d/00-nway.conf <<'CONF'
PasswordAuthentication no
KbdInteractiveAuthentication no
PermitRootLogin prohibit-password
CONF
sshd -t
systemctl reload ssh

echo "==> Firewall: SSH only"
ufw --force reset >/dev/null
ufw default deny incoming
ufw default allow outgoing
ufw allow OpenSSH
ufw --force enable

echo "==> Swap"
if ! swapon --show | grep -q .; then
  fallocate -l 2G /swapfile
  chmod 600 /swapfile
  mkswap /swapfile
  swapon /swapfile
  grep -q '^/swapfile ' /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi
sysctl -q -w vm.swappiness=10
echo 'vm.swappiness=10' > /etc/sysctl.d/99-nway.conf

echo "==> Checks"
total_mem_mb="$(free -m | awk '/^Mem:/ {print $2}')"
if [[ "$total_mem_mb" -lt 900 ]]; then
  echo "WARNING: ${total_mem_mb} MB of RAM. The stack needs at least 1 GB plus the swap."
fi

echo "Done. Test before closing this session: ssh $deploy_user@<SERVER_IP> docker ps"
