#!/usr/bin/perl
# site-check.pl — サイト全体の総点検（公開の前に perl site-check.pl。weight-check.sh からも呼ぶ）
#  1. 数の表示：「N の実験」「N の遊び」「N の遊びと実験」（英語版の「N experiments」なども）「仕組みをつくるコース（N つの体験）」が、本当の数とそろっているか
#     本当の数 = sim.html と quiz.html の一覧（<li data-cat>）の数、course.js の「仕組みをつくるコース」の数
#  2. サイトの中のリンク：「ページ.html#場所」の、ページと場所（id）が本当にあるか
#     場所をプログラムがあとで作るものは、下の %DYN に書いておく
#  ・そのときの数を書いた記録は、1 を調べない：更新履歴（about.html・updates-*.html）、「○ 月 ○ 日時点」と書いた活動報告（report.html）、
#    日付つきの新着（content.js の { date: … } の行）
#  ・更新履歴の中の「#場所」は、もうない場所を指していても記録として残す（ページがあるかだけ調べる）
#  問題がなければ「総点検：問題なし」。あれば 1 行ずつ出して、終わりの値を 1 にする
use strict; use warnings; use utf8;
use open qw(:std :utf8);
chdir($0 =~ m{^(.*)/} ? $1 : '.');
sub slurp { my $f = shift; open my $h, '<:encoding(UTF-8)', $f or return ''; local $/; my $s = <$h>; close $h; $s }
my @html = sort glob('*.html');
my @js = grep { !/\.min\.js$/ } sort glob('*.js');
my @bad;

# ---- 1. 数の表示 ----
my $labs = () = slurp('sim.html') =~ /<li data-cat=/g;
my $plays = () = slurp('quiz.html') =~ /<li data-cat=/g;
my $total = $labs + $plays;
my ($course) = slurp('course.js') =~ /'仕組みをつくるコース'.*?\[([^\]]*)\]/s;
my $cn = $course ? scalar(() = $course =~ /'[a-z0-9]+'/g) : 0;
my %want = ('実験' => $labs, '遊び' => $plays, '遊びと実験' => $total, '体験' => $cn);
for my $f (@html, @js) {
  next if $f =~ /^(about|report|updates-.*)\.html$/;
  my $n = 0;
  for my $line (split /\n/, slurp($f)) {
    $n++;
    next if $line =~ /\{ date: '\d{4}-/;
    while ($line =~ /(?:data-count>)?(\d+)(?:<\/(?:b|span)>)?\s*(?:<small>)?\s*の(遊びと実験|実験|遊び)(?!場)/g) {
      my ($v, $k) = ($1, $2);
      next if $k eq '実験' && $line =~ /\Q$v\E つの実験/;   # 「6 つの実験」などは別の数
      push @bad, "数：$f:$n「$v の$k」→ 本当は $want{$k}" if $v != $want{$k};
    }
    # 英語版：「N experiments」「N games and experiments」
    while ($line =~ /\b(\d+) (?:lab )?(games and experiments|experiments)\b/g) {
      my ($v, $w) = ($1, $2 eq 'experiments' ? $labs : $total);
      push @bad, "数：$f:$n「$v $2」→ 本当は $w" if $v != $w;
    }
    while ($line =~ /仕組みをつくるコース（(\d+) (?:つの|の)(?:体験|実験)）/g) {
      push @bad, "数：$f:$n 仕組みをつくるコース $1 → 本当は $cn" if $1 != $cn;
    }
  }
}

# ---- 2. サイトの中のリンク ----
my %DYN = map { $_ => 1 } qw(top main welcome first course machi rank trophy record deck);
my (%ids, %exists);
for my $f (@html) { $exists{$f} = 1; my $s = slurp($f); $ids{$f}{$1} = 1 while $s =~ /\bid="([^"]+)"/g; }
for my $f (@html, @js) {
  my $s = slurp($f);
  while ($s =~ /(?:href="|['"`])([a-z0-9-]+\.html)(?:#([A-Za-z0-9_-]+))?(?=["'`])/g) {
    my ($p, $frag) = ($1, $2);
    if (!$exists{$p}) { push @bad, "リンク：$f → $p（ページがない）"; next; }
    next if !defined $frag || $DYN{$frag} || $f =~ /^(about|updates-.*)\.html$/;
    push @bad, "リンク：$f → $p#$frag（場所がない）" unless $ids{$p}{$frag};
  }
}

my %seen; @bad = grep { !$seen{$_}++ } @bad;
print "本当の数：経済ラボ $labs・あそび場 $plays・合計 $total・仕組みをつくるコース $cn\n";
if (@bad) { print "$_\n" for @bad; print "総点検：", scalar(@bad), " 件を直してください\n"; exit 1; }
print "総点検：問題なし\n";
