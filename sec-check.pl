#!/usr/bin/perl
# sec-check.pl — 公開する前の「安全の点検」（weight-check.sh から動かす。単独でも perl sec-check.pl）
#  ・公開してはいけないもの：秘密の鍵・合言葉（トークン）、電話番号、決めたもの以外のメールアドレス、PDF などの資料
#  ・外から読みこむプログラム：決めた場所（下の ALLOW）だけ。cdnjs など外のものは「中身が変わっていないかの印（integrity）」つき
#  ・http:// で読みこむもの（暗号化されない）がないか
#  ・新しいタブで開くリンクに rel="noopener"（開いた先のページから、こちらのページを書きかえられないように）
#  ・どのページにも、安全のきまり（CSP）があり、object-src 'none'・base-uri・form-action が入っているか
#  ・どのページも、ほかのサイトの中に埋めこまれたときに抜け出す layout.js を読むか（クリックのだまし討ちを防ぐ）
#  ・Firestore のルールに「だれでも書ける」（if true の書きこみ）がないか
use strict; use warnings; use utf8;
binmode STDOUT, ':encoding(UTF-8)';
chdir((__FILE__ =~ m{^(.*)/})[0] // '.');
local $/;
sub rd { my $f = shift; open my $h, '<:encoding(UTF-8)', $f or return ''; my $s = <$h>; close $h; $s }
my @bad;
my @html = grep { !/^(google[0-9a-f]+)\.html$/ } glob '*.html';
my @js = glob '*.js';
my @text = (@html, @js, glob('*.css'), glob('*.json'), glob('*.xml'), glob('*.txt'), glob('.well-known/*'), 'firestore.rules');

# 1. 公開してはいけないファイル
for my $f (glob('*'), glob('*/*')) {
  next if $f =~ m{^(photos|img|images|icons|fonts|audio|voice|\.git)/};
  push @bad, "公開しないファイル：$f（資料や設定ファイルは、公開する場所に置かない）" if $f =~ /\.(pdf|docx?|xlsx?|pptx?|csv|env|pem|key|p12|sqlite|db|zip|bak)$/i || $f =~ m{(^|/)\.env};
}
# 2. 秘密の鍵・合言葉、個人の情報
my %MAIL_OK = map { $_ => 1 } qw(azakeiten@gmail.com noreply@anthropic.com);
my %KEYS;
for my $f (@text) {
  my $s = rd($f); next unless length $s;
  push @bad, "秘密の鍵：$f に秘密鍵がある" if $s =~ /-----BEGIN [A-Z ]*PRIVATE KEY-----/;
  push @bad, "合言葉：$f に GitHub のトークンのようなものがある" if $s =~ /\b(gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,})/;
  push @bad, "合言葉：$f に AWS の鍵のようなものがある" if $s =~ /\bAKIA[0-9A-Z]{16}\b/;
  push @bad, "合言葉：$f に API の秘密の鍵のようなものがある" if $s =~ /\b(sk-[A-Za-z0-9_-]{24,}|xox[baprs]-[A-Za-z0-9-]{10,})/;
  push @bad, "合言葉：$f に service account の鍵がある" if $s =~ /"private_key(_id)?"\s*:/;
  $KEYS{$1}++ while $s =~ /\b(AIza[0-9A-Za-z_-]{35})\b/g;
  # 電話番号（ハイフンあり・なし）。日付や数のならびとまちがえないよう、0 から始まる形だけ
  while ($s =~ /(?<![0-9A-Za-z.\/#_-])(0[789]0-?[0-9]{4}-?[0-9]{4}|0[1-9][0-9]{0,3}-[0-9]{1,4}-[0-9]{4})(?![0-9])/g) { push @bad, "電話番号のようなもの：$f の「$1」（個人の電話番号は載せない）"; }
  while ($s =~ /\b([A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})\b/g) {
    my $m = lc $1; next if $MAIL_OK{$m} || $m =~ /\.(png|jpg|webp|svg|js|css)$/ || $m =~ /\@(example\.(com|jp)|users\.noreply\.github\.com)$/;
    push @bad, "メールアドレス：$f の「$m」（載せてよいのは azakeiten\@gmail.com だけ）";
  }
}
push @bad, "API キー：ちがう Google の API キーが " . scalar(keys %KEYS) . " 種類ある（Firebase の 1 つだけのはず）" if keys %KEYS > 1;

# 3. 外から読みこむプログラム
my %ALLOW = ('www.googletagmanager.com' => 'gtag', 'cdnjs.cloudflare.com' => 'sri');
for my $f (@html) {
  my $s = rd($f);
  while ($s =~ /<script\b([^>]*)\bsrc="(https?:)?\/\/([^\/"]+)([^"]*)"([^>]*)>/g) {
    my ($pre, $host, $rest, $post) = ($1, $3, $4, $5);
    if (!$ALLOW{$host}) { push @bad, "外のプログラム：$f が $host から読みこんでいる（決めた場所ではない）"; next; }
    push @bad, "外のプログラム：$f の $host$rest に integrity（中身の印）がない" if $ALLOW{$host} eq 'sri' && "$pre$post" !~ /integrity="sha(256|384|512)-/;
  }
  push @bad, "安全のきまり：$f に CSP がない" unless $s =~ /http-equiv="Content-Security-Policy"/ || $f eq 'offline.html';
  if ($s =~ /http-equiv="Content-Security-Policy" content="([^"]*)"/) {
    my $c = $1;
    for my $need ("object-src 'none'", 'base-uri', 'form-action', 'default-src') { push @bad, "安全のきまり：$f の CSP に $need がない" unless index($c, $need) >= 0; }
  }
  push @bad, "埋めこみ対策：$f が layout.js を読んでいない" unless $s =~ /layout\.js/ || $f =~ /^(offline|en|en-diagnosis|sponsor-kit|404)\.html$/;
}
for my $f (@js) {
  my $s = rd($f);
  while ($s =~ /import\(\s*['"`](https:\/\/[^'"`]+)['"`]/g) { my $u = $1; push @bad, "外のプログラム：$f が $u を読みこんでいる（Firebase の決まった版だけ）" unless $u =~ m{^https://www\.gstatic\.com/firebasejs/12\.19\.0/firebase-[a-z-]+\.js$}; }
  while ($s =~ /\.src\s*=\s*['"`](https?:)?\/\/([^\/'"`]+)/g) { push @bad, "外のプログラム：$f が $2 から読みこんでいる" unless $ALLOW{$2}; }
}
# 4. http:// と、新しいタブのリンク
for my $f (@html, @js) {
  my $s = rd($f);
  while ($s =~ /\b(src|href|action)\s*=\s*["'](http:\/\/[^"']+)/g) { push @bad, "暗号化なし：$f の $2（https:// にする）"; }
  while ($s =~ /<a\b([^>]*\btarget=["\\]*_blank[^>]*)>/g) { my $a = $1; push @bad, "新しいタブ：$f のリンクに rel=\"noopener\" がない（" . substr($a, 0, 50) . "）" unless $a =~ /noopener|noreferrer/; }
}
# 5. Firestore のルール
my $r = rd('firestore.rules');
if ($r) {
  (my $code = $r) =~ s{//[^\n]*}{}g;
  while ($code =~ /allow\s+([a-z, ]+):\s*if\s+true\s*;/g) { my $ops = $1; push @bad, "Firestore：「allow $ops: if true」でだれでも書ける" if $ops =~ /write|create|update|delete/; }
  push @bad, "Firestore：ルールの最後に、すべてを開けるきまり（match /{document=**}）がある" if $code =~ /match\s+\/\{document=\*\*\}\s*\{[^}]*allow\s+(read,\s*)?write/;
}
if (@bad) { my %seen; @bad = grep { !$seen{$_}++ } @bad; print "$_\n" for @bad[0 .. ($#bad < 59 ? $#bad : 59)]; print "安全の点検：", scalar(@bad), " 件を直してください\n"; exit 1 }
print "安全の点検：問題なし（", scalar(@html), " ページ・", scalar(@js), " のプログラム・Firestore のルール）\n";
