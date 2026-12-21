#!/usr/bin/perl
# lab-check.pl — 実験の「登録もれ」と、よくあるまちがいの点検（weight-check.sh から動かす。単独でも perl lab-check.pl）
#  ・経済ラボ（sim.html）の一覧にある実験が、ページの節・読みこみ・説明・トロフィー・検索・ことば帳・町に登録されているか
#  ・お札マンのひとこと（AZAKEI_TALK）：ことばの key があるか。「3, 3」のように同じ数を 2 つ書くと、いつもいちばん下の段になるので知らせる
#  ・すき間ノートの各すき間が、どこかの実験から記録されるようになっているか（名前の書きまちがいをさがす）
#  ・「近い題材」など、プログラムで作る部品に見た目（CSS）があるか
use strict; use warnings; use utf8;
binmode STDOUT, ':encoding(UTF-8)';
chdir((__FILE__ =~ m{^(.*)/})[0] // '.');
local $/;
sub rd { my $f = shift; open my $h, '<:encoding(UTF-8)', $f or return ''; my $s = <$h>; close $h; $s }
my @bad;
my $sim = rd('sim.html');
my %f = map { $_ => rd($_) } qw(labinfo.js labtalk.js trophy.js spots.js talkbook.js machi.js sukimanote.js);
# 古くからの例外（ほかの形で登録されているもの）
my %SKIP = (labinfo => { 'sim-main' => 1 }, spots => { 'sim-main' => 1 }, talkbook => { 'sim-main' => 1, koubou => 1, okozukai => 1 });
my @ids = $sim =~ /<li data-cat="[^"]*"[^>]*><a href="#([a-z0-9-]+)"><span class="am-s">/g;
my %CHK = (
  'ページの節'       => sub { $sim =~ /<section[^>]*id="$_[0]"/ },
  '説明（labinfo）'  => sub { $SKIP{labinfo}{$_[0]} || $f{'labinfo.js'} =~ /^\s+'?$_[0]'?: \[/m },
  'トロフィー'       => sub { $f{'trophy.js'} =~ /'lab','$_[0]'/ },
  'サイト内検索'     => sub { $SKIP{spots}{$_[0]} || $f{'spots.js'} =~ /'sim\.html#$_[0]'/ },
  'ことば帳'         => sub { $SKIP{talkbook}{$_[0]} || $f{'talkbook.js'} =~ /'sim\.html#$_[0]'/ },
  '経済の町'         => sub { $f{'machi.js'} =~ /\['$_[0]',/ },
);
for my $id (@ids) { for my $k (sort keys %CHK) { push @bad, "登録もれ：実験 #$id が「$k」にない" unless $CHK{$k}->($id); } }
# 読みこみ：節の中の data-○○ の箱に、読みこみの行があるか
while ($sim =~ /<div class="[^"]*" data-([a-z0-9]+)><\/div>/g) { my $d = $1; my $ok = $sim =~ /\["\[data-$d\]","[a-z0-9-]+\.js"\]/ || $sim =~ /querySelector\(\\?"\[data-$d\]\\?"\)/ || grep { rd($_) =~ /data-$d\b/ } glob '*.js'; push @bad, "読みこみもれ：sim.html の [data-$d] を読みこむ行がない" unless $ok; }
# お札マンのひとこと
my %LINES = map { $_ => 1 } ($f{'labtalk.js'} =~ /^\s{4}'?([a-zA-Z0-9_-]+)'?: \{/mg);
for my $js (glob '*.js') {
  next if $js eq 'labtalk.js';
  my $s = rd($js);
  while ($s =~ /AZAKEI_TALK\([^;]*?,\s*'([a-zA-Z0-9_-]+)'\s*,([^;]*)/g) {
    my ($key, $rest) = ($1, $2);
    push @bad, "ひとこと：$js の key '$key' が labtalk.js にない" unless $LINES{$key};
    push @bad, "ひとこと：$js の '$key' は同じ数を 2 つ書いていて、いつもいちばん下の段になる（全部達成なら 'top'）" if $rest =~ /^\s*(\d+)\s*,\s*\1\s*\)/;
  }
}
# すき間ノート：各すき間の名前が、ほかのプログラムのどこかに書かれているか
my $others = join "\n", map { rd($_) } grep { $_ ne 'sukimanote.js' } glob '*.js';
$others .= join "\n", map { rd($_) } glob '*.html';
for my $id ($f{'sukimanote.js'} =~ /^\s+\['([a-z0-9]+-[a-z0-9-]+)', '/mg) {
  push @bad, "すき間ノート：'$id' を記録するところが見つからない（名前の書きまちがい？）" unless $others =~ /\Q$id\E/ || ($id =~ /^(.*-)[^-]+$/ && $others =~ /['"`]\Q$1\E['"]?\s*\+/) || ($id =~ /^([a-z0-9]+-)/ && $others =~ /['"`]\Q$1\E['"`]?\s*\+/);
}
# プログラムで作る部品の見た目
my $css = rd('site.css');
for my $cls (qw(asb-kin asb-end mk-steps)) {
  my $has = $css =~ /\.\Q$cls\E\b/ || grep { rd($_) =~ /\.\Q$cls\E\b/ } glob '*.css';
  push @bad, "見た目：.$cls の CSS がどこにもない" unless $has;
}
# 「決め方」の実験の数（ページの上の数字）が、本当の数（data-cat に rule がある実験）と合っているか
{ my $rn = () = $sim =~ /<li data-cat="[^"]*\brule\b[^"]*"[^>]*><a href="#/g; my ($shown) = $sim =~ /<b data-count>(\d+)<\/b>こは「決め方」の実験/; push @bad, "数：「決め方」の実験 $shown → 本当は $rn" if !defined $shown || $shown != $rn; }
# 設計図ファイル（bpfile.js）に、目標をぜんぶ達成すると設計図が出る実験（AZAKEI_TALK(…, 'キー', 'top')）が、全部入っているか
{ my $bp = rd('bpfile.js'); for my $js (glob '*.js') { next if $js eq 'labtalk.js'; my $t = rd($js); while ($t =~ /AZAKEI_TALK\([^;]*?'([a-z]+)', 'top'\)/g) { my $k = $1; next if $k eq 'himitsu'; push @bad, "設計図ファイル：$k（$js）が bpfile.js にない" unless $bp =~ /\['$k', /; } } }
if (@bad) { print "$_\n" for @bad; print "実験の点検：", scalar(@bad), " 件を直してください\n"; exit 1 }
print "実験の点検：問題なし（経済ラボ ", scalar(@ids), " の実験）\n";
