#!/bin/bash
# Временная ссылка на сайт через Cloudflare, чтобы показать его.
# Включить: npm run show    Выключить: npm run hide
# Сайт работает на этом ноутбуке. Останавливаются только службы medas-site и medas-link, другие программы не трогаем.
set -euo pipefail
cd "$(dirname "$(readlink -f "$0")")/.."

port=3000
active() { systemctl --user is-active --quiet "$1"; }
fail() { echo "$1" >&2; exit 1; }

address() {
  local run
  run=$(systemctl --user show -p InvocationID --value medas-link)
  journalctl --user --no-pager -o cat "_SYSTEMD_INVOCATION_ID=$run" 2>/dev/null |
    grep -oE 'https://[a-z0-9-]+\.trycloudflare\.com' | grep -v '//api\.' | head -1 || true
}

show() {
  local cloudflared node url=""
  cloudflared=$(command -v cloudflared || echo "$HOME/.local/bin/cloudflared")
  [ -x "$cloudflared" ] || fail "Не найдена программа cloudflared."
  node=$(command -v node) || fail "Не найдена программа node."
  [ -f .env ] || fail "Нет файла .env с ключами Supabase."

  if active medas-link && active medas-site; then
    echo "Ссылка уже включена: $(address)"
    return
  fi

  if ! active medas-site; then
    if curl -s -o /dev/null -m 3 "http://localhost:$port"; then
      fail "Сайт уже запущен в другом окне (порт $port). Остановите его там клавишами Ctrl+C и повторите: npm run show"
    fi
    echo "Собираю свежую версию сайта…"
    "$node" node_modules/next/dist/bin/next build >/tmp/medas-build-"$UID".log 2>&1 || fail "Сайт не собрался. Подробности: /tmp/medas-build-$UID.log"
    systemd-run --user --quiet --collect --unit=medas-site --description="Сайт Medas" \
      --working-directory="$PWD" -p Restart=on-failure "$node" node_modules/next/dist/bin/next start -p "$port"
    for _ in $(seq 60); do curl -s -o /dev/null -m 2 "http://localhost:$port/ru" && break; sleep 0.5; done
    curl -s -o /dev/null -m 5 "http://localhost:$port/ru" || fail "Сайт не запустился."
  fi

  echo "Получаю ссылку у Cloudflare…"
  active medas-link || systemd-run --user --quiet --collect --unit=medas-link --description="Временная ссылка на сайт Medas" \
    "$cloudflared" tunnel --no-autoupdate --url "http://localhost:$port"
  for _ in $(seq 60); do
    url=$(address)
    [ -n "$url" ] && break
    active medas-link || break
    sleep 0.5
  done
  [ -n "$url" ] || { hide >/dev/null; fail "Cloudflare не дал ссылку. Проверьте интернет и повторите через минуту."; }

  # Адрес начинает работать не сразу. Спрашиваем о нём напрямую у Cloudflare:
  # если спросить ноутбук слишком рано, он запомнит, что такого адреса нет.
  for _ in $(seq 40); do
    curl -s -o /dev/null -m 5 --fail --doh-url https://1.1.1.1/dns-query "$url/ru" && { echo; echo "Ссылка работает: $url"; echo "Панель:          $url/admin"; echo "Ноутбук не выключайте и не закрывайте. Выключить ссылку: npm run hide"; return; }
    sleep 1
  done
  echo "Ссылка получена, но пока не отвечает. Попробуйте открыть её через минуту: $url"
}

hide() {
  systemctl --user stop medas-link medas-site 2>/dev/null || true
  if active medas-link || active medas-site; then fail "Не получилось выключить."; fi
  echo "Ссылка выключена, сайт остановлен. Старый адрес больше не работает."
}

case "${1:-}" in
  show) show ;;
  hide) hide ;;
  *) fail "Включить: npm run show. Выключить: npm run hide" ;;
esac
