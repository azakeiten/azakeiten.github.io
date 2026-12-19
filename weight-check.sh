#!/bin/sh
# weight-check.sh — ページの「重さ」の点検（公開の前に sh weight-check.sh）
#  ・各ページが最初に読みこむ HTML・CSS・JS を、実際に届く大きさ（gzip）で合計する
#  ・あとから読みこむもの（写真・あとで読むクイズの問題など）は数えない
#  ・予算（BUDGET_KB）をこえたページには「⚠ 重い」と出す
BUDGET_KB=${BUDGET_KB:-175}
cd "$(dirname "$0")"
printf '%-18s %6s %6s %6s %7s\n' page html css js total
for p in *.html; do
  case $p in admin.html|offline.html|404.html|sponsor-kit.html) continue;; esac
  html=$(gzip -c "$p" | wc -c)
  c=$(grep -o "href=\"[a-z0-9-]*.min.css" "$p" | head -1 | sed "s/href=\"//"); css=0; [ -n "$c" ] && [ -f "$c" ] && css=$(gzip -c "$c" | wc -c)
  js=0
  for s in $(grep -o '<script src="[a-z0-9-]*\.js' "$p" | sed 's/<script src="//'); do
    [ -f "$s" ] && js=$((js + $(gzip -c "$s" | wc -c)))
  done
  total=$(( (html + css + js) / 1024 ))
  mark=''; [ "$total" -gt "$BUDGET_KB" ] && mark='  ⚠ 重い'
  printf '%-18s %5dK %5dK %5dK %6dK%s\n' "$p" $((html/1024)) $((css/1024)) $((js/1024)) "$total" "$mark"
done
echo "予算: 1 ページ ${BUDGET_KB}KB まで（写真は別）"

# サイト全体の総点検（数の表示・サイトの中のリンク）
perl site-check.pl || echo "!! 上の総点検の結果を直してから公開してください"

# 実験の登録もれ・お札マンのひとこと・すき間ノートの名前・プログラムで作る部品の見た目
perl lab-check.pl || echo "!! 上の実験の点検の結果を直してから公開してください"

# 安全の点検（秘密の鍵・電話番号・外のプログラム・http・noopener・CSP・Firestore のルール）
perl sec-check.pl || echo "!! 上の安全の点検の結果を直してから公開してください"

# ページの中のプログラムの「指紋」（CSP）が最新か。古いと、そのプログラムが止まる
perl csp-sync.pl --check || echo "!! perl csp-sync.pl を動かしてから公開してください"
