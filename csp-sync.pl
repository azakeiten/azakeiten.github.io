#!/usr/bin/perl
# ================================================================
#  csp-sync.pl — 各ページの「コンテンツ セキュリティ ポリシー（CSP）」を、いまの中身に合わせて作り直す
#
#  使い方：  perl csp-sync.pl          … 全ページを更新
#            perl csp-sync.pl --check  … 更新が必要なページがあれば知らせて、終了コード 1（公開前の確認用）
#
#  しくみ：
#   ・ページの中に直接書いた <script>…</script> は、中身の「指紋」（SHA-256）を CSP に書き、
#     指紋が一致したものだけ動かす。だれかがページにプログラムを差しこんでも、指紋がないので動かない
#   ・onload="…" などの属性のプログラムも、同じく指紋で許す（'unsafe-hashes'）
#   ・'unsafe-inline' は、指紋に対応していない古いブラウザのためだけに残す（指紋があると、新しいブラウザは無視する）
#   ・ページの <script> を 1 文字でも直したら、必ずこれを動かす。動かさないと、そのプログラムが止まる
# ================================================================
use strict; use warnings; use utf8;
use Digest::SHA qw(sha256_base64);
use Encode qw(encode);
binmode STDOUT, ':utf8';

my $check = grep { $_ eq '--check' } @ARGV;
my $HOSTS = "https://www.googletagmanager.com https://www.gstatic.com https://apis.google.com https://cdnjs.cloudflare.com";
my $REST = join '; ',
  "default-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com data:",
  "img-src 'self' data: blob: https:",
  "media-src 'self' data: blob:",
  "connect-src 'self' https://*.googleapis.com https://www.gstatic.com https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://www.google.com https://abacus.jasoncameron.dev https://formsubmit.co",
  "frame-src 'self' https://azakei.firebaseapp.com https://accounts.google.com https://apis.google.com https://www.google.com",
  "worker-src 'self'", "manifest-src 'self'", "object-src 'none'", "base-uri 'self'", "form-action 'self'", "upgrade-insecure-requests";

sub h { my $t = shift; $t =~ s/\r\n/\n/g; my $b = sha256_base64(encode('UTF-8', $t)); $b .= '=' while length($b) % 4; "'sha256-$b'" }

my $bad = 0;
for my $f (sort glob '*.html') {
  open my $fh, '<:encoding(UTF-8)', $f or die $f; local $/; my $s = <$fh>; close $fh;
  next unless $s =~ /http-equiv="Content-Security-Policy"/;
  my (%seen, @hs);
  # 中身のある <script>（src なし。JSON-LD などデータ用も含めてよい）
  while ($s =~ /<script(?![^>]*\bsrc=)[^>]*>(.*?)<\/script>/gs) { my $x = h($1); push @hs, $x unless $seen{$x}++; }
  # 属性のプログラム（onload="…" など）
  my $attr = 0;
  while ($s =~ /\son[a-z]+="([^"]*)"/g) { my $v = $1; $v =~ s/&quot;/"/g; $v =~ s/&#39;/'/g; $v =~ s/&amp;/&/g; my $x = h($v); $attr = 1; push @hs, $x unless $seen{$x}++; }
  my $src = join ' ', "'self'", @hs, ($attr ? "'unsafe-hashes'" : ()), "'unsafe-inline'", $HOSTS;
  my $csp = "script-src $src; $REST";
  (my $new = $s) =~ s/(<meta http-equiv="Content-Security-Policy" content=")[^"]*(")/$1$csp$2/;
  next if $new eq $s;
  $bad++;
  if ($check) { print "要更新: $f\n"; next; }
  open $fh, '>:encoding(UTF-8)', $f or die $f; print $fh $new; close $fh;
  printf "更新: %-24s 指紋 %d 個%s\n", $f, scalar(@hs), ($attr ? '（属性あり）' : '');
}
if ($check) { print $bad ? "CSP の更新が必要です。perl csp-sync.pl を動かしてください。\n" : "CSP は最新です。\n"; exit($bad ? 1 : 0); }
print "完了（$bad ページ）\n";
