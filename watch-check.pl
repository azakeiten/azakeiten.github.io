#!/usr/bin/perl
# watch-check.pl — 公開中のサイトの見回り（GitHub Actions の watch.yml が 6 時間ごとに動かす。手元でも perl watch-check.pl）
#  ・おもなページとプログラムが、ちゃんと表示される（200）か
#  ・公開中の中身が、保管場所（リポジトリ）の中身と同じか（とちゅうで書きかえられていないか）
#  ・公開中のページが、決めた場所以外からプログラムを読みこんでいないか、安全のきまり（CSP）がついているか
#  ちがっていたら「おかしい」と出して止まる（GitHub がメールで知らせる）。
#  公開の作業中（いまの版がまだ出ていない）でちがうだけなら、次の見回りにまかせる
use strict; use warnings;
use Digest::SHA qw(sha256_hex);
chdir((__FILE__ =~ m{^(.*)/})[0] // '.');
my $SITE = 'https://azakeiten.github.io/';
my @FILES = qw(index.html contests.html renshu.html sekkeishitsu.html junbi.html report.html festival.html glossary.html about.html sim.html events.html activities.html azakei.html contact.html admin.html privacy.html sekai.html monogatari.html satsu.html hakubutsu.html
  layout.js render.js content.js admin.js sw.js ideabox.js vote.js ranking.js namevote.js);
my %ALLOW = map { $_ => 1 } qw(www.googletagmanager.com cdnjs.cloudflare.com);
my (@bad, @diff);
sub get { my $u = shift; my $out = `curl -sS -L --max-time 30 -w '\\n%{http_code}' '$u' 2>&1`; my ($body, $code) = $out =~ /\A(.*)\n(\d{3})\z/s; return ($code // '000', $body // $out); }
sub rd { my $f = shift; open my $h, '<:raw', $f or return undef; local $/; my $s = <$h>; close $h; $s }
my ($c0) = get($SITE);
push @bad, "トップページが表示されない（$c0）" unless $c0 eq '200';
for my $f (@FILES) {
  my ($code, $live) = get($SITE . $f . '?watch=' . time() . int(rand(1e6)));
  if ($code ne '200') { push @bad, "表示されない：$f（$code）"; next; }
  my $repo = rd($f);
  push @diff, $f if defined $repo && sha256_hex($live) ne sha256_hex($repo);
  next unless $f =~ /\.html$/;
  while ($live =~ /<script\b[^>]*\bsrc="(?:https?:)?\/\/([^\/"]+)/g) { push @bad, "見覚えのない場所のプログラム：$f が $1 から読みこんでいる" unless $ALLOW{$1}; }
  push @bad, "安全のきまり（CSP）がない：$f" unless $live =~ /http-equiv="Content-Security-Policy"/;
}
if (@diff) {
  # 公開の作業中かどうか：GitHub に、いま出ている版を聞く（GH_TOKEN があるときだけ）
  my $head = `git rev-parse HEAD 2>/dev/null`; chomp $head;
  my $built = $ENV{GH_TOKEN} ? `gh api repos/azakeiten/azakeiten.github.io/pages/builds/latest --jq '.status + " " + .commit' 2>/dev/null` : '';
  chomp $built;
  if ($built && $built !~ /^built \Q$head\E$/) { print "公開の作業中のため、ちがいは次の見回りで確かめます（$built / いまの版 $head）：@diff\n"; }
  else { push @bad, "公開中の中身が、保管場所とちがう：$_" for @diff; }
}
if (@bad) { print "!! $_\n" for @bad; print "見回り：おかしいところが ", scalar(@bad), " 件あります\n"; exit 1; }
print "見回り：問題なし（", scalar(@FILES), " のファイルが表示され、中身も保管場所と同じ）\n";
